"""Eingänge der Quests lösen beim Hineingehen aus, nicht nur über „Ansehen“.

Warum (Befund des Autors, 25.12.2026, Silicon Bay): Laut Geschichte soll der Held im Hotel schlafen.
Er lief in die Tür, und nichts geschah; der Auslöser lag eine Reihe vor der Türnische und wartete auf
den Aktionsknopf. Wer auf eine Tür zugeht, will hinein. Seitdem trägt der Auslöser in ``orte.json``
``hinein`` (Bedingung, unter der es etwas zu erzählen gibt), und die Szene markiert die Felder an der
Schwelle mit ``eigenschaften.hinein`` (Richtung in die Tür; App: ``oberwelt/ausloeserebene.ts``).

Geprüft wird jeder Schritt und jeder Beginn aller Quests, der über einen Auslöser der Art
``gegenstand`` oder ``dialog`` weitergeht: das genannte Ziel, das Ort-Ereignis, oder ein Dialog, der
von seinem Knoten aus das Ereignis des Schritts erreicht (auch über mehrere Umleitungen).
- ``ohne_hinein``: Am Auslöser zeigt das Bild einen Eingang (Tür, Tor, Treppe, Gebäude, siehe
  ``uebergangssicht.ziele_bei``), aber er beginnt weder beim Hineingehen (``hinein``) noch im
  Vorbeigehen (``vorbei``).
- ``ohne_feld``: Der Auslöser hat ``hinein``, eine Szene mit ihm aber kein markiertes Feld (oder
  umgekehrt ein markiertes Feld ohne ``hinein`` in ``orte.json``).
- ``kein_eingang``: Von einem markierten Feld geht es in der Richtung frei weiter, und die Reihe
  dahinter ist nicht markiert als Treppe (``TREPPEN``); im Vorbeigehen löste er dann aus.
- ``flaeche`` (Befund des Autors 25.12.2026, Werkbank Port Delacroix): Ein Ding, an dem ein Schritt
  weitergeht, liegt auf einem Möbel, und an dessen Vorderseite gibt es ein Feld, das weiter als
  ``DINGWEITE`` vom nächsten Auslöserfeld entfernt ist. In dieser Weite beginnt das Ding des
  laufenden Schritts von selbst (App: ``oberwelt/dingziel.ts``).
Ausnahmen stehen mit Grund in ``GEPRUEFT``.

Rolle im Gesamtbild: Dauertest ``pipeline/tests/test_abenteuer_eingangslauf.py`` („0 Befunde“).
Aufruf: ``python -m pipeline.abenteuer.eingangslauf [--alle]`` (mit ``--alle`` auch die Ausnahmen).
"""

import json
import re
import sys
from collections.abc import Iterator

from pipeline.abenteuer.durchlass import gesperrte_zellen
from pipeline.abenteuer.kartenbau import INHALTE
from pipeline.abenteuer.kollisionfein import Z
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.uebergangssicht import ist_verkehrsziel, objektfelder, ziele_bei

Befund = tuple[str, str, str]  # Karte:Auslöser, Art, Angabe
RICHTUNGEN = {"oben": (0, -1), "unten": (0, 1), "links": (-1, 0), "rechts": (1, 0)}
KNOTEN = re.compile(r"^=+\s*(?:function\s+)?(\w+)", re.M)
UMLEITUNG = re.compile(r"->\s*(\w+)")

DINGWEITE = 2  # wie in app/src/abenteuer/oberwelt/dingziel.ts
AUSNEHMBAR = ("ohne_hinein", "flaeche")  # nur diese Befunde nimmt GEPRUEFT aus
KEIN_MOEBEL = frozenset({"gebaeude", "haus", "gebaeude_teil", "gleis"})

# Treppen, auf denen es weitergeht: Der Auslöser liegt mitten auf den Stufen, beim Gehen darüber
# beginnt er. „Karte:Auslöser“ → Grund.
TREPPEN: dict[str, str] = {
    "capitalArena.aussen:treppe": "Freitreppe der Arena, ganze Breite; der Abschied gehört auf die Stufen",
}

