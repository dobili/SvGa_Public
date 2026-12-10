"""Tests für portraetfigur.py (Porträt gegen Figur, Befund des Autors 10.12.2026, Nr. 38).

Warum: Ein Statist mit eigenem Porträt bekam ein Bild nach seiner Rolle, das nicht zum Porträt passte
(Henrik Dahl in der Kegelbahn). Der Dauertest braucht das private Paket (SVGA_PRIVAT).
"""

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
