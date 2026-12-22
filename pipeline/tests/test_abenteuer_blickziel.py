"""Tests für die Prüfung „ist im Bild, wovon Ambrose spricht“ (pipeline/abenteuer/blickziel.py).

Warum: Befund des Verifizierers (22.12.2026): An sieben Blickpunkten war das Genannte nicht zu sehen.
"""

from pipeline.abenteuer.blickziel import nicht_im_bild, ohne_ziele, pruefe, schwenks

# Einträge, die noch nicht sagen, wovon Ambrose spricht (22.12.2026: 120 von 127). Nur senken.
OHNE_ZIELE_HOECHSTENS = 120
HAFEN = (64, 40)
FAEHRE = (41, 34)


def test_dauertest_null_befunde():
    assert pruefe() == []


def test_neue_blickpunkte_nennen_ihre_ziele():
    assert len(ohne_ziele()) <= OHNE_ZIELE_HOECHSTENS


def test_eingebauter_fehler_faehre_ohne_schwenk():
    """So war es bis 22.12.2026: Vom Hafenschuppen aus liegt das Schiff neben dem Bild."""
    assert nicht_im_bild(FAEHRE, [(51, 31)], [], HAFEN) == (51, 31)
    assert nicht_im_bild(FAEHRE, [(51, 31)], [FAEHRE], HAFEN) is None


def test_ein_einziges_feld_am_rand_genuegt_fuer_einen_befund():
    assert nicht_im_bild(FAEHRE, [(41, 31), (51, 31)], [], HAFEN) == (51, 31)


def test_schwenks_je_knoten():
    quelle = "=== blick_a ===\nDa! #schwenk:4,5\n-> END\n=== blick_b ===\nHier. #schwenk:held\n"
    assert schwenks(quelle) == {"blick_a": [(4, 5)], "blick_b": []}


def test_der_dauertest_merkt_ein_entferntes_schwenk():
    punkt = {
        "karte": "siliconBay.hafen",
        "feld": [51, 28],
        "radius": 3,
        "knoten": "blick_siliconBay_hafen_faehre",
        "ziele": [list(FAEHRE)],
    }
    assert len(pruefe([punkt], "=== blick_siliconBay_hafen_faehre ===\nDie Fähre dort.\n")) == 1
