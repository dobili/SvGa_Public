"""Dauertest: Figuren auf dem Rad haben die Größe des stehenden Helden (Befund des Autors, 20.12.2026).

Der Autor sah den Helden beim Aufsteigen wachsen: PixelLab hatte Fahren und Stehen auf dem Rad in
längeren Proportionen gezeichnet. pipeline/abenteuer/radhoehen.py misst die Scheitelhöhe je Figur,
Zustand und Richtung, der Paketbau verkleinert mit den Faktoren aus figurhoehen.json (Feld `rad`).
Geprüft wird: nach den Faktoren kein Größensprung zwischen Stehen, Aufsteigen und Fahren, und die
Faktoren passen zu den Bildern (neue Lieferung: radhoehen.py PRIVAT --schreiben).
Die Messung braucht die Bilder des privaten Repositorys (SVGA_PRIVAT) und Pillow, sonst übersprungen.
"""

import os
from pathlib import Path

import pytest

from pipeline.abenteuer import radhoehen

PRIVAT = os.environ.get("SVGA_PRIVAT")
pytest.importorskip("PIL")
pytestmark = pytest.mark.skipif(not PRIVAT, reason="braucht SVGA_PRIVAT (Figurenbilder)")


def _messungen() -> dict[str, dict[str, dict[str, float]]]:
    return {o.name: radhoehen.messe_figur(o) for o in radhoehen.radfiguren(Path(PRIVAT))}


def test_kein_groessensprung_auf_dem_rad() -> None:
    gesetzt = radhoehen.gesetzte_faktoren()
    befunde = [
        b for name, m in _messungen().items() for b in radhoehen.befunde(name, m, gesetzt.get(name, {}))
    ]
    assert befunde == [], "\n".join(befunde)


def test_faktoren_passen_zu_den_bildern() -> None:
    gesetzt = radhoehen.gesetzte_faktoren()
    neu = {name: radhoehen.faktoren(m) for name, m in _messungen().items()}
    assert {k: v for k, v in neu.items() if v} == gesetzt, (
        "python -m pipeline.abenteuer.radhoehen PRIVAT --schreiben"
    )


def test_held_und_heldin_werden_gemessen() -> None:
    assert {"held-0", "heldin-0"} <= set(_messungen())


def test_faktor_nur_bei_echtem_sprung() -> None:
    messung = {"east": {"stehen": 30, "aufErst": 32, "aufLetzt": 34, "radstehen": 44, "radfahren": 34}}
    assert radhoehen.faktoren(messung) == {"radstehen": {"east": 0.773}}
    assert radhoehen.befunde("probe", messung, {}) == [
        "probe east: radstehen 44.0 statt 34 (Ende Aufsteigen)"
    ]
    assert radhoehen.befunde("probe", messung, radhoehen.faktoren(messung)) == []
