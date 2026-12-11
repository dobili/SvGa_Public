"""Dauertest „Hauptweg ohne Pfeil“ (pipeline/abenteuer/hauptweg.py, Grundsatz des Autors 11.12.2026).

Warum: Die Hauptgeschichte soll sich aus Dialogen und angesehenen Gegenständen finden lassen, nicht
nur über die Pfeile im Tagebuch; am Ziel löst der ganze sichtbare Gegenstand aus. Die Zahl der
offenen Befunde je Akt darf nur sinken (Ziel 0); die übrigen Tests prüfen die Regeln an kleinen Fällen.
"""

from pipeline.abenteuer.hauptweg import GEPRUEFT, alle_befunde, befunde, nennt
from pipeline.abenteuer.hauptweg_flaeche import flaeche

# Stand 11.12.2026: Akt 1 und 2 auf 0 (S1); Akt 3 und 4 übernimmt S2.
OBERGRENZE = {1: 0, 2: 0, 3: 8, 4: 16}


def test_offene_befunde_je_akt_werden_nicht_mehr():
    offen = befunde()
    for akt, grenze in OBERGRENZE.items():
        hier = [b for b in offen if b.akt == akt]
        assert len(hier) <= grenze, "\n".join(str(b) for b in hier)


def test_gepruefte_gibt_es_noch():
    schluessel = {b.schluessel for b in alle_befunde()}
    assert [k for k in GEPRUEFT if k not in schluessel] == []


def test_nennt_ganze_woerter():
    assert nennt("Frag im Clubraum nach dem Coach.", {"Clubraum", "Raum"}) == "Clubraum"
    assert nennt("Die Clubräume sind zu.", {"Clubraum"}) == ""


def test_flaeche_zaehlt_felder_und_erkennt_figuren():
    szene = {
        "ausloeser": [{"name": "brett", "feld": [7, 6]}, {"name": "brett", "feld": [8, 6]}],
        "figuren": [{"name": "okafor", "feld": [3, 3]}],
    }
    assert flaeche(szene, "brett") == (2, False)
    assert flaeche(szene, "okafor") == (0, True)


def test_flaeche_zaehlt_bereich():
    """Auslöser mit ``bereich`` (S4, 11.12.2026): Bahnsteig Desert Springs als Rechteck."""
    szene = {"ausloeser": [{"name": "bahnhof", "feld": [32, 7], "bereich": [30, 6, 33, 7]}]}
    assert flaeche(szene, "bahnhof") == (8, False)
