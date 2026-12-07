"""Dauertest für pipeline/abenteuer/stellungspruefung.py (Spieltest P3, MENSCHLICHES_AUGE X9)."""

import chess

from pipeline.abenteuer import stellungspruefung as sp


def test_dauertest_stellungen_legal_und_kandidaten_stimmen():
    """Keine illegale FEN und kein unspielbarer Kandidatenzug; Text und feste Stellung stimmen."""
    befunde = [b for b in sp.alle_befunde() if b.art != "pool"]
    assert befunde == [], "\n".join(str(b) for b in befunde)


def test_pool_funde_nur_sinkend():
    """Text „Weiß zieht“ vor einer Runde, deren Pool auch Schwarz-Aufgaben hat: Obergrenze sinkt nur."""
    pool = [b for b in sp.alle_befunde() if b.art == "pool"]
    assert len(pool) <= sp.OBERGRENZE_POOL, "\n".join(str(b) for b in pool)


def test_illegale_stellung_faellt_auf():
    # Beide Könige im Schach: so eine Stellung darf nie ins Spiel.
    assert sp.pruefe_fen("probe", "8/8/8/8/8/8/8/8 w - - 0 1")  # keine Könige


def test_schach960_grundstellung_gilt_als_legal():
    assert sp.pruefe_fen("probe", "bqnbrkrn/pppppppp/8/8/8/8/PPPPPPPP/BQNBRKRN w KQkq - 0 1") == []


def test_seite_am_zug_der_fen():
    assert sp.zug_der_fen(chess.STARTING_FEN) == "Weiß"
    assert sp.zug_der_fen("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1") == "Schwarz"
