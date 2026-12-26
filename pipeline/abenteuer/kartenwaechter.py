"""Kartenwächter: meldet jede Abweichung der Karten von einem Vergleichsstand.

Warum: Bei früheren Prüfläufen tauschten Helfer Bilder oder Katalogeinträge aus; danach waren in
guten Karten Teile zu groß und Kollisionen falsch (Befund des Autors 22.12.2026: „nichts
verschlimmern“). Ein Katalogeintrag wirkt auf alle Karten, die ihn benutzen, deshalb reicht der Blick
auf die geänderte Datei nicht. Dieses Werkzeug vergleicht die gebauten Karten beider Stände Teil für
Teil: Lage, Größe, Tiefe, Sperre, übrige Eigenschaften, dazu Kachelebenen und Bilddateien. Den
Möbelkatalog und seine Korrekturen vergleicht es zusätzlich selbst: Die App liest Sperren wie
``maske_fein`` direkt dort, in der gebauten Karte sieht man sie nicht. Je Eintrag stehen die Karten
dabei, die ihn benutzen. Dazu kommen die Tagesabläufe (Standorte der Figuren).
Was nicht in der Liste gewollter Änderungen steht, ist ein Befund.

Aufruf: ``python -m pipeline.abenteuer.kartenwaechter BASIS [--gewollt LISTE.json]
[--privat PRIVAT --privatbasis COMMIT]``
Verglichen wird der Arbeitsstand (auch Unversioniertes) mit BASIS, etwa ``ef220b82b``.
Die Liste: ``[{"karte": "maple-falls-wohnzimmer", "teil": "wzStehlampe", "arten": ["sperre"],
"grund": "…"}]``; ``karte`` ist der Dateiname ohne Endung, bei Bildern ``"bild"``, beim Katalog
``"katalog"``, bei Tagesabläufen ``"tagesablauf"``; Platzhalter wie
``*`` sind erlaubt, ``arten`` ist Pflicht. Ein Eintrag für jedes Teil oder einen ganzen Bildordner
(``*``, ``spiel/grafik/karten/*``) gilt nicht: Er winkte Fremdes durch (Befund 26.12.2026).
Rückgabe 1, solange Befunde offen sind.
"""

import argparse
import json
import subprocess
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from fnmatch import fnmatchcase
from pathlib import Path
from typing import NamedTuple

KARTEN = "inhalte/abenteuer/karten"
MOEBEL = Path("inhalte/abenteuer/moebel")
KORREKTUREN = Path("inhalte/abenteuer/katalog_korrekturen")
SZENEN = Path("inhalte/abenteuer/szenen")
TAGESABLAEUFE = "inhalte/abenteuer/tagesablaeufe.json"
MASSWORTE = ("breite", "hoehe", "massstab")
SPERRWORTE = ("kollision", "maske", "sperr", "freigeb", "begehbar")
TIEFENWORTE = ("tiefe", "ebene", "linie", "vorn", "teilbereich")
BILDENDUNGEN = (".png", ".webp", ".jpg")
KARTENBILDER = "spiel/grafik/karten"
GLEICHZEITIG = 8
SAMMELNAMEN = ("bild", "katalog", "tagesablauf")


class Abweichung(NamedTuple):
    """Eine Abweichung: Karte (Dateiname ohne Endung), Teil, Art und Wortlaut für den Bericht."""

    karte: str
    teil: str
    art: str
    text: str


def art_der_eigenschaft(name: str) -> str:
    """Ordnet eine Eigenschaft ein. Beispiel: ``maske_fein`` → ``sperre``, ``tiefe`` → ``tiefe``."""
    klein = name.lower()
    if any(w in klein for w in SPERRWORTE):
        return "sperre"
    return "tiefe" if any(w in klein for w in TIEFENWORTE) else "eigenschaft"


def eigenschaften(ding: dict) -> dict[str, object]:
    """Eigenschaften eines Tiled-Objekts oder einer Karte als Name → Wert."""
    return {p["name"]: p["value"] for p in ding.get("properties", [])}


def teile(karte: dict) -> dict[tuple[str, str], list[dict]]:
    """Alle Objekte der Karte nach Art und Name; laufende Nummern zählen nicht."""
    aus: dict[tuple[str, str], list[dict]] = {}
    for ebene in karte.get("layers", []):
        for o in ebene.get("objects", []):
            aus.setdefault((o.get("type", ""), o.get("name", "")), []).append(o)
    return aus


