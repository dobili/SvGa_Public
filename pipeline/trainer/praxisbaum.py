"""Der Zugbaum des Praxisbuchs (``app/public/daten/praxisbuch.json``) als Stellungen mit Häufigkeiten.

Wozu diese Datei da ist:
    Der Generator der Praxisfallen (falle_praxis.py) braucht für jede Stelle der Eröffnungen, wie
    oft Menschen einer Stärke welchen Zug spielen. Diese Zählungen liegen schon im Repository: das
    Praxisbuch aus einem Monat der Lichess-Datenbank (September 2026, CC0; Aufbau in
    pipeline/praxisbuch/baue.py und docs/ENTSCHEIDUNGEN.md, „Praxisbuch“, 0.2.128). Diese Datei
    liest den kompakten Baum (Liste [Elter, Zug], Daten je Index und Zelle) und fasst die Zellen
    der Zeitklassen je Band der ziehenden Seite zusammen.

Aufbau einer Zelle: Index = Zeitklasse × Zahl der Bänder + Band; Inhalt [Summe, Zug, Anzahl, …].
Die Summe zählt alle Antworten, auch die seltenen (unter 2 %), die nicht einzeln dastehen.
"""

from __future__ import annotations

from collections.abc import Iterator
from dataclasses import dataclass, field
from pathlib import Path

import chess

from pipeline.trainer.daten import HAUPTORDNER, lies_json

PRAXISBUCH = HAUPTORDNER / "app" / "public" / "daten" / "praxisbuch.json"


@dataclass
class Bandzaehlung:
    """Die Antworten der Spieler eines Bandes an einer Stelle: Summe und Anzahl je Zug (SAN)."""

    summe: int = 0
    zuege: dict[str, int] = field(default_factory=dict)

    def anteil(self, san: str) -> float:
        """Anteil eines Zuges an allen Antworten (0 bis 1); 0 ohne Antworten."""
        return self.zuege.get(san, 0) / self.summe if self.summe else 0.0


@dataclass(frozen=True)
class Stelle:
    """Eine Stelle des Baumes: die Zugfolge ab der Grundstellung und die Antworten je Band."""

    zugfolge: tuple[str, ...]
    baender: dict[int, Bandzaehlung]  # untere Grenze des Bandes (600, 800, …) → Zählung

    def brett(self) -> chess.Board:
        """Die Stellung nach der Zugfolge (Grundstellung, alle Züge englisch in SAN)."""
        brett = chess.Board()
        for san in self.zugfolge:
            brett.push_san(san)
        return brett


def _zugfolgen(folgen: list[list]) -> list[tuple[str, ...]]:
    """Index → Zugfolge. Die Eltern stehen immer vor ihren Kindern (baue.py, ``kompakt``)."""
    ergebnis: list[tuple[str, ...]] = [()]
    for elter, zug in folgen[1:]:
        ergebnis.append(ergebnis[elter] + (zug,))
    return ergebnis


def _baender_der_stelle(
    zellen: dict[str, list], baender: list[int], von: int, bis: int
) -> dict[int, Bandzaehlung]:
    """Fasst die Zeitklassen zusammen, nur Bänder mit von ≤ untere Grenze < bis."""
    ergebnis: dict[int, Bandzaehlung] = {}
    for zelle, flach in zellen.items():
        band = baender[int(zelle) % len(baender)]
        if not von <= band < bis:
            continue
        zaehlung = ergebnis.setdefault(band, Bandzaehlung())
        zaehlung.summe += flach[0]
        for i in range(1, len(flach), 2):
            zaehlung.zuege[flach[i]] = zaehlung.zuege.get(flach[i], 0) + flach[i + 1]
    return ergebnis


def stellen(von: int, bis: int, pfad: Path = PRAXISBUCH) -> Iterator[Stelle]:
    """Alle Stellen des Praxisbuchs mit Zählungen in den Bändern von ≤ Band < bis.

    Beispiel: ``stellen(600, 1600)`` liefert unter anderem die Stelle nach 1. e4 e5 2. Nf3 mit den
    Antworten der Schwarzspieler von 600 bis 1599 (Nc6, d6, …), je Band getrennt.
    Sonderfall: Stellen ohne Zählung in diesen Bändern fehlen.
    """
    buch = lies_json(pfad)
    folgen = _zugfolgen(buch["folgen"])
    for index, zellen in buch["daten"].items():
        baender = _baender_der_stelle(zellen, buch["baender"], von, bis)
        if baender:
            yield Stelle(folgen[int(index)], baender)


def quelle_des_praxisbuchs(pfad: Path = PRAXISBUCH) -> str:
    """Die Quellenangabe des Praxisbuchs (Monat der Lichess-Datenbank, Lizenz)."""
    return lies_json(pfad)["quelle"]
