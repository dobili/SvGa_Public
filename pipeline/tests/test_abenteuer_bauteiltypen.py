"""Tests für die Erweiterung der Bauteilregeln (Regel 10.95, 28.11.2026): neue Typen sitzstufe, hoch,
massiv, flaeche, auslage, schwelle; Türregel; Körper in verschiedener Tiefe und Vordächer mit
Teilbereichen; Teilöffnung einer Kante; Abgleich mit dem Bild gegen unsichtbare Wände
(Grundsatz des Autors: „Alles, was begehbar aussieht, sollte auch begehbar sein.“).
Module: bauteilregeln.py, bauteilkanten.py, bauteiltiefe.py, bauteilgeometrie.py, bauteilpruefung.py.
"""

import os

import pytest

from pipeline.abenteuer.bauteilausgabe import katalogfelder
from pipeline.abenteuer.bauteilgeometrie import abziehen, deckende_zellen, ellipsenzellen
from pipeline.abenteuer.bauteilpruefung import unsichtbare_waende, verdacht
from pipeline.abenteuer.bauteilregeln import ableiten, koerper
from pipeline.abenteuer.kollisionfein import ZP


def _z(x: int, y: int) -> tuple[int, int]:
    return x // ZP, y // ZP


TRIBUENE = [
    {"typ": "gelaender", "rahmen": [0, 7, 3, 47]},
    {"typ": "gelaender", "rahmen": [61, 7, 64, 47]},
    {"typ": "gelaender", "rahmen": [3, 10, 61, 15]},
    {"typ": "sitzstufe", "rahmen": [3, 15, 61, 46], "richtung": "unten", "reihen": 4},
]


def test_sitzstufen_sind_begehbar_mit_tiefe_je_reihe():
    erg = ableiten(TRIBUENE)
    assert _z(30, 20) in erg.boden and _z(30, 40) in erg.boden
    assert _z(30, 12) in erg.sperre  # Lehne
    assert _z(1, 30) in erg.sperre  # Pfosten
    assert erg.ebene is None and erg.sortierlinie == 15  # dahinter verdeckt, darauf davor
    linien = sorted(b["sortierlinie"] for b in erg.teilbereiche)
    assert linien == [23, 31, 38]  # obere Reihe hat die Linie des Bildes
    assert erg.boden_bereiche == []


def test_sitzstufen_blick_nach_oben_behalten_die_linie_der_lehne_vorn():
    erg = ableiten(
        [
            {"typ": "sitzstufe", "rahmen": [3, 8, 61, 40], "richtung": "oben", "reihen": 4},
            {"typ": "gelaender", "rahmen": [3, 40, 61, 45]},
        ]
    )
    assert erg.ebene is None and erg.sortierlinie == 44 and len(erg.teilbereiche) == 4


HAUS_MIT_BALKONTUER = [
    {"typ": "dach", "rahmen": [0, 0, 96, 40]},
    {"typ": "wand", "rahmen": [0, 36, 96, 120]},
    {"typ": "tuer", "rahmen": [40, 50, 56, 76]},  # Obergeschoss
    {"typ": "tuer", "rahmen": [40, 92, 56, 118]},  # Erdgeschoss
]


def test_tuer_im_obergeschoss_ist_kein_zugang():
    erg = ableiten(HAUS_MIT_BALKONTUER)
    assert erg.zugaenge == [[40, 114, 56, 120]]
    assert _z(48, 72) in erg.sperre


def test_tuer_mit_absatz_davor_ist_zugang_bis_auf_den_absatz():
    teile = HAUS_MIT_BALKONTUER + [
        {"typ": "absatz", "rahmen": [36, 76, 60, 92]},
        {"typ": "treppe", "rahmen": [60, 76, 72, 120], "richtung": "unten"},
    ]
    erg = ableiten(teile)
    assert [40, 72, 56, 80] in erg.zugaenge
    assert _z(48, 82) in erg.boden


def test_tuer_in_der_nische_zwischen_sockeln_misst_am_wandfuss():
    teile = [
        {"typ": "wand", "rahmen": [0, 0, 96, 100]},
        {"typ": "tuer", "rahmen": [40, 70, 56, 92]},
        {"typ": "sockel", "rahmen": [0, 92, 36, 116]},
        {"typ": "sockel", "rahmen": [60, 92, 96, 116]},
    ]
    assert len(ableiten(teile).zugaenge) == 1


WASSERTURM = [
    {"typ": "hoch", "rahmen": [18, 32, 62, 70]},
    {"typ": "hoch", "rahmen": [4, 36, 76, 82]},
    {"typ": "saeule", "rahmen": [16, 80, 24, 106]},
    {"typ": "saeule", "rahmen": [56, 80, 64, 106]},
]


