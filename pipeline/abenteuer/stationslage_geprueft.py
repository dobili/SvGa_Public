"""Geprüfte Ausnahmen der Stationsprüfung (stationslage.py): (Karte, Feld, Art) → Grund.

Nur mit Grund eintragen, wenn die Lage im Spiel richtig aussieht (Foto) und die Rechnung irrt.
"""

GEPRUEFT: dict[tuple[str, tuple[int, int], str], str] = {}
