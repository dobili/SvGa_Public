"""Tests der gleich guten Fortsetzungen in Taktikaufgaben (pipeline/trainer/taktik_linien.py)."""

import json

import chess
import pytest

from pipeline.trainer.daten import TRAINERORDNER
from pipeline.trainer.taktik_linien import GLEICH_GUTE_LINIEN, weitere_linien

FEN_7_50 = "3r1rk1/pp4pp/2n5/3q4/8/1P6/P1Q1BPPP/R3R1K1 w - - 0 1"
LOESUNG_7_50 = ["Bc4", "Qxc4", "Qxc4+"]


def test_abb_7_50_nimmt_auch_bxc4():
    assert weitere_linien("7.50", chess.Board(FEN_7_50), LOESUNG_7_50) == [["Bc4", "Qxc4", "bxc4"]]
    assert weitere_linien("7.6", chess.Board(FEN_7_50), LOESUNG_7_50) == []
    assert weitere_linien(None, chess.Board(FEN_7_50), LOESUNG_7_50) == []


def test_unpassende_linie_ist_ein_fehler():
    """Ändert das Buch die Zugfolge, soll der Erzeuger anhalten statt Falsches zu schreiben."""
    with pytest.raises(ValueError):
        weitere_linien("7.50", chess.Board(), LOESUNG_7_50)
    with pytest.raises(ValueError):
        weitere_linien("7.50", chess.Board(FEN_7_50), ["Bf3", "Qd7"])


def test_daten_tragen_die_linien_der_tabelle():
    """Die eingecheckte Datei stimmt mit der Tabelle überein; jede Linie ist spielbar."""
    aufgaben = json.loads((TRAINERORDNER / "taktik.json").read_text(encoding="utf-8"))["aufgaben"]
    mit_linien = {a["herkunft"].get("abbildung"): a for a in aufgaben if "weitereLinien" in a}
    assert set(mit_linien) == set(GLEICH_GUTE_LINIEN)
    for abbildung, aufgabe in mit_linien.items():
        brett = chess.Board(aufgabe["fen"])
        assert aufgabe["weitereLinien"] == weitere_linien(abbildung, brett, aufgabe["loesung"])
