"""Dauertest: Keine Figur steht auf einer Haltestelle oder einem Übergang (``ausloeserfrei.py``).

Warum: Prüfung von Akt 2 (23.12.2026): Mama stand nach dem Weihnachts-Zeitraffer auf dem Bushalt von
Ironwood, und der Knopf zeigte „Sprechen“ statt des Busses.
"""

from pipeline.abenteuer.ausloeserfrei import GEPRUEFT, alle, ausloeserfelder, bleibt_beim_helden

KOMMT = ("Mama kommt.", [("gehe", "mamaBus>held")])
KARTE = "ironwood.aussen"


def test_kein_ausloeser_ist_besetzt():
    funde = alle()
    assert {s: a for s, a in funde.items() if s not in GEPRUEFT} == {}
    assert GEPRUEFT.keys() <= funde.keys(), "veraltet: Eintrag löschen"


def test_wer_beim_helden_bleibt():
    zurueck = ("Silvester.", [("stelle", "mamaBus>18,28")])
    assert bleibt_beim_helden([KOMMT], KARTE) == {"mamaBus"}
    assert bleibt_beim_helden([KOMMT, zurueck], KARTE) == set()
    assert bleibt_beim_helden([KOMMT, ('~ reise("riverton.aussen", "bahnhof")', [])], KARTE) == set()
    # Eine Reise auf dieselbe Karte stellt die Figuren nicht neu auf.
    assert bleibt_beim_helden([KOMMT, ('~ reise("ironwood.aussen", "bushaltestelle")', [])], KARTE)


def test_nur_haltestellen_und_uebergaenge_zaehlen():
    halt = {"type": "ausloeser", "name": "busRiverton", "x": 160, "y": 448, "width": 32, "height": 16}
    plakat = {"type": "ausloeser", "name": "plakat", "x": 0, "y": 0}
    assert ausloeserfelder([halt, plakat], set()) == {(10, 28): "busRiverton", (11, 28): "busRiverton"}
    assert ausloeserfelder([plakat], {"plakat"}) == {(0, 0): "plakat"}
