"""Dauertest „Seitenwände der Felsen“ (pipeline/abenteuer/felskante.py, Befund 13 des Autors).

Warum: Seitenwände standen neben einer Südwand oder brachen ab und setzten versetzt wieder an
(Fotos 12 und 13, 10.12.2026) oder standen als Stummel von einer Reihe über einer tieferen Kante
(Foto 11). Die Zahl der offenen Befunde darf nur sinken (Ziel 0); die übrigen Tests prüfen die
Regeln an kleinen Rastern.
"""

import json

from pipeline.abenteuer.felskante import (
    GEPRUEFT,
    alle_befunde,
    befunde,
    leisten,
    streifen,
    stummel,
    unterbrochen,
)
from pipeline.abenteuer.kartenbau import INHALTE

# Stand 10.12.2026 nachts: 0 offen (Diner behoben, 8 pixelgleiche Stellen in GEPRUEFT). Nur senken.
OBERGRENZE = 0


def test_offene_befunde_werden_nicht_mehr():
    offen = befunde()
    assert len(offen) <= OBERGRENZE, "\n".join(str(b) for b in offen)


def test_gepruefte_gibt_es_noch():
    schluessel = {b.schluessel for b in alle_befunde()}
    assert [k for k in GEPRUEFT if k not in schluessel] == []


def test_streifen_wie_der_zeichner():
    """Canyonpfad: Am Ostrand des Plateaus (x 28) zeichnet klippenbild einen Seitenstreifen (Reihe 43)."""
    szene = json.loads(
        (INHALTE / "szenen" / "weg-delacroix-desert-canyonpfad.json").read_text(encoding="utf-8")
    )
    assert (28, 5) in streifen(szene["raster"], szene)


def test_frei_stehende_leiste():
    raster = [".....", "..#..", "..#..", "..#..", "....."]
    assert leisten(raster) == [(2, 1)]
    assert leisten([".....", "..#..", "....."]) == []


def test_luecke_im_streifen_ist_unterbrochen():
    felder = {(2, 0): "links", (2, 1): "links", (3, 3): "links", (3, 4): "links"}
    assert unterbrochen(felder) == [(3, 3)]
    treppe = {(2, 0): "links", (3, 2): "links", (4, 4): "links"}
    assert unterbrochen(treppe) == []
    durchgezogen = {(2, 0): "links", (2, 1): "links", (2, 2): "links"}
    assert unterbrochen(durchgezogen) == []


def test_stummel_ueber_tieferer_kante():
    """Foto 11: Absatz von zwei Reihen vor einem tieferen Band, Streifen nur eine Reihe hoch."""
    raster = ["#.....", "#.....", "###...", "###...", "######"]
    assert stummel(raster, {(2, 3): "links"}) == [(2, 3)]
    wand = {(2, 2): "links", (2, 3): "links"}
    assert stummel(raster, wand) == []
    stufe = ["###...", "###...", "......"]
    assert stummel(stufe, {(2, 1): "links"}) == []
