"""Jahreszeit der Karten: passt sie zum Ort, und springt sie nicht an der Kartengrenze (RO53.5).

Warum: Die Gutachter des Kartenblicks (24.11.2026) fanden die Raststätte an der Glasbrücke im Schnee,
die Nachbarkarte im Sommer; im Süden lag Sommergrün mitten im Winter von Akt 3. Die Weltbeschreibung
(docs/spiel/09_Weltbeschreibung.md, Abschnitt 2) legt die Jahreszeit je Akt fest: Akt 2 Herbst mit
Regen in Riverton und dem ersten Schnee am Ende, Akt 3 Winter bis Frühjahr, Silicon Bay ohne
Jahreszeit, Port Delacroix im nassen Winter ohne Schnee (RO21). Der Autor hat entschieden (RO53.5):
Winter ohne Schnee im Süden, Schnee nur im Norden und in den Bergen.

Seit P6 Akt 2 (8.12.2026) zählt die Zeit: Im Spieltest lag Riverton im Schnee, Kanalweg, Brücke und
Ironwood waren zur selben Stunde grünes Sommergras. Die Prüfung sah das nicht, weil sie nur die
Grundkarten verglich (der Schnee lag in der Fassung „tische-kaputt“) und Ausgänge ohne ``karte`` in
orte.json (die meisten) nicht als Nachbarn erkannte. Jetzt geht sie die Geschichte in Ständen ab
(``STAENDE``), wählt je Stand die Fassung wie die App (letzter passender Eintrag in ``zustaende``) und
die Jahreszeit (Szene, ersetzt durch ``jahreszeit_zustaende`` der Karte in orte.json, App:
oberwelt/kartenjahreszeit.ts). Der erste Schnee fällt mit dem Kauf des Werks (``kaufGesehen``,
„Es beginnt zu schneien“) und liegt bis zum Ende von Akt 3 (``WINTERZEIT``).

Werte der Jahreszeit (winter.py): ``winter`` (Schnee), ``winter_mild`` (Winter ohne Schnee: fahles
Gras, kahle Laubbäume), ``herbst`` (Epilog in Maple Falls ab ``epilogHerbst``: buntes Laub, gilbendes
Gras), keine (so, wie die Bilder der Pakete sind: Sommer).

Regeln (nur Außenkarten, je Stand und Fassung):
1. Pflicht: Die Karten in ``PFLICHT`` haben genau diese Jahreszeit (Entscheidung des Autors).
2. Ort: ``winter`` nur in ``SCHNEE_ORTE`` (Norden, Berge), ``winter_mild`` nur in ``SUED_ORTE`` oder
   als Übergang in ``UEBERGANG_MILD``, ``herbst`` nur in ``HERBST_ORTE`` (Epilog).
3. Nachbarn: Zwei Karten, die über einen Ausgang am Kartenrand aneinanderstoßen (zu Fuß, keine Bus-
   oder Fährfahrt), dürfen im selben Stand nicht Schnee und keine Jahreszeit haben (Sprung vom Schnee
   in den Sommer), ebenso nicht Schnee und Herbst. Winter ohne Schnee liegt dazwischen und darf an
   beide grenzen.
Wetterwörter der Dialoge gegen das Kartenwetter: jahreszeit_wetter.py.
Bilder (``--bilder``, 23.12.2026): Jede erreichbare Fassung hat in ihrer Jahreszeit einen Hintergrund im
privaten Paket; ob er zur Szene passt, prüft kartenbildstand.py (zeichnet alle neu).
Aufruf: ``python -m pipeline.abenteuer.jahreszeit [--alternativen | --bilder]``. Dauertest
``test_abenteuer_jahreszeit.py`` (0 Befunde).
"""

import itertools
import json
import os
import re
import sys
from pathlib import Path

from pipeline.abenteuer.bedingung import erfuellt
from pipeline.abenteuer.bedingung import variablen as bedingungsvariablen
from pipeline.abenteuer.kartenbau import raster
from pipeline.abenteuer.winter import BLUEHT, PFUETZE, SOMMERTIER
from pipeline.abenteuer.zustaende import bildname

