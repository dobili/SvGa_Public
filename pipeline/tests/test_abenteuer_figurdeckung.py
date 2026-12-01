"""Tests für pipeline/abenteuer/figurdeckung.py: „überdeckt eine Figur“ zählt nur deckende Pixel.

Fall aus der Sichtprüfung (30.11.2026): Wards Hütte, Kit sitzt rechts am Clubtisch mf2Schachtisch
(48 Pixel breit, deckend nur 13 bis 35). Der leere Bildrand darf seine Kachel nicht „überdecken“.
"""

from pipeline.abenteuer.figurdeckung import gedeckte_kacheln


def test_leerer_bildrand_zaehlt_nicht():
    tisch = {"name": "mf2Schachtisch", "x": 28, "y": 112, "breite": 48, "hoehe": 32}
    # Bildrechteck: Spalten 1 bis 4; deckend 41 bis 62: Spalten 2 bis 3, Kit (4, 8) ist frei.
    assert gedeckte_kacheln(tisch) == (2, 7, 3, 8)


def test_ungemessen_oder_geformt_das_ganze_bild():
    unbekannt = {"name": "gibtEsNicht", "x": 28, "y": 112, "breite": 48, "hoehe": 32}
    assert gedeckte_kacheln(unbekannt) == (1, 7, 4, 8)
    skaliert = {"name": "mf2Schachtisch", "x": 28, "y": 112, "breite": 48, "hoehe": 32, "massstab": 0.75}
    assert gedeckte_kacheln(skaliert) == (1, 7, 4, 8)
