"""Test der Bank am Tisch (tischbank.py): Eli sitzt auf der Bankfläche, nicht davor.

Abhängigkeiten: pipeline/abenteuer/tischbank.py, sitzplatz.py, pytest.
"""

from pipeline.abenteuer import tischbank as t
from pipeline.abenteuer.sitzplatz import finde_sitz, sitzlage

TISCH = {"breite": 48, "sitzbank": [11, 38, 29, 8]}


def test_eli_sitzt_auf_der_bank_des_bildschirmtischs():
    """Tisch bei (368, 800): Bank 379 bis 408 | 838 bis 846; Feld (24, 52) hat die Füße bei 848."""
    bank = t.tischbank({"name": "rv27Bildschirmtisch", "x": 368, "y": 800, "breite": 48}, TISCH, 816)
    assert finde_sitz([bank], (24, 52)) is bank
    dx, dy, tiefe = sitzlage(bank, (24, 52), "oben")
    assert (dx, dy) == (-6, -2) and tiefe > 816


def test_verkleinert_und_gespiegelt():
    stueck = {"name": "x", "x": 100, "y": 200, "breite": 24}
    assert t.bankflaeche(stueck, TISCH) == (105.5, 219.0, 14.5, 4.0)
    assert t.bankflaeche({**stueck, "spiegeln": True}, TISCH) == (104.0, 219.0, 14.5, 4.0)


def test_ohne_bank_oder_gedreht():
    stueck = {"name": "x", "x": 0, "y": 0, "breite": 48}
    assert t.bankflaeche(stueck, {"breite": 48}) is None
    assert t.bankflaeche({**stueck, "drehung": 90}, TISCH) is None