INHALTE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
SZENEN = INHALTE / "szenen"
JAHRESZEITEN = ("winter", "winter_mild", "herbst")
# Karte → Jahreszeit (RO53.5: Süden im Winter von Akt 3, ohne Schnee; Raststätte an der Küste).
# Nicht hier: Desert Springs und der Canyon (erste Wärme, blühende Kakteen), das Bayou (im Winter
# und im Sommer besucht, delta.md), Innenräume (die Fenster zeigen nur Glas).
PFLICHT = {
    "siliconBay.altstadt": "winter_mild",
    # Innenstadt und Hafen wie die Altstadt (Sichtprüfung 30.11.2026: grüne Innenstadt neben der
    # winterlichen Altstadt und Glasbrücke, derselbe Tag in derselben Stadt).
    "siliconBay.aussen": "winter_mild",
    "siliconBay.hafen": "winter_mild",
    "pelikaninsel.dorf": "winter_mild",
    "wegSiliconDelacroix.deich": "winter_mild",
    "wegIronwoodSilicon.glasbruecke": "winter_mild",
    "wegIronwoodSilicon.raststaette": "winter_mild",
    "portDelacroix.aussen": "winter_mild",  # nasser Winter nach dem Hurrikan (RO21), Nachbar des Deichs
}
# Norden (Akt 2, erster Schnee am Ende) und Berge.
SCHNEE_ORTE = {
    "riverton", "ironwood", "lockport", "steinbruch", "sternwarte", "goldmine", "wegCedarRiverton",
    "wegRivertonIronwood", "summitCity", "hochebene", "wegDesertSummit",
}  # fmt: skip
# Süden im Winter von Akt 3 (Weltbeschreibung Abschnitt 2, RO21, RO53.5).
SUED_ORTE = {
    "siliconBay", "pelikaninsel", "wegSiliconDelacroix", "wegIronwoodSilicon", "portDelacroix", "bayou",
}  # fmt: skip
# Winter ohne Schnee außerhalb des Südens, zwischen Schnee und Sommer (Karte → Grund).
UEBERGANG_MILD = {
    "wegCedarRiverton.bahndamm": "Winter von Akt 3: zwischen dem verschneiten Riverton und Cedar Creek",
    "wegDesertSummit.bergstrasse": "Winter nach dem Abschied: zwischen Summit City und dem Diner",
    "wegSummitCrossroads.geysirbecken": "Winter nach dem Abschied: zwischen Summit City und der Prärie",
}
# Dazu Maple Falls bis Zedernwald, im Winter von Akt 3 mit der Monatskarte besucht (25.12.2026, vorher
# Sommerlaub). Am Kürbishof sind Mais und Kürbisse dann geerntet (Stoppeln, trockene Ranken).
UEBERGANG_MILD |= dict.fromkeys([
    "mapleFalls.aussen", "mapleFalls.park", "wegMapleCedar.landstrasse", "wegMapleCedar.flussweg",
    "wegMapleCedar.zedernpfad", "cedarCreek.aussen", "wegCedarRiverton.zedernwald",
    "kuerbishof.hof",
], "Winter von Akt 3: zwischen Sommer und dem Schnee im Norden")  # fmt: skip
# Herbst nur im Epilog in Maple Falls (Entscheidung des Hauptchats 8.12.2026, Variable epilogHerbst).
HERBST_ORTE = {"mapleFalls"}
# Schnee neben Sommer oder neben Herbst ist ein Sprung.
GEGENSAETZE = ({"winter", None}, {"winter", "herbst"})
# (Karte, Nachbar) → Grund.
AUSNAHMEN: dict[tuple[str, str], str] = {}
# Die Zeit, in der im Norden Schnee liegt (orte.json, jahreszeit_zustaende): vom Kauf des Werks
# (ironwood-aussen.ink, kauf: „Es beginnt zu schneien“) bis zur Nadel in Desert Springs (Frühjahr).
WINTERZEIT = "kaufGesehen und nadelDesertSprings < 1"

# Stände der Geschichte, je mit den Variablen, die bis dahin sicher gesetzt sind (sie wachsen nur).
# Alle anderen Variablen einer Bedingung (Nebenquests: lockportSteg, gatterschluessel …) gehen die
# Fälle durch: nicht gesetzt oder gesetzt. Zwischen der Nadel in Desert Springs und dem Ende
# von Akt 3 fährt man mit der Monatskarte noch in den Norden (23.12.2026: Ironwood „vermietet“ ohne Schnee).
_SCHRITTE = [
    ("Akt 1", {}),
    ("Akt 1 nach der Nadel", {"nadelMapleFalls": 1}),
    ("Akt 2 in Riverton", {"endeAkt1Gesehen": True, "nadelRiverton": 1}),
    ("Akt 2 nach Slicks Abschied", {"slickAbschiedGesehen": True}),
    ("Akt 2 nach der Nadel in Ironwood", {"nadelIronwood": 1}),
    ("Wintereinbruch und Akt 3", {"kaufGesehen": True, "einladungGesehen": True}),
    ("Akt 3 nach der Nadel in Desert Springs", {"nadelDesertSprings": 1}),
    ("Ende Akt 3", {"endeAkt3Gesehen": True}),
    ("Akt 4 und Finale", {"ausgangCapitalArenaFinale": "sieg"}),
    # Nach dem Abschied (Postgame): im Winter des Gerätekalenders liegt in Summit City Schnee
    # (Befund des Autors 17.12.2026, Schneeturnier; Variable saison aus regeln/saison.ts).
    # saison ist für alle Karten eines Stands gleich (Gerätekalender), daher Meilenstein, nicht Fall.
    ("Nach dem Abschied im Winter", {"abschiedGesehen": True, "saison": "winter"}),
    ("Nach dem Abschied, sonst", {"saison": ""}),
    ("Epilog im Herbst", {"epilogHerbst": True}),
]
STAENDE = [(name, dict(itertools.chain.from_iterable(s.items() for _, s in _SCHRITTE[: i + 1])))
           for i, (name, _) in enumerate(_SCHRITTE)]  # fmt: skip
