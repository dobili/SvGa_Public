"""Tests: Großkacheln (pipeline/abenteuer/grosskacheln.py), Ausschnitte wie die Kamera im Hochformat.

Ohne privates Paket: geprüft werden nur Lage und Zahl der Ausschnitte und die Objektliste.
"""

from pipeline.abenteuer.grosskacheln import AUSSCHNITT, ausschnitte, lagen, objekte_im_ausschnitt


def test_ausschnitt_wie_handy_hochformat():
    # 390 × 844 Bildschirmpixel bei ZOOM 3
    assert AUSSCHNITT == (130, 281)


def test_lagen_gleichmaessig_und_letzte_am_rand():
    # Park Maple Falls, 44 Felder = 704 Pixel breit
    assert lagen(704, 130) == [0, 115, 230, 344, 459, 574]
    assert lagen(100, 130) == [0]


def test_park_ergibt_zwoelf_kacheln():
    # 704 × 512 Pixel: 6 Spalten, 2 Reihen
    assert len(ausschnitte(704, 512)) == 12
    # schmaler Innenraum (14 × 11 Felder): eine Reihe, zwei Spalten, Höhe der Karte
    assert ausschnitte(224, 176) == [(0, 0, 130, 176), (94, 0, 130, 176)]


def test_objektliste_nur_sichtbare_mit_fusskachel():
    gesetzt = [
        {"name": "bank", "x": 32, "y": 16, "breite": 32, "hoehe": 32},
        {"name": "fern", "x": 400, "y": 0, "breite": 16, "hoehe": 16},
    ]
    moebel = {"bank": {"art": "bank", "quelle": "a.png"}}
    aus = objekte_im_ausschnitt(gesetzt, moebel, {"a.png": "Holzbank"}, (0, 0, 130, 281))
    assert aus == [
        {
            "name": "bank",
            "art": "bank",
            "quelle": "a.png",
            "feld": [2, 2],
            "rahmen": [32, 16, 32, 32],
            "beschreibung": "Holzbank",
        }
    ]
