"""Dauertest der Prüfung ereignisfolge.py: keine Kartenfassung wechselt unter den Füßen des Helden.

Warum: Befund des Autors 8.12.2026 abends (Riverton-Pavillon: Fassung wechselte, während der Text erst
„fahrt ihr noch einmal hin“ erzählte). Obergrenze nur senken.
Abhängigkeiten: pipeline/abenteuer/ereignisfolge.py, pytest.
"""

from functools import cache

from pipeline.abenteuer import ereignisfolge as ef
from pipeline.abenteuer.ereignisfolge_bild import bilder_am_anfang
from pipeline.abenteuer.inkfluss import lies

# Stand 8.12.2026 abends (Spieltest-Helfer): nur senken.
OBERGRENZE = 0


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


def test_bild_nach_dem_ansprechen():
    """Der Schulvormittag begann erst im Gespräch mit dem Coach (Befund des Autors, 23.12.2026)."""
    kopf = "=== coach ===\n"
    bild = "In Mathe … #sprecher:erzaehler #szenenbild:brueckeSchulVormittag\n-> END\n"
    satz = "Aufstellung! #sprecher:coachDelgado\n"
    aus = "In der Kantine. #sprecher:erzaehler #szenenbild:aus\n-> END\n"
    assert [b for b, _ in bilder_am_anfang(lies(kopf + bild), 0)] == ["brueckeSchulVormittag"]
    assert bilder_am_anfang(lies(kopf + satz + bild), 0) == []
    assert bilder_am_anfang(lies(kopf + "* [Am Samstag fahren]\n" + bild), 0) == []
    assert bilder_am_anfang(lies(kopf + aus), 0) == []
