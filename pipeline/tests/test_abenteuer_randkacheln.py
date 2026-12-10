"""Tests für randkacheln.py (Randkacheln an Übergängen, Befunde des Autors 9.12.2026, Nr. 25).

Warum: Fehlende Uferecken, ein Weg im Felsfuß, eine Graskachel an der Dammecke und ein Damm, der oben
nicht durchgezogen war, kamen durch alle Rasterprüfungen. Die Erkennung harter Nähte wird hier an
kleinen Bildern geprüft; der Dauertest misst alle Außenkarten am gezeichneten Hintergrund (nur mit
dem privaten Bildpaket in SVGA_PRIVAT).
"""

import os
from pathlib import Path

import numpy as np
import pytest

from pipeline.abenteuer import randkacheln as R

GRAS, SCHOTTER, WASSER = (60, 140, 70), (200, 190, 170), (70, 170, 190)


def _bild(links: tuple, rechts: tuple) -> np.ndarray:
    """Zwei Kacheln nebeneinander, links und rechts je eine Farbe (harte gerade Naht in der Mitte)."""
    bild = np.zeros((16, 32, 3), dtype=int)
    bild[:, :16], bild[:, 16:] = links, rechts
    return bild


def test_harte_naht_zwischen_fuellungen_ist_befund():
    gezeichnet = {(0, 0): ("gras", [3, 8]), (1, 0): ("schotter", [2, 0])}
    boeden = {"gras": {"feld": [3, 8]}, "schotter": {"feld": [2, 0]}}
    befunde = R.naehte("probe", _bild(GRAS, SCHOTTER), gezeichnet, boeden)
    assert [(b.feld, b.richtung, b.art) for b in befunde] == [((0, 0), "|", "fuellung")]


def test_wasser_ohne_ufer_neben_flaeche_ist_befund():
    gezeichnet = {(1, 0): ("wasser", [0, 35])}  # Randkachel, links gezeichnete Fläche ohne Boden
    befunde = R.naehte("probe", _bild(GRAS, WASSER), gezeichnet, {"wasser": {"feld": [1, 36]}})
    assert [b.art for b in befunde] == ["ufer"]


def test_gebauter_belag_und_umriss_sind_gewollt():
    gezeichnet = {(0, 0): ("gras", [3, 8]), (1, 0): ("pflaster", [0, 0])}
    boeden = {"gras": {"feld": [3, 8]}, "pflaster": {"feld": [0, 0]}}
    assert R.naehte("probe", _bild(GRAS, SCHOTTER), gezeichnet, boeden) == []
    umriss = _bild((40, 30, 30), SCHOTTER)  # Fläche links mit dunklem Umriss auf der Grenze
    assert R.naehte("probe", umriss, {(1, 0): ("schotter", [2, 0])}, {"schotter": {"feld": [2, 0]}}) == []


def test_wellige_kante_ist_keine_naht():
    bild = _bild(GRAS, SCHOTTER)
    bild[::2, 15] = SCHOTTER  # jede zweite Zeile springt die Kante um ein Pixel
    gezeichnet = {(0, 0): ("gras", [3, 8]), (1, 0): ("schotter", [2, 0])}
    boeden = {"gras": {"feld": [3, 8]}, "schotter": {"feld": [2, 0]}}
    assert R.naehte("probe", bild, gezeichnet, boeden) == []


PRIVAT = os.environ.get("SVGA_PRIVAT")


@pytest.mark.skipif(not PRIVAT, reason="braucht das private Bildpaket (SVGA_PRIVAT)")
@pytest.mark.parametrize("szene", R.aussenszenen())
def test_aussenkarten_ohne_neue_befunde(szene):
    neu, veraltet = R.neue_und_veraltete(szene, Path(PRIVAT or "."))
    assert neu == [], [b.text() for b in neu]
    assert veraltet == [], f"behoben, Eintrag in OFFEN löschen: {veraltet}"
