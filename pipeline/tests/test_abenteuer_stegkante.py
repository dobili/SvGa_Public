"""Tests der Stegkante (pipeline/abenteuer/stegkante.py, Befund B21 des Autors 18.12.2026).

Dauertest: Jeder Holzboden mit Wasser direkt südlich bekommt die Kante mit Pfählen, kartenbild ruft sie auf,
und der Streifen liegt im Paket (nur mit SVGA_PRIVAT).
"""

import json
import os
from pathlib import Path

import pytest

from pipeline.abenteuer import stegkante

WURZEL = Path(__file__).resolve().parents[2]
SZENEN = WURZEL / "inhalte" / "abenteuer" / "szenen"


def _szene(zeilen: list[str], **mehr) -> dict:
    return {"raster": zeilen, "boeden": {"b": "holzDunkel"}, **mehr}


def test_kante_unter_holz_mit_wasser_davor():
    szene = _szene(["~bb~", "~bb~", "~~~~"])
    assert stegkante.kantenfelder(szene) == [(1, 2), (2, 2)]


def test_keine_kante_ohne_wasser_davor_und_auf_der_faehre():
    assert stegkante.kantenfelder(_szene(["bb", ".."])) == []
    assert stegkante.kantenfelder(_szene(["bb", "~~"], ufer="rumpf")) == []


def test_brueckenzeichen_zaehlen_als_wasser():
    # Zeichen aus „bruecken“ zeichnet kartenbild als Wasser: Holz darüber bekommt die Kante.
    szene = _szene(["bb", "hh"], bruecken=["h"])
    szene["boeden"]["h"] = "holzHell"
    assert stegkante.kantenfelder(szene) == [(0, 1), (1, 1)]


def test_kartenbild_zeichnet_die_kante_vor_der_jahreszeit():
    text = (WURZEL / "pipeline" / "abenteuer" / "kartenbild.py").read_text(encoding="utf-8")
    assert "jahreszeitlich(stegkanten(grund, szene, privat)" in text


def test_pelikaninsel_hat_ihre_stegkanten():
    szene = json.loads((SZENEN / "pelikaninsel-dorf.json").read_text(encoding="utf-8"))
    assert len(stegkante.kantenfelder(szene)) >= 30


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="braucht das private Paket (SVGA_PRIVAT)")
def test_streifen_im_paket():
    from PIL import Image

    bild = Image.open(Path(os.environ["SVGA_PRIVAT"]) / stegkante.STREIFEN)
    assert bild.width == stegkante.STUECKE * stegkante.K and bild.height <= stegkante.K
    alpha = bild.convert("RGBA").getchannel("A")
    # Naht geschlossen: Der Balken oben reicht bis an beide Ränder.
    assert alpha.getpixel((0, 1)) > 0 and alpha.getpixel((bild.width - 1, 1)) > 0
