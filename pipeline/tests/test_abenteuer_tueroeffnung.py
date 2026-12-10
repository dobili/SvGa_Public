"""Tests für tueroeffnung.py (offene Türöffnung ohne Eingang, Befund des Autors 10.12.2026, Nr. 39).

Warum: Die Blockhütte zeigte eine schwarze Öffnung ohne Innenraum. Die Erkennung wird an kleinen Bildern
geprüft; der Dauertest misst alle Außenkarten (nur mit dem privaten Bildpaket in SVGA_PRIVAT).
"""

import os
from pathlib import Path

import pytest
from PIL import Image

from pipeline.abenteuer import tueroeffnung as T

PRIVAT = Path(os.environ.get("SVGA_PRIVAT", ""))
HOLZ, SCHWARZ = (125, 79, 65, 255), (38, 32, 47, 255)


def _haus(tuer: tuple[int, int, int, int] | None) -> Image.Image:
    bild = Image.new("RGBA", (48, 48), HOLZ)
    if tuer:
        x, y, b, h = tuer
        bild.paste(SCHWARZ, (x, y, x + b, y + h))
    return bild


def test_schwarze_tuer_unten_wird_erkannt():
    assert T.oeffnung(_haus((18, 30, 10, 16))) == (18, 30, 10, 16)


def test_kleines_fenster_und_haus_ohne_oeffnung_nicht():
    assert T.oeffnung(_haus((18, 30, 6, 6))) is None
    assert T.oeffnung(_haus(None)) is None


def test_oeffnung_oben_zaehlt_nicht():
    assert T.oeffnung(_haus((18, 2, 10, 14))) is None


@pytest.mark.skipif(not (PRIVAT / "spiel" / "eigene").is_dir(), reason="ohne privates Paket")
def test_keine_offene_tueroeffnung_ohne_eingang():
    assert T.befunde(PRIVAT) == []
