"""Tests der Prüfdaten für Prüfampel und Regler des Karteneditors (editorpruefdaten.py, 20.12.2026)."""

from pipeline.abenteuer import editorpruefdaten, proportionen


def test_proportionen_mit_band_der_pipeline():
    katalog = {
        "stuhl": {"art": "stuhl", "hoehe": 32},
        "hocker": {"art": "stuhl", "hoehe": 16},
        "lampe": {"art": "lampe", "hoehe": 20},
        "ungemessen": {"art": "bank", "hoehe": 32},
        next(iter(proportionen.AUSNAHMEN)): {"art": "tisch", "hoehe": 32},
    }
    hoehen = {"stuhl": 22, "hocker": 12, "lampe": 20, next(iter(proportionen.AUSNAHMEN)): 30}
    daten = editorpruefdaten.proportionsdaten(katalog, hoehen)
    assert daten["stuhl"] == {
        "art": "stuhl",
        "band": list(proportionen.BAENDER["stuhl"]),
        "hoehe": 22,
        "massstab": 1.0,
    }
    assert daten["hocker"]["band"] == list(proportionen.OHNE_LEHNE)
    assert set(daten) == {"stuhl", "hocker"}  # Tischlampe, ungemessen und Ausnahme bleiben draußen


def test_zustandsfassungen_je_grundkarte():
    orte = [
        {
            "karten": [
                {"datei": "karten/a.json", "zustaende": {"x": "karten/a-x.json", "y": "karten/fehlt.json"}}
            ]
        }
    ]
    szenen = [("a.json", {"datei": "karten/a.json"}), ("a-x.json", {"datei": "karten/a-x.json"})]
    assert editorpruefdaten.zustandsfassungen(orte, szenen) == {"a.json": {"x": "a-x.json"}}


def test_zeitdaten_bringt_tagesablaeufe():
    daten = editorpruefdaten.zeitdaten([], [])
    assert daten["zustaende"] == {}
    assert len(daten["tagesablaeufe"]) > 100


def test_reiseziele_aus_dialogen_auch_ueber_spruenge():
    orte = [
        {
            "karten": [{"kennung": "fluss.steg"}, {"kennung": "fluss.ufer"}],
            "ausloeser": [
                {"name": "faehre", "dialog": "fluss-steg.faehre"},
                {"name": "tafel", "karte": "fluss.ufer", "dialog": "fluss-steg.tafel"},
                {"name": "tor", "art": "uebergang"},
            ],
        }
    ]
    ink = {
        "fluss-steg": "=== faehre ===\nAb geht es.\n-> ueberfahrt\n"
        '=== ueberfahrt ===\n~ reise("insel.hafen", "steg")\n'
        "=== tafel ===\nNur lesen.\n"
    }
    assert editorpruefdaten.reiseziele(orte, ink) == {
        "fluss.steg": ["insel.hafen"],
        "fluss.ufer": ["insel.hafen"],
    }