# „Karte:Auslöser“ → Grund, warum er nicht beim Hineingehen beginnt.
GEPRUEFT: dict[str, str] = {
    "capitalArena.innenstadt:kreide5": "Kreidebild auf dem Pflaster neben dem Rollgitter, das man ansieht",
    "erinnerungLondon.kaffeehaus:schachtisch": "Schachtisch im Raum; die Fußmatte gehört zur Tür daneben",
    "ghostTown.aussen:sternenhimmel": "Blick in den Himmel, freier Platz zwischen den Häusern",
    "lockport.aussen:henriksBoot": "Ruderboot am Ufer, der Schuppen steht nur daneben",
    "lockport.aussen:tafelSchleuse": "Tafel mit Imogen davor, das grüne Haus steht nur dahinter",
    "pelikaninsel.dorf:leuchtfeuer": "Das Leuchtfeuer selbst, kein Haus zum Hineingehen",
    "portDelacroix.musikhaus:schild": "Schild im Saal, liegt neben der Ausgangstür",
    "riverton.wohnwagen:dosentrophaeen": "Regal im Wohnwagen, die Innentür steht daneben",
    "wegDesertSummit.diner:ereignisFunkschach": "Funkgerät am Diner; hinein geht es durch die Tür daneben",
    "wegDesertSummit.diner:tafel": "Aushang am Diner; hinein geht es durch die Tür daneben",
    "wegPinewoodGhost.tankstelle:greifarm": "Automat im Raum; die Fußmatte gehört zur Ausgangstür",
    "wegSiliconDelacroix.faehre:tafel": "Tafel an der Wand des Deckhauses",
}


def _lies(name: str) -> dict:
    return json.loads((INHALTE / name).read_text(encoding="utf-8"))


def ausloeser_mit_dialog() -> dict[str, dict]:
    """„Karte:Name“ → Eintrag aus orte.json für alle Auslöser mit Dialog, die kein Übergang sind."""
    ergebnis: dict[str, dict] = {}
    for ort in _lies("orte.json")["orte"]:
        alle = [k["kennung"] for k in ort.get("karten", [])]
        for a in ort.get("ausloeser", []):
            if a.get("art") in ("gegenstand", "dialog") and a.get("dialog"):
                for karte in [a["karte"]] if a.get("karte") else alle:
                    ergebnis[f"{karte}:{a['name']}"] = a
    return ergebnis


def knotentexte(datei: str) -> dict[str, str]:
    """Knoten einer Ink-Datei → sein Text (ohne Kommentarzeilen)."""
    pfad = INHALTE / "dialoge" / "de" / f"{datei}.ink"
    if not pfad.exists():
        return {}
    text = re.sub(r"^\s*//.*$", "", pfad.read_text(encoding="utf-8"), flags=re.M)
    koepfe = list(KNOTEN.finditer(text))
    enden = [k.start() for k in koepfe[1:]] + [len(text)]
    return {k.group(1): text[k.end() : ende] for k, ende in zip(koepfe, enden, strict=True)}


def erreichte(dialog: str) -> tuple[set[str], str]:
    """Alle Knoten, die ein Dialog über Umleitungen erreicht, und ihr gemeinsamer Text.

    Beispiel: „silicon-bay-aussen.hotel“ → {hotel, hotel_nacht, …} je als „datei.knoten“.
    """
    datei, _, start = dialog.partition(".")
    texte = knotentexte(datei)
    offen, gesehen = [start], set()
    while offen:
        k = offen.pop()
        if k in gesehen or k not in texte:
            continue
        gesehen.add(k)
        offen += UMLEITUNG.findall(texte[k])
    return {f"{datei}.{k}" for k in gesehen}, "\n".join(texte[k] for k in sorted(gesehen))


