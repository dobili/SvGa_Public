"""Dauertest Kopfanteil (Befund des Autors 10.12.2026, Nr. 44/45: Erwachsene mit zu großem Kopf).

Warum: Die Bot-Figuren kamen im Chibi-Stil (Kopf über die Hälfte der Figur), unser Stil ist der des Coachs.
Bis zum Neubau in PixelLab steht die Zahl der auffälligen Erwachsenen und Alten als Obergrenze hier; sie
darf nur sinken. Die Messung steht von Hand in kopfanteil_gemessen.py.
"""

import os
from pathlib import Path

import pytest

from pipeline.abenteuer import kopfanteil as K
from pipeline.abenteuer.kopfanteil_gemessen import GEMESSEN

# Stand 10.12.2026: 63 Bots und 12 Figuren an der Grenze (Bart, Kopftuch); nur senken.
OBERGRENZE = 75
PRIVAT = Path(os.environ.get("SVGA_PRIVAT", ""))


def test_coach_ist_der_massstab():
    assert round(K.kopfanteil("coach-delgado"), 2) == 0.45
    assert "coach-delgado" not in {n for n, _, _ in K.auffaellig()}


def test_erwachsene_mit_zu_grossem_kopf_nur_weniger():
    zahl = len(K.auffaellig())
    assert zahl <= OBERGRENZE, f"{zahl} Erwachsene und Alte ab {K.GRENZE}: Figur im Stil des Coachs neu bauen"


def test_wortlaut_ersetzt_den_chibi_zusatz():
    alt = "woman about 40, friendly, slightly stylized proportions with a larger head (about one third)"
    neu = K.wortlaut(alt)
    assert neu.startswith("woman about 40, friendly, adult proportions") and "larger head" not in neu


@pytest.mark.skipif(not (PRIVAT / "spiel" / "figuren-neu").is_dir(), reason="ohne privates Paket")
def test_jede_figur_ist_gemessen():
    ordner = PRIVAT / "spiel" / "figuren-neu"
    figuren = {
        p.name
        for p in ordner.iterdir()
        if (p / "rotations" / "south.png").exists() and not p.name.startswith("statist-")
    }
    ohne = sorted(figuren - GEMESSEN.keys() - {"empfangsroboter"})
    assert ohne == [], "neue Figur: Kopfanteil von Hand in kopfanteil_gemessen.py eintragen"
