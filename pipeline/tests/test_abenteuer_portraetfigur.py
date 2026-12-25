"""Tests für portraetfigur.py (Porträt gegen Figur, Befund des Autors 10.12.2026, Nr. 38).

Warum: Ein Statist mit eigenem Porträt bekam ein Bild nach seiner Rolle, das nicht zum Porträt passte
(Henrik Dahl in der Kegelbahn). Der Dauertest braucht das private Paket (SVGA_PRIVAT).
"""

import json
import os
from pathlib import Path

import pytest

from pipeline.abenteuer import portraetfigur as P

PRIVAT = Path(os.environ.get("SVGA_PRIVAT", ""))
MIT_PAKET = pytest.mark.skipif(not (PRIVAT / "spiel" / "figuren-neu").is_dir(), reason="ohne privates Paket")


def test_kennung_wie_figurenordner():
    assert P.kennung("oldPete") == "old-pete"
    assert P.kennung("henrik") == "henrik"


@MIT_PAKET
def test_jeder_statist_mit_portraet_hat_figur_oder_bild():
    funde = P.befunde(PRIVAT)
    neu = sorted({name for _, name in funde} - P.OFFEN.keys())
    assert neu == [], "Statist mit eigenem Porträt ohne Figur: Eigenschaft bild setzen oder PixelLab-Figur"
    veraltet = sorted(P.OFFEN.keys() - {name for _, name in funde})
    assert veraltet == [], "veralteter Eintrag in OFFEN"


def test_geteiltes_bild_wird_gemeldet():
    figuren = [
        ("skaterJo", "figur.skaterJo.name", "skater-jo"),
        ("zane", "figur.zane.name", "skater-jo"),
        ("ruben", "figur.ruben.name", "ruben"),
        ("ruben", "figur.ruben.name", "ruben"),
        ("notzeltjunge", "figur.notzeltjunge.name", "skater-jo"),
    ]
    # Jo gehört das Bild, Ruben steht nur an zwei Orten, der Junge hat kein eigenes Porträt.
    assert P.geteilte_bilder(figuren, {"zane", "skater-jo", "ruben"}) == [("zane", "skater-jo")]


@MIT_PAKET
def test_benannte_figur_traegt_kein_fremdes_kartenbild():
    orte = json.loads((P.INHALTE / "orte.json").read_text(encoding="utf-8"))
    funde = {f for f, _ in P.geteilte_bilder(P.figuren_mit_bild(orte), P.portraetnamen(PRIVAT))}
    assert sorted(funde - P.GETEILT.keys()) == [], "eigenes Porträt, aber Kartenbild einer anderen Figur"
    assert sorted(P.GETEILT.keys() - funde) == [], "veralteter Eintrag in GETEILT"


def test_fremdes_bild_trotz_eigener_figur():
    szenen = {
        "gasthaus": {
            "belebung": [
                {"name": "henrik", "eigenschaften": {"bild": "statist.rentner"}},
                {"name": "stammgast", "eigenschaften": {"bild": "statist.rentner"}},
                {"name": "wren", "eigenschaften": {"bild": "wren"}},
            ]
        }
    }
    assert P.fremde_bilder(szenen, {"henrik", "wren"}) == [("gasthaus", "henrik", "statist.rentner")]


@MIT_PAKET
def test_wer_eine_figur_hat_traegt_sie():
    figuren = {d.name for d in (PRIVAT / "spiel" / "figuren-neu").iterdir()}
    assert P.fremde_bilder(P.lade_szenen(), figuren) == []
