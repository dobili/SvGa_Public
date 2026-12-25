"""Dauertest Reisestellen (pipeline/abenteuer/reisestelle.py, Befund des Autors 12.12.2026).

Warum: Am Bahnsteig von Desert Springs ging die Zugfahrt nur an einer unmarkierten Stelle; Bus und
Bahn brauchen einen Fahrplan oder eine Haltestelle, Schiffe einen Schiffer oder eine Gangway.
"""

from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.reisestelle import (
    GEPRUEFT,
    KEIN_REISEZEICHEN,
    alle_befunde,
    befunde,
    fuehrt_weiter,
    hat_zeichen,
    lade_szenen,
    reist_mit_fahrzeug,
    zeichen_ohne_reise,
)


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


def test_reisezeichen_fuehrt_weiter():
    """Mit Monatskarte öffnet die Haltestelle das Reisefenster; eine Kasse nicht."""
    assert fuehrt_weiter("ansehen-dinge.haltestelle")
    assert not fuehrt_weiter("ansehen-dinge.kasse")


def test_reisezeichen_ohne_ausloeser_faellt_auf():
    szene = dict(lade_szenen())["mapleFalls.aussen"][0][1]
    katalog = lade_moebel()
    assert zeichen_ohne_reise("x", szene, {"reisezeichen1"}, katalog) == []
    assert zeichen_ohne_reise("x", szene, set(), katalog) != []


def test_ausnahmen_der_reisezeichen_gibt_es_noch():
    szenen = {stem: szene for liste in lade_szenen().values() for stem, szene in liste}
    fehlt = [
        k
        for k in KEIN_REISEZEICHEN
        if not any(k.split(":")[1] in str(m) for m in szenen[k.split(":")[0]].get("objekte", []))
    ]
    assert fehlt == []
