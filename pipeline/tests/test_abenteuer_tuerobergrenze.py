"""Dauertest: Haustüren draußen höchstens doppelt so hoch wie die Figur (tuerobergrenze.py, 1.1.2027)."""

from pipeline.abenteuer.bauteilregeln import lade_bauteile
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.tuerobergrenze import OFFEN, pruefe, zu_hoch


def test_antiquariat_in_voller_groesse_ist_ein_befund():
    szene = {"art": "aussen", "objekte": [{"moebel": "ds6BahnhofAlt", "feld": [20, 9]}]}
    moebel, bauteile = lade_moebel(), lade_bauteile()
    assert list(zu_hoch(szene, moebel, bauteile)) == ["ds6BahnhofAlt"]
    szene["objekte"][0]["massstab"] = 0.8
    assert zu_hoch(szene, moebel, bauteile) == {}


def test_keine_neue_zu_hohe_tuer_und_offene_liste_nur_kuerzer():
    befunde, namen = pruefe()
    assert befunde == []
    assert namen >= OFFEN, f"erledigt, aus OFFEN streichen: {sorted(OFFEN - namen)}"
