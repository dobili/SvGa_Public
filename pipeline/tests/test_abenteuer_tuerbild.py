"""Tests für pipeline/abenteuer/tuerbild.py: Tür oder Fenster über einem Türauslöser.

Warum: Am Bahnhof Riverton führte der Auslöser durch ein Sprossenfenster mit Brüstung (Befund des
Autors, 8.12.2026). Die Messung wird hier an gezeichneten Beispielen geprüft; der Lauf über alle Karten
braucht das private Paket (SVGA_PRIVAT, etwa 15 Sekunden).
"""

import os
from pathlib import Path

import pytest

pytest.importorskip("PIL")  # Pillow fehlt in CI; die Prüfung läuft lokal mit Paket
from PIL import Image, ImageDraw  # noqa: E402

from pipeline.abenteuer import tuerbild as T

K = 16
GLAS, ZIEGEL, BRUESTUNG = (150, 186, 206), (150, 70, 50), (40, 120, 110)


def _fassade(glas_bis: int, bruestung_bis: int) -> Image.Image:
    """Ziegelwand 64 × 64, Glas in x 16 bis 31 von y 8 bis glas_bis, darunter Brüstung bis bruestung_bis."""
    bild = Image.new("RGB", (64, 64), ZIEGEL)
    z = ImageDraw.Draw(bild)
    z.rectangle((16, 8, 31, glas_bis - 1), fill=GLAS)
    if bruestung_bis > glas_bis:
        z.rectangle((16, glas_bis, 31, bruestung_bis - 1), fill=BRUESTUNG)
    return bild


def test_fenster_mit_bruestung_ist_verdacht():
    anteil, bruestung = T.merkmale(_fassade(36, 48), [(1, 4)], K)  # Auslöser in Zeile 4 (y 64)
    assert bruestung == 64 - 36
    assert anteil >= T.GLAS_VERDACHT and bruestung >= T.BRUESTUNG_VERDACHT


def test_glastuer_bis_zum_boden_ist_keiner():
    anteil, bruestung = T.merkmale(_fassade(60, 60), [(1, 4)], K)
    assert bruestung == 4
    assert bruestung < T.BRUESTUNG_VERDACHT


def test_holztuer_ohne_glas():
    assert T.merkmale(Image.new("RGB", (64, 64), (120, 72, 40)), [(1, 4)], K) == (0.0, None)


def test_geprueft_nennt_bekannte_auslöser():
    namen, aussen = T.tuerausloeser()
    assert "bahnhofTuer" in namen and "riverton.aussen" in aussen
    assert all(name in namen for _, name in T.GEPRUEFT)


@pytest.mark.skipif(
    not os.environ.get("SVGA_PRIVAT"),
    reason="braucht das private Paket (SVGA_PRIVAT)",
)
def test_keine_ungeprueften_fenster_ueber_tueren():
    assert T.befunde(Path(os.environ["SVGA_PRIVAT"])) == []
