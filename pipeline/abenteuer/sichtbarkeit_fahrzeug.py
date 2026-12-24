"""Sichtbarkeit im Gespräch: Ein haltendes Fahrzeug verdeckt, wer dahinter steht.

Warum (Prüfrunde 24.12.2026): Beim Abschied in Ironwood fuhr der Fernbus schon mit der zweiten Zeile
vor. Er stand vor dem Gehsteig, und niemand sah, wie Mama den Helden an sich zieht. sichtbarkeit.py
kannte nur den Ausschnitt der Kamera, keine Fahrzeuge.

Was es tut: Von ``#fahrzeug:ROUTE>ankunft`` (oder ``>da``) bis zur Zeile nach ``>abfahrt`` steht das
Fahrzeug am ``halt`` seiner Route (Szenenfeld ``verkehr``). Wer in der Reihe direkt nördlich davon
steht, ist verdeckt; südlich davon steht man davor. Nur Halte auf waagrechten Strecken: Neben einem
senkrecht haltenden Zug steht niemand dahinter.
Rolle im Gesamtbild: Baustein von sichtbarkeit.py (Befund ``fahrzeug``). Abhängigkeiten: Szenen.
"""

import json
import re
from functools import lru_cache
from pathlib import Path

Feld = tuple[int, int]
SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
AUFTRAG = re.compile(r"#fahrzeug:(\w+)>(ankunft|da|abfahrt|fort)(?::([\w,]+))?")
# Halbe sichtbare Länge am Halt in Feldern (Ironwood gemessen: Der Fernbus deckt gut sieben Felder).
HALBE_LAENGE = {"fernbus": 4, "bus": 3, "auto": 2, "zug": 10}
# Ab diesem Anteil der möglichen Felder einer Figur gilt sie als verdeckt.
VERDECKT_AB = 0.5


def verdeckte_felder(route: dict) -> frozenset[Feld]:
    """Die Felder hinter dem haltenden Fahrzeug einer Route; leer ohne Halt auf waagrechter Strecke.

    Beispiel: Fernbus, Route (84,29)–(−4,29), Halt (13,29) → (9,28) bis (17,28).
    """
    halt = route.get("halt")
    punkte = route.get("route", [])
    waagrecht = halt and any(
        a[1] == b[1] == halt[1] and min(a[0], b[0]) <= halt[0] <= max(a[0], b[0])
        for a, b in zip(punkte, punkte[1:], strict=False)
    )
    if not waagrecht:
        return frozenset()
    halb = HALBE_LAENGE.get(route.get("art", "auto"), 2)
    return frozenset((x, halt[1] - 1) for x in range(halt[0] - halb, halt[0] + halb + 1))


@lru_cache(maxsize=1)
def routen(ordner: Path = SZENEN) -> dict[tuple[str, str], frozenset[Feld]]:
    """(Karte, Route) → verdeckte Felder, aus allen Fassungen aller Szenen."""
    ergebnis: dict[tuple[str, str], frozenset[Feld]] = {}
    for datei in sorted(ordner.glob("*.json")):
        szene = json.loads(datei.read_text(encoding="utf-8"))
        for route in szene.get("verkehr", []):
            if felder := verdeckte_felder(route):
                ergebnis[(szene["karte"], route["name"])] = felder
    return ergebnis


def nach_zeile(karte: str, marken: str, bisher: frozenset[Feld]) -> frozenset[Feld]:
    """Die verdeckten Felder nach dieser Zeile: Ankunft stellt das Fahrzeug hin, Abfahrt holt es weg.

    In der Zeile der Ankunft selbst fährt es noch vor; in der Zeile der Abfahrt steht es noch.
    """
    for route, was, _ in AUFTRAG.findall(marken):
        bisher = routen().get((karte, route), frozenset()) if was in ("ankunft", "da") else frozenset()
    return bisher


def einsteigende(marken: str) -> set[str]:
    """Wer mit dieser Zeile einsteigt (``>abfahrt:held,juno``): Das Einsteigen darf hinter dem Bus sein."""
    return {wer for _, _, leute in AUFTRAG.findall(marken) for wer in leute.split(",") if wer}


def verdeckt(felder: set[Feld], hinter: frozenset[Feld]) -> bool:
    """Steht die Figur in mindestens der Hälfte ihrer möglichen Felder hinter dem Fahrzeug?"""
    return bool(felder and hinter) and len(felder & hinter) >= VERDECKT_AB * len(felder)
