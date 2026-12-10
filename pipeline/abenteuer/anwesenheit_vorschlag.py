"""Abhilfe je Fund der Anwesenheitsprüfung für den Bericht (anwesenheit.py).

Warum: ausgelagert, damit anwesenheit.py unter 400 Zeilen bleibt (Regel 4, 10.12.2026). Die
Entscheidung bleibt beim Menschen; der Vorschlag nennt nur den üblichen Weg.
"""

from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from pipeline.abenteuer.anwesenheit import Fund


# Wer mit {held} reist (Juno ab Akt 1, Mama auf der Reise in Akt 3 und 4).
MITREISENDE = frozenset({"juno", "mutter"})


def vorschlag(fund: Fund) -> str:
    """Abhilfe je Fund für den Bericht (die Entscheidung bleibt beim Menschen).

    Beispiel: Juno spricht auf einem Weg → Begleiter setzen; eine Ankunft am Übergang → Eingang der
    Zielkarte (wie Cedar Creek am 25.11.2026); ein fremder Ort → die Szene dorthin verlegen.
    """
    knoten = fund.stelle.split(".")[-1]
    if fund.wer in MITREISENDE and fund.pruefung != "ort":
        return (
            "Begleiter für diesen Ort in orte.json (Feld begleiter, mit Bedingung) oder die Figur hinführen"
        )
    if "ankunft" in knoten:
        return "Ankunft beim Betreten der Zielkarte spielen (Eingang der Karte), nicht am Übergang"
    if fund.pruefung == "ort":
        return f"Szene ins {fund.wer} verlegen (reise und Eingang dort) oder die Ortsangabe anpassen"
    if fund.pruefung == "genannt":
        return "Figur mit Bedingung auf die Karte setzen oder den Satz so fassen, dass sie woanders ist"
    return "Figur mit Bedingung auf die Karte setzen (Szene, orte.json) oder als gehörte Stimme erzählen"
