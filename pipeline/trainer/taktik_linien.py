"""Gleich gute Fortsetzungen in Taktikaufgaben aus dem Buch (Ergänzung zu taktik.py).

Wozu diese Datei da ist:
    ``akzeptiert`` nennt nur weitere erste Züge. Manchmal gibt es später in der Lösung einen
    zweiten Zug, der genauso gewinnt; der Trainer wertete ihn als Fehlversuch (Prüfrunde vom
    24.12.2026, nachgerechnet mit Stockfish 16 und 6 Millionen Knoten). Solche Fortsetzungen
    stehen hier als ganze Linien ab der Aufgabenstellung, je Abbildung, mit den Werten als Grund.
    Der Erzeuger schreibt sie als ``weitereLinien`` in die Aufgabe; die App nimmt jede Linie an.

    Maßstab wie bei ``akzeptiert``: Abstand zum Buchzug unter 0,3 Bauern, alle übrigen Züge klar
    darunter. Das Buch bleibt die Lösung, die der Trainer zeigt.
"""

from __future__ import annotations

import chess

# Abbildung → weitere Linien (englische Kurznotation ab der Aufgabenstellung).
GLEICH_GUTE_LINIEN: dict[str, list[list[str]]] = {
    # Abb. 7.50, nach 1. Lc4 Dxc4: 2. bxc4 (+5,9) gewinnt die Dame wie 2. Dxc4+ (+5,7).
    "7.50": [["Bc4", "Qxc4", "bxc4"]],
    # Abb. 7.8, nach 1. g5 Se4: 2. Sxe4 (+4,85) ist so gut wie 2. Dxe4 (+4,83).
    "7.8": [["g5", "Ne4", "Nxe4"]],
}


def weitere_linien(abbildung: str | None, brett: chess.Board, loesung: list[str]) -> list[list[str]]:
    """Die gleich guten Linien zu einer Abbildung, geprüft gegen Stellung und Lösung.

    Eingaben: Nummer der Abbildung, Aufgabenstellung, Lösung des Buches. Ausgabe: die Linien
    (leer ohne Eintrag). Beispiel: „7.50“ → [[„Bc4“, „Qxc4“, „bxc4“]].
    Sonderfälle: Eine Linie, die nicht spielbar ist, nicht mit dem Schlüsselzug der Lösung
    beginnt oder gar nicht von ihr abweicht, ist ein Fehler in der Tabelle und fliegt als
    ``ValueError`` (etwa, wenn das Buch die Zugfolge ändert).
    """
    linien = GLEICH_GUTE_LINIEN.get(abbildung or "", [])
    for linie in linien:
        probe = brett.copy()
        try:
            for san in linie:
                probe.push_san(san)
        except ValueError as fehler:
            raise ValueError(f"Abb. {abbildung}: Linie {linie} ist nicht spielbar ({fehler})") from fehler
        if linie[0] != loesung[0] or linie == loesung[: len(linie)]:
            raise ValueError(f"Abb. {abbildung}: Linie {linie} passt nicht zur Lösung {loesung}")
    return [list(linie) for linie in linien]
