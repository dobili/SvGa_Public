"""Dauertest „Momentstellung“ (pipeline/abenteuer/momentstellung.py, Befund B7 des Autors 18.12.2026).

Warum: Momente in frei gespielten Partien erzählten eine Lage, die nicht auf dem Brett stand. Die
Zahl der offenen Befunde je Staffel darf nur sinken (Ziel 0); die übrigen Tests prüfen die Muster.
"""

from pipeline.abenteuer.momentstellung import (
    GEPRUEFT,
    alle_befunde,
    befunde,
    im_vorspiel,
    stellungszeile,
    vorgespielte_heldenzuege,
)

# Stand 18.12.2026: beide Staffeln 0. Staffel 1: Rückfall des Clubkampfs ab Zug 18
# (clubkampf_bauer_rueckfall) stellungsneutral, Staffel 2: Texte stellungsneutral.
OBERGRENZE = {1: 0, 2: 0}


def test_offene_befunde_je_staffel_werden_nicht_mehr():
    offen = befunde()
    for staffel, grenze in OBERGRENZE.items():
        hier = [b for b in offen if b.staffel == staffel]
        assert len(hier) <= grenze, "\n".join(str(b) for b in hier)


def test_gepruefte_gibt_es_noch():
    schluessel = {b.schluessel for b in alle_befunde()}
    assert [k for k in GEPRUEFT if k not in schluessel] == []


def test_feld_und_figur_mit_lage_sind_befunde():
    assert stellungszeile(["Der Springer auf e5 ist stark."])
    assert stellungszeile(["Ein Bauer steht vor ihrem König."])
    assert stellungszeile(["Ihre Figuren rücken einen Schritt zurück."])


def test_spielweise_ist_frei():
    assert stellungszeile(["Sie spielt, wie man über Eis geht."]) is None
    assert stellungszeile(["Jede Figur hat eine Aufgabe."]) is None
    assert stellungszeile(["Was hängt? Geh sie durch."]) is None


def test_vorspiel_deckt_fruehe_momente():
    fern = {
        "farbe": "white",
        "startstellung": {"fen": "8/8/8/8/8/8/8/8 w - - 0 41"},
        "vorspiel": {"linie": ["a"] * 9},
    }
    assert vorgespielte_heldenzuege(fern) == 5
    assert vorgespielte_heldenzuege({**fern, "farbe": "black"}) == 4
    assert vorgespielte_heldenzuege({**fern, "farbe": "zufall"}) == 0
    assert im_vorspiel({"abZug": 5}, 5) and not im_vorspiel({"abZug": 6}, 5)
    assert not im_vorspiel({"abZug": 3, "uhrUnter": 60}, 5)
