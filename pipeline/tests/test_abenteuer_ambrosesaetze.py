"""Dauertest: Ambroses Sätze am Brett verraten nichts (pipeline/abenteuer/ambrosesaetze.py)."""

import pytest

from pipeline.abenteuer.ambrosesaetze import befunde, lade, luecken, pruefe_satz

BRETT = "tisch.ambrose.patzer.akt1.1"


def test_keine_befunde():
    texte = lade()
    assert len(texte["de"]) > 0
    assert befunde(texte) == []


def test_sechs_saetze_je_akt():
    """Auch die Auslöser der Stufe B (Patzer, Opfer, Gabel …) wiederholen sich nicht gleich."""
    texte = lade()
    assert {s: luecken(z) for s, z in texte.items()} == {"de": [], "en": []}
    assert "tisch.ambrose.opfer.akt1: 1 von 6" in luecken({"tisch.ambrose.opfer.akt1.1": "Oh."})


@pytest.mark.parametrize(
    ("satz", "art"),
    [
        ("Pass auf, da droht etwas.", "verboten"),
        ("Das Feld e5 ist schwach.", "verboten"),
        ("Du hättest rochieren sollen.", "verboten"),
        ("Das erkläre ich dir später.", "verboten"),
        ("Schade um den Springer.", "figur"),
        ("Das ist ein sehr langer Satz, der auf keinem Handy in eine Zeile passt.", "zu_lang"),
    ],
)
def test_erkennt_verbotenes(satz, art):
    assert art in pruefe_satz("de", BRETT, satz)


def test_figur_ist_bei_sichtbarem_erlaubt():
    assert pruefe_satz("de", "tisch.ambrose.umwandlung.akt1.1", "Ein Bauer wird Dame.") == []


def test_doppelt_und_ohne_uebersetzung():
    zwei = {BRETT: "Autsch.", "tisch.ambrose.patzer.akt1.2": "Autsch."}
    funde = befunde({"de": zwei, "en": {BRETT: "Ouch."}})
    assert sum(f.startswith("doppelt") for f in funde) == 2
    assert funde[-1] == "ohne_uebersetzung: tisch.ambrose.patzer.akt1.2"
