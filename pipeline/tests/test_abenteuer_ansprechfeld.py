"""Dauertest: Jede sitzende Figur hat ein Ansprechfeld (pipeline/abenteuer/ansprechfeld.py).

Warum: Spieltest Akt 1, 8.12.2026 abends (Szene 128): Der Held stand auf der Stammbank.
"""

from pipeline.abenteuer import ansprechfeld as af
from pipeline.abenteuer.stationslage import Station

# Stand 9.12.2026: nur senken.
OBERGRENZE = 0


def test_jede_sitzende_figur_hat_ein_ansprechfeld():
    liste = af.befunde()
    assert len(liste) <= OBERGRENZE, [(st.karte, st.feld, fassung) for st, fassung in liste]


def test_sitzflaeche_wie_die_app():
    class Karte:
        sitze = [{"x": 48, "y": 32, "breite": 32, "hoehe": 16}]

    assert af.ist_sitzflaeche(Karte(), (3, 2)) and af.ist_sitzflaeche(Karte(), (4, 2))
    assert not af.ist_sitzflaeche(Karte(), (5, 2)) and not af.ist_sitzflaeche(Karte(), (3, 3))


def test_station_ohne_freies_feld_faellt_auf():
    class Karte:
        sitze = [{"x": 0, "y": 0, "breite": 48, "hoehe": 48}]
        eigene = set()

        def _fuss_gesperrt(self, x, y):
            return False

    assert not af.ansprechbar(Karte(), Station("test", "k", (1, 1), "sitzt"))
    Karte.sitze = []
    assert af.ansprechbar(Karte(), Station("test", "k", (1, 1), "sitzt"))