def kern(o: dict) -> str:
    """Vergleichbarer Inhalt eines Objekts ohne laufende Nummer."""
    return json.dumps({k: v for k, v in o.items() if k != "id"}, sort_keys=True, ensure_ascii=False)


def paare(alt: list[dict], neu: list[dict]) -> list[tuple[dict | None, dict | None]]:
    """Ordnet gleichnamige Teile zu: erst Unveränderte weg, dann jeweils das nächstgelegene."""
    gleich = Counter(map(kern, alt)) & Counter(map(kern, neu))
    reste: list[list[dict]] = []
    for seite in (alt, neu):
        offen = Counter(gleich)
        rest = []
        for o in seite:
            if offen[kern(o)] > 0:
                offen[kern(o)] -= 1
            else:
                rest.append(o)
        reste.append(rest)
    links, rechts = reste
    aus: list[tuple[dict | None, dict | None]] = []
    for a in links:
        if not rechts:
            aus.append((a, None))
            continue
        b = min(rechts, key=lambda r: abs(r["x"] - a["x"]) + abs(r["y"] - a["y"]))
        rechts.remove(b)
        aus.append((a, b))
    return aus + [(None, b) for b in rechts]


def vergleiche_teil(karte: str, name: str, a: dict | None, b: dict | None) -> list[Abweichung]:
    """Abweichungen eines Teils. Eine Seite ``None`` heißt: entfernt oder neu."""
    if a is None or b is None:
        o = a or b or {}
        art = "neu" if a is None else "entfernt"
        return [Abweichung(karte, name, art, f"bei Pixel {o.get('x')},{o.get('y')}")]
    aus = []
    if (a["x"], a["y"]) != (b["x"], b["y"]):
        text = f"{a['x']},{a['y']} → {b['x']},{b['y']}"
        aus.append(Abweichung(karte, name, "lage", text))
    masse = [(o.get("width"), o.get("height")) for o in (a, b)]
    if masse[0] != masse[1]:
        text = f"{masse[0][0]}×{masse[0][1]} → {masse[1][0]}×{masse[1][1]}"
        aus.append(Abweichung(karte, name, "groesse", text))
    ea, eb = eigenschaften(a), eigenschaften(b)
    for k in ("rotation", "visible", "gid", "polygon", "polyline"):
        ea[k], eb[k] = a.get(k), b.get(k)
    for k in sorted(ea.keys() | eb.keys()):
        if ea.get(k) != eb.get(k):
            text = f"{k}: {ea.get(k)} → {eb.get(k)}"
            aus.append(Abweichung(karte, name, art_der_eigenschaft(k), text))
    return aus


def vergleiche_karte(name: str, alt: dict | None, neu: dict | None) -> list[Abweichung]:
    """Alle Abweichungen einer Karte. Fehlt eine Seite, ist die ganze Karte neu oder entfernt."""
    if alt is None or neu is None:
        return [Abweichung(name, "karte", "neu" if alt is None else "entfernt", "ganze Karte")]
    aus = []
    if (alt["width"], alt["height"]) != (neu["width"], neu["height"]):
        text = f"{alt['width']}×{alt['height']} → {neu['width']}×{neu['height']}"
        aus.append(Abweichung(name, "karte", "groesse", text))
    ka, kb = ({e["name"]: e.get("data") for e in k["layers"] if "data" in e} for k in (alt, neu))
    for ebene in sorted(ka.keys() | kb.keys()):
        a, b = ka.get(ebene) or [], kb.get(ebene) or []
        if a != b:
            zahl = sum(x != y for x, y in zip(a, b, strict=False)) + abs(len(a) - len(b))
            aus.append(Abweichung(name, f"ebene:{ebene}", "kacheln", f"{zahl} Kacheln anders"))
    ea, eb = eigenschaften(alt), eigenschaften(neu)
    for k in sorted(ea.keys() | eb.keys()):
        if ea.get(k) != eb.get(k):
            text = f"Eigenschaft {k} der Karte geändert"
            aus.append(Abweichung(name, "karte", art_der_eigenschaft(k), text))
    ta, tb = teile(alt), teile(neu)
    for schluessel in sorted(ta.keys() | tb.keys()):
        for a, b in paare(ta.get(schluessel, []), tb.get(schluessel, [])):
            aus += vergleiche_teil(name, schluessel[1], a, b)
    return aus


