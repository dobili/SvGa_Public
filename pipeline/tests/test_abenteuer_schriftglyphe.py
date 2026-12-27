"""Tests für Z, 2, 5 und 7 der Pixelschrift (``pipeline/abenteuer/schriftglyphe.py``).

Warum: Das Z von Pixelify Sans sah aus wie die 2 („2oe“ statt „Zoe“, 18.11.2026). Die Tests halten
fest, dass die Schrift im Repository das ersetzte Z trägt, dass es sich deutlich von der 2
unterscheidet und dass sonst nichts an der Glyphe (Breite, Ränder) anders ist. Ebenso die
Ziffern 5 (sah auf der Schachuhr aus wie eine 8), 7 (wie eine 1) und 2 (klein wie eine 8; 24.12.2026) und die
Ligaturen „fi“, „fl“, „ff“ (sahen aus wie ein A; 27.12.2026).

Aufruf: ``python -m pytest pipeline/tests/test_abenteuer_schriftglyphe.py``
"""

import pytest

pytest.importorskip("brotli", reason="woff2 braucht brotli")

from fontTools.pens.pointInsidePen import PointInsidePen  # noqa: E402
from fontTools.ttLib import TTFont  # noqa: E402

from pipeline.abenteuer.schriftglyphe import (  # noqa: E402
    REIHE_OBEN,
    REIHE_UNTEN,
    SCHRIFT,
    SPALTE_LINKS,
    SPALTE_RECHTS,
    ZIFFERN,
    ersetze_z,
    ersetze_ziffer,
    ligaturregeln,
    ohne_ligaturen,
    pixelumriss,
    umriss,
    z_umriss,
)

# So viele Eckpunkte teilte das alte Z mit der 2 nicht (zwei von 24): Darunter ist es wieder eine 2.
MINDESTENS_EIGENE_ECKEN = 8
# So viele der 35 Pixel unterscheiden eine neu gezeichnete Ziffer von jeder anderen.
MINDESTENS_ANDERE_PIXEL = 9


@pytest.fixture(scope="module")
def schrift() -> TTFont:
    return TTFont(SCHRIFT)


def test_schrift_im_repository_traegt_das_neue_z(schrift):
    assert umriss(schrift, "Z") == z_umriss()


def test_z_ist_keine_zwei(schrift):
    eigene = set(umriss(schrift, "Z")) - set(umriss(schrift, "two"))
    assert len(eigene) >= MINDESTENS_EIGENE_ECKEN


def test_z_hat_volle_balken_und_keinen_querstrich():
    ecken = z_umriss()
    links, rechts = SPALTE_LINKS[0], SPALTE_RECHTS[-1]
    # Oberer und unterer Balken reichen über die ganze Breite.
    assert (links, REIHE_OBEN[-1]) in ecken and (rechts, REIHE_OBEN[-1]) in ecken
    assert (links, REIHE_UNTEN[0]) in ecken and (rechts, REIHE_UNTEN[0]) in ecken
    # Die 2 hat in der mittleren Reihe einen Strich über drei Spalten; das Z nur eine Stufe.
    mitte = REIHE_OBEN[3]
    breite = max(x for x, y in ecken if y == mitte) - min(x for x, y in ecken if y == mitte)
    assert breite < SPALTE_LINKS[2] - SPALTE_LINKS[0]


def test_breite_und_raender_bleiben(schrift):
    assert schrift["hmtx"]["Z"] == schrift["hmtx"]["two"]
    xs = [x for x, _ in umriss(schrift, "Z")]
    assert (min(xs), max(xs)) == (SPALTE_LINKS[0], SPALTE_RECHTS[-1])


def test_ersetzen_ist_wiederholbar(schrift):
    assert ersetze_z(schrift) is False


NAMEN = {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four"} | {
    "5": "five",
    "6": "six",
    "7": "seven",
    "8": "eight",
    "9": "nine",
}


@pytest.mark.parametrize("ziffer", ZIFFERN)
def test_schrift_im_repository_traegt_die_neuen_ziffern(schrift, ziffer):
    assert umriss(schrift, NAMEN[ziffer]) == pixelumriss(ZIFFERN[ziffer])
    assert ersetze_ziffer(schrift, ziffer) is False
    # Alle Ziffern außer der schmalen 1 sind gleich breit (Uhren springen nicht).
    assert schrift["hmtx"][NAMEN[ziffer]][0] == schrift["hmtx"]["eight"][0]


def pixelbild(schrift: TTFont, glyphe: str) -> list[bool]:
    """Die Glyphe im Raster 5 mal 7: je Pixel, ob seine Mitte gefüllt ist (oberste Reihe zuerst)."""
    glyphen = schrift.getGlyphSet()
    bild = []
    for unten, oben in reversed(list(zip(REIHE_UNTEN, REIHE_OBEN, strict=True))):
        for links, rechts in zip(SPALTE_LINKS, SPALTE_RECHTS, strict=True):
            stift = PointInsidePen(glyphen, ((links + rechts) / 2, (unten + oben) / 2))
            glyphen[glyphe].draw(stift)
            bild.append(bool(stift.getResult()))
    return bild


@pytest.mark.parametrize("ziffer", ZIFFERN)
def test_neue_ziffern_gleichen_keiner_anderen(schrift, ziffer):
    # Die alte 2 unterschied sich von 3 und 8 in 2 Pixeln, die alte 5 von der 8 in 6.
    neu = pixelbild(schrift, NAMEN[ziffer])
    for andere in [n for z, n in NAMEN.items() if z != ziffer]:
        anders = sum(a != b for a, b in zip(neu, pixelbild(schrift, andere), strict=True))
        assert anders >= MINDESTENS_ANDERE_PIXEL, andere


def test_schrift_zieht_fi_und_fl_nicht_zusammen(schrift):
    # „final“ las sich „Anal“, „Netze flicken“ „Netze Aicken“ (27.12.2026).
    assert ligaturregeln(schrift) == []
    assert ohne_ligaturen(schrift) is False


def test_ohne_ligaturen_leert_die_regel():
    schrift = TTFont(SCHRIFT)
    merkmal = next(m for m in schrift["GSUB"].table.FeatureList.FeatureRecord if m.FeatureTag == "liga")
    merkmal.Feature.LookupListIndex = [8]
    assert ohne_ligaturen(schrift) is True
    assert ligaturregeln(schrift) == []


def test_pixelumriss_kennt_das_z_und_lehnt_loecher_ab():
    z = ("#####", "....#", "...#.", "..#..", ".#...", "#....", "#####")
    assert set(pixelumriss(z)) >= {(SPALTE_LINKS[0], REIHE_UNTEN[0]), (SPALTE_RECHTS[-1], REIHE_OBEN[-1])}
    with pytest.raises(ValueError):
        pixelumriss(("#####", "#...#", "#...#", "#...#", "#...#", "#...#", "#####"))
