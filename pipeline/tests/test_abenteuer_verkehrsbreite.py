"""Tests der Prüfung Fahrzeugbreite gegen Spurbreite (verkehrsbreite.py, Befund des Autors
12.12.2026 abends: Bus breiter als seine Spur). Rechnung wie die App (fahrzeugpassung.ts); mit
SVGA_PRIVAT Dauertest über alle Szenen: 0 Befunde „zu_breit“."""

from __future__ import annotations

import os

import pytest

from pipeline.abenteuer.verkehrsbreite import (
    PIXEL_JE_METER,
    RAND,
    alle,
    angezeigte_breite,
    gezeigte_dichte,
    spur_der_route,
    spurbreite,
)


def test_angezeigte_breite_wie_die_app():
    assert angezeigte_breite(41, 1, 24) == pytest.approx(24 - RAND)
    assert angezeigte_breite(20, 1, 24) == pytest.approx(24 - RAND)  # füllt die Spur (19.12.2026)
    assert angezeigte_breite(32, 1, 16) == pytest.approx(16 - RAND)


def test_hoechstens_echte_groesse():
    """Pkw 63 Bildpunkte lang: auf einer sehr breiten Spur nie länger als 4,5 m."""
    dichte = gezeigte_dichte(32, 1.5, 80, 63, "pkw_grey")
    assert 63 / dichte == pytest.approx(4.5 * PIXEL_JE_METER)


def test_spur_der_route_statt_der_szene():
    """Breite Straße oben (3 Reihen), schmaler Weg unten (1 Reihe): die Route oben behält 24."""
    raster = ["pppppppp", "ssssssss", "mmmmmmmm", "ssssssss", "pppppppp", "ssssssss", "pppppppp"]
    szene = {
        "raster": raster,
        "boeden": {"p": "pflaster", "s": "asphalt", "m": "asphaltMitte"},
        "verkehr": [
            {"name": "breit", "art": "auto", "route": [[0, 3], [7, 3]]},
            {"name": "schmal", "art": "auto", "route": [[0, 5], [7, 5]]},
        ],
    }
    assert spurbreite(szene) < 24  # der schmale Weg bestimmt die Szene
    assert spur_der_route(szene, {"route": [[0, 3], [7, 3]]}) == 24
    assert spur_der_route(szene, {"route": [[0, 5], [7, 5]]}) == 24  # nie unter einer normalen Straße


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


def test_pkw_in_echter_groesse_auch_ueber_die_spur():
    """Wahl des Autors 19.12.2026: Pkw 52 px lang auch in der Spur von 24 px; Bus bleibt in der Spur."""
    assert 63 / gezeigte_dichte(32, 1.5, 24, 63, "pkw_red") == pytest.approx(4.5 * PIXEL_JE_METER)
    assert 32 / gezeigte_dichte(32, 1.5, 24, 90, "bus_2") == pytest.approx(24 - RAND)
