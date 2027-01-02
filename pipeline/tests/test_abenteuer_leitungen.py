"""Dauertest: Masten einer Reihe sind mit Draht verbunden (leitungen.py, Befund 30 des Autors, 1.1.2027)."""

from pipeline.abenteuer.leitungen import pruefe, pruefe_stuecke


def _mast(x: int, y: int) -> dict:
    return {"name": "iwStrommast", "x": x, "y": y, "breite": 16, "hoehe": 64}


def test_reihe_ohne_draht_ist_ein_befund():
    masten = [_mast(272, 0), _mast(272, 144)]
    draht = {"name": "sx9LeitungLaengs", "x": 272, "y": 64, "breite": 16, "hoehe": 80}
    assert len(pruefe_stuecke("probe", masten)) == 1
    assert pruefe_stuecke("probe", [*masten, draht]) == []
    assert pruefe_stuecke("probe", [_mast(0, 0)]) == []


def test_keine_masten_ohne_leitung():
    assert pruefe() == []
