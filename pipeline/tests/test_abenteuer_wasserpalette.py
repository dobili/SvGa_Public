"""Tests der Wasserpalette (wasserpalette.py): Möbelwasser im Ton des Hintergrunds.

Warum: Sichtprüfung 30.11.2026, Seerosen auf hellcyanfarbenen Quadraten und Wasserrechtecke unter
Stegen. Die App (oberwelt/wasserpalette.ts) liest die Tabelle; sie muss zur Rechnung passen, und die
Farben müssen die des Paketwassers sein (mit dem Paket in ``SVGA_PRIVAT``).
"""

import json
import os
from pathlib import Path

import pytest

pytest.importorskip("PIL.Image")

from PIL import Image  # noqa: E402

from pipeline.abenteuer import wasserpalette as W  # noqa: E402
from pipeline.abenteuer.kartenbau import INHALTE, K, lade  # noqa: E402


def test_tabelle_der_app_ist_aktuell():
    # Sonst: python -m pipeline.abenteuer.wasserpalette, danach prettier.
    assert json.loads(W.TABELLE.read_text(encoding="utf-8")) == W.tabelle()


def test_hintergrund_und_moebel_rechnen_gleich():
    from pipeline.abenteuer.kartenbild import jahreszeitlich

    bild = Image.new("RGBA", (K, K), (*W.PAKETWASSER[0], 255))
    for art in ("kanal", "see"):
        for zeit, winter in ((None, False), ("winter", True), ("winter_mild", False)):
            szene = {"wasserton": art, **({"jahreszeit": zeit} if zeit else {})}
            hinten = jahreszeitlich(bild, szene, {(0, 0): ("wasser", [1, 36])}).getpixel((0, 0))[:3]
            assert hinten == W.farbe_im_hintergrund(W.PAKETWASSER[0], art, winter)


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="privates Paket nicht da (SVGA_PRIVAT)")
def test_palette_enthaelt_das_paketwasser():
    # Jede wasserblaue Farbe der Wasserkacheln des Bogens „gelaende“ steht in der Palette.
    import colorsys

    mat = lade(INHALTE / "materialien.json")
    bogen = Image.open(Path(os.environ["SVGA_PRIVAT"]) / mat["boegen"]["gelaende"]).convert("RGBA")
    wasser = bogen.crop((0, 35 * K, 3 * K, 38 * K))
    farben = set()
    for r, g, b, a in wasser.get_flattened_data():
        h, hell, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        if a and 0.42 <= h <= 0.62 and s > 0.2 and hell < 0.85:
            farben.add((r, g, b))
    assert farben - set(W.PAKETWASSER) == set()
