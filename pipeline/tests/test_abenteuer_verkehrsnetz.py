"""Tests für den Kern der Verkehrsprüfung (pipeline/abenteuer/verkehrsnetz.py).

Warum: Wunsch des Autors (11.12.2026), Verkehr auf den Karten. Routen liegen auf Straße oder Gleis,
enden am Rand oder an Bahnhof und Depot, knicken je Schritt höchstens um 45°.
"""

import json
from pathlib import Path

from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.verkehrsnetz import brueckenflaeche, endziele, fahrbahn, gleis, pruefe_route, sperren

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
GROESSE = (10, 6)
STRASSE = {(x, y) for x in range(10) for y in (2, 3)}


def test_gerade_route_von_rand_zu_rand():
    route = [(x, 2) for x in range(10)]
    assert pruefe_route(route, STRASSE, set(), set(), GROESSE) == []


def test_sprung_knick_und_fahrbahn_werden_gemeldet():
    route = [(0, 2), (1, 2), (3, 2), (3, 3), (3, 4)]
    befunde = " | ".join(pruefe_route(route, STRASSE, set(), set(), GROESSE))
    assert "Sprung von (1, 2) nach (3, 2)" in befunde
    assert "(3, 4) liegt nicht auf der Fahrbahn" in befunde
    assert "Ende (3, 4) weder am Rand noch an Bahnhof oder Depot" in befunde  # Rand heißt Reihe 5


def test_knick_ueber_45_grad_und_45_grad_erlaubt():
    erlaubt = {(x, y) for x in range(10) for y in range(6)}
    rechtwinklig = [(0, 2), (1, 2), (2, 2), (2, 3), (2, 4), (2, 5)]
    schraeg = [(0, 2), (1, 2), (2, 3), (2, 4), (2, 5)]
    assert any("Knick" in b for b in pruefe_route(rechtwinklig, erlaubt, set(), set(), GROESSE))
    assert not any("Knick" in b for b in pruefe_route(schraeg, erlaubt, set(), set(), GROESSE))


def test_ende_an_bahnhof_statt_rand_und_sperre():
    route = [(0, 2), (1, 2), (2, 2), (3, 2), (4, 2)]
    ohne_ziel = pruefe_route(route, STRASSE, {(2, 2)}, set(), GROESSE)
    assert "(2, 2) trifft eine Sperre" in ohne_ziel
    assert any("Ende (4, 2)" in b for b in ohne_ziel)
    assert not any("Ende" in b for b in pruefe_route(route, STRASSE, set(), {(6, 2)}, GROESSE))


def test_desert_springs_hat_strasse_bis_westrand_gleis_und_bahnhof():
    szene = json.loads((SZENEN / "desert-springs-aussen.json").read_text(encoding="utf-8"))
    katalog = lade_moebel()
    strasse = fahrbahn(szene)
    assert (0, 18) in strasse and (0, 20) in strasse
    route = [(x, 19) for x in range(0, 10)]
    assert pruefe_route(route, strasse, sperren(szene, katalog), {(10, 19)}, (60, 40)) == []
    assert (40, 3) in gleis(szene, katalog)
    assert endziele(szene, katalog), "Bahnhof von Desert Springs als Endziel"


def test_felder_jenseits_des_rands_sind_unsichtbar():
    """S4 (12.12.2026): Routenpunkte jenseits des Rands sind erlaubt; dort fährt das Fahrzeug unsichtbar."""
    route = [(x, 2) for x in range(12, -1, -1)]  # beginnt drei Felder hinter dem Ostrand
    assert pruefe_route(route, STRASSE, set(), set(), GROESSE, ("rand", "rand")) == []


def test_moebel_auf_der_bruecke_sperren_die_fahrbahn_darunter_nicht():
    """Glasbrücke über die Autobahn: Geländer und Streamtisch stehen auf Deck und Plattform."""
    from pipeline.abenteuer.kartenbau import platziere

    katalog = lade_moebel()
    szene = json.loads((SZENEN / "weg-ironwood-silicon-glasbruecke.json").read_text(encoding="utf-8"))
    flaeche = brueckenflaeche(platziere(szene, katalog)[0], katalog)
    assert {(56, 9), (62, 5), (65, 7), (79, 14)} <= flaeche
    assert not {(56, 9), (62, 5), (65, 7), (79, 14)} & sperren(szene, katalog)
    assert (80, 5) in sperren(szene, katalog)  # Leitplanke neben der Ausfahrt, nicht auf der Brücke
