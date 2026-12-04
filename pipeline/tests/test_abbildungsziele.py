"""Tests der Zielbestimmung für Abbildungen (pipeline/trainer/abbildungsziele.py) ohne Engine und Netz."""

import chess

from pipeline.trainer.abbildungsziele import ist_endspiel, remis_lohnt, ziel_aus_wert, ziel_mit_tablebase
from pipeline.trainer.engine import Zugwert

DAMENMATT = "8/4k3/2Q5/8/3K4/8/8/8 w - - 0 1"  # Abb. 8.4, Weiß am Zug
BAUER_GEGEN_KOENIG_SCHWARZ = "8/8/4k3/8/4P3/4K3/8/8 b - - 0 1"


def _wert(brett: chess.Board, wert: float, matt: int | None = None) -> Zugwert:
    zug = next(iter(brett.legal_moves))
    return Zugwert(zug, brett.san(zug), wert, matt, 18)


def test_matt_in_wenigen_zuegen_wird_mattziel():
    brett = chess.Board(DAMENMATT)
    assert ziel_aus_wert(brett, _wert(brett, 97.0, 3), 8, 0.0) == "matt"
    assert ziel_aus_wert(brett, _wert(brett, 94.0, 6), 8, 0.0) == "gewinn"


def test_unklar_und_verloren_fallen_weg():
    brett = chess.Board()
    assert ziel_aus_wert(brett, _wert(brett, 1.5), 2, 0.0) is None
    assert ziel_aus_wert(brett, _wert(brett, -4.0), 2, 0.0) is None
    # Ausgeglichen, aber kein Endspiel: kein „Halte Remis“.
    assert ziel_aus_wert(brett, _wert(brett, 0.1), 2, 0.0) is None


def test_remis_nur_fuer_die_seite_mit_weniger_material():
    schwarz = chess.Board(BAUER_GEGEN_KOENIG_SCHWARZ)
    assert ist_endspiel(schwarz, 2) and remis_lohnt(schwarz)
    assert ziel_aus_wert(schwarz, _wert(schwarz, 0.0), 8, 0.0) == "remis"
    weiss = chess.Board(BAUER_GEGEN_KOENIG_SCHWARZ.replace(" b ", " w "))
    assert not remis_lohnt(weiss)


def test_tablebase_entscheidet_bis_sieben_steine():
    brett = chess.Board(DAMENMATT)
    ziel = ziel_mit_tablebase("win", _wert(brett, 94.0, 6), brett)
    assert ziel is not None and ziel.ziel == "gewinn" and ziel.quelle == "tablebase"
    assert ziel_mit_tablebase("cursed-win", _wert(brett, 94.0), brett) is None
    assert ziel_mit_tablebase("loss", _wert(brett, -94.0), brett) is None
    schwarz = chess.Board(BAUER_GEGEN_KOENIG_SCHWARZ)
    assert ziel_mit_tablebase("draw", _wert(schwarz, 0.0), schwarz).ziel == "remis"
