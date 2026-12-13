"""Dauertest: Statistenwege führen nur über Kacheln, die der Held betreten kann.

Warum: Befund des Autors 13.12.2026 (Foto 12, Maisfeld auf der Prärie): Statisten liefen durch das
Feld, in das der Held nicht kommt, und waren dort nicht ansprechbar (pipeline/abenteuer/statistenweg.py).
"""

from pipeline.abenteuer.statistenweg import GEPRUEFT, befunde_der_szene, pruefe, weg


def test_weg_erst_waagerecht_dann_senkrecht():
    assert weg((1, 1), (3, 2)) == [(1, 1), (2, 1), (3, 1), (3, 2)]
    assert weg((3, 2), (1, 1)) == [(3, 2), (2, 2), (1, 2), (1, 1)]


def test_weg_durch_eine_wand_ist_ein_befund():
    szene = {
        "karte": "probe.karte",
        "raster": ["#####", "#.#.#", "#...#", "#####"],
        "objekte": [],
        "ausloeser": [],
        "belebung": [
            {"name": "gast", "typ": "statist", "feld": [1, 1], "eigenschaften": {"von": "1,1", "bis": "3,1"}}
        ],
    }
    assert len(befunde_der_szene("probe", szene, {})) == 1


def test_keine_szene_hat_einen_statistenweg_ueber_gesperrte_kacheln():
    assert pruefe() == []
    assert all(":" in k and grund for k, grund in GEPRUEFT.items())