MEILENSTEINE = set(STAENDE[-1][1])
TEXT = re.compile(r'"([^"]*)"')


def lade_szenen() -> dict[str, dict]:
    """Alle Szenen nach Dateiname (ohne .json)."""
    return {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted(SZENEN.glob("*.json"))}


def lade_orte() -> dict:
    """orte.json."""
    return json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))


def grundkarten(orte: dict) -> dict[str, str]:
    """Karte (z. B. ``wegIronwoodSilicon.glasbruecke``) → Dateiname ihrer Grundszene."""
    return {k["kennung"]: Path(k["datei"]).stem for o in orte["orte"] for k in o["karten"]}


def karteneintraege(orte: dict) -> dict[str, dict]:
    """Karte → ihr Eintrag in orte.json."""
    return {k["kennung"]: k for o in orte["orte"] for k in o["karten"]}


def _randnamen(szene: dict) -> set[str]:
    """Namen der Auslöser, die am Kartenrand liegen (Ausgang zu Fuß)."""
    zeilen = raster(szene)
    hoehe, breite = len(zeilen), len(zeilen[0])
    return {
        a["name"]
        for a in szene.get("ausloeser", [])
        if a["feld"][0] in (0, breite - 1) or a["feld"][1] in (0, hoehe - 1)
    }


def nachbarn(orte: dict, szenen: dict[str, dict]) -> set[tuple[str, str]]:
    """Paare von Außenkarten (sortiert), die über einen Ausgang am Kartenrand aneinanderstoßen.

    Ein Auslöser ohne ``karte`` gilt wie in der App auf jeder Karte des Orts, deren Szene ihn hat
    (Riverton → Kanalweg steht so in orte.json)."""
    grund, paare = grundkarten(orte), set()
    aussen = {k: s for k, d in grund.items() if (s := szenen.get(d)) and s.get("art") == "aussen"}
    for ort in orte["orte"]:
        eigene = [k["kennung"] for k in ort["karten"] if k["kennung"] in aussen]
        for a in ort.get("ausloeser", []):
            ziel = (a.get("ziel") or {}).get("karte")
            if a.get("art") != "uebergang" or ziel not in aussen:
                continue
            for karte in [a["karte"]] if a.get("karte") else eigene:
                if karte in aussen and karte != ziel and a["name"] in _randnamen(aussen[karte]):
                    paare.add(tuple(sorted((karte, ziel))))
    return paare


def _werte(name: str, bedingungen: list[str]) -> list:
    """Werte, die eine Nebenvariable in den Fällen annimmt: nicht gesetzt, gesetzt, genannte Texte."""
    texte = {t for b in bedingungen if name in b for t in TEXT.findall(b)}
    return [None, True, 1, *sorted(texte)]


def faelle(eintrag: dict) -> list[dict]:
    """Alle Belegungen der Nebenvariablen dieser Karte (je Stand kommen die Meilensteine dazu)."""
    bedingungen = [*eintrag.get("zustaende", {}), *eintrag.get("jahreszeit_zustaende", {})]
    neben = sorted({v for b in bedingungen for v in bedingungsvariablen(b)} - MEILENSTEINE)
    werte = [_werte(n, bedingungen) for n in neben]
    return [{n: w for n, w in zip(neben, kombi, strict=True) if w is not None}
            for kombi in itertools.product(*werte)]  # fmt: skip


def fassung(eintrag: dict, variablen: dict) -> str:
    """Szene (Dateiname ohne .json) der Fassung wie die App (oberwelt/kartenfassung.ts)."""
    passend = [d for b, d in eintrag.get("zustaende", {}).items() if erfuellt(b, variablen)]
    return Path(passend[-1] if passend else eintrag["datei"]).stem


