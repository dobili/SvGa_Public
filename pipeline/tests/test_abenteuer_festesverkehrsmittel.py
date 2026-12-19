"""Dauertest festes Verkehrsmittel (Befund des Autors zu 0.4.2, 19.12.2026): Kein Bus- oder
Zug-Möbel steht auf einer benutzten Karte, auf der Busse oder Züge derselben Art fahren; geparkte
Kulisse steht mit Grund in GEPRUEFT (pipeline/abenteuer/festesverkehrsmittel.py)."""

from pipeline.abenteuer.festesverkehrsmittel import art_des_moebels, befunde, veraltete_ausnahmen


def test_arten_der_moebel():
    assert art_des_moebels("fz11SchulbusRechts", {"art": "fahrzeug"}) == "bus"
    assert art_des_moebels("pd18Wuestenzug", {"art": "fahrzeug"}) == "zug"
    assert art_des_moebels("cr10SattelzugVorn", {"art": "fahrzeug"}) is None
    assert art_des_moebels("wg4Busch", {"art": "busch"}) is None
    assert art_des_moebels("ws5AutoBlau", {"art": "fahrzeug"}) is None


def test_kein_festes_verkehrsmittel():
    assert befunde() == []


def test_ausnahmen_noch_noetig():
    assert veraltete_ausnahmen() == []
