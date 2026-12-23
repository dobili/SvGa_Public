"""Auslöser bleiben frei: Keine Figur steht auf einer Haltestelle, einer Tür oder einem Übergang.

Warum: Prüfung von Akt 2 (23.12.2026): Nach dem Weihnachts-Zeitraffer stand Mama in Ironwood auf dem
linken Halt. Der Held lief in sie hinein, und der Knopf zeigte „Sprechen“ statt des Busses.

Befunde (Auslöser sind Übergänge und die Dinge, an denen man abfährt, HALT):

- **szene**: Eine Figur oder ein fester Statist einer gebauten Karte steht auf dem Feld eines Auslösers.
- **ablauf**: Eine Station eines Tagesablaufs liegt dort.
- **ende**: Ein Gespräch, das an einer Haltestelle beginnt, holt eine Figur zum Helden (``#gehe:X>held``)
  und endet auf derselben Karte, ohne sie wieder wegzustellen (``#gehe`` oder ``#stelle``).

Ausnahmen mit Grund in GEPRUEFT. Dauertest: pipeline/tests/test_abenteuer_ausloeserfrei.py („0 Befunde“).
Aufruf: ``python -m pipeline.abenteuer.ausloeserfrei [--alle]``.
Abhängigkeiten: feldbelegung.py (stehende Figuren, Stationen), sichtbarkeit.py (Durchlauf der Dialoge).
"""

import json
import re
import sys
from collections import deque
from pathlib import Path

from pipeline.abenteuer import sichtbarkeit as sicht
from pipeline.abenteuer.feldbelegung import _objekte, stehende
from pipeline.abenteuer.figurenort import DATEN, _fluss, lade_orte
from pipeline.abenteuer.sichtbarkeit_karte import KACHEL, Feld, lade_karten

# Namen der Dinge, an denen man abfährt (orte.json, Auslöser ohne Übergang).
HALT = re.compile(r"^bus|haltestelle|fernbus|^zug|bahnsteig|fahrplan|anleger|^faehre|faehre$", re.I)

EINGESTIEGEN = (
    "Nach „Noch nicht“ (bus_silicon_bay_einsteigen) gilt abfahrtSiliconGesehen; mamaBus steht nur vorher auf "
    "der Karte (orte.json), sie baut sich nach dem Gespräch ohne Mama neu auf."
)

# Schlüssel „art:Karte@Auslöser:wer“ → Grund.
GEPRUEFT: dict[str, str] = {
    "ende:ironwood.aussen@busRiverton:mamaBus": EINGESTIEGEN,
    "ende:ironwood.aussen@busSiliconBay:mamaBus": EINGESTIEGEN,
}


def ausloeserfelder(objekte: list[dict], uebergaenge: set[str]) -> dict[Feld, str]:
    """Feld → Name des Übergangs oder der Haltestelle. Beispiel: busRiverton 2×1 → zwei Felder."""
    felder = {}
    for o in objekte:
        name = o.get("name", "")
        if o.get("type") != "ausloeser" or not (name in uebergaenge or HALT.search(name)):
            continue
        x, y = int(o["x"]) // KACHEL, int(o["y"]) // KACHEL
        for dx in range(max(1, round((o.get("width") or KACHEL) / KACHEL))):
            for dy in range(max(1, round((o.get("height") or KACHEL) / KACHEL))):
                felder[(x + dx, y + dy)] = name
    return felder