def jahreszeit_vorgabe(eintrag: dict, variablen: dict) -> str | None:
    """Jahreszeit aus ``jahreszeit_zustaende`` (letzter passender Eintrag) oder None (keine Vorgabe)."""
    passend = [j for b, j in eintrag.get("jahreszeit_zustaende", {}).items() if erfuellt(b, variablen)]
    return passend[-1] if passend else None


def zeitpunkte(eintrag: dict, szenen: dict[str, dict]) -> list[tuple[str, str, str | None]]:
    """(Stand, Szene der Fassung, Jahreszeit) für jeden Stand und jede Belegung, ohne Doppel."""
    gesehen, liste = set(), []
    for stand, meilensteine in STAENDE:
        for neben in faelle(eintrag):
            variablen = {**neben, **meilensteine}
            szene = fassung(eintrag, variablen)
            zeit = jahreszeit_vorgabe(eintrag, variablen) or szenen.get(szene, {}).get("jahreszeit")
            if (stand, szene, zeit) not in gesehen:
                gesehen.add((stand, szene, zeit))
                liste.append((stand, szene, zeit))
    return liste


def alternativen(orte: dict | None = None, szenen: dict | None = None) -> dict[str, set[str]]:
    """Szene → Jahreszeiten, die ``jahreszeit_zustaende`` ihr zu einem Zeitpunkt gibt und die sie
    selbst nicht hat; kartenbild.py zeichnet dafür einen eigenen Hintergrund
    (``<kennung>-<zustand>.<jahreszeit>.png``, App: oberwelt/kartenjahreszeit.ts)."""
    orte, szenen = orte or lade_orte(), szenen or lade_szenen()
    ergebnis: dict[str, set[str]] = {}
    for eintrag in karteneintraege(orte).values():
        if "jahreszeit_zustaende" not in eintrag:
            continue
        for _, szene, zeit in zeitpunkte(eintrag, szenen):
            if zeit and zeit != szenen.get(szene, {}).get("jahreszeit"):
                ergebnis.setdefault(szene, set()).add(zeit)
    return ergebnis


def fuer_jahreszeit(szene: dict, zeit: str) -> dict:
    """Die Szene in der Jahreszeit ``zeit``, wie die App sie zeigt (oberwelt/kartenjahreszeit.ts,
    mitJahreszeit): Eigenschaft gesetzt, Blumen und Pilze fort, im Schnee auch Pfützen (winter.py).
    Beispiel: Kanalweg in ``winter`` → ohne Wildblumen am Ufer; kartenbild.py zeichnet sie."""
    fremd = ([BLUEHT] if zeit != "herbst" else []) + ([PFUETZE] if zeit == "winter" else [])
    objekte = [o for o in szene.get("objekte", []) if not any(r.search(o.get("moebel", "")) for r in fremd)]
    winter = zeit in ("winter", "winter_mild")

    def ruht(b: dict) -> bool:  # Sommertier im Winter (winter.SOMMERTIER, App: kartenjahreszeit.ts)
        return winter and b.get("typ") == "tier" and bool(SOMMERTIER.search(b.get("name", "")))

    belebung = [b for b in szene.get("belebung", []) if not ruht(b)]
    return {**szene, "jahreszeit": zeit, "objekte": objekte, "belebung": belebung}


def zeichne_jahreszeiten(szene: dict, privat: Path, vorschauordner: Path, name: str) -> None:
    """Hintergründe je Jahreszeit nach dem Stand: ``<name>.<jahreszeit>.png`` ins private Paket
    (spiel/grafik/karten), Vorschau daneben; die App lädt sie mit oberwelt/kartenjahreszeit.ts.
    Aufruf aus kartenbild.py nach dem Hintergrund der Szene (braucht Pillow und das Paket)."""
    from pipeline.abenteuer.kartenbild import zeichne

    for zeit in sorted(alternativen().get(Path(szene["datei"]).stem, ())):
        grund, bild, _ = zeichne(fuer_jahreszeit(szene, zeit), privat)
        grund.convert("RGB").save(privat / "spiel" / "grafik" / "karten" / f"{name}.{zeit}.png")
        bild.convert("RGB").save(vorschauordner / f"{name}.{zeit}.png")
        print(f"{name}.{zeit}: Hintergrund und Vorschau gezeichnet")


