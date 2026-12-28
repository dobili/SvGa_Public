"""Figuren kommen an den Stationen ihres Tagesablaufs an (Funde 23.12.2026 Zane und Rae, N127 28.12.2026).

Zweck: Dauertest zu pipeline/abenteuer/uhrhalt.py. Vorher stand hier eine offene Liste von 15 Figuren,
die ein dauerhaftes ``wenn`` am Szenenplatz hielt; seit dem 28.12.2026 folgen alle der Uhr.
Rolle: über orte.json und tagesablaeufe.json; neue Ausnahmen nur mit Grund in ``GEPRUEFT``.
"""

from pipeline.abenteuer.uhrhalt import GEPRUEFT, dauerhaft, festgehalten, funde, verdeckt


def test_jede_station_ist_erreichbar():
    """Neue Figuren mit ``wenn`` brauchen ``uhr: true`` (und bei Bedarf ``fest_wenn``)."""
    assert sorted(funde() - set(GEPRUEFT)) == []


def test_keine_veraltete_ausnahme():
    """Jede Ausnahme trifft noch einen Befund."""
    assert sorted(set(GEPRUEFT) - funde()) == []


def _ort(**figur) -> list[dict]:
    return [{"kennung": "o", "figuren": [{"kennung": "o.a", **figur}]}]


def test_festgehalten_erkennt_haraldsen():
    """Der Fall N127: ``wenn`` ohne ``uhr`` und zwei Plätze; mit ``uhr`` oder einem Platz kein Befund."""
    block = {"von": 5, "bis": 9, "karte": "o.laden", "feld": [2, 6]}
    zwei = {"a": {"ort": "o", "bloecke": [block, {**block, "von": 9, "bis": 16, "feld": [5, 5]}]}}
    assert festgehalten(_ort(wenn="x"), zwei) == {"festgehalten:o.a"}
    assert festgehalten(_ort(wenn="x", uhr=True), zwei) == set()
    assert festgehalten(_ort(wenn="x"), {"a": {"ort": "o", "bloecke": [block]}}) == set()


def test_zweite_figur_haelt_fuer_immer():
    """Wie Carla im Clubraum: ``wenn`` ohne Ende hält die Person, ein endliches nicht."""
    block = {"von": 5, "bis": 9, "karte": "o.laden", "feld": [2, 6]}
    ablauf = {"a": {"ort": "o", "bloecke": [block, {**block, "feld": [5, 5]}]}}

    def orte(**zweite) -> list[dict]:
        erste = {"kennung": "o.a", "sprite": "a.png"}
        return [{"kennung": "o", "figuren": [erste, {"kennung": "o.aClub", "sprite": "a.png", **zweite}]}]

    assert dauerhaft(orte(wenn="nadel > 0"), ablauf) == {"dauerhaft:o.aClub"}
    assert dauerhaft(orte(wenn="x oder nicht y"), ablauf) == {"dauerhaft:o.aClub"}
    assert dauerhaft(orte(wenn="nadel > 0 und nicht fest"), ablauf) == set()
    assert dauerhaft(orte(wenn="nadel > 0", uhr=True), ablauf) == set()


def test_verdeckter_block():
    """Ein Block hinter einem gleich langen ohne ``wenn`` kommt nie dran; hinter einem mit ``wenn`` schon."""
    a, b = {"von": 18, "bis": 21}, {"von": 19, "bis": 21}
    assert verdeckt({"x": {"bloecke": [a, b]}}) == {"verdeckt:x:19-21"}
    assert verdeckt({"x": {"bloecke": [{**a, "wenn": "y"}, b]}}) == set()
