"""Tests des Verlaufs je Karte für den Karteneditor (editorverlauf.py, Stufe 3, 20.12.2026)."""

import json

import pytest

from pipeline.abenteuer import editorverlauf


def test_dateiname_fuer_varianten():
    assert editorverlauf.dateiname("varianten/park-b.json") == "varianten__park-b.json"
    assert editorverlauf.dateiname("diner.json") == "diner.json"


def test_staende_aus_git_verschieden_und_neueste_zuerst():
    pfad = editorverlauf.SZENEN / "maple-falls-diner.json"
    staende = editorverlauf.staende(pfad, hoechstens=3)
    if not staende:
        pytest.skip("ohne Git-Geschichte (flacher Klon)")
    assert len(staende) <= 3
    texte = [json.dumps(s["szene"], sort_keys=True) for s in staende]
    assert len(set(texte)) == len(texte)  # keine zwei gleichen Stände
    assert [s["datum"] for s in staende] == sorted((s["datum"] for s in staende), reverse=True)
    assert set(staende[0]) == {"commit", "datum", "betreff", "szene"}
