"""Dauertest der Feldbelegung (pipeline/abenteuer/feldbelegung.py).

Warum: Spieltest Akt 2 aus Kindersicht (8.12.2026, Bündel D): Figuren standen auf einem Feld (Held
auf Tamsin und Big Joe, Juno in Slick). Szenen, Tagesabläufe und ``#gehe``/``#stelle`` auf ein Feld
stellen nie zwei Figuren auf dasselbe Feld, „0 Befunde“.
"""

import re

from pipeline.abenteuer import feldbelegung
from pipeline.abenteuer.feldbelegung import GEPRUEFT, alle, befunde, stationen, stehende


def test_keine_befunde():
    """Kein doppelt belegtes Feld ohne Grund."""
    offen = [f.schluessel for f in befunde()]
    assert offen == [], "Figur umstellen oder GEPRUEFT mit Grund:\n" + "\n".join(offen)


def test_eintraege_gibt_es_noch():
    """Jeder Eintrag in GEPRUEFT trifft noch einen Fund (sonst veraltet)."""
    da = {f.schluessel for f in alle()}
    assert [s for s in GEPRUEFT if s not in da] == []


def test_stehende_zaehlt_figuren_und_feste_statisten():
    """Zwei auf (2, 3) werden erkannt, ein wandernder Statist zählt nicht."""
    objekte = [
        {"type": "figur", "name": "tamsin", "x": 32, "y": 48},
        {"type": "statist", "name": "zuschauer", "x": 40, "y": 50},
        {
            "type": "statist",
            "name": "laeufer",
            "x": 32,
            "y": 48,
            "properties": [{"name": "von", "value": "2,3"}, {"name": "bis", "value": "6,3"}],
        },
    ]
    assert stehende(objekte) == {(2, 3): ["tamsin", "zuschauer"]}


def test_stationen_ueber_mitternacht():
    """Ein Block von 21 bis 7 Uhr gilt um 23 und um 3 Uhr, nicht um 12."""
    ablaeufe = {"ward": {"bloecke": [{"von": 21, "bis": 7, "karte": "k", "feld": [1, 2]}]}}
    assert stationen(ablaeufe, "k", 23) == {"ward": (1, 2)}
    assert stationen(ablaeufe, "k", 3) == {"ward": (1, 2)}
    assert stationen(ablaeufe, "k", 12) == {}


def test_main_meldet_null(capsys):
    """Die Befehlszeile endet mit der Zahl der Befunde."""
    assert feldbelegung.main([]) == 0
    assert "0 Befunde" in capsys.readouterr().out


def test_schluessel_ohne_zeilennummer():
    """Schlüssel der gehe-Funde nennen Datei und Knoten, keine Zeilennummer (Meldung S2, 11.12.2026).

    Warum: Mit „summit-city-huette.ink:449“ veraltete der GEPRUEFT-Eintrag, sobald darüber zwei
    Zeilen dazukamen (449 → 451). Knoten, Karte, Feld und Beteiligte bleiben beim Einfügen gleich.
    """
    zeilennummer = re.compile(r"\.ink:\d+")
    gehe = [f.schluessel for f in alle() if f.art == "gehe"]
    assert gehe, "Der Fund in der Hütte (victor_krise) sollte noch auftauchen"
    assert [s for s in gehe + list(GEPRUEFT) if zeilennummer.search(s)] == []
    assert all(f.angabe.startswith("Zeile ") for f in alle() if f.art == "gehe")
