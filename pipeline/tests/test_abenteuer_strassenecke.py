"""Dauertest Straßenecke: keine Bordsteintreppe an Fahrbahnecken der Außenkarten (strassenecke.py).

Warum: Befund des Autors (12.12.2026, Tankstelle Desert Springs): Der Gehweg sprang an der Ecke in
Kachelstufen. Ecken sind rechtwinklig oder echte Kurven.
"""

from pipeline.abenteuer.strassenecke import alle_befunde, treppen


def _szene(raster: list[str], rand: str = "p") -> dict:
    """Kleine Außenkarte mit Asphalt „s“ und Randboden „p“ (Pflaster) oder „r“ (Gras)."""
    boden = "pflaster" if rand == "p" else "gras"
    return {"art": "aussen", "boden": "sandRot", "boeden": {"s": "asphalt", rand: boden}, "raster": raster}


def test_treppe_am_gehweg_wird_gefunden():
    raster = ["ssssspp", "sssssspp", "sssssssp", "pppsssss"]
    raster = [z.ljust(8, "p") for z in raster]
    assert treppen(_szene(raster)) == [((5, 0), 3)]


def test_rechter_winkel_ist_keine_treppe():
    raster = ["sssspp", "sssspp", "sssspp", "ppsspp"]
    assert treppen(_szene(raster)) == []


def test_auf_gras_zeichnet_kartenbild_rund():
    raster = ["sssssrr", "ssssssr", "sssssss", "rrrssss"]
    assert treppen(_szene(raster, "r")) == []


def test_alle_aussenkarten_ohne_treppe():
    assert alle_befunde() == []
