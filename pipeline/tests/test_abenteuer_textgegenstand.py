"""Dauertest der Prüfung textgegenstand.py: Text gegen Bild (Dinge, Handlung am Ort, Haltung, Bühnen).

Warum: Befunde des Autors 8.12.2026 (Blechschild, Plakat an jeder Laterne, Rivalin „ins Mikrofon“,
Bühne ohne Kollision). Die offenen Funde dürfen nur weniger werden (Obergrenze senken, nie heben);
Beispiele des Autors müssen gefunden werden, solange sie nicht behoben sind.
Abhängigkeiten: pipeline/abenteuer/textgegenstand.py, pytest.
"""

from functools import cache

from pipeline.abenteuer import textgegenstand as tg


@cache
def _offen() -> tuple:
    return tuple(tg.offene(tg.funde()))


# Stand 8.12.2026 abends (Spieltest-Helfer): nur senken. Darin buehne_kollision riverton.aussen, die
# mit schluss/logik-akt34 (S2, Szenen mit kollision true) verschwindet: danach auf 89.
OBERGRENZE = 90


def test_offene_funde_unter_obergrenze():
    offen = _offen()
    assert len(offen) <= OBERGRENZE, "\n".join(tg.zeile_fuer(f) for f in offen[:40])


def test_dinge_ohne_verneinung():
    assert tg._dinge("Am Anleger hängt ein Blechschild.") == ["schild"]
    assert tg._dinge("Die Steintische sind weg, kein Schild mehr.") == []
    assert tg._dinge("Durchs Fenster sieht man den Bus.") == []


def test_menge_an_jeder_laterne():
    treffer = tg.JEDE.search("An jeder Laterne ein Plakat, sauber und glänzend.")
    assert treffer and treffer.group(1) == "Laterne" and treffer.group(2) == "Plakat"


def test_beispiele_des_autors_werden_gefunden():
    schluessel = {f.schluessel for f in _offen()}
    assert any(s.startswith("menge:Plakat an Laterne:riverton-aussen.") for s in schluessel)
    assert any(s.startswith("buehne_kollision:ca7Buehne") for s in schluessel)
