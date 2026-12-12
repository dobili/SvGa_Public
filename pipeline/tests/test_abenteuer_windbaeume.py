"""Dauertest der Windbäume (pipeline/abenteuer/windbaeume.py, Befund des Autors 12.12.2026): je Karte
nur eine Windrichtung, und jedes Bild eines Windbaums trägt im Katalog sein Feld ``wind``."""

from pipeline.abenteuer.windbaeume import pruefe, richtung, zaehle


def test_spiegeln_kehrt_die_richtung_um():
    kiefer = {"wind": "rechts"}
    assert richtung(kiefer, {}) == "rechts"
    assert richtung(kiefer, {"spiegeln": True}) == "links"
    assert richtung({}, {"spiegeln": True}) is None


def test_zaehle_je_richtung():
    katalog = {"kiefer": {"wind": "rechts", "quelle": "k.png"}, "fichte": {"quelle": "f.png"}}
    szene = {"objekte": [{"moebel": "kiefer"}, {"moebel": "kiefer", "spiegeln": True}, {"moebel": "fichte"}]}
    assert zaehle(szene, katalog) == {"links": 1, "rechts": 1}


def test_alle_karten_ohne_befund():
    assert pruefe() == []
