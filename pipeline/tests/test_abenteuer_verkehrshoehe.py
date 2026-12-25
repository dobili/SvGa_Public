"""Tests der Prüfung Fahrzeughöhe gegen Spurabstand (verkehrshoehe.py, Befund Raststätte 25.12.2026)."""

from __future__ import annotations

import os

import pytest

from pipeline.abenteuer.verkehrshoehe import alle, pruefe_szene, spuren

STRASSE = {
    "raster": ["pppppppp", "ssssssss", "mmmmmmmm", "ssssssss", "pppppppp"],
    "boeden": {"p": "pflaster", "s": "asphalt", "m": "asphaltMitte"},
}
AUTOS = {"name": "autos", "art": "auto", "route": [[0, 3], [7, 3]], "gegen": 2}
STADTBUS = 33.3


def _befunde(*routen: dict) -> list[str]:
    return pruefe_szene({**STRASSE, "verkehr": [AUTOS, *routen]}, "strasse", lambda r: STADTBUS)


def test_gegenspur_liegt_nach_osten_hinten_und_nach_westen_vorn():
    assert [s[0] for s in spuren({"route": [[-4, 25], [75, 25]], "gegen": 2})] == [25, 23]
    assert [s[0] for s in spuren({"route": [[75, 23], [-4, 23]], "gegen": 2})] == [23, 25]


def test_bus_vorn_deckt_die_autos_dahinter_zu():
    bus = {"name": "bus", "art": "bus", "route": [[0, 3], [7, 3]], "gegen": 2}
    assert len(_befunde(bus)) == 1
    assert "9 px" in _befunde(bus)[0]  # Abstand ist die halbe Fahrbahn (24), nicht zwei Felder (32)


def test_bus_auf_der_hinteren_spur_ist_kein_befund():
    assert _befunde({"name": "bus", "art": "bus", "route": [[7, 1], [0, 1]]}) == []


def test_hohe_pkw_sind_kein_befund():
    assert _befunde() == []


@pytest.mark.skipif("SVGA_PRIVAT" not in os.environ, reason="braucht das private Paket")
def test_dauertest_alle_szenen():
    assert alle() == []
