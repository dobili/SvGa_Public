"""Tests der Prüfung Fahrzeugbreite gegen Spurbreite (verkehrsbreite.py, Befund des Autors
12.12.2026 abends: Bus breiter als seine Spur). Rechnung wie die App (fahrzeugpassung.ts); mit
SVGA_PRIVAT Dauertest über alle Szenen: 0 Befunde „zu_breit“."""

from __future__ import annotations

import os

import pytest

from pipeline.abenteuer.verkehrsbreite import RAND, alle, angezeigte_breite, spurbreite


def test_angezeigte_breite_wie_die_app():
    assert angezeigte_breite(41, 1, 24) == pytest.approx(24 - RAND)
    assert angezeigte_breite(20, 1, 24) == 20  # passt schon: bleibt
    assert angezeigte_breite(40, 2, 24) == 20  # Dichte 2 passt von sich aus
    assert angezeigte_breite(32, 1, 16) == pytest.approx(16 - RAND)


def test_spurbreite_aus_dem_raster():
    raster = ["pppppp", "ssssss", "mmmmmm", "ssssss", "pppppp"]
    szene = {
        "raster": raster,
        "boeden": {"p": "pflaster", "s": "asphalt", "m": "asphaltMitte"},
        "verkehr": [{"name": "a", "art": "auto", "route": [[0, 3], [5, 3]]}],
    }
    assert spurbreite(szene) == 24  # drei Reihen Fahrbahn, 48 Pixel, zwei Spuren
    assert spurbreite({"raster": raster, "verkehr": []}) is None


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="Bögen nur im privaten Paket")
def test_kein_fahrzeug_zu_breit_fuer_seine_spur():
    befunde, _ = alle()
    assert befunde == []
