"""Tests der Prüfung Porträtsaum (portraetsaum.py): keine grünen Punkte am Umriss der Porträts."""

import os
from pathlib import Path

import pytest

pytest.importorskip("PIL.Image")

from PIL import Image  # noqa: E402

from pipeline.abenteuer import portraetsaum as P  # noqa: E402

HAAR, SAUM, JACKE = (60, 40, 30, 255), (10, 90, 20, 255), (40, 120, 60, 255)


def _portraet() -> Image.Image:
    """Ein 10 × 10 großer Kopf mit einem grünen Randpixel, unten eine grüne Jacke."""
    bild = Image.new("RGBA", (16, 16))
    bild.paste(HAAR, (3, 1, 13, 10))
    bild.paste(JACKE, (3, 10, 13, 16))
    bild.putpixel((3, 4), SAUM)
    return bild


def test_nur_der_randpixel_ist_saum_die_jacke_nicht():
    assert P.saumpixel(_portraet()) == {(3, 4)}


def test_mattes_gruen_am_umriss_bleibt():
    # Lilys Haargummi (34, 65, 43) liegt am Umriss, ist aber kein Rest des Malgrunds.
    bild = _portraet()
    bild.putpixel((3, 4), (34, 65, 43, 255))
    assert P.saumpixel(bild) == set()


def test_entfaerben_nimmt_nur_das_gruen_des_saums():
    bild = _portraet()
    neu = P.entfaerbt(bild, P.saumpixel(bild))
    assert neu.getpixel((3, 4)) == (10, 20, 20, 255)
    assert neu.getpixel((5, 12)) == JACKE and bild.getpixel((3, 4)) == SAUM
    assert P.saumpixel(neu) == set()


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="braucht das private Bildpaket")
def test_kein_portraet_hat_einen_gruenen_saum():
    assert P.befunde(Path(os.environ["SVGA_PRIVAT"])) == {}
