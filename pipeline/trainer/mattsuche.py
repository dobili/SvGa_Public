"""Erzwungenes Matt in wenigen Zügen, ohne Engine (einfache, vollständige Suche mit python-chess).

Wozu diese Datei da ist:
    Die Engine meldet bei begrenzter Tiefe nicht immer das kürzeste Matt: Zu Abb. 8.57
    (k7/1R6/2K5/8/8/8/8/8, Weiß am Zug) nannte sie „Matt in 4“, es geht in drei Zügen
    (1. Tb6 Ka7 2. Kc7 Ka8 3. Ta6#), und die Bildunterschrift nennt drei (Prüfrunde vom
    24.12.2026). Die Erzeuger der Abbildungsziele und der Endspielaufgaben prüfen deshalb jede
    gemeldete Mattzahl hier nach. Die Tests nutzen dieselbe Suche als Dauertest (keine
    Strukturaufgabe mit Matt in zwei).

    Die Suche ist vollständig, aber begrenzt: höchstens ``KNOTEN_HOECHSTENS`` Stellungen je
    Frage. Reicht das nicht, bleibt die Zahl der Engine stehen.
"""

from __future__ import annotations

import chess

# Mehr Stellungen untersucht eine Frage nicht (einige Sekunden); dann gilt die Zahl der Engine.
KNOTEN_HOECHSTENS = 400_000
# Längere gemeldete Matts prüft die Suche nicht nach (zu viele Stellungen); die App nennt als
# Ziel ohnehin nur „Setze matt in N“ bis fünf Züge (abbildungsziele.py: MATT_BIS).
NACHPRUEFEN_BIS = 5


class _Zaehler:
    """Zählt die besuchten Stellungen einer Frage und bricht bei der Grenze ab."""

    def __init__(self, grenze: int) -> None:
        self.rest = grenze

    def zaehle(self) -> None:
        self.rest -= 1
        if self.rest < 0:
            raise TimeoutError("Mattsuche: Knotengrenze erreicht")


def _matt(brett: chess.Board, zuege: int, zaehler: _Zaehler) -> bool:
    """Im letzten Zug zählen nur Schachgebote (ein Matt ist immer ein Schach)."""
    for zug in list(brett.legal_moves):
        schach = brett.gives_check(zug)
        if zuege == 1 and not schach:
            continue
        zaehler.zaehle()
        brett.push(zug)
        try:
            if schach and brett.is_checkmate():
                return True
            antworten = list(brett.legal_moves)
            if (
                zuege > 1
                and antworten
                and all(_nach_antwort(brett, a, zuege - 1, zaehler) for a in antworten)
            ):
                return True
        finally:
            brett.pop()
    return False


def _nach_antwort(brett: chess.Board, antwort: chess.Move, zuege: int, zaehler: _Zaehler) -> bool:
    brett.push(antwort)
    try:
        return _matt(brett, zuege, zaehler)
    finally:
        brett.pop()


def setzt_matt(brett: chess.Board, zuege: int, knoten: int = KNOTEN_HOECHSTENS) -> bool:
    """Setzt die Seite am Zug in höchstens ``zuege`` Zügen erzwungen matt?

    Eingaben: Stellung, Zahl der eigenen Züge, Knotengrenze. Ausgabe: True oder False.
    Beispiel: Abb. 11.19 (Weiß am Zug) → True für zwei Züge. Sonderfall: Ist die Grenze
    erreicht, fliegt ``TimeoutError`` (keine Antwort ist besser als eine falsche).
    """
    return _matt(brett.copy(), zuege, _Zaehler(knoten))


def kuerzestes_matt(brett: chess.Board, gemeldet: int, knoten: int = KNOTEN_HOECHSTENS) -> int:
    """Die kleinste Zahl von Zügen bis zum Matt, höchstens die von der Engine gemeldete.

    Warum: siehe Dateikopf (Abb. 8.57: gemeldet 4, tatsächlich 3). Eingaben: Stellung mit der
    mattsetzenden Seite am Zug, gemeldete Zahl. Ausgabe: die kürzere Zahl, wenn die Suche ein
    kürzeres Matt beweist, sonst ``gemeldet`` (auch wenn die Knotengrenze erreicht ist oder die
    gemeldete Zahl über ``NACHPRUEFEN_BIS`` liegt).
    """
    if gemeldet > NACHPRUEFEN_BIS:
        return gemeldet
    for zuege in range(1, gemeldet):
        try:
            if setzt_matt(brett, zuege, knoten):
                return zuege
        except TimeoutError:
            return gemeldet
    return gemeldet
