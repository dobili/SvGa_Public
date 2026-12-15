"""Jede Karte hat Musik oder Geräusch (Befund des Autors, 15.12.2026; kartenton.py).

Warum: Ghost Town war ganz still. Eine Karte ohne Musik braucht ein Geräusch; eine gewollte Stille
steht mit Grund und Verweis auf den Klangplan in kartenton.AUSNAHMEN.
"""

import os
from pathlib import Path

import pytest

from pipeline.abenteuer.ton.kartenton import AUSNAHMEN, geraeusche, stille_karten


def test_keine_karte_ist_ganz_still():
    assert stille_karten() == []


def test_ausnahmen_nennen_den_klangplan():
    ohne_verweis = [k for k, grund in AUSNAHMEN.items() if "Klangplan" not in grund]
    assert ohne_verweis == []


def test_ghost_town_ohne_musik_mit_wind():
    # Klangplan S71: keine Musik, aber Wind, Tür und Busch; nachts Grillen.
    import json

    daten = json.loads(Path("inhalte/abenteuer/orte.json").read_text(encoding="utf-8"))
    karten = {k["kennung"]: k for o in daten["orte"] for k in o["karten"]}
    aussen = karten["ghostTown.aussen"]
    assert not aussen.get("musik") and aussen["geraeusch"] == "klang/ghosttown.m4a"
    assert aussen["geraeusch_nacht"] == "klang/ghosttown_nacht.m4a"


def test_geraeusche_liegen_im_paket():
    privat = Path(os.environ.get("SVGA_PRIVAT", "/home/user/schach-abenteuer-inhalte")) / "spiel" / "klang"
    if not privat.exists():
        pytest.skip("privates Repository fehlt")
    vorhanden = {p.name for p in privat.rglob("*.m4a")}
    fehlend = sorted(g for g in geraeusche() if g.removeprefix("klang/") not in vorhanden)
    assert fehlend == []