def test_teil_in_der_hoehe_sperrt_nicht_und_liegt_ueber_der_vordersten_stuetze():
    erg = ableiten(WASSERTURM)
    assert all(y * ZP >= 100 for _, y in erg.sperre)  # nur die Füße der Stützen
    assert {"rechteck": [4, 36, 76, 82], "sortierlinie": 107} in erg.teilbereiche
    # Stützen mit dem Fuß auf der Linie des Bildes (104, höchstens eine Zelle daneben) bleiben im Rest:
    # ein Teil, eine Tiefe, kein Widerspruch zwischen Bein und Bein (Probe 28.11.2026).
    assert erg.sortierlinie == 104
    assert not any(b["rechteck"][3] == 106 for b in erg.teilbereiche)


def test_stuetze_vor_der_linie_bekommt_ihren_fuss():
    teile = [*WASSERTURM, {"typ": "saeule", "rahmen": [36, 90, 44, 130]}]  # Stütze weit vorn: Linie 128
    erg = ableiten(teile)
    assert erg.sortierlinie == 128
    assert {"rechteck": [16, 82, 24, 106], "sortierlinie": 106} in erg.teilbereiche  # Beine dahinter


def test_gelaender_vor_der_veranda_hat_eigene_tiefe_und_schmale_leiter_ist_begehbar():
    villa = [
        {"typ": "dach", "rahmen": [0, 0, 128, 104]},
        {"typ": "wand", "rahmen": [14, 76, 104, 170]},
        {"typ": "veranda", "rahmen": [0, 164, 128, 204]},
        {"typ": "schwelle", "rahmen": [16, 204, 64, 208]},
        {"typ": "gelaender", "rahmen": [64, 182, 128, 206]},
    ]
    erg = ableiten(villa)
    assert erg.sortierlinie == 170
    assert {"rechteck": [64, 182, 128, 206], "sortierlinie": 206} in erg.teilbereiche
    assert _z(40, 202) not in erg.sperre  # Eingang über die Schwelle offen
    leiter = [{"typ": "veranda", "rahmen": [0, 50, 64, 58]}, {"typ": "treppe", "rahmen": [16, 54, 28, 80]}]
    assert not {_z(16, 70), _z(24, 70)} & ableiten(leiter).sperre  # keine Wangen an der Leiter


def test_massiv_sperrt_die_grundflaeche_bis_zur_tiefe():
    erg = ableiten([{"typ": "massiv", "rahmen": [0, 12, 80, 62], "tiefe": 20}])
    assert _z(40, 44) in erg.sperre and _z(40, 38) not in erg.sperre
    assert erg.sortierlinie == 60  # Unterkante der untersten gesperrten Zelle
    rund = ableiten([{"typ": "massiv", "rahmen": [0, 0, 64, 72], "tiefe": 36, "form": "ellipse"}])
    assert _z(32, 54) in rund.sperre and _z(0, 38) not in rund.sperre


def test_flaeche_sperrt_ganz_mit_linie_in_der_mitte():
    erg = ableiten([{"typ": "flaeche", "rahmen": [0, 0, 48, 48], "form": "ellipse"}])
    assert _z(24, 24) in erg.sperre and _z(24, 2) in erg.sperre and _z(1, 1) not in erg.sperre
    assert erg.sortierlinie == 24


def test_auslage_sperrt_nicht():
    erg = ableiten(
        [{"typ": "auslage", "rahmen": [20, 22, 44, 46]}, {"typ": "sonstiges", "rahmen": [0, 44, 64, 62]}]
    )
    assert all(y * ZP >= 48 for _, y in erg.sperre)


def test_schwelle_ist_begehbar_ohne_mauer():
    erg = ableiten(
        [
            {"typ": "dach", "rahmen": [0, 0, 80, 44]},
            {"typ": "wand", "rahmen": [0, 40, 80, 74]},
            {"typ": "tuer", "rahmen": [32, 48, 48, 76]},
            {"typ": "schwelle", "rahmen": [30, 74, 50, 78]},
        ]
    )
    assert _z(40, 74) in erg.boden and _z(31, 74) not in erg.sperre


def test_koerper_verschiedener_tiefe_kein_huellrechteck():
    teile = [
        {"typ": "dach", "rahmen": [0, 0, 200, 40]},
        {"typ": "wand", "rahmen": [0, 40, 200, 100]},
        {"typ": "dach", "rahmen": [60, 40, 140, 80]},
        {"typ": "wand", "rahmen": [60, 80, 140, 140]},
    ]
    erg = ableiten(teile)
    assert _z(20, 120) not in erg.sperre  # vor dem zurückgesetzten Haupthaus frei
    assert _z(100, 120) in erg.sperre
    assert erg.sortierlinie == 140
    assert {"rechteck": [0, 0, 60, 100], "sortierlinie": 100} in erg.teilbereiche
    assert {"rechteck": [140, 0, 200, 100], "sortierlinie": 100} in erg.teilbereiche


