"""Dauertest zu pipeline/abenteuer/strassensperre.py (Befund des Autors, 25.12.2026): „0 Befunde“."""

import json

from pipeline.abenteuer import strassensperre
from pipeline.abenteuer.moebelliste import lade_moebel

RASTSTAETTE = strassensperre.SZENEN / "weg-ironwood-silicon-raststaette.json"


def test_keine_befunde() -> None:
    befunde = strassensperre.pruefe()
    assert befunde == [], "\n".join(befunde)


def test_sperre_ohne_zeichen_faellt_auf() -> None:
    """Der Zustand des Befunds: Die Zufahrt ist an den Seiten gesperrt, Schilder fehlen dort."""
    szene = json.loads(RASTSTAETTE.read_text(encoding="utf-8"))
    szene["sperren"] = [*szene["sperren"], [101, 12], [104, 12]]
    stellen = dict(strassensperre.gesperrte_strasse(szene, lade_moebel()))
    assert {feld for feld, grund in stellen.items() if not grund} == {(101, 12), (104, 12)}
