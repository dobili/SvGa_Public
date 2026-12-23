"""Tests für die Tagessprünge (pipeline/abenteuer/tagessprung.py, Probelauf Akt 2, 23.12.2026)."""

from pipeline.abenteuer.tagessprung import GEPRUEFT, WARTET, alle, befunde, spruenge

# So viele Stellen warten noch auf ein bestelltes Bild; die Zahl darf nur sinken (Ziel 0).
WARTET_HOECHSTENS = 12
MONTAG = "=== montag ===\nAm Montag fahrt ihr noch einmal hin. #sprecher:erzaehler #uhr:15+1"


def test_dauertest_null_befunde():
    assert [f"{s.schluessel}:{s.zeile} {s.text[:60]}" for s in befunde()] == []


def test_ausnahmen_gelten_noch_und_werden_weniger():
    gesehen = {s.schluessel for s in alle()}
    assert {**GEPRUEFT, **WARTET}.keys() <= gesehen, "veraltet: Eintrag löschen"
    assert len(WARTET) <= WARTET_HOECHSTENS


def test_naechster_tag_ohne_bild_ist_ein_befund():
    assert [s.knoten for s in spruenge("probe", MONTAG)] == ["montag"]
    assert spruenge("probe", MONTAG.replace("#uhr", "#szenenbild:zugRegen #uhr")) == []


def test_das_bild_der_zeile_davor_zaehlt():
    nacht = "=== a ===\nDie Nacht. #szenenbild:sternenhimmel\nDer Morgen. #uhr:morgen #szenenbild:aus"
    assert spruenge("probe", nacht) == []


def test_am_selben_tag_braucht_es_kein_bild():
    assert spruenge("probe", "=== a ===\nAm Abend. #sprecher:erzaehler #uhr:abend") == []
