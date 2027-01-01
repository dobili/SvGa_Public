"""Dauertest: Figuren auf dem Rad haben die Größe des stehenden Helden (Befund des Autors, 20.12.2026).

Der Autor sah den Helden beim Aufsteigen wachsen, nach der ersten Abhilfe seinen Kopf schrumpfen
(23.12.2026). pipeline/abenteuer/radhoehen.py misst deshalb die Kopfbreite je Figur, Zustand und
Richtung; ist der Kopf auf dem Rad zu breit, verkleinert der Paketbau mit den Faktoren aus
figurhoehen.json (Feld `rad`). Geprüft wird: Kopf beim Aufsteigen, Stehen auf dem Rad und Fahren so
breit wie im Stand (höchstens 1 Pixel daneben), und die Faktoren passen zu den Bildern (neue
Lieferung: radhoehen.py PRIVAT --schreiben).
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
    neu = {name: radhoehen.faktoren(name, m) for name, m in _messungen().items()}
    assert {k: v for k, v in neu.items() if v} == gesetzt, (
        "python -m pipeline.abenteuer.radhoehen PRIVAT --schreiben"
    )


def test_held_und_heldin_werden_gemessen() -> None:
    assert {"held-0", "heldin-0"} <= set(_messungen())


def test_geprueft_nur_was_abweicht() -> None:
    """Eine Ausnahme, die nicht mehr gebraucht wird, fällt auf."""
    messungen = _messungen()
    for name, richtung in radhoehen.KOPF_GEPRUEFT:
        w = messungen[name][richtung]
        assert radhoehen._kopfbefunde(name, richtung, w, {}), f"{name} {richtung} nicht mehr nötig"


def test_faktor_nur_bei_zu_breitem_kopf() -> None:
    messung = {"east": {"kopfStehen": 20, "kopfAuf": 20, "kopf_radstehen": 25, "kopf_radfahren": 21}}
    assert radhoehen.faktoren("probe", messung) == {"radstehen": {"east": 0.8}}
    assert radhoehen.befunde("probe", messung, {}) == [
        "probe east: Kopf radstehen 25.0 statt 20.0 (Stand)",
        "probe east: Kopf radstehen 25.0 statt 20.0 (Ende Aufsteigen)",
    ]
    assert radhoehen.befunde("probe", messung, radhoehen.faktoren("probe", messung)) == []


def test_geschrumpfter_kopf_ist_ein_befund() -> None:
    """Held bis 23.12.2026: Kopf im Stand 21, nach dem Stauchen fahrend 16; ein Faktor hilft nicht."""
    messung = {"east": {"kopfStehen": 21, "kopf_radfahren": 16}}
    assert radhoehen.faktoren("probe", messung) == {}
    assert radhoehen.befunde("probe", messung, {}) == ["probe east: Kopf radfahren 16.0 statt 21.0 (Stand)"]


def test_zu_hoch_auf_dem_rad_ist_ein_befund() -> None:
    """Radfahrer bis 1.1.2027: Kopf richtig, aber auf dem Rad 45 statt 31 Pixel hoch."""
    messung = {"east": {"stehen": 31, "hoch_radfahren": 45, "hoch_radstehen": 37}}
    assert radhoehen.befunde("probe", messung, {}) == ["probe east: radfahren 45 hoch, im Stand nur 31"]
