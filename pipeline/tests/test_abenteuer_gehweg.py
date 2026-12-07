"""Dauertest der Gehweg-Momente (pipeline/abenteuer/gehweg.py, Spieltest P7, 7.12.2026).

Warum: Das Prüfwerkzeug app/src/abenteuer/oberwelt/gehweg.karten.test.ts rechnet jeden ``#gehe``-Moment
der Dialoge mit der Wegfindung der App auf den echten Karten durch (Befunde haengt, umweg, flackert,
durch_moebel, ueberlappt). Die Momente liest es aus gehmomente.json; ändert sich ein Dialog oder eine
Karte, muss die Datei neu erzeugt werden, sonst prüft der Vitest-Dauertest einen alten Stand.
"""

import json

from pipeline.abenteuer import gehweg


def test_momente_passen_zu_den_dialogen():
    """gehmomente.json ist so, wie gehweg.py sie aus den Dialogen erzeugt."""
    erwartet = json.loads(gehweg.als_text(gehweg.alle_momente()))
    vorhanden = json.loads(gehweg.ZIEL.read_text(encoding="utf-8"))
    assert vorhanden == erwartet, "veraltet: python -m pipeline.abenteuer.gehweg"


def test_jede_zeile_mit_gehe_hat_momente():
    """Fast jede Zeile mit ``#gehe`` kommt vor (fehlen dürfen nur Erinnerungen und Unerreichbares)."""
    momente = json.loads(gehweg.ZIEL.read_text(encoding="utf-8"))["momente"]
    zeilen = {(m["datei"], m["zeile"]) for m in momente}
    assert len(zeilen) >= 95
    assert {"cedar-creek-aussen", "maple-falls-clubraum"} <= {d for d, _ in zeilen}
