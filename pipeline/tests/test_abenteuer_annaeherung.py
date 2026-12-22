"""Dauertest der Annäherung (``pipeline/abenteuer/annaeherung.py``).

Warum: Befund des Autors vom 22.12.2026, Stehlampe im Heldenhaus: Von unten kam der Held so nah heran,
dass er zu schweben schien, weil die Sperre über dem Fuß der Lampe endete.
"""

import json
import os
from pathlib import Path

import pytest

pytest.importorskip("PIL")

from pipeline.abenteuer.annaeherung import SZENEN, Bilder, messe_szene, pruefe  # noqa: E402
from pipeline.abenteuer.annaeherung_geprueft import GEPRUEFT, OFFEN  # noqa: E402
from pipeline.abenteuer.moebelliste import lade_moebel  # noqa: E402

OBERGRENZE_OFFEN = 18  # nur senken
PRIVAT = Path(os.environ.get("SVGA_PRIVAT", "/gibt/es/nicht"))
nur_mit_paket = pytest.mark.skipif(not PRIVAT.is_dir(), reason="private Bilder fehlen (SVGA_PRIVAT)")


@nur_mit_paket
def test_alte_sperre_der_stehlampe_faellt_auf():
    katalog = lade_moebel()
    szene = json.loads((SZENEN / "maple-falls-wohnzimmer.json").read_text(encoding="utf-8"))
    lampe = next(o for o in szene["objekte"] if o["moebel"] == "wzStehlampe")

    def arten() -> set:
        messungen = messe_szene("wohnzimmer", szene, katalog, Bilder(PRIVAT, katalog))
        return {m.befund(None) for m in messungen if m.bild == "wzStehlampe"} - {None}

    assert arten() == set()
    lampe["maske"] = [".", "#", "."]
    assert arten() == {"schwebt"}


@nur_mit_paket
def test_keine_befunde_und_keine_veralteten_ausnahmen():
    befunde = pruefe(PRIVAT, mit_geprueften=True)
    bekannt = GEPRUEFT | OFFEN
    offen = [
        f"{art} {m.szene} {m.bild} {m.feld}" for art, m in befunde if (m.bild, art) not in GEPRUEFT | OFFEN
    ]
    assert offen == []
    assert len(OFFEN) <= OBERGRENZE_OFFEN and not set(OFFEN) & set(GEPRUEFT)
    assert set(bekannt) - {(m.bild, art) for art, m in befunde} == set()
