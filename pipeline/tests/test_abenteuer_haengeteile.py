"""Dauertest der Prüfung haengeteile.py: Lichterketten, Banner und Wimpel hängen an beiden Enden.

Befunde B9 und B9b des Autors (18.12.2026): Kette und Banner schwebten neben den Laternen.

Abhängigkeiten: pipeline/abenteuer/haengeteile.py, pytest.
"""

from pipeline.abenteuer import haengeteile as ht

KETTE = "n6Lichterkette"
MAST = "n6Lichtermast"
KATALOG = {KETTE: {"breite": 64, "hoehe": 16}, MAST: {"breite": 16, "hoehe": 48}}
RAHMEN = {KETTE: [0, 1, 64, 14], MAST: [2, 0, 14, 48]}


def _stueck(name: str, x: int) -> dict:
    """Gesetztes Objekt wie aus der Karte, alle auf derselben Höhe."""
    return {"name": name, "x": x, "y": 0, "breite": KATALOG[name]["breite"], "hoehe": KATALOG[name]["hoehe"]}


def _fassung(*gesetzt: dict) -> dict:
    return {"gesetzt": list(gesetzt), "datei": "probe"}


def test_jedes_ende_haengt():
    """Kein Hängeteil auf einer Kartenfassung hat ein freies Ende (Ausnahmen in GEPRUEFT)."""
    befunde = ht.pruefe_alle()
    assert befunde == [], "\n".join(b.zeile() for b in befunde)


def test_kette_zwischen_masten_haengt():
    """Zwei Stücke Ende an Ende von Mastmitte zu Mastmitte: keine Befunde."""
    gut = _fassung(_stueck(MAST, 0), _stueck(KETTE, 8), _stueck(KETTE, 72), _stueck(MAST, 128))
    assert ht.pruefe_fassung("probe", gut, RAHMEN, KATALOG) == []


def test_zu_kurze_kette_schwebt():
    """Ein Stück, das keinen der beiden Masten erreicht: zwei freie Enden."""
    kurz = _fassung(_stueck(MAST, 0), _stueck(KETTE, 20), _stueck(MAST, 128))
    assert len(ht.pruefe_fassung("probe", kurz, RAHMEN, KATALOG)) == 2
