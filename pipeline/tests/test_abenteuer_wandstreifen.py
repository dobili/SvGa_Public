"""Tests zu wandstreifen.py: Der Grasstreifen unter einer Mauer bricht am Wegende nicht ab."""

from PIL import Image

from pipeline.abenteuer.wandstreifen import TIEFE, K, streifenfelder, wandstreifen

GRUEN, ERDE = (80, 160, 90, 255), (170, 140, 90, 255)
BOEDEN = {"erde": {"rand": [0, 30]}, "wasser": {"rand": [0, 30]}}
SZENE = {"art": "aussen", "raster": ["####", "eeee", "...."], "boeden": {"e": "erde"}}
# Feld 0: schräge Ecke am Wegende, Felder 1 und 2: gerade Kante, Feld 3: Innenecke.
GEZEICHNET = {(x, 1): ("erde", [spalte, 30]) for x, spalte in enumerate((5, 1, 1, 3))}


def _bild(streifen: tuple[int, ...]) -> Image.Image:
    bild = Image.new("RGBA", (4 * K, 3 * K), ERDE)
    for x in streifen:
        bild.paste(GRUEN, (x * K, K, (x + 1) * K, K + TIEFE))
    return bild


def test_streifenfelder_nur_unter_der_wand():
    assert streifenfelder(SZENE, GEZEICHNET, BOEDEN) == {(0, 1), (1, 1), (2, 1)}
    offen = {**SZENE, "raster": ["....", "eeee", "...."]}
    assert streifenfelder(offen, GEZEICHNET, BOEDEN) == set()
    assert streifenfelder({**SZENE, "art": "innen"}, GEZEICHNET, BOEDEN) == set()


def test_streifen_laeuft_bis_ans_wegende():
    # Bahndamm 33 und 70, 13 (Prüfplan Karten Akt 2, 1.1.2027)
    bild = _bild((1, 2))
    assert wandstreifen(bild, SZENE, GEZEICHNET, BOEDEN) == 1
    assert bild.getpixel((3, K + 2)) == GRUEN
    assert bild.getpixel((3, K + TIEFE)) == ERDE
    assert bild.getpixel((3 * K + 3, K + 2)) == ERDE


def test_ohne_heiles_feld_bleibt_der_weg():
    bild = _bild(())
    wandstreifen(bild, SZENE, GEZEICHNET, BOEDEN)
    assert bild.tobytes() == _bild(()).tobytes()
