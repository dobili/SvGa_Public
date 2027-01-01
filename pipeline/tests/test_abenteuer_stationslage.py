"""Dauertest Lage der Figuren an ihren Stationen (pipeline/abenteuer/stationslage.py, Befund 1.12.2026)."""

from pipeline.abenteuer.heldtiefe import Tiefenmoebel
from pipeline.abenteuer.sitzplatz import bankplatz, sitzlage
from pipeline.abenteuer.stationslage import Karte, Station, ablaufstationen, befunde, ueberstand, zeichentiefe
from pipeline.abenteuer.stationslage_geprueft import GEPRUEFT
from pipeline.abenteuer.stationslage_verborgen import verborgen


def test_bankplatz_wie_in_der_app():
    # Gleiche Zahlen wie sitzplatz.test.ts („bankplatz“).
    assert bankplatz((134.25, 19.5), "unten", 156) == 144
    assert bankplatz((52, 24), "unten", 76) == 70
    assert bankplatz((52, 24), "unten", 60) == 58
    assert bankplatz((0, 40), "rechts", 0) == 19
    assert bankplatz((0, 40), "rechts", 39) == 33
    bank = {"x": 132, "y": 584, "breite": 24, "hoehe": 24, "tiefe": 600, "blick": "unten",
            "sichtbar": (134.25, 590.75, 19.5, 16.5)}  # fmt: skip
    assert sitzlage(bank, (9, 37))[0] == -8


def test_von_vorn_sitzende_brauchen_eine_gemessene_sitzkante():
    karte, st = object.__new__(Karte), Station("ablauf wanderer", "see", (1, 1), "sitzt")
    bank = {"name": "neueBank", "x": 16, "y": 16, "breite": 32, "hoehe": 16, "blick": "unten"}
    karte.sitze = [bank]
    assert [a for a, _ in karte.ohne_sitzkante(st)] == ["sitzkante"]
    karte.sitze = [bank | {"sitzkante": 0.62}]
    assert karte.ohne_sitzkante(st) == []


def test_ueberstand_erkennt_die_alte_lage_auf_der_kleinen_bank():
    bank = {"name": "mfBank", "x": 132, "y": 584, "breite": 24, "hoehe": 24, "blick": "unten",
            "sichtbar": (134.25, 590.75, 19.5, 16.5)}  # fmt: skip
    assert [a for a, _ in ueberstand((156, 603), bank)] == ["ueberstand"]
    assert ueberstand((144, 603), bank) == []


def test_zeichentiefe_meldet_ein_bild_ueber_einer_figur_daneben():
    # Stuhl rechts neben Marcus: reicht tiefer als seine Füße, sperrt aber nicht in seinen Spalten.
    stuhl = Tiefenmoebel("ca7StuhlRechts", 210, (110, 184, 126, 216), {28: 216, 29: 216}, 200)
    assert [a for a, _ in zeichentiefe(104, 200, 200, (94, 172, 114, 210), [stuhl])] == ["verdeckt"]
    assert zeichentiefe(104, 200, 210.01, (94, 172, 114, 210), [stuhl]) == []


def test_verborgen_meldet_lily_hinter_der_truhe():
    # Schlussszene (24.12.2026): Lily saß am Boden hinter der Truhe, zu sehen war nur das Haar.
    truhe = Tiefenmoebel("rv8Truhe", 144, (144, 112, 176, 144), {}, 128)
    assert verborgen((146, 108, 158, 128), 120, [truhe]) == [("verborgen", "zu 80% hinter rv8Truhe")]
    assert verborgen((146, 87, 158, 107), 103, [truhe]) == []
    # Ein Bild unter der Figur verdeckt nichts.
    assert verborgen((146, 108, 158, 128), 150, [truhe]) == []


def test_stationen_aus_den_tagesablaeufen():
    sitzen = {"art": "freizeit", "von": 6, "bis": 9, "karte": "k", "feld": [1, 2], "tut": "sitzt am Boden"}
    ablaeufe = {"a": {"bloecke": [sitzen, {"art": "schlaf", "von": 0, "bis": 3}]}}
    stationen = ablaufstationen(ablaeufe)
    assert [(s.karte, s.feld, s.haltung) for s in stationen] == [("k", (1, 2), "boden")]


def test_ausnahmen_haben_einen_grund():
    assert all(len(grund) > 20 for grund in GEPRUEFT.values())


def test_alle_stationen_ohne_befund():
    assert [b.zeile() for b in befunde()] == []


def test_armlehne_meldet_die_mutter_im_ohrensessel():
    # Befund des Autors 27.12.2026 (Hütte Summit City): Füße an der Unterkante, wie auf der Armlehne.
    sessel = {"name": "sc27OhrensesselBlickRechts", "x": 96, "y": 80, "breite": 32, "hoehe": 32, "tiefe": 104,
              "einzeln": True, "sessel": True, "blick": "rechts", "sichtbar": (98, 84, 19, 27)}  # fmt: skip
    assert [a for a, _ in ueberstand((108, 111), sessel)] == ["armlehne"]
    sessel["sitzkante"] = 0.67
    assert [a for a, _ in ueberstand((108, 111), sessel)] == ["armlehne"]
    dx, dy, _ = sitzlage(sessel, (6, 6), "rechts")
    assert (dx, dy) == (7, -5)
    assert ueberstand((104 + dx, 112 + dy), sessel) == []
