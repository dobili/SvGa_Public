"""Dauertest: Jede sprechende Figur hat ein Porträt oder einen Grund (Befund des Autors 20.12.2026).

Warum: Statisten ohne Porträt zeigten im Dialog nur den vergrößerten Kopf aus dem Figurenbogen. Die Prüfung
(pipeline/abenteuer/portraetluecken.py) braucht das private Paket (Porträts); ohne SVGA_PRIVAT wird sie
übersprungen. Offene Lücken stehen mit Grund in OFFEN, die Liste wird nur kürzer.
"""

import os
from pathlib import Path

import pytest

from pipeline.abenteuer import portraetluecken

PRIVAT = os.environ.get("SVGA_PRIVAT")


@pytest.mark.skipif(not PRIVAT, reason="braucht das private Paket (SVGA_PRIVAT)")
def test_jede_sprechende_figur_hat_porträt_oder_grund() -> None:
    """Keine Lücke außerhalb von OFFEN."""
    neu = [e["name"] for e in portraetluecken.luecken(Path(PRIVAT)) if e["name"] not in portraetluecken.OFFEN]
    assert neu == [], f"Sprecher ohne Porträt und ohne Grund: {neu}"


@pytest.mark.skipif(not PRIVAT, reason="braucht das private Paket (SVGA_PRIVAT)")
def test_offen_nur_echte_luecken() -> None:
    """Hat ein Name aus OFFEN inzwischen ein Porträt, muss er aus der Liste (sie wird nur kürzer)."""
    luecken = {e["name"] for e in portraetluecken.luecken(Path(PRIVAT))}
    erledigt = sorted(set(portraetluecken.OFFEN) - luecken)
    assert erledigt == [], f"Aus OFFEN streichen, Porträt ist da: {erledigt}"


def test_kebab_wie_die_app() -> None:
    """Gleiche Namensregel wie dialog/portraetpfad.ts."""
    assert portraetluecken.kebab("coachDelgado") == "coach-delgado"
    assert portraetluecken.kebab("statist.tourist") == "statist.tourist"