def feste_funde(daten: Path = DATEN) -> dict[str, str]:
    """Befunde „szene“ und „ablauf“: Schlüssel → Angabe."""
    ablaeufe = json.loads((daten / "tagesablaeufe.json").read_text(encoding="utf-8"))["figuren"]
    funde: dict[str, str] = {}
    for ort in lade_orte(daten):
        uebergaenge = {a["name"] for a in ort["ausloeser"] if a.get("ziel")}
        for karte in ort["karten"]:
            for datei in sorted({karte["datei"], *(karte.get("zustaende") or {}).values()}):
                objekte = _objekte(daten / datei)
                belegt = ausloeserfelder(objekte, uebergaenge)
                for feld, namen in stehende(objekte).items():
                    for wer in namen if feld in belegt else []:
                        schluessel = f"szene:{karte['kennung']}@{belegt[feld]}:{wer}"
                        funde.setdefault(schluessel, f"Feld {feld} in {Path(datei).name}")
                for person, ablauf in ablaeufe.items():
                    for block in ablauf.get("bloecke") or []:
                        feld = tuple(block.get("feld") or ())
                        if block.get("karte") == karte["kennung"] and feld in belegt:
                            schluessel = f"ablauf:{karte['kennung']}@{belegt[feld]}:{person}"
                            funde.setdefault(schluessel, f"Feld {feld} ab {block.get('von')} Uhr")
    return funde


def bleibt_beim_helden(zeilen: list[tuple[str, list[tuple[str, str]]]], karte: str) -> set[str]:
    """Wer nach diesen Zeilen (Text, Tags) noch beim Helden steht; leer nach ``reise(`` auf eine andere
    Karte (eine Reise auf dieselbe Karte stellt die Figuren nicht neu auf).

    Beispiel: „#gehe:mamaBus>held“, danach „#stelle:mamaBus>18,28“ → niemand.
    """
    dort: set[str] = set()
    for text, tags in zeilen:
        for name, wert in tags:
            for teil in wert.split(";") if name in ("gehe", "stelle") else []:
                wer, _, ziel = (s.strip() for s in teil.partition(">"))
                (dort.add if ziel.split(">")[0] == "held" else dort.discard)(wer)
        if "reise(" in text and f'reise("{karte}"' not in text:
            return set()
    return dort


def endfunde(daten: Path = DATEN) -> dict[str, str]:
    """Befund „ende“: Gespräche an Haltestellen, nach denen eine Figur beim Helden stehen bleibt."""
    _, einstiege = lade_karten(daten)
    funde: dict[str, str] = {}
    for e in sorted(set(einstiege), key=lambda e: (e.karte, e.dialog, e.name)):
        if e.art == "figur" or not HALT.search(e.name):
            continue
        datei, _, knoten = e.dialog.partition(".")
        fluss = _fluss(daten, datei)
        start = fluss.namen.get((knoten,)) if fluss else None
        if start is None:
            continue
        schlange = deque([(start, ())])
        besucht = set()
        while schlange:
            index, weg = schlange.popleft()
            zeile = fluss.zeilen[index]
            gelesen = sicht._zeile_lesen(zeile)
            weg = (*weg, (zeile.text, sicht._tags(gelesen[1]) if gelesen else []))
            dort = frozenset(bleibt_beim_helden(list(weg), e.karte))
            folger = sorted(fluss.nachfolger.get(index, ()))
            if not folger:
                for wer in dort:
                    funde.setdefault(f"ende:{e.karte}@{e.name}:{wer}", f"{datei}.{zeile.knoten}")
            for weiter in folger:
                if (weiter, dort) not in besucht:
                    besucht.add((weiter, dort))
                    schlange.append((weiter, weg))
    return funde


def alle(daten: Path = DATEN) -> dict[str, str]:
    """Alle Funde: Schlüssel → Angabe."""
    return {**feste_funde(daten), **endfunde(daten)}


def main(argumente: list[str] | None = None) -> int:
    """Druckt die Befunde (mit ``--alle`` auch die geprüften)."""
    argumente = sys.argv[1:] if argumente is None else argumente
    funde = alle()
    offen = {s for s in funde if s not in GEPRUEFT}
    for schluessel, angabe in sorted(funde.items()):
        if schluessel in offen or "--alle" in argumente:
            print(f"{'Befund  ' if schluessel in offen else 'geprüft '}{schluessel} {angabe}")
    print(f"{len(offen)} Befunde")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main())
