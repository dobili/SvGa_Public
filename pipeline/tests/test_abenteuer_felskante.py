"""Dauertest „Seitenwände der Felsen“ (pipeline/abenteuer/felskante.py, Befund 13 des Autors).

Warum: Seitenwände standen neben einer Südwand oder brachen ab und setzten versetzt wieder an
(Fotos 12 und 13, 10.12.2026). Die Zahl der offenen Befunde darf nur sinken (Ziel 0); die übrigen
Tests prüfen die Regeln an kleinen Rastern.
"""

from pipeline.abenteuer.felskante import GEPRUEFT, alle_befunde, befunde, streifen, unterbrochen

# Stand 10.12.2026 nachts: 16 offen (Diner behoben; Canyonrand, Canyonpfad, Steinbruch, Ironwood …). Nur senken.
OBERGRENZE = 16


def test_offene_befunde_werden_nicht_mehr():
    offen = befunde()
    assert len(offen) <= OBERGRENZE, "\n".join(str(b) for b in offen)


def test_gepruefte_gibt_es_noch():
    schluessel = {b.schluessel for b in alle_befunde()}
    assert [k for k in GEPRUEFT if k not in schluessel] == []


def test_seitenwand_ist_eine_spalte_zwischen_boden_mit_wand_am_fuss():
    raster = ["..#..", "..#..", "###..", "....."]
    assert {(2, 0), (2, 1)} <= set(streifen(raster))


def test_luecke_im_streifen_ist_unterbrochen():
    felder = {(2, 0): "links", (2, 1): "links", (3, 3): "links", (3, 4): "links"}
    assert unterbrochen(felder) == [(3, 3)]
    durchgezogen = {(2, 0): "links", (2, 1): "links", (2, 2): "links"}
    assert unterbrochen(durchgezogen) == []
