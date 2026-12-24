"""Tests für Z und 5 der Pixelschrift (``pipeline/abenteuer/schriftglyphe.py``).

Warum: Das Z von Pixelify Sans sah aus wie die 2 („2oe“ statt „Zoe“, 18.11.2026). Die Tests halten
fest, dass die Schrift im Repository das ersetzte Z trägt, dass es sich deutlich von der 2
unterscheidet und dass sonst nichts an der Glyphe (Breite, Ränder) anders ist. Ebenso die 5, die auf der
Schachuhr wie eine 8 aussah (24.12.2026).

Aufruf: ``python -m pytest pipeline/tests/test_abenteuer_schriftglyphe.py``
"""

import pytest

pytest.importorskip("brotli", reason="woff2 braucht brotli")

from fontTools.ttLib import TTFont  # noqa: E402

from pipeline.abenteuer.schriftglyphe import (  # noqa: E402
    FUENF,
    REIHE_OBEN,
    REIHE_UNTEN,
    SCHRIFT,
    SPALTE_LINKS,
    SPALTE_RECHTS,
    ersetze_fuenf,
    ersetze_z,
    pixelumriss,
    umriss,
    z_umriss,
)

# So viele Eckpunkte teilte das alte Z mit der 2 nicht (zwei von 24): Darunter ist es wieder eine 2.
MINDESTENS_EIGENE_ECKEN = 8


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


def test_schrift_im_repository_traegt_die_neue_fuenf(schrift):
    assert umriss(schrift, "five") == pixelumriss(FUENF)
    assert ersetze_fuenf(schrift) is False
    assert schrift["hmtx"]["five"] == schrift["hmtx"]["two"]


@pytest.mark.parametrize("andere", ["eight", "six", "nine", "three", "two"])
def test_fuenf_gleicht_keiner_anderen(schrift, andere):
    eigene = set(umriss(schrift, "five")) - set(umriss(schrift, andere))
    assert len(eigene) >= MINDESTENS_EIGENE_ECKEN


def test_pixelumriss_kennt_das_z_und_lehnt_loecher_ab():
    z = ("#####", "....#", "...#.", "..#..", ".#...", "#....", "#####")
    assert set(pixelumriss(z)) >= {(SPALTE_LINKS[0], REIHE_UNTEN[0]), (SPALTE_RECHTS[-1], REIHE_OBEN[-1])}
    with pytest.raises(ValueError):
        pixelumriss(("#####", "#...#", "#...#", "#...#", "#...#", "#...#", "#####"))
