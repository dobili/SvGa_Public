"""Tests für die Laufwege über Plätze benannter Figuren (pipeline/abenteuer/laufplatz.py)."""

from pipeline.abenteuer.laufplatz import befunde_der_szene, lade_stunden, pruefe, unterwegs

STUNDEN = {"arbeit": (6, 18), "nacht": (20, 6)}
RUBEN = {"ruben": {"ort": "lockport", "bloecke": [{"von": 9, "bis": 12, "karte": "l.a", "feld": [13, 20]}]}}


def _szene(wann: str = "arbeit", figuren: tuple = ()) -> dict:
    maler = {
        "name": "kahnmaler",
        "typ": "statist",
        "feld": [12, 20],
        "eigenschaften": {"von": "11,20", "bis": "14,20", "wann": wann},
    }
    return {"karte": "l.a", "belebung": [maler], "figuren": list(figuren)}


def test_dauertest_null_befunde():
    assert pruefe() == []


def test_kahnmaler_laeuft_durch_den_kapitaen():
    """So war es bis 22.12.2026: Der Platz der Szene liegt auf dem Laufweg."""
    szene = _szene(figuren=({"name": "ruben", "feld": [11, 20]},))
    assert befunde_der_szene("lockport", szene, {}, STUNDEN) == [
        "platz: lockport:kahnmaler:ruben auf (11, 20)"
    ]


def test_station_nur_zur_selben_stunde():
    assert befunde_der_szene("lockport", _szene(), RUBEN, STUNDEN) == [
        "ablauf: lockport:kahnmaler:ruben auf (13, 20), 9 bis 12 Uhr"
    ]
    assert befunde_der_szene("lockport", _szene("nacht"), RUBEN, STUNDEN) == []


def test_stunden_kommen_aus_der_app():
    stunden = lade_stunden()
    assert stunden["kinder"] == (8, 21) and "tag" in stunden
    assert unterwegs("immer", 3, stunden) and not unterwegs("kinder", 6, stunden)
