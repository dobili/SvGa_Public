"""Tonflecken bis an den Wegrand (randton.py): Randfelder und Mitte tragen dasselbe Fleckenmuster."""

from PIL import Image

from pipeline.abenteuer.randton import randton

K = 16
ERDE = (170, 143, 90, 255)
SAUM = (90, 60, 40, 255)
MITTE = [1, 1]
RAND = [1, 0]
BODEN = {"feld": MITTE, "variation": {"wolken": 0.03}}
BREITE = 40


def _weg(szene: dict) -> Image.Image:
    """Ein Weg aus drei Reihen Erde (oben und unten Randkacheln mit Saumlinie) nach ``randton``."""
    bild = Image.new("RGBA", (BREITE * K, 3 * K), ERDE)
    bild.paste(SAUM, (0, 0, BREITE * K, 1))
    gezeichnet = {(x, y): ("erde", MITTE if y == 1 else RAND) for x in range(BREITE) for y in range(3)}
    randton(bild, {"karte": "probe", **szene}, gezeichnet, {"erde": BODEN}, _kachel)
    return bild


def _kachel(_art: dict, _feld: list[int]) -> Image.Image:
    return Image.new("RGBA", (K, K), ERDE)


def _farben(bild: Image.Image, reihe: int) -> set:
    return set(bild.crop((0, reihe * K + 1, BREITE * K, (reihe + 1) * K)).get_flattened_data())


def test_ohne_schalter_bleibt_alles():
    assert _farben(_weg({}), 0) == {ERDE}


def test_rand_bekommt_flecken_mitte_und_saum_bleiben():
    bild = _weg({"rand_ton": ["erde"]})
    assert len(_farben(bild, 0)) > 1 and len(_farben(bild, 2)) > 1
    assert _farben(bild, 1) == {ERDE}, "die Mitte tönt die Bodenvariation"
    assert set(bild.crop((0, 0, BREITE * K, 1)).get_flattened_data()) == {SAUM}


def test_glatte_mitte_bekommt_den_ton_mit():
    bild = _weg({"rand_ton": ["erde"], "boden_glatt": [[0, 1, BREITE, 1]]})
    assert len(_farben(bild, 1)) > 1
