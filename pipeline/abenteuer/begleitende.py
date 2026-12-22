"""Feste Begleitung in Akt 1: Gilt sie in dieser Ink-Zeile noch?

Warum: anwesenheit.BEGLEITUNG nennt Juno als Begleiterin für Weg und Cedar Creek in Akt 1. Die App lässt
sie aber nur folgen, solange die Dialogvariable ``begleiter`` sie nennt: maple-falls-park.ink setzt sie,
riverton-aussen.ink (``ankunft``) leert sie (bis 22.12.2026
schon cedar-creek-aussen.ink am Ende von Akt 1). Knoten, die erst danach laufen
(Bedingung mit ``endeAkt1Gesehen`` oder ``aufbruchRivertonGesehen`` im Knoten), zeigen Juno nicht mehr
als Begleiterin. Befund des Autors 8.12.2026: Juno spricht auf der Holzbrücke in Cedar Creek (Knoten
``zedernwald``) und ist nicht im Bild; anwesenheit.py und sichtbarkeit.py nahmen sie als Begleiterin aus.

Abhängigkeiten: figurenort.DATEN, Standardbibliothek.
"""

from functools import cache
from pathlib import Path

from pipeline.abenteuer.figurenort import DATEN

NACH_AKT1 = ("endeAkt1Gesehen", "aufbruchRivertonGesehen")


@cache
def _zeilen(pfad: Path) -> tuple[str, ...]:
    return tuple(pfad.read_text(encoding="utf-8").splitlines()) if pfad.exists() else ()


def nach_akt1(datei: str, nummer: int, daten: Path = DATEN) -> bool:
    """Steht Zeile ``nummer`` (1-basiert) in einem Knoten, dessen Text vor ihr das Ende von Akt 1 prüft?

    Beispiel: cedar-creek-aussen.ink, Knoten zedernwald („- not endeAkt1Gesehen: … -> END“), Zeile 574 → True.
    """
    zeilen = _zeilen(daten / "dialoge" / "de" / f"{datei}.ink")[:nummer]
    kopf = max((i for i, z in enumerate(zeilen) if z.startswith("===")), default=0)
    return any(v in z for z in zeilen[kopf:] for v in NACH_AKT1)


def feste_begleitung(begleitung: dict[str, frozenset[str]], ort: str, datei: str, nummer: int) -> set[str]:
    """Die feste Begleitung des Orts, die in dieser Zeile noch folgt (leer nach dem Ende von Akt 1)."""
    mit = {name for name, orte in begleitung.items() if ort in orte}
    return set() if mit and nach_akt1(datei, nummer) else mit