def _ortsbefunde(karte: str, name: str, zeit: str | None) -> list[str]:
    """Regeln 1 und 2 für eine Fassung zu einem Zeitpunkt."""
    ort, befunde = karte.split(".")[0], []
    if karte in PFLICHT and zeit != PFLICHT[karte]:
        befunde.append(f"{name}: Jahreszeit {zeit!r}, entschieden ist {PFLICHT[karte]!r} (RO53.5)")
    if zeit == "winter" and ort not in SCHNEE_ORTE:
        befunde.append(f"{name}: Schnee, aber {ort} liegt nicht im Norden oder in den Bergen")
    if zeit == "winter_mild" and ort not in SUED_ORTE and karte not in UEBERGANG_MILD:
        befunde.append(f"{name}: Winter ohne Schnee, aber {ort} liegt nicht im Süden von Akt 3")
    if zeit == "herbst" and ort not in HERBST_ORTE:
        befunde.append(f"{name}: Herbst, aber {ort} gehört nicht zum Epilog in Maple Falls")
    return befunde


def pruefe() -> list[str]:
    """Alle Befunde, je Zeile „Szene: Befund“ oder „Stand: Karte grenzt an …“."""
    orte, szenen, befunde = lade_orte(), lade_szenen(), []
    eintraege = karteneintraege(orte)
    zeiten = {k: zeitpunkte(e, szenen) for k, e in eintraege.items()
              if szenen.get(Path(e["datei"]).stem, {}).get("art") == "aussen"}  # fmt: skip
    for karte, liste in zeiten.items():
        for _, szene, zeit in liste:
            befunde += [b for b in _ortsbefunde(karte, szene, zeit) if b not in befunde]
    for a, b in sorted(nachbarn(orte, szenen)):
        for stand, _ in STAENDE:
            links = {(s, z) for st, s, z in zeiten[a] if st == stand}
            rechts = {(s, z) for st, s, z in zeiten[b] if st == stand}
            sprung = [(x, y) for x in links for y in rechts if {x[1], y[1]} in GEGENSAETZE]
            if sprung and (a, b) not in AUSNAHMEN:
                # Jahreszeit None (Sommer) sortiert wie ein Text, damit der erste Sprung fest ist.
                (sa, za), (sb, zb) = min(sprung, key=lambda p: (p[0][0], str(p[0][1]), p[1][0], str(p[1][1])))
                links_, rechts_ = f"{a} ({sa}, {za or 'keine'})", f"{b} ({sb}, {zb or 'keine'})"
                anders = "Herbst" if "herbst" in (za, zb) else "Sommer"
                befunde.append(f"{stand}: {links_} grenzt an {rechts_}, Schnee neben {anders} (Sprung)")
    return befunde


def erwartete_bilder(orte: dict | None = None, szenen: dict | None = None) -> dict[str, list[str]]:
    """Dateiname des Hintergrunds → Stände der Geschichte, in denen die App ihn lädt (alle Karten).

    Beispiel: „riverton.aussen-tische-kaputt.winter.png“ → [„Wintereinbruch und Akt 3“]."""
    orte, szenen = orte or lade_orte(), szenen or lade_szenen()
    ergebnis: dict[str, list[str]] = {}
    for eintrag in karteneintraege(orte).values():
        for stand, name, zeit in zeitpunkte(eintrag, szenen):
            endung = "" if zeit == szenen[name].get("jahreszeit") else f".{zeit}"
            staende = ergebnis.setdefault(f"{bildname(szenen[name])[0]}{endung}.png", [])
            if stand not in staende:
                staende.append(stand)
    return ergebnis


def fehlende_bilder(privat: Path) -> list[str]:
    """Hintergründe, die im Paket fehlen, je mit den Ständen: Dort zeigte das Spiel keinen Boden."""
    ordner = privat / "spiel" / "grafik" / "karten"
    fehlt = {d: st for d, st in erwartete_bilder().items() if not (ordner / d).exists()}
    return [f"{d} fehlt: {', '.join(st)}" for d, st in fehlt.items()]


def main() -> int:
    """Befunde drucken; mit ``--alternativen`` die Hintergründe, die kartenbild.py dazu zeichnet,
    mit ``--bilder`` die fehlenden Hintergründe (braucht SVGA_PRIVAT)."""
    if "--alternativen" in sys.argv[1:]:
        for szene, zeiten in sorted(alternativen().items()):
            print(f"{szene}: {', '.join(sorted(zeiten))}")
        return 0
    if "--bilder" in sys.argv[1:]:
        fehlend = fehlende_bilder(Path(os.environ["SVGA_PRIVAT"]))
        print("\n".join([*fehlend, f"{len(erwartete_bilder())} Bilder erwartet, {len(fehlend)} fehlen"]))
        return 1 if fehlend else 0
    befunde = pruefe()
    for b in befunde:
        print(b)
    print(f"{len(befunde)} Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
