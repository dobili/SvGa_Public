"""Dauertest: Keine Figur fehlt ohne Grund in einer Kartenfassung (Regel: MENSCHLICHES_AUGE X16)."""

from pipeline.abenteuer.fassungsfiguren import pruefe


def test_dauertest_null_befunde():
    assert pruefe() == []
