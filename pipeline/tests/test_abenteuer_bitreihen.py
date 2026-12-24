"""Bitreihen (bitreihen.py) gegen die einfache Rechnung Zelle für Zelle.

Warum: Die Prüfer der Begehbarkeit rechnen seit 24.12.2026 mit ganzen Reihen statt mit Zellen. Der
Test zieht zufällige kleine Karten und vergleicht mit der Definition; ein Fehler fiele sonst erst auf,
wenn ein Prüfer einen Befund übersieht.
"""

import random

from pipeline.abenteuer import bitreihen as B
from pipeline.abenteuer.durchlass import bereiche
from pipeline.abenteuer.engstelle import (
    KOERPERTIEFE,
    Laufgitter,
    erreichte_lagen,
    masse,
    mittenkachel,
    stellplaetze,
)
from pipeline.abenteuer.fusspunkte import Stellen

KARTEN = 60
KOERPER = [(3, 1), (4, 2), 3, 4, (1, 1)]


def _karte(zufall: random.Random) -> tuple[set, int, int]:
    """Gesperrte Zellen (auch außerhalb der Karte), Breite, Höhe."""
    breite, hoehe = zufall.randint(1, 24), zufall.randint(1, 24)
    zahl = int(breite * hoehe * zufall.choice([0.02, 0.1, 0.25]))
    zellen = {(zufall.randint(-2, breite + 1), zufall.randint(-2, hoehe + 1)) for _ in range(zahl)}
    return zellen, breite, hoehe


def _frei(gesperrt: set, breite: int, hoehe: int, x: int, y: int, kb: int, kh: int) -> bool:
    """Liegt das Rechteck in der Karte und ist es frei?"""
    if x < 0 or y < 0 or x + kb > breite or y + kh > hoehe:
        return False
    return not any((i, j) in gesperrt for i in range(x, x + kb) for j in range(y, y + kh))


def test_stellplaetze_wie_die_definition():
    zufall = random.Random(1)
    for _ in range(KARTEN):
        gesperrt, breite, hoehe = _karte(zufall)
        koerper = zufall.choice(KOERPER)
        kb, kh = masse(koerper)
        tief = max(kh, KOERPERTIEFE)
        erwartet = bytearray(
            _frei(gesperrt, breite, hoehe, x, y, kb, kh)
            and any(_frei(gesperrt, breite, hoehe, x, y - k, kb, tief) for k in range(tief - kh + 1))
            for y in range(hoehe)
            for x in range(breite)
        )
        assert stellplaetze(gesperrt, breite, hoehe, koerper) == erwartet


def test_erreichte_lagen_und_bereiche_wie_schritt_fuer_schritt():
    zufall = random.Random(2)
    for _ in range(KARTEN):
        gesperrt, breite, hoehe = _karte(zufall)
        koerper = zufall.choice(KOERPER)
        gitter = Laufgitter(gesperrt, breite, hoehe, koerper)
        lagen = [(x, y) for y in range(hoehe) for x in range(breite) if gitter.steht(x, y)]
        offen, teile = set(lagen), []
        for lage in lagen:
            if lage not in offen:
                continue
            teil, rand = {lage}, [lage]
            while rand:
                neue = set(gitter.nachbarn(*rand.pop())) - teil
                teil |= neue
                rand += neue
            offen -= teil
            teile.append(teil)
        assert bereiche(gitter) == teile
        start = {(zufall.randrange(6), zufall.randrange(6))}
        erwartet = {x for t in teile if any(mittenkachel(*x, koerper) in start for x in t) for x in t}
        assert erreichte_lagen(gitter, koerper, start) == erwartet
        assert erreichte_lagen(gitter, koerper, set()) == set(lagen)


def test_bytes_und_reihen_sind_umkehrbar():
    feld = bytearray([1, 0, 0, 0, 1, 1])
    assert B.aus_bytes(feld, 3) == [0b001, 0b110]
    assert B.als_bytes([0b001, 0b110], 3) == feld


def test_stellen_im_rechteck_wie_die_ganze_liste():
    zufall = random.Random(3)
    punkte = [(zufall.randrange(40), zufall.randrange(40)) for _ in range(300)]
    stellen = Stellen(punkte)
    for _ in range(100):
        x0, y0 = zufall.uniform(-2, 40), zufall.uniform(-2, 40)
        r = (x0, y0, x0 + zufall.uniform(0, 20), y0 + zufall.uniform(-3, 20))
        erwartet = [p for p in punkte if r[0] <= p[0] < r[2] and r[1] <= p[1] < r[3]]
        assert sorted(stellen.innen(r)) == sorted(erwartet)
