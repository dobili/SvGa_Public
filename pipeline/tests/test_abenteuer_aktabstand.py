"""Nachbarakte unterscheiden sich (Wunsch des Autors, 15.12.2026; Klangplan A0.15).

Warum: Akt 2 soll anders klingen als Akt 1, damit die Musik abwechslungsreich bleibt. Geprüft werden
Tonart, Takt und Hauptinstrument der Ortsstücke (aktabstand.py); spätere Akte kommen bei ihrer
Umstellung dazu; entfernte Akte (Akt 1 gegen Akt 3) mit den lockeren Regeln.
"""

from pipeline.abenteuer.ton.aktabstand import (
    befunde,
    befunde_locker,
    hauptinstrument,
    steckbriefe,
    tabelle,
    takt,
)
from pipeline.abenteuer.ton.stuecke import alle


def _satz(kennung: str):  # noqa: ANN202 (Satz)
    return next(s for s in alle() if s.kennung == kennung)


def test_akt_2_unterscheidet_sich_von_akt_1():
    assert befunde(1, 2) == []


def test_akt_3_unterscheidet_sich_von_akt_2():
    assert befunde(2, 3) == []


def test_akt_3_ist_keine_kopie_von_akt_1():
    assert befunde_locker(1, 3) == []


def test_akt_4_unterscheidet_sich_von_akt_3():
    assert befunde(3, 4) == []


def test_akt_4_ist_keine_kopie_von_akt_1():
    # Ausnahme mit Grund: der Herbst im Epilog klingt bewusst wie Maple Falls in Akt 1 (RUECKBLICKE).
    assert befunde_locker(1, 4) == []


def test_takte_wie_man_sie_hoert():
    assert takt(_satz("mapleFalls")) == "6/8"
    assert takt(_satz("cedarCreek")) == "3/4"
    assert takt(_satz("riverton.nacht")) == "12/8"
    assert takt(_satz("riverton.pavillon")) == "2/4"
    assert takt(_satz("siliconBay")) == "5/4"
    assert takt(_satz("hochebene")) == "7/8"


def test_hauptinstrument_ist_die_melodie_der_melodiespur():
    assert hauptinstrument(_satz("mapleFalls")) == "floete"
    assert hauptinstrument(_satz("riverton")) == "trompete_gedaempft"


def test_hauptfarben_von_akt_1_tragen_in_akt_2_keine_melodie():
    # Die Hauptfarben, die der Autor für Akt 1 nennt, höchstens als Nebenstimme in Akt 2.
    akt1_farben = {
        "floete",
        "harfe",
        "klarinette",
        "horn",
        "glasharfe",
        "cembalo",
        "mundharmonika",
        "ukulele",
        "geige",
    }
    assert {s.hauptinstrument for s in steckbriefe(2)}.isdisjoint(akt1_farben)


def test_regel_greift():
    # Gegenprobe: Akt 1 gegen sich selbst teilt alles, die Regeln melden es.
    assert befunde(1, 1) and befunde_locker(1, 1)
    assert all(zeile[4] != "nichts" for zeile in tabelle(1, 1))
