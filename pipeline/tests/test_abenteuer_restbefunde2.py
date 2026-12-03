"""Tests der Restbefunde Karten 2 (2.12.2026): Ränder an Felswänden, Spiegelungen, Hinterkante, Sprenkel.

Warum: Grüne Säume an der Bergstraße und am Canyonrand, Wasser unter dem Wandfuß, Kacheltreppen in der
Hinterkante dicker Blöcke (Diner-Riegel) und helle Sprenkel in Gemini-Bildern (Lockport-Bäckerei)
waren Zeichenfehler; diese Tests halten die Logik dahinter fest (ohne privates Paket).
"""

import pytest

# Alle Fälle zeichnen mit numpy und Pillow; ohne die Pakete (GitHub Actions) überspringen.
pytest.importorskip("numpy")
pytest.importorskip("PIL")

import numpy as np  # noqa: E402

from pipeline.abenteuer.bodenraster import FELS_OHNE_RAND, bodenfeld, randsichten
from pipeline.abenteuer.felsbahn import _landquelle
from pipeline.abenteuer.felsdecke import _gespiegelt as decke_gespiegelt
from pipeline.abenteuer.felsdecke import kantenlaeufe
from pipeline.abenteuer.kartenbau import K
from pipeline.abenteuer.naturkante import _gespiegelt
from pipeline.abenteuer.pixelraster_nach import helle_sprenkel_weg

ERDE = {"feld": [1, 31], "rand": [0, 30]}
BOEDEN = {"erde": ERDE, "sand": {"feld": [9, 31]}}


def test_erde_an_felswand_ohne_grasrand():
    """Bergstraße: Erde über und unter der Wand ohne Rand, mit ``fels``; ohne bleibt der Rand."""
    roh = ["######", "#eeee#", "######", "######", "#eeee#", "######"]
    ohne = randsichten(roh, {"e": "erde"}, "sand", BOEDEN)
    mit = randsichten(roh, {"e": "erde"}, "sand", BOEDEN, fels=True)
    assert "erde" not in ohne
    assert mit["erde"][2][2] == FELS_OHNE_RAND
    assert bodenfeld(ERDE, roh, 2, 1) != [1, 31]  # Rand zur Wand
    assert bodenfeld(ERDE, mit["erde"], 2, 1) == [1, 31]  # Innenfeld


def test_kartenrand_zeigt_weiter_den_boden_dahinter():
    """Randwände vor einem Boden bleiben (Erdweg am linken Bildrand neben Gras: Rand nach oben)."""
    roh = ["#....", "eeeee", "#.##.", "#....", "#####"]
    sicht = randsichten(roh, {"e": "erde"}, "gras", BOEDEN, fels=True)["erde"]
    assert sicht[0][0] == "#" and sicht[4][2] == "#" and sicht[2][2] == FELS_OHNE_RAND


def test_wasser_unter_dem_fuss_holt_land_daneben():
    """Canyonrand: Unter dem Fuß Wasser → Pixel aus dem Landfeld neben dem Fuß."""
    zeilen = ["f#f", "~~~"]
    a, y = 1 * K + 5, 1 * K + 3
    assert _landquelle(zeilen, a, y) == (0 * K + 5, 0 * K + 3)
    assert _landquelle(["f#f", "fff"], a, y) == (a, y)


def test_naturkante_spiegelt_an_der_kachelgrenze():
    """Ein Pixel 2 Zeilen unter der Grenze holt aus 2 Zeilen über ihr, nicht vom fernen Rand."""
    quelle = _gespiegelt(3 * K, -K)
    assert quelle[K + 2] == K - 3
    assert quelle[1] == -1  # außerhalb des Bilds


def test_hinterkante_laeuft_ueber_weiche_stufen():
    """Diner-Riegel: Kante je Spalte 3, 2, 2, 3 → ein Lauf; ein Sprung um drei Reihen bricht ihn."""
    zeilen = ["......", "..##..", ".####.", ".####.", "......"]
    dach = {(1, 2), (2, 1), (3, 1), (4, 2), (1, 3), (2, 2), (3, 2), (4, 3)}
    assert kantenlaeufe(dach, zeilen) == [[(1, 2), (2, 1), (3, 1), (4, 2)]]
    assert decke_gespiegelt(-1, 0, K) == 0 and decke_gespiegelt(K + 1, 0, K) == K - 2


def test_heller_sprenkel_im_balken_verschwindet():
    """Lockport-Bäckerei: ein beiger Punkt im braunen Balken wird braun, ein Lichtstrich bleibt."""
    feld = np.zeros((7, 7, 4), np.uint8)
    feld[..., 3] = 255
    feld[..., :3] = (90, 60, 40)
    feld[1:6, 1:6, :3] = (100, 66, 44)
    feld[3, 3, :3] = (230, 220, 200)
    aus = helle_sprenkel_weg(feld)
    assert tuple(aus[3, 3, :3]) != (230, 220, 200)
    strich = feld.copy()
    strich[3, 3, :3] = strich[2, 2, :3] = strich[4, 4, :3] = (230, 220, 200)
    assert tuple(helle_sprenkel_weg(strich)[3, 3, :3]) == (230, 220, 200)