def ereignisse(quests: list[dict]) -> Iterator[tuple[str, dict, dict]]:
    """Je Beginn und Schritt: Angabe („Quest Schritt 3“), Ereignis, Ziel."""
    for q in quests:
        if q.get("start"):
            yield f"{q['kennung']} Beginn", q["start"], {}
        for nr, schritt in enumerate(q["schritte"], start=1):
            yield f"{q['kennung']} Schritt {nr}", schritt["ereignis"], schritt.get("ziel") or {}


def questausloeser(alle: dict[str, dict], quests: list[dict]) -> dict[str, list[str]]:
    """„Karte:Name“ → die Questschritte, die über diesen Auslöser weitergehen."""
    erreicht = {s: erreichte(a["dialog"]) for s, a in alle.items()}
    ergebnis: dict[str, list[str]] = {}
    for angabe, ereignis, ziel in ereignisse(quests):
        for schluessel in alle:
            karte, name = schluessel.split(":")
            knoten, text = erreicht[schluessel]
            begegnung = ereignis.get("begegnung")
            if (
                (ziel.get("karte") == karte and ziel.get("objekt") == name)
                or (ereignis.get("karte") == karte and ereignis.get("ausloeser") == name)
                or ereignis.get("knoten") in knoten
                or (begegnung and f'"{begegnung}"' in text)
            ):
                ergebnis.setdefault(schluessel, []).append(angabe)
    return ergebnis


def szenen() -> Iterator[tuple[str, dict]]:
    """Alle Szenen (Dateiname ohne Endung, Inhalt)."""
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        yield pfad.stem, json.loads(pfad.read_text(encoding="utf-8"))


def eingangsbilder(szene: dict, name: str, bilder: list) -> set[str]:
    """Namen der Bilder am Auslöser, die einen Eingang zeigen (keine reinen Verkehrsmittel).

    Auch zwei Reihen über dem Auslöser: Das Haus mit Vorgarten in Port Delacroix hat die Treppe
    hinter dem Gehweg, auf dem der Auslöser liegt."""
    felder = [
        (a["feld"][0], a["feld"][1] - d) for a in szene["ausloeser"] if a["name"] == name for d in (0, 1)
    ]
    return {n for f in felder for n, a in ziele_bei(f, bilder) if not ist_verkehrsziel(n, a)}


def geht_weiter(zellen: set, feld: tuple[int, int], richtung: str) -> bool:
    """Ob die Kachel hinter dem Feld in dieser Richtung ganz frei ist (dann ist dort kein Eingang)."""
    dx, dy = RICHTUNGEN[richtung]
    x0, y0 = (feld[0] + dx) * Z, (feld[1] + dy) * Z
    return not any((x0 + i, y0 + j) in zellen for i in range(Z) for j in range(Z))


def pruefe_felder(datei: str, szene: dict, alle: dict[str, dict], moebel: dict) -> list[Befund]:
    """Befunde ``ohne_feld`` und ``kein_eingang`` einer Szene."""
    befunde: list[Befund] = []
    markiert: dict[str, list[tuple[tuple[int, int], str]]] = {}
    namen = {a["name"] for a in szene.get("ausloeser", [])}
    for a in szene.get("ausloeser", []):
        angabe = (a.get("eigenschaften") or {}).get("hinein")
        if angabe:
            markiert.setdefault(a["name"], []).append(((a["feld"][0], a["feld"][1]), angabe))
    for name in sorted(namen):
        schluessel = f"{szene['karte']}:{name}"
        soll = "hinein" in alle.get(schluessel, {})
        if soll != (name in markiert):
            grund = "kein Feld mit Eigenschaft hinein" if soll else "Feld markiert, orte.json ohne hinein"
            befunde.append((schluessel, "ohne_feld", f"{datei}: {grund}"))
    if not markiert:
        return befunde
    zellen, _ = gesperrte_zellen(szene, moebel)
    for name, felder in markiert.items():
        schluessel = f"{szene['karte']}:{name}"
        for feld, angabe in felder:
            offen = [r for r in angabe.split(",") if geht_weiter(zellen, feld, r)]
            if offen and schluessel not in TREPPEN:
                wo = f"{feld[0]},{feld[1]} nach {', '.join(offen)}"
                befunde.append((schluessel, "kein_eingang", f"{datei}: {wo} geht es frei weiter"))
    return befunde


