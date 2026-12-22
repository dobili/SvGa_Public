"""Winter in einer offenen Halle (offenehalle.py): draußen Schnee, unter dem Dach bleibt der Boden."""

import pytest

Image = pytest.importorskip("PIL.Image")

from pipeline.abenteuer.jahreszeit import alternativen  # noqa: E402
from pipeline.abenteuer.offenehalle import KACHEL, moebel_in_halle, unter_dach_wie_sommer  # noqa: E402

GRUEN, HOLZ, SCHNEE = (70, 150, 80), (160, 128, 105), (222, 221, 219)


def test_nur_draussen_liegt_schnee():
    """Rasen wird Schnee, auch die Uferkante im Wasserfeld; Dielen bleiben, auch im Wandfeld."""
    sommer = Image.new("RGB", (4 * KACHEL, KACHEL), HOLZ)
    sommer.paste(GRUEN, (KACHEL, 0, 2 * KACHEL, KACHEL))
    winter = Image.new("RGB", sommer.size, SCHNEE)
    halle = unter_dach_wie_sommer(sommer, winter, {"art": "innen", "raster": ["~##."]})
    assert [halle.getpixel((x * KACHEL + 1, 1)) for x in range(4)] == [SCHNEE, SCHNEE, HOLZ, HOLZ]
    assert unter_dach_wie_sommer(sommer, winter, {"art": "aussen", "raster": ["~##."]}) is winter


def test_moebel_unter_dem_dach_bleiben_nur_rasen_am_gelaender_wird_schnee():
    bild = Image.new("RGBA", (2, 1), (*HOLZ, 255))
    bild.putpixel((1, 0), (*GRUEN, 255))
    assert list(moebel_in_halle(bild, "pflanze").getdata()) == list(bild.getdata())
    zaun = moebel_in_halle(bild, "zaun")
    assert zaun.getpixel((0, 0)) == (*HOLZ, 255)
    assert min(zaun.getpixel((1, 0))[:3]) > 200


def test_pavillon_riverton_im_schnee():
    """Fund D12 (22.12.2026): grüner Rasen am Pavillon, während in Riverton Schnee liegt. Nur die Fassung
    „Perfect Move“ gibt es nach dem Kauf des Werks."""
    assert alternativen()["riverton-pavillon-perfect-move"] == {"winter"}
