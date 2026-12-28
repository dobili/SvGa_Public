"""Dauertest zu pipeline/abenteuer/feuersperre.py (Befund des Autors, 28.12.2026): „0 Befunde“."""

from pipeline.abenteuer import feuersperre
from pipeline.abenteuer.moebelliste import lade_moebel


def test_keine_befunde() -> None:
    befunde = feuersperre.pruefe()
    assert befunde == [], "\n".join(befunde)


def test_halb_offene_feuerstelle_ist_ein_befund() -> None:
    """Die Maske bis zum 28.12.2026 (nur die untere Hälfte gesperrt) fällt auf, eine Figur darin auch."""
    katalog = lade_moebel()
    alt = {**katalog["cp7Feuerstelle"], "maske_fein": ["." * 12] * 6 + ["#" * 12] * 6}
    szene = {
        "raster": ["....."] * 5,
        "objekte": [{"moebel": "cp7Feuerstelle", "feld": [1, 1]}],
        "figuren": [{"name": "marisol", "feld": [3, 2], "blick": "links"}],
    }
    befunde = feuersperre.pruefe_szene("probe", szene, {**katalog, "cp7Feuerstelle": alt})
    assert any("begehbar" in b for b in befunde), befunde
    assert any("marisol" in b for b in befunde), befunde


def test_neues_feuer_braucht_einen_grundriss() -> None:
    assert feuersperre.betrifft("xyFeuerschale", {"art": "deko"})
    assert feuersperre.grundriss("xyFeuerschale", {"art": "deko", "breite": 16, "hoehe": 16}) is None
    assert not feuersperre.betrifft("sx7GeysirDampf1", {"art": "deko"})
