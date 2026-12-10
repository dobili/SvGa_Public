"""Tests der Restbefunde der Karten (2.12.2026): Naturkante, Ortsausgang, runde Teiche, Varianten.

Module: pipeline/abenteuer/naturkante.py, stadtende.py, randzug.teichrund, bodenraster.variantenwurf.
"""

import pytest

pytest.importorskip("PIL.Image")  # Pillow fehlt in Actions
pytest.importorskip("numpy")

import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

from pipeline.abenteuer.bodenraster import variantenwurf  # noqa: E402
from pipeline.abenteuer.naturkante import K, naturkanten, paare  # noqa: E402
from pipeline.abenteuer.randzug import flaeche, randzuege  # noqa: E402
from pipeline.abenteuer.stadtende import gehwegende, stadtenden  # noqa: E402

BOEDEN = {"gras": {}, "nadelstreu": {"saum": "fransen"}, "erde": {"rand": [0, 30]}, "pflaster": {}}
GRUEN, BRAUN = (60, 160, 80, 255), (140, 100, 60, 255)


def _zwei_boeden(breite: int, hoehe: int, grenze: int) -> tuple[Image.Image, dict]:
    """Links Gras, rechts Nadelstreu, Grenze nach ``grenze`` Feldern (gerade, auf der Kachelkante)."""
    bild = Image.new("RGBA", (breite * K, hoehe * K), GRUEN)
    bild.paste(BRAUN, (grenze * K, 0, breite * K, hoehe * K))
    gezeichnet = {
        (x, y): ("gras" if x < grenze else "nadelstreu", None) for x in range(breite) for y in range(hoehe)
    }
    return bild, gezeichnet


def test_paare_nur_naturboeden_ohne_weichrand():
    """Regel: KARTENREGELN 6.11: Gras an Nadelstreu wird weich; Erde im Gras malt weichrand.py."""
    gezeichnet = {(0, 0): ("gras", None), (1, 0): ("nadelstreu", None), (0, 1): ("erde", None)}
    gefunden = paare({"art": "aussen", "boden": "gras"}, gezeichnet, BOEDEN)
    assert ("gras", "nadelstreu") in gefunden and ("nadelstreu", "gras") in gefunden
    assert ("gras", "erde") not in gefunden
    assert paare({"art": "innen"}, gezeichnet, BOEDEN) == frozenset()


def test_naturkante_schwingt_um_die_kachelkante():
    """Die gerade Grenze bleibt im Mittel auf der Kachelkante, läuft aber nicht mehr schnurgerade."""
    bild, gezeichnet = _zwei_boeden(8, 8, 4)
    neu = np.asarray(naturkanten(bild, {"art": "aussen", "boden": "gras"}, gezeichnet, BOEDEN))
    braun = (neu[..., 0] > 100) & (neu[..., 1] < 130)
    grenzen = [int(np.argmax(braun[y])) for y in range(K, 7 * K)]
    assert len(set(grenzen)) > 2  # nicht gerade
    assert all(abs(g - 4 * K) <= K // 2 for g in grenzen)  # höchstens eine halbe Kachel daneben


def test_gehweg_endet_im_bogen():
    """Regel: KARTENREGELN 6.13: Der letzte Gehweg vor dem Gras läuft zur Fahrbahn hin aus."""
    gezeichnet = {(x, 0): ("pflaster", None) for x in range(3)}
    gezeichnet |= {(3, 0): ("gras", None)} | {(x, 1): ("asphalt", None) for x in range(4)}
    assert gehwegende(gezeichnet, 2, 0) == ((1, 0), (0, 1))
    assert gehwegende(gezeichnet, 1, 0) is None
    bild = Image.new("RGBA", (4 * K, 2 * K), (150, 150, 150, 255))
    bild.paste(GRUEN, (3 * K, 0, 4 * K, K))
    stadtenden(bild, gezeichnet)
    assert bild.getpixel((3 * K - 2, 1)) == GRUEN  # Ecke außen am Ende: Gras
    assert bild.getpixel((K, K - 2)) != GRUEN  # Anfang des Bogens: Gehweg


def test_platz_und_treppe_enden_ohne_bogen():
    """Befund des Autors 10.12.2026, Nr. 36: Ein Platz aus Pflaster (hinter dem Ende weiter Pflaster) und
    ein Gehweg, der schräg als Treppe weiterläuft, bekommen keinen Bogen (sonst grüner Keil im Pflaster)."""
    gezeichnet = {(x, y): ("pflaster", None) for x in range(3) for y in (0, 1)}
    gezeichnet |= {(3, 0): ("gras", None), (3, 1): ("gras", None)} | {
        (x, 2): ("asphalt", None) for x in range(4)
    }
    assert gehwegende(gezeichnet, 2, 1) is None  # Platz: darüber Pflaster
    treppe = {(0, 0): ("pflaster", None), (1, 1): ("pflaster", None), (2, 1): ("pflaster", None)}
    treppe |= {(0, 1): ("gras", None), (1, 0): ("asphalt", None), (2, 0): ("asphalt", None)}
    treppe |= {(1, 2): ("gras", None), (2, 2): ("gras", None)}
    assert gehwegende(treppe, 1, 1) is None  # links unten Gras, schräg links oben geht der Gehweg weiter


def test_kleiner_teich_wird_rund():
    """Regel: KARTENREGELN 6.12: Ein Teich in Stufen 3, 5, 7, 7, 5, 3 rückt zur Ellipse."""
    breiten = {0: (2, 4), 1: (1, 5), 2: (0, 6), 3: (0, 6), 4: (1, 5), 5: (2, 4)}
    felder = {(x, y) for y, (a, b) in breiten.items() for x in range(a, b + 1)}
    zug = randzuege(felder, lambda feld, richtung: False)[0]
    mx = sum(p[0] for p in zug) / len(zug)
    my = sum(p[1] for p in zug) / len(zug)
    abstaende = [((x - mx) ** 2 / 3.5**2 + (y - my) ** 2 / 3**2) ** 0.5 / K for x, y in zug]
    assert max(abstaende) - min(abstaende) < 0.25  # fast gleicher Ellipsenabstand: rund
    assert abs(flaeche(zug)) == pytest.approx(30 * K * K, rel=0.1)


def test_variantenwurf_ohne_reihen():
    """Bodenvarianten liegen nicht in Reihen (Sinter-Risse, Kartenblick 2.12.2026)."""
    for y in range(16):
        reihe = {variantenwurf(x, y) % 16 for x in range(32)}
        assert len(reihe) > 8
