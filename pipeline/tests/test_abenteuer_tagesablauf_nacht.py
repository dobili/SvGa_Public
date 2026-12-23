"""Tests für die Nachtregeln (pipeline/abenteuer/tagesablauf_nacht.py, Wunsch des Autors 22.12.2026)."""

from pipeline.abenteuer.tagesablauf import lade
from pipeline.abenteuer.tagesablauf_nacht import pruefe_nacht, schlafsoll

WACHE = {"ort": "cedarCreek", "ohne_schlaf": "dienst", "nachtmensch": "bus"}
IMMER = [{"art": "arbeit", "von": 0, "bis": 0, "karte": "cedarCreek.aussen"}]


def test_spieldaten_ohne_befund():
    assert pruefe_nacht(lade()) == []


def test_um_drei_uhr_sitzt_in_cedar_creek_niemand_mehr_auf_der_bank():
    for name in ("okafor", "dunmore", "boateng"):
        (schlaf,) = [b for b in lade()[name]["bloecke"] if b["art"] == "schlaf"]
        assert (schlaf["von"], schlaf["bis"]) == (23, 5), name


def test_schlafstunden_je_rolle():
    assert schlafsoll({"ort": "cedarCreek"}) == 6
    assert schlafsoll({"ort": "cedarCreek", "nachtmensch": "nachtschwaermer"}) == 3
    assert schlafsoll({"ort": "cedarCreek", "kind": True}) == 0
    assert schlafsoll({"ort": "ironwood"}) == 3


def test_leere_stunde_und_fehlender_grund_sind_befunde():
    maple = {"hector": {**WACHE, "ort": "mapleFalls", "bloecke": IMMER}}
    voll = {**maple, "kettering": {**WACHE, "bloecke": IMMER}}
    assert pruefe_nacht(voll) == []
    leer = [{**IMMER[0], "von": 6, "bis": 5}]
    assert pruefe_nacht({**maple, "kettering": {**WACHE, "bloecke": leer}}) == [
        "cedarCreek 5 Uhr: niemand zu treffen"
    ]
    ohne = {k: v for k, v in WACHE.items() if k != "nachtmensch"}
    assert pruefe_nacht({**maple, "kettering": {**ohne, "bloecke": IMMER}}) == [
        "kettering: schläft nie, aber ohne Grund (nachtmensch)"
    ]
