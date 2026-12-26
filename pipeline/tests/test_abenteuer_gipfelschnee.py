"""Test: Der Gipfelschnee von Summit City liegt bis an die Felskante (Kartenblick, 26.12.2026).

Warum: Das Schneebild ist Spalte für Spalte an der Oberkante der Gipfelwand gemessen. Nach dem Umlegen
der Felsen passte es nicht mehr, und acht grüne Rechtecke schauten aus dem Schnee. Wer die Wand am
Nordrand ändert, zeichnet das Bild neu (privates Werkzeug ``kartenblick_2612.py``).
"""

import json
import os
from pathlib import Path

import pytest

PRIVAT = os.environ.get("SVGA_PRIVAT")
MOEBEL = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "moebel" / "summit-city.json"
# Um so viel muss Grün die anderen Farben übertreffen, damit ein Pixel als Gras zählt.
GRASABSTAND = 20
# So viele offene Grünpixel je Spalte gelten als Grashalm an der Felskante.
HALM = 2


@pytest.mark.skipif(not PRIVAT, reason="braucht die Bilder aus dem privaten Paket")
def test_kein_gras_zwischen_schnee_und_felskante():
    from PIL import Image

    angabe = json.loads(MOEBEL.read_text("utf-8"))["moebel"]["sc16Schneekuppe"]
    schnee = Image.open(Path(PRIVAT) / angabe["quelle"]).convert("RGBA")
    karte = Image.open(Path(PRIVAT) / "spiel" / "grafik" / "karten" / "summitCity.aussen.png").convert("RGB")
    assert schnee.size == (angabe["breite"], angabe["hoehe"])
    offen = []
    for x in range(karte.width):
        gras = 0
        for y in range(karte.height):
            r, g, b = karte.getpixel((x, y))
            if g <= max(r, b) + GRASABSTAND:
                break
            gras += y >= schnee.height or schnee.getpixel((x, y))[3] == 0
        if gras > HALM:
            offen.append(x)
    assert not offen, f"Gras über der Felskante ohne Schnee in den Spalten {offen}"
