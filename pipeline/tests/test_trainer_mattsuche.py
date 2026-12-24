"""Tests der Mattsuche ohne Engine und der Mattzahlen in den Trainerdaten (Prüfrunde vom 24.12.2026).

Warum: Zu Abb. 8.57 nannten Abbildungsziel und Endspielaufgabe „Matt in 4“, es geht in drei
Zügen. Die Erzeuger prüfen gemeldete Mattzahlen jetzt nach; dieser Test hält die Daten fest.
"""

import json

import chess
import pytest

from pipeline.trainer.daten import TRAINERORDNER
from pipeline.trainer.endspiel import GRUNDSTUFE, NICHT_EINZIG
from pipeline.trainer.mattsuche import NACHPRUEFEN_BIS, kuerzestes_matt, setzt_matt

TURMMATT_8_57 = "k7/1R6/2K5/8/8/8/8/8 w - - 0 1"
KLEINE_GRENZE = 5


def _lies(name: str) -> dict:
    return json.loads((TRAINERORDNER / name).read_text(encoding="utf-8"))


def test_abb_8_57_ist_matt_in_drei():
    brett = chess.Board(TURMMATT_8_57)
    assert not setzt_matt(brett, 2)
    assert setzt_matt(brett, 3)
    assert kuerzestes_matt(brett, 4) == 3
    assert kuerzestes_matt(brett, 3) == 3


def test_grenzen_lassen_die_gemeldete_zahl_stehen():
    brett = chess.Board(TURMMATT_8_57)
    assert kuerzestes_matt(brett, NACHPRUEFEN_BIS + 1) == NACHPRUEFEN_BIS + 1
    assert kuerzestes_matt(brett, 4, knoten=KLEINE_GRENZE) == 4
    with pytest.raises(TimeoutError):
        setzt_matt(brett, 3, knoten=KLEINE_GRENZE)


def test_mattziele_der_abbildungen_sind_die_kuerzesten():
    for ziel in _lies("abbildungsziele.json")["ziele"]:
        if ziel["ziel"] == "matt":
            brett = chess.Board(ziel["fen"])
            assert kuerzestes_matt(brett, ziel["mattIn"]) == ziel["mattIn"], ziel["abbildung"]


def test_mattzahlen_der_endspielaufgaben_sind_die_kuerzesten():
    for aufgabe in _lies("endspiel.json")["aufgaben"]:
        brett = chess.Board(aufgabe["fen"])
        matt = aufgabe["pruefung"]["mattIn"]
        if matt and (brett.turn == chess.WHITE) == (aufgabe["leser"] == "w"):
            assert kuerzestes_matt(brett, matt) == matt, aufgabe["id"]


def test_abb_9_26_hat_keinen_einzigen_zug():
    """Neben Txb8+ gewinnt auch Tb5: Die Aufgabe ist nicht „einziger Zug“ und nicht eine Stufe schwerer."""
    assert "9.26" in NICHT_EINZIG
    aufgabe = next(a for a in _lies("endspiel.json")["aufgaben"] if a["id"] == "endspiel-b-9.26")
    assert aufgabe["pruefung"]["einzigerZug"] is False
    assert aufgabe["schwierigkeit"] == GRUNDSTUFE["turmendspiel"]
