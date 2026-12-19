"""Dauertest der Stellungen auf losen Seiten (fundbrett.py, Paket „Buchseiten“, 19.12.2026)."""

from pipeline.abenteuer import fundbrett as F


def test_keine_befunde():
    assert F.befunde() == []


def test_fen_und_marken_regeln():
    assert F.fenbefund("seite00", "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1") is None
    assert "nicht legal" in (F.fenbefund("seite00", "8/8/8/8/8/8/8/8 w - - 0 1") or "")
    assert "nicht lesbar" in (F.fenbefund("seite00", "kaputt") or "")
    funde = {"seite03": "8/8/8/8/8/8/8/K6k w - - 0 1"}
    marken = [("a.ink", 1, "fund.seite03", 0), ("a.ink", 2, "fund.seite04", 0), ("a.ink", 3, "gabel", 0)]
    assert F.markenbefunde(marken, funde) == [
        "a.ink:2: #brett:fund.seite04.0 hat keine Stellung in funde.json"
    ]
