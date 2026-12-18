"""Tests für zustandshoehe.py (Befund B14 des Autors, 18.12.2026): Sitz- und Bodenbilder nicht höher
als erlaubt; die Werte in figurhoehen.json passen zur Messung (mit SVGA_PRIVAT)."""

import json
import os
from pathlib import Path

import pytest

from pipeline.abenteuer import zustandshoehen as Z
from pipeline.abenteuer.pixellabhoehen import TABELLE


def test_faktor_nach_regel():
    # Juno: 31 stehend, 32 am Boden → drei Viertel von 31.
    assert Z.zustandsfaktor(31, 32, Z.BODEN_ANTEIL) == round(0.75 * 31 / 32, 3)
    # Eine Zeile mehr auf dem Stuhl bleibt ohne Faktor, zwei nicht.
    assert Z.zustandsfaktor(31, 32, Z.STUHL_ANTEIL) is None
    assert Z.zustandsfaktor(22, 25, Z.STUHL_ANTEIL) == round(22 / 25, 3)
    # Nie vergrößern.
    assert Z.zustandsfaktor(30, 20, Z.BODEN_ANTEIL) is None


def test_werte_in_figurhoehen_im_erlaubten_bereich():
    zustaende = json.loads(TABELLE.read_text(encoding="utf-8"))["zustaende"]
    assert "juno" in zustaende and "sitzboden" in zustaende["juno"]
    for name, faktoren in zustaende.items():
        assert set(faktoren) <= set(Z.ANTEILE), name
        assert all(0.5 < f < 1 for f in faktoren.values()), name


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="privates Paket nicht da (SVGA_PRIVAT)")
def test_werte_passen_zur_messung():
    zustaende = json.loads(TABELLE.read_text(encoding="utf-8"))["zustaende"]
    assert zustaende == Z.messe(Path(os.environ["SVGA_PRIVAT"]))
