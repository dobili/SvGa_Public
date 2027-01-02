"""Tests zu sitzgesaess.py und stationslage_gesaess.py: Gesäß auf der Sitzfläche, Kopf über der Lehne.

Anlass: Befund des Autors vom 2.1.2027 mit vier Fotos aus Akt 1. Die vier Fälle stehen hier mit den
Zahlen des alten Stands und müssen gemeldet werden, mit der neuen Lage nicht.
"""

import json
import os
from pathlib import Path

import pytest

from pipeline.abenteuer.sitzgesaess import lade, miss
from pipeline.abenteuer.stationslage_gesaess import DATEI, pruefe_sitz, skala_auf_karte, sohle

INNEN, AUSSEN = 8 / 9, 2 / 3
MUTTER = {"links": 5, "rechts": 5, "hoehe": 28}


def moebel(name: str, sichtbar: tuple, **mehr) -> dict:
    """Ein Sitzmöbel bei Zeile 100 (stationslage_sitze)."""
    return {"name": name, "x": 0, "y": 100, "breite": 16, "hoehe": 32, "sichtbar": sichtbar, **mehr}


def flaeche(name: str, m: float = 1) -> dict:
    """Eintrag aus sitzflaechen.json für ein Möbel bei Zeile 100."""
    return {**json.loads(DATEI.read_text(encoding="utf-8"))[name], "zeile0": 100, "m": m}


@pytest.mark.parametrize(
    ("name", "sichtbar", "linie", "alt"),
    [
        ("mf3StuhlHellLinks", (2, 101, 13, 21), 0.548, 122),
        ("mf12NischenbankRechts", (1, 102, 14, 29), 0.586, 131),
        ("cc27OhrensesselLinks", (11, 104, 19, 27), 0.519, 131),
    ],
)
def test_seite_alt_zu_tief_neu_auf_der_flaeche(name, sichtbar, linie, alt):
    blick = "rechts" if name.endswith("Rechts") else "links"
    sitz = moebel(name, sichtbar, blick=blick, sitzlinie=linie)
    assert [a for a, _ in pruefe_sitz(sitz, blick, alt, MUTTER, flaeche(name), INNEN)] == ["gesaess"]
    for skala in (INNEN, AUSSEN):
        unten = sohle(sitz, blick, alt, MUTTER, skala)
        assert pruefe_sitz(sitz, blick, unten, MUTTER, flaeche(name), skala) == []


def test_zu_weit_hinten_ist_auch_ein_befund():
    # Der erste Versuch (2.1.2027) setzte die Figuren auf die hintere Kante: „immer noch nicht mittig“.
    sitz = moebel("mf3StuhlHellLinks", (2, 101, 13, 21), blick="links", sitzlinie=0.548)
    befund = pruefe_sitz(sitz, "links", 114 + 5 * INNEN, MUTTER, flaeche(sitz["name"]), INNEN)
    assert [a for a, _ in befund] == ["gesaess"] and "hinter der Mitte" in befund[0][1]


def test_sessel_deckt_nur_mit_der_armlehne():
    # Befund des Autors 2.1.2027: „Die Sitzfläche verdeckt noch immer die Figur.“
    sitz = moebel("cc27OhrensesselLinks", (11, 104, 19, 27), blick="links", sitzlinie=0.519)
    unten = sohle(sitz, "links", 131, MUTTER, INNEN)
    for seite, arten in ((0.333, ["armlehne"]), (0.67, [])):
        sitz["vordergrund"] = {"seite": seite}
        befund = pruefe_sitz(sitz, "links", unten, MUTTER, flaeche(sitz["name"]), INNEN)
        assert [a for a, _ in befund] == arten


def test_harlan_kopf_vor_der_lehne():
    # Bahnsteigbank von hinten, Maßstab 0,7: sichtbar 102,1 bis 121,7; früher Sohlen an der Unterkante.
    sitz = moebel("rvBahnsteigbankRuecken", (0, 102.1, 33.6, 19.6), blick="oben")
    harlan = {"hoehe": 29}
    arten = {a for a, _ in pruefe_sitz(sitz, "oben", 121.7, harlan, flaeche(sitz["name"], 0.7), AUSSEN)}
    assert arten == {"gesaess", "kopf", "lehne"}
    sitz |= {"sitzlinie": 0.393, "vordergrund": {"ab": 0}}
    unten = sohle(sitz, "oben", 121.7, harlan, AUSSEN)
    assert pruefe_sitz(sitz, "oben", unten, harlan, flaeche(sitz["name"], 0.7), AUSSEN) == []


def test_drinnen_ist_die_figur_groesser():
    hoehen = {"faktoren": {}}
    assert skala_auf_karte("ada", hoehen, {"art": "innen"}) == pytest.approx(INNEN)
    assert skala_auf_karte("ada", hoehen, {"art": "aussen"}) == pytest.approx(AUSSEN)


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="braucht das private Paket")
def test_werte_passen_zu_den_sitzbildern():
    assert lade() == miss(Path(os.environ["SVGA_PRIVAT"]))
