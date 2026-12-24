"""Fußpunkte des Helden mit Nachschlagen nach Reihen (für die Z-Prüfung konturkollision_tiefe.py).

Abhängigkeiten: nur die Standardbibliothek.
"""

from bisect import bisect_left
from collections.abc import Iterable


class Stellen(list):
    """Fußpunkte einer Szene mit Nachschlagen nach Reihen: Je Bild zählen nur die Punkte darin, nicht
    alle der Karte (24.12.2026; vorher ging jedes Bild sämtliche Punkte durch)."""

    def __init__(self, punkte: Iterable) -> None:
        super().__init__(sorted(punkte, key=lambda p: (p[1], p[0])))
        self._reihen: dict[float, list] = {}
        for x, y in self:
            self._reihen.setdefault(y, []).append(x)
        self._ys = list(self._reihen)

    def innen(self, r: tuple) -> list:
        """Die Punkte im Rechteck (x0, y0, x1, y1), Reihe für Reihe."""
        treffer = []
        for y in self._ys[bisect_left(self._ys, r[1]) : bisect_left(self._ys, r[3])]:
            xs = self._reihen[y]
            treffer += [(x, y) for x in xs[bisect_left(xs, r[0]) : bisect_left(xs, r[2])]]
        return treffer