def test_dach_gilt_nur_in_seinen_spalten():
    teile = [
        {"typ": "dach", "rahmen": [100, 0, 200, 120]},
        {"typ": "wand", "rahmen": [0, 120, 200, 160]},
    ]
    grund = koerper(teile)
    assert [100, 16, 200, 160] in grund and [0, 136, 100, 160] in grund


TANKSTELLE = [
    {"typ": "dach", "rahmen": [0, 2, 82, 70]},
    {"typ": "wand", "rahmen": [0, 66, 80, 110]},
    {"typ": "tuer", "rahmen": [44, 84, 62, 108]},
    {"typ": "dach", "rahmen": [80, 2, 184, 126]},
    {"typ": "saeule", "rahmen": [80, 124, 92, 152]},
    {"typ": "saeule", "rahmen": [168, 124, 180, 152]},
    {"typ": "sonstiges", "rahmen": [96, 130, 164, 164]},
]


def test_vordach_ueber_saeulen_darunter_begehbar_mit_eigener_tiefe():
    erg = ableiten(TANKSTELLE)
    assert _z(130, 120) not in erg.sperre  # unter dem Vordach
    assert _z(130, 160) in erg.sperre  # Zapfinsel
    assert {"rechteck": [80, 2, 184, 126], "sortierlinie": 165} in erg.teilbereiche
    assert {"rechteck": [80, 126, 92, 152], "sortierlinie": 152} in erg.teilbereiche
    assert erg.sortierlinie == 110  # Laden


def test_treppe_an_einem_teil_der_vorderkante_oeffnet_nur_diesen_teil():
    erg = ableiten(
        [
            {"typ": "veranda", "rahmen": [0, 40, 64, 56]},
            {"typ": "treppe", "rahmen": [30, 56, 46, 80], "richtung": "unten"},
        ]
    )
    assert _z(36, 54) not in erg.sperre
    assert _z(8, 54) in erg.sperre and _z(56, 54) in erg.sperre


def test_dachterrasse_hat_hinten_eine_mauer():
    erg = ableiten(
        [
            {"typ": "absatz", "rahmen": [24, 92, 146, 168]},
            {"typ": "wand", "rahmen": [24, 168, 280, 220]},
            {"typ": "treppe", "rahmen": [2, 88, 24, 192], "richtung": "unten"},
        ]
    )
    assert _z(80, 94) in erg.sperre and _z(80, 120) in erg.boden
    assert _z(26, 120) not in erg.sperre  # zur Treppe offen


def test_abgleich_mit_dem_bild_gegen_unsichtbare_waende():
    teile = [{"typ": "dach", "rahmen": [0, 0, 32, 16]}, {"typ": "wand", "rahmen": [0, 8, 32, 48]}]
    breite, hoehe = 32, 48
    alpha = bytes(255 if x < 16 else 0 for y in range(hoehe) for x in range(breite))
    roh = ableiten(teile)
    assert unsichtbare_waende(roh, alpha, breite, hoehe)  # rechte Hälfte durchsichtig
    erg = ableiten(teile, deckende_zellen(alpha, breite, hoehe))
    assert unsichtbare_waende(erg, alpha, breite, hoehe) == []
    assert _z(8, 40) in erg.sperre and _z(24, 40) not in erg.sperre


def test_verdacht_der_neuen_typen():
    befunde = verdacht(
        [
            {"typ": "hoch", "rahmen": [0, 0, 32, 16]},
            {"typ": "auslage", "rahmen": [100, 0, 110, 10]},
            {"typ": "sitzstufe", "rahmen": [0, 40, 32, 64]},
            {"typ": "massiv", "rahmen": [40, 40, 64, 64]},
            {"typ": "fenster", "rahmen": [0, 20, 8, 30], "hinweis": "Balkontür"},
        ]
    )
    assert len(befunde) == 5


def test_geometrie():
    assert len(ellipsenzellen([0, 0, 16, 16])) == 12
    assert abziehen([0, 0, 10, 10], [2, 2, 8, 8]) == [
        [0, 0, 10, 2],
        [0, 8, 10, 10],
        [0, 2, 2, 8],
        [8, 2, 10, 8],
    ]
    assert deckende_zellen(bytes([255] * 4 + [0] * 4) * 4, 8, 4) == {(0, 0)}


def test_katalogfelder_mit_teilbereichen():
    felder = katalogfelder(ableiten(TRIBUENE), 64, 48, "von Hand")
    assert len(felder["teilbereiche"]) == 3 and felder["sortierlinie"] == 15


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="privates Paket nicht da (SVGA_PRIVAT)")
def test_dauertest_keine_unsichtbare_wand_in_der_abgeleiteten_kollision():
    from pathlib import Path

    from pipeline.abenteuer.bauteilpruefung import pruefe_alle

    ergebnis = pruefe_alle(Path(os.environ["SVGA_PRIVAT"]))
    assert {n: e["waende"] for n, e in ergebnis.items() if e["waende"]} == {}
