"""Dauertest Reisestellen (pipeline/abenteuer/reisestelle.py, Befund des Autors 12.12.2026).

Warum: Am Bahnsteig von Desert Springs ging die Zugfahrt nur an einer unmarkierten Stelle; Bus und
Bahn brauchen einen Fahrplan oder eine Haltestelle, Schiffe einen Schiffer oder eine Gangway.
"""

from pipeline.abenteuer.reisestelle import GEPRUEFT, alle_befunde, befunde, hat_zeichen, reist_mit_fahrzeug


def test_keine_reisestelle_ohne_zeichen():
    assert befunde() == []


def test_gepruefte_gibt_es_noch():
    offen = {b.rsplit(":", 1)[0] for b in alle_befunde()}
    assert [k for k in GEPRUEFT if k not in offen] == []


def test_bahnsteig_desert_springs_reist_mit_dem_zug():
    assert reist_mit_fahrzeug("desert-springs-aussen.bahnhof")


def test_fahrplan_oder_figur_macht_die_stelle_erkennbar():
    leer = {"objekte": [], "figuren": []}
    mit_figur = {"objekte": [], "figuren": [{"name": "ruben", "feld": [5, 5]}]}
    assert not hat_zeichen(leer, {(4, 5)}, {})
    assert hat_zeichen(mit_figur, {(4, 5)}, {})