def ferne_felder(szene: dict, name: str, bilder: list, zellen: set) -> list[tuple[int, int]]:
    """Freie Felder an der Vorderseite des Möbels unter dem Auslöser, die zu weit von ihm liegen.

    Beispiel: Kartons im Archiv von Cedar Creek über sechs Felder, Auslöser nur auf den linken drei
    → das rechte Ende. Ohne Möbel auf dem Feld des Auslösers (Kreide am Boden) → []."""
    felder = [(a["feld"][0], a["feld"][1]) for a in szene["ausloeser"] if a["name"] == name]
    fern = set()
    for _, angabe, bild in bilder:
        if not angabe.get("kollision") or angabe.get("art") in KEIN_MOEBEL or not bild & set(felder):
            continue
        unten = max(y for _, y in bild)
        vorn = {(x, unten + 1) for x, _ in bild if geht_weiter(zellen, (x, unten), "unten")}
        fern |= {f for f in vorn if all(max(abs(f[0] - x), abs(f[1] - y)) > DINGWEITE for x, y in felder)}
    return sorted(fern)


def alle_befunde() -> tuple[list[Befund], dict[str, list[str]]]:
    """Alle Befunde (auch geprüfte) und die Questschritte je Auslöser."""
    alle, moebel = ausloeser_mit_dialog(), lade_moebel()
    schritte = questausloeser(alle, _lies("quests.json")["quests"])
    befunde: dict[tuple[str, str], Befund] = {}
    for datei, szene in szenen():
        for b in pruefe_felder(datei, szene, alle, moebel):
            befunde.setdefault((b[0], b[2]), b)
        bilder = objektfelder(szene, moebel)
        zellen: set | None = None
        for name in sorted({a["name"] for a in szene.get("ausloeser", [])}):
            schluessel = f"{szene['karte']}:{name}"
            eintrag = alle.get(schluessel, {})
            if schluessel not in schritte or "hinein" in eintrag or "vorbei" in eintrag:
                continue
            zellen = gesperrte_zellen(szene, moebel)[0] if zellen is None else zellen
            fern = ferne_felder(szene, name, bilder, zellen)
            if fern:
                angabe = f"{datei}: {' '.join(f'{x},{y}' for x, y in fern)} ({schritte[schluessel][0]})"
                befunde.setdefault((schluessel, "flaeche"), (schluessel, "flaeche", angabe))
            gezeigt = eingangsbilder(szene, name, bilder)
            if gezeigt:
                angabe = f"{', '.join(sorted(gezeigt))} ({'; '.join(schritte[schluessel])})"
                befunde.setdefault((schluessel, "ohne_hinein"), (schluessel, "ohne_hinein", angabe))
    return sorted(befunde.values()), schritte


def befunde() -> list[Befund]:
    """Die offenen Befunde ohne die geprüften Ausnahmen."""
    return [b for b in alle_befunde()[0] if not (b[1] in AUSNEHMBAR and b[0] in GEPRUEFT)]


def veraltet() -> list[str]:
    """Ausnahmen, die kein Befund mehr sind (dann gehört der Eintrag gelöscht)."""
    gefunden = {b[0] for b in alle_befunde()[0] if b[1] in AUSNEHMBAR}
    return sorted(set(GEPRUEFT) - gefunden)


def main(argv: list[str]) -> int:
    """Druckt die Befunde; Rückgabe 1 bei offenen Befunden."""
    offen = befunde()
    for schluessel, art, angabe in alle_befunde()[0] if "--alle" in argv else offen:
        grund = f" [geprüft: {GEPRUEFT[schluessel]}]" if schluessel in GEPRUEFT else ""
        print(f"{schluessel} {art}: {angabe}{grund}")
    print(f"{len(offen)} Befunde")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
