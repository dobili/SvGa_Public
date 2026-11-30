"""Tests für den Fußkörper des Helden mit Körpertiefe (``engstelle.py``, 30.11.2026).

Warum: Seit dem Befund des Autors (Parkbank in Maple Falls) stößt der Held nur mit einem Fußstreifen
von 12 × 4 Pixeln an (app/src/abenteuer/oberwelt/heldkoerper.ts). Er soll von unten bis an eine Bank
herankommen, aber nicht durch Ritzen zwischen zwei Bildern schlüpfen, die der alte Körper (12 × 12)
nie fand (koerpertiefe.ts). Dieselben Fälle prüft die App in koerpertiefe.test.ts.
Kleine Kunstdaten in Zellen von 4 Pixeln, ohne Bilder.
"""

from pipeline.abenteuer.engstelle import HELD, Laufgitter, erreichte_kacheln, punkt_der_lage, stellplaetze


def _lagen(gesperrt: set, breite: int, hoehe: int) -> set:
    frei = stellplaetze(gesperrt, breite, hoehe, HELD)
    return {(x, y) for y in range(hoehe) for x in range(breite) if frei[y * breite + x]}


def test_fuss_kommt_von_unten_bis_an_die_bank():
    # Bank: Sperre in den Zellreihen 0 und 1, darunter freier Boden.
    bank = {(x, y) for x in range(6) for y in range(2)}
    lagen = _lagen(bank, 6, 8)
    assert (0, 2) in lagen  # der Streifen direkt unter der Bank
    assert punkt_der_lage(0, 2) == (6, 4)  # Punkt 4 px über der Bank-Unterkante, Fuß 4 px darunter


def test_ritze_von_einer_zelle_ist_zu():
    # Zwei Sperren mit einer freien Zellreihe dazwischen (Seilrad und Gondel in der Bergstation).
    gesperrt = {(x, y) for x in range(10) for y in (0, 2)}
    assert not {lage for lage in _lagen(gesperrt, 10, 6) if lage[1] == 1}


def test_band_von_zwei_zellen_ist_zu_drei_zellen_sind_offen():
    zwei = {(x, y) for x in range(8) for y in (0, 3)}
    drei = {(x, y) for x in range(8) for y in (0, 4)}
    assert not {lage for lage in _lagen(zwei, 8, 4) if lage[1] in (1, 2)}
    assert {lage[1] for lage in _lagen(drei, 8, 5)} == {1, 2, 3}


def test_kein_schritt_schraeg_an_zwei_ecken_vorbei():
    # Ecke oben links bei (3, 3), Ecke unten rechts bei (6, 5): Beide Lagen in Zeile 4 stehen frei,
    # dazwischen berührt der Streifen beide Ecken (Diner Maple Falls, hinter der Theke).
    gesperrt = {(3, 3), (6, 5)}
    gitter = Laufgitter(gesperrt, 10, 10, HELD)
    assert gitter.steht(3, 4) and gitter.steht(4, 4)
    assert (4, 4) not in gitter.nachbarn(3, 4)


def test_gang_von_zwoelf_pixeln_bleibt_offen_wie_bisher():
    # Gang von 3 Zellen Höhe durch eine Wand: Der Fußkörper passt wie der alte Körper.
    gesperrt = {(x, y) for x in range(4, 8) for y in range(12) if not 4 <= y < 7}
    assert (2, 1) in erreichte_kacheln(gesperrt, (3, 3), HELD, {(0, 1)})
