"""Dauertest: Gleiches Ding hat in jeder Fassung einer Karte dasselbe Maß (fassungsmass.py, 2.1.2027)."""

from pipeline.abenteuer.fassungsmass import GEPRUEFT, karten, pruefe, vergleiche

KATALOG = {"kirche": {"art": "gebaeude"}, "tisch": {"art": "tisch"}}


def _stueck(name: str, x: float, y: float, breite: float, hoehe: float) -> dict:
    return {"name": name, "x": x, "y": y, "breite": breite, "hoehe": hoehe}


def test_vergessener_massstab_in_einer_fassung():
    """Die Kapelle bleibt in einer Fassung groß: Fußpunkt gleich, Maß verschieden."""
    gross, klein = _stueck("kirche", 800, 576, 80, 144), _stueck("kirche", 806, 598, 68, 122)
    assert vergleiche([klein], [gross], KATALOG) == ["mass: kirche (68, 122) gegen (80, 144)"]
    assert vergleiche([klein], [klein], KATALOG) == []


def test_verschobenes_haus_aber_nicht_verschobener_tisch():
    haus, tisch = _stueck("kirche", 800, 576, 80, 144), _stueck("tisch", 40, 40, 32, 32)
    assert vergleiche([haus], [{**haus, "x": 808}], KATALOG) == ["lage: kirche um 8 Pixel verschoben"]
    assert vergleiche([tisch], [{**tisch, "x": 48}], KATALOG) == []


def test_zusaetzliches_stueck_zaehlt_nicht():
    """Riverton, Unterschriften: ein kleinerer zweiter Tisch neben dem Schachtisch."""
    tisch, liste = _stueck("tisch", 800, 752, 26, 26), _stueck("tisch", 840, 752, 22, 22)
    assert vergleiche([tisch], [tisch, liste], KATALOG) == []


def test_ironwood_hat_drei_fassungen_und_ausnahmen_haben_einen_grund():
    assert len(karten()["ironwood.aussen"]) == 3
    assert all(len(grund) > 20 for grund in GEPRUEFT.values())


def test_alle_karten_in_allen_fassungen():
    assert pruefe() == []
