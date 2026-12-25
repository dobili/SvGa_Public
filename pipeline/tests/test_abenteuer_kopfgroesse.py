"""Tests für kopfgroesse.py und sitzrumpf.py (Befund des Autors, 25.12.2026): Wer sitzt, behält seine
Kopfgröße; niedriger wird nur der Rumpf. Mit SVGA_PRIVAT misst der Dauertest alle Zustandsbilder."""

import os
from pathlib import Path

import pytest

from pipeline.abenteuer import kopfgroesse as K
from pipeline.abenteuer import sitzrumpf as R
from pipeline.abenteuer import zustandshoehen as Z

PRIVAT = os.environ.get("SVGA_PRIVAT")


def test_wie_viele_zeilen_weg_muessen():
    assert R.zeilen_zu_viel(31, 32, Z.BODEN_ANTEIL) == 4  # Juno am Boden
    assert R.zeilen_zu_viel(30, 32, Z.STUHL_ANTEIL) == 2
    assert R.zeilen_zu_viel(31, 32, Z.STUHL_ANTEIL) == 0  # eine Zeile ist Zeichenrauschen


def test_der_kopf_bleibt_und_die_fuesse_auch():
    image = pytest.importorskip("PIL.Image")
    pytest.importorskip("numpy")
    bild = image.new("RGBA", (4, 12))
    for y in range(1, 12):
        for x in range(4):
            bild.putpixel((x, y), (20 * y, 0, 0, 255) if y not in (7, 8) else (140, 0, 0, 255))
    neu = R.ohne_zeilen(bild, 1, 5)
    assert neu.getpixel((0, 11)) == bild.getpixel((0, 11))  # Füße
    assert [neu.getpixel((0, y)) for y in range(2, 7)] == [bild.getpixel((0, y)) for y in range(1, 6)]
    assert neu.getpixel((0, 1))[3] == 0  # eine Zeile niedriger


def test_ein_verkleinerter_kopf_ist_ein_befund():
    messung = [{"figur": "x", "zustand": "sitzboden", "spiel": 0.75}] * 2
    assert len(K.befunde(messung)) == 1
    assert K.befunde(messung[:1]) == []  # eine Richtung allein ist ein Messfehler


@pytest.mark.skipif(not PRIVAT, reason="braucht SVGA_PRIVAT (privates Paket)")
def test_koepfe_im_paket():
    pytest.importorskip("PIL.Image")
    pytest.importorskip("numpy")
    assert K.befunde(K.messe(Path(PRIVAT))) == []
