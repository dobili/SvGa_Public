"""Seitenkanten der Felsen schließen an (pipeline/abenteuer/seitenecken.py, Befund des Autors 25.12.2026).

Warum: Auf dem Canyonpfad standen die senkrechten Felsstreifen frei im Sand, oben und unten fehlte das
Eckstück. Der Dauertest liest die fertigen Hintergründe aller Felskarten (privates Paket); die übrigen Tests
prüfen die Regeln an kleinen Rastern.
"""

import json
import os
from pathlib import Path

import pytest

from pipeline.abenteuer.felskante import laeufe, randstueck, streifen, unterbrochen, weiche_stufe
from pipeline.abenteuer.kartenbau import INHALTE, raster
from pipeline.abenteuer.seitenkante import rueckwandluecken
from pipeline.abenteuer.zustaende import bildname

STREIFENBREITE = 4


def test_versatz_ohne_luecke_ist_unterbrochen():
    """Canyonpfad: Streifen (54, 19) bis (54, 21), direkt darunter (53, 22) und (53, 23)."""
    felder = {(54, y): "rechts" for y in (19, 20, 21)} | {(53, y): "rechts" for y in (22, 23)}
    assert unterbrochen(felder) == [(53, 22)]


def test_weiche_stufe_hat_auf_beiden_seiten_keinen_streifen():
    """Zwei Reihen Höhe laufen als schräge Linie; auch die höhere Spalte trägt keinen Streifen."""
    zeilen = ["......", "...###", "...###", "######", "######", "######", "######", "######", "######"]
    assert weiche_stufe(zeilen, 3, 2)
    hart = ["......", "...###", "...###", "...###", "######", "######", "######", "######", "######"]
    assert not weiche_stufe(hart, 3, 2)


def test_einzelnes_randstueck_entfaellt():
    assert randstueck(["..###", "#####"], 2, 0, "rechts")
    assert not randstueck(["..###", "..###"], 2, 0, "rechts")


@pytest.mark.skipif("SVGA_PRIVAT" not in os.environ, reason="braucht das private Paket")
def test_alle_ecken_geschlossen():
    from PIL import Image

    from pipeline.abenteuer.seitenecken import offene_ecken

    karten = Path(os.environ["SVGA_PRIVAT"]) / "spiel" / "grafik" / "karten"
    offen, gezaehlt = [], 0
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if szene.get("kante") != "klippe" or szene.get("art") != "aussen":
            continue
        zeilen = raster(szene)
        felder = streifen(zeilen, szene)
        if not felder:
            continue
        gezaehlt += len(laeufe(felder))
        with Image.open(karten / f"{bildname(szene)[0]}.png") as bild:
            enden = offene_ecken(bild.convert("RGB"), zeilen, felder, STREIFENBREITE)
        offen += [f"{pfad.stem}: Seitenkante endet frei bei {feld}" for feld in enden]
    assert gezaehlt > 0
    assert offen == [], "\n".join(offen)


def test_keine_zweite_kante_ueber_einer_tieferen_oberkante():
    """Summit City (5, 1): Die Wand beginnt dort eine Reihe tiefer als links und rechts."""
    zeilen = ["###", "###", "###"]
    felder = {(0, 0): (9, 44), (2, 0): (9, 44), (1, 1): (9, 44)}
    assert rueckwandluecken(zeilen, felder, lambda feld: True) == {}
    assert (1, 0) in rueckwandluecken(zeilen, {(0, 0): (9, 44), (2, 0): (9, 44)}, lambda feld: True)