def git(ordner: Path, *worte: str) -> str:
    """Ausgabe eines Git-Befehls; Fehler brechen ab, damit kein Vergleich still ausfällt."""
    lauf = subprocess.run(["git", "-C", str(ordner), *worte], capture_output=True, check=True)
    return lauf.stdout.decode("utf-8")


def geaenderte(ordner: Path, basis: str, pfad: str = ".") -> dict[str, str]:
    """Geänderte, neue (auch unversionierte) und gelöschte Dateien seit ``basis``: Pfad → Kürzel."""
    zeilen = git(ordner, "diff", "--no-renames", "--name-status", "-z", basis, "--", pfad)
    felder = zeilen.split("\0")[:-1]
    aus = dict(zip(felder[1::2], felder[0::2], strict=True))
    frei = git(ordner, "ls-files", "--others", "--exclude-standard", "-z", "--", pfad)
    return aus | {p: "A" for p in frei.split("\0") if p}


def kartenabweichungen(wurzel: Path, basis: str) -> list[Abweichung]:
    """Vergleicht alle seit ``basis`` geänderten gebauten Karten."""

    def eine(eintrag: tuple[str, str]) -> list[Abweichung]:
        pfad, kuerzel = eintrag
        alt = None if kuerzel == "A" else json.loads(git(wurzel, "show", f"{basis}:{pfad}"))
        neu = None if kuerzel == "D" else json.loads((wurzel / pfad).read_text("utf-8"))
        name = str(Path(pfad).relative_to(KARTEN).with_suffix(""))
        return vergleiche_karte(name, alt, neu)

    dateien = {p: k for p, k in geaenderte(wurzel, basis, KARTEN).items() if p.endswith(".json")}
    with ThreadPoolExecutor(GLEICHZEITIG) as helfer:
        return [a for liste in helfer.map(eine, sorted(dateien.items())) for a in liste]


def art_im_katalog(feld: str) -> str:
    """Art eines Katalogfelds. Beispiel: ``breite`` → ``groesse``, ``quelle`` → ``bild``."""
    if feld in MASSWORTE:
        return "groesse"
    return "bild" if feld == "quelle" else art_der_eigenschaft(feld)


def vergleiche_eintraege(bereich: str, alt: dict, neu: dict, zusatz: dict) -> list[Abweichung]:
    """Vergleicht zwei Verzeichnisse Name → Angabe, Feld für Feld; ``zusatz`` ergänzt den Text."""
    aus = []
    for name in sorted(alt.keys() | neu.keys()):
        a, b = alt.get(name), neu.get(name)
        if a == b:
            continue
        ort = zusatz.get(name, "")
        if name not in alt or name not in neu:
            art = "neu" if name not in alt else "entfernt"
            aus.append(Abweichung(bereich, name, art, f"Eintrag {ort}"))
        elif isinstance(a, dict) and isinstance(b, dict):
            for feld in sorted(k for k in a.keys() | b.keys() if a.get(k) != b.get(k)):
                aus.append(Abweichung(bereich, name, art_im_katalog(feld), f"{feld} {ort}"))
        else:
            aus.append(Abweichung(bereich, name, "eigenschaft", f"Wert {ort}"))
    return aus


def kartennutzung(wurzel: Path) -> dict[str, str]:
    """Möbelname → „in N Karten: …“, aus allen Szenen; zeigt, wie weit ein Katalogeintrag wirkt."""
    orte: dict[str, set[str]] = {}
    for datei in sorted((wurzel / SZENEN).glob("**/*.json")):
        for o in json.loads(datei.read_text("utf-8")).get("objekte", []):
            orte.setdefault(o.get("moebel", ""), set()).add(datei.stem)
    return {n: f"(in {len(k)} Karten: {', '.join(sorted(k))})" for n, k in orte.items()}


