"""Tests für wandspalt.py (Spalt hinter aufrechten Möbeln an der Wand, Befunde 13.12. und 18.12.2026).

Warum: Freistehende Regale sperren nur ihren Fuß (man geht dahinter, B17), vor einer Wand darf aber kein
Spalt bleiben (Foto 2 vom 13.12.2026). Kleine Szenen prüfen die Regel, der Dauertest alle Innenszenen.
"""

from pipeline.abenteuer import wandspalt as W
from pipeline.abenteuer.moebelliste import lade_moebel

MOEBEL = lade_moebel()
OBERGRENZE = 0  # Stand 23.12.2026 (vorher 18), nur senken


def _raum(regal_reihe: int) -> dict:
    """Raum 8 × 10 Kacheln mit zwei Reihen Nordwand und einem Bücherregal (cc4RegalB, Fuß y 24 bis 40)."""
    raster = ["########", "########"] + ["#......#"] * 7 + ["########"]
    return {
        "art": "innen",
        "raster": raster,
        "objekte": [{"moebel": "cc4RegalB", "feld": [3, regal_reihe]}],
        "ausloeser": [{"name": "start", "feld": [3, 8]}],
    }


def test_regal_mitten_im_raum_ohne_befund():
    assert W.pruefe_szene("probe", _raum(5), MOEBEL) == []


def test_regal_mit_spalt_zur_wand_ist_befund():
    befunde = W.pruefe_szene("probe", _raum(2), MOEBEL)
    assert [b.moebel for b in befunde] == ["cc4RegalB"]


def test_aussenszene_zaehlt_nicht():
    assert W.pruefe_szene("probe", dict(_raum(2), art="aussen"), MOEBEL) == []


def test_alle_innenszenen_ohne_neuen_spalt():
    neu = [b for b in W.pruefe() if not W.eng_gemessen(b) and (b.szene, b.moebel, b.feld) not in W.OFFEN]
    assert neu == []


def test_offene_liste_wird_nur_kuerzer():
    befunde = {(b.szene, b.moebel, b.feld) for b in W.pruefe()}
    assert len(W.OFFEN) <= OBERGRENZE
    assert W.OFFEN <= befunde, f"erledigt, bitte aus OFFEN streichen: {sorted(W.OFFEN - befunde)}"


def test_gemessene_spalte_gibt_es_noch():
    befunde = {(b.szene, b.moebel, b.feld) for b in W.pruefe()}
    assert W.GEMESSEN <= befunde, f"Spalt weg, Eintrag streichen: {sorted(W.GEMESSEN - befunde)}"


def test_gemessener_spalt_wird_befund_wenn_er_waechst():
    schluessel = min(W.GEMESSEN)
    eng = W.Befund(*schluessel, punkte=3, beispiel=(0, 0), hoehe=W.ENG - 4)
    weit = W.Befund(*schluessel, punkte=3, beispiel=(0, 0), hoehe=W.ENG)
    assert W.eng_gemessen(eng) and not W.eng_gemessen(weit)
