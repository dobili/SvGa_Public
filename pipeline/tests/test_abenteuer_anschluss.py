"""Dauertest des Anschlusses (``pipeline/abenteuer/anschluss.py``).

Warum: Befund des Autors vom 22.12.2026, Schleuse: Rechts am Tor saß ein Stück Mauer zu tief und ging
nicht in die Kaimauer über. Beim ersten Lauf fand die Prüfung dazu das Geländer der Bergstation.
"""

import json
import os
from pathlib import Path

import pytest

pytest.importorskip("PIL")

from pipeline.abenteuer.annaeherung import Bilder  # noqa: E402
from pipeline.abenteuer.anschluss import (  # noqa: E402
    SZENEN,
    Teil,
    pruefe,
    pruefe_szene,
    ueberstand,
    versatzbefunde,
)
from pipeline.abenteuer.anschluss_geprueft import GEPRUEFT  # noqa: E402
from pipeline.abenteuer.moebelliste import lade_moebel  # noqa: E402

PRIVAT = Path(os.environ.get("SVGA_PRIVAT", "/gibt/es/nicht"))
nur_mit_paket = pytest.mark.skipif(not PRIVAT.is_dir(), reason="private Bilder fehlen (SVGA_PRIVAT)")


def _zaun(x: int, o: int, u: int) -> Teil:
    kante = (o, u)
    return Teil("z", "zaun", (x, o, x + 32, u), dict.fromkeys(("links", "rechts"), kante) | QUERKANTEN)


QUERKANTEN = {"oben": (0, 1), "unten": (0, 1)}


def test_versatz_nur_wenn_beide_kanten_verschoben_sind():
    assert versatzbefunde("s", [_zaun(0, 10, 30), _zaun(32, 10, 30)]) == []
    assert versatzbefunde("s", [_zaun(0, 10, 30), _zaun(32, 10, 34)]) == []  # nur ein Pfosten länger
    assert [b.pixel for b in versatzbefunde("s", [_zaun(0, 10, 30), _zaun(32, 14, 34)])] == [4]


def test_ueberstand_vergleicht_beide_ufer():
    raster = ["##~~~~~~~~##"] * 3
    assert ueberstand(raster, Teil("t", "bruecke", (36, 0, 168, 40), {})) == ("rechts", 12)
    assert ueberstand(raster, Teil("t", "bruecke", (36, 0, 156, 40), {})) is None


@nur_mit_paket
def test_alter_zuschnitt_des_schleusentors_faellt_auf():
    katalog = lade_moebel()
    szene = json.loads((SZENEN / "weg-riverton-ironwood-2.json").read_text(encoding="utf-8"))
    tore = [o for o in szene["objekte"] if o["moebel"].startswith("wrSchleusentor")]
    assert len(tore) == 5
    for tor in tore:
        tor["zuschnitt"] = [12, 0, 0, 0]
    befunde = pruefe_szene("kanal", szene, katalog, Bilder(PRIVAT, katalog))
    assert [(b.art, b.seite, b.pixel) for b in befunde] == [("ueberstand", "rechts", 12)] * 5


@nur_mit_paket
def test_keine_befunde_und_keine_veralteten_ausnahmen():
    befunde = pruefe(PRIVAT, mit_geprueften=True)
    offen = [b for b in befunde if (b.bild, b.nachbar, b.art) not in GEPRUEFT]
    assert offen == []
    assert set(GEPRUEFT) - {(b.bild, b.nachbar, b.art) for b in befunde} == set()