def katalogabweichungen(wurzel: Path, basis: str) -> list[Abweichung]:
    """Geänderte Einträge in Möbelkatalog, Katalogkorrekturen und Tagesabläufen."""
    aus: list[Abweichung] = []
    nutzung: dict[str, str] | None = None
    bereiche = ((str(MOEBEL), "katalog"), (str(KORREKTUREN), "katalog"))
    for ordner, bereich in (*bereiche, (TAGESABLAEUFE, "tagesablauf")):
        for pfad, kuerzel in sorted(geaenderte(wurzel, basis, ordner).items()):
            if not pfad.endswith(".json"):
                continue
            alt = {} if kuerzel == "A" else json.loads(git(wurzel, "show", f"{basis}:{pfad}"))
            neu = {} if kuerzel == "D" else json.loads((wurzel / pfad).read_text("utf-8"))
            if isinstance(alt, list) or isinstance(neu, list):
                alt, neu = ({str(x): 1 for x in d} for d in (alt, neu))
            nutzung = kartennutzung(wurzel) if nutzung is None else nutzung
            for huelle in ("moebel", "figuren", "eintraege"):
                if huelle in alt or huelle in neu:
                    alt, neu = alt.get(huelle, {}), neu.get(huelle, {})
            aus += vergleiche_eintraege(bereich, alt, neu, nutzung)
    return aus


def bildnutzung(wurzel: Path) -> dict[str, list[str]]:
    """Dateiname eines Bilds → Möbelnamen, deren ``quelle`` darauf zeigt."""
    aus: dict[str, list[str]] = {}
    for datei in sorted((wurzel / MOEBEL).glob("*.json")):
        inhalt = json.loads(datei.read_text("utf-8"))
        for name, angabe in inhalt.get("moebel", inhalt).items():
            if isinstance(angabe, dict) and isinstance(angabe.get("quelle"), str):
                aus.setdefault(Path(angabe["quelle"]).name, []).append(name)
    return aus


def bildabweichungen(wurzel: Path, privat: Path, basis: str) -> list[Abweichung]:
    """Geänderte Bilddateien des privaten Pakets mit den Möbeln, die sie benutzen."""
    nutzung = bildnutzung(wurzel)
    aus = []
    for pfad, kuerzel in sorted(geaenderte(privat, basis).items()):
        if not pfad.lower().endswith(BILDENDUNGEN) or pfad.startswith("arbeit/"):
            continue
        art = {"A": "neu", "D": "entfernt"}.get(kuerzel, "bild")
        nutzer = ", ".join(nutzung.get(Path(pfad).name, [])) or "kein Möbel"
        aus.append(Abweichung("bild", pfad, art, f"benutzt von: {nutzer}"))
    return aus


def zu_weit(teil: str) -> bool:
    """Trifft der Platzhalter alles oder alle Kartenbilder? ``figuren-neu/pip/*`` bleibt erlaubt."""
    return not teil.strip("*/") or teil == f"{KARTENBILDER}/*"


def ist_gewollt(a: Abweichung, liste: list[dict]) -> bool:
    """Steht die Abweichung mit Karte, Teil, Art und Grund in der Liste gewollter Änderungen?"""
    return any(
        g.get("grund")
        and not zu_weit(g["teil"])
        and fnmatchcase(a.karte, g["karte"])
        and fnmatchcase(a.teil, g["teil"])
        and a.art in g["arten"]
        for g in liste
    )


def main(argumente: list[str] | None = None) -> int:
    """Aufruf von der Kommandozeile; Ausgabe je Befund eine Zeile, Rückgabe 1 bei Befunden."""
    leser = argparse.ArgumentParser(description="Meldet ungeplante Kartenänderungen.")
    leser.add_argument("basis")
    leser.add_argument("--gewollt", type=Path)
    leser.add_argument("--privat", type=Path)
    leser.add_argument("--privatbasis")
    a = leser.parse_args(argumente)
    if bool(a.privat) != bool(a.privatbasis):
        leser.error("--privat und --privatbasis gehören zusammen")
    wurzel = Path(git(Path.cwd(), "rev-parse", "--show-toplevel").strip())
    alle = kartenabweichungen(wurzel, a.basis) + katalogabweichungen(wurzel, a.basis)
    if a.privat:
        alle += bildabweichungen(wurzel, a.privat, a.privatbasis)
    liste = json.loads(a.gewollt.read_text("utf-8")) if a.gewollt else []
    offen = [x for x in alle if not ist_gewollt(x, liste)]
    for x in offen:
        print(f"{x.karte}: {x.teil} [{x.art}] {x.text}")
    karten = len({x.karte for x in alle if x.karte not in SAMMELNAMEN})
    print(f"{len(alle)} Abweichungen in {karten} Karten, {len(offen)} nicht gewollt")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main())
