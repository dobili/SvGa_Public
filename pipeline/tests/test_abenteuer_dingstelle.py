"""Dauertest der Prüfung dingstelle.py: Der Satz zum Ansehen kommt nur, wo das Ding steht.

Warum: Befund 23.12.2026 (Musikhaus: Klaviersatz am Schachtisch). OFFEN wird nur kürzer.
Abhängigkeiten: pipeline/abenteuer/dingstelle.py, pytest.
"""

from pipeline.abenteuer import anfassbares
from pipeline.abenteuer import dingstelle as d
from pipeline.abenteuer.spieltest_daten import lade_welt


def test_keine_neuen_funde_und_kein_veralteter_eintrag():
    assert set(d.funde()) == set(d.OFFEN), "neu: Auslöser ans Ding legen; behoben: Eintrag löschen"


def test_offen_wird_nur_kuerzer():
    assert d.OFFEN == {}


def test_ding_in_der_naehe():
    kasse = {"name": "cc4Kasse", "x": 64, "y": 64, "breite": 16, "hoehe": 16}
    assert d.ding_in_der_naehe("kasse", (4, 4), [kasse])
    assert d.ding_in_der_naehe("kasse", (3, 5), [kasse])
    assert not d.ding_in_der_naehe("kasse", (2, 4), [kasse])
    assert not d.ding_in_der_naehe("klavier", (4, 4), [kasse])


def test_art_aus_dem_dialog():
    orte = [
        {
            "ausloeser": [
                {"karte": "a.b", "name": "ding1", "dialog": "ansehen-dinge.schachbrett_partie"},
                {"karte": "a.b", "name": "tuer", "dialog": "a.tuer"},
            ]
        }
    ]
    assert d.dingausloeser(orte) == {("a.b", "ding1"): "schachbrett"}


def test_kreidebild_ohne_ansehen_faellt_auf():
    """Befund des Autors 25.12.2026: Kreidespringer in der Altstadt von Silicon Bay ohne „Ansehen“."""
    welt = lade_welt()
    assert [f.stelle for f in anfassbares.pruefe(welt) if "reide" in f.stelle] == []
    for fassungen in welt.szenen.values():
        for szene in fassungen:
            szene["ausloeser"] = [a for a in szene["ausloeser"] if not a["name"].startswith("kreide")]
    karten = {f.stelle.split()[0] for f in anfassbares.pruefe(welt) if "reide" in f.stelle}
    assert {"siliconBay.altstadt", "riverton.aussen", "wegRivertonIronwood.bruecke"} <= karten
