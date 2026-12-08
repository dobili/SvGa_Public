"""Dauertest der Prüfung ereignisfolge.py: keine Kartenfassung wechselt unter den Füßen des Helden.

Warum: Befund des Autors 8.12.2026 abends (Riverton-Pavillon: Fassung wechselte, während der Text erst
„fahrt ihr noch einmal hin“ erzählte). Obergrenze nur senken.
Abhängigkeiten: pipeline/abenteuer/ereignisfolge.py, pytest.
"""

from functools import cache

from pipeline.abenteuer import ereignisfolge as ef

# Stand 8.12.2026 abends (Spieltest-Helfer): nur senken. 53 seit 0.3.169: riverton-pavillon.ink:202
# (clubkampfRivertonBesprochen schaltet die neuen Pavillon-Zuschauer, während der Held dasteht).
OBERGRENZE = 53


@cache
def _offen() -> tuple:
    return tuple(ef.offene(ef.funde()))


def test_offene_funde_unter_obergrenze():
    offen = _offen()
    assert len(offen) <= OBERGRENZE, "\n".join(ef.zeile_fuer(f) for f in offen)


def test_variablen_einer_bedingung():
    assert ef.variablen("nadelIronwood >= 1 und nicht slickAbschiedGesehen") == {
        "nadelIronwood",
        "slickAbschiedGesehen",
    }


def test_schalter_kennt_kartenfassungen():
    assert ef.schalter()["slickAbschiedGesehen"]["riverton.pavillon"] == "fassung"
