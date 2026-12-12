"""Auslösefläche `bereich` (Grundsatz des Autors 11.12.2026: am Zielort muss klar sein, wo man
stehen muss): kartentiled.bereichsfelder legt je Feld des Rechtecks ein Auslöserobjekt an,
bereichsbefunde meldet falsche Rechtecke und Übergänge; der Bahnsteig in Desert Springs trägt
die Fläche in der gebauten Karte."""

import json
from pathlib import Path

from pipeline.abenteuer.kartentiled import bereichsbefunde, bereichsfelder

INHALTE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"


def test_bereichsfelder_anker_zuerst_dann_rechteck():
    felder = bereichsfelder({"name": "bahnhof", "feld": [2, 1], "bereich": [1, 1, 3, 2]})
    assert felder[0] == (2, 1)
    assert sorted(felder) == sorted([(x, y) for y in (1, 2) for x in (1, 2, 3)])
    assert len(felder) == len(set(felder))


def test_bereichsfelder_ohne_bereich_nur_anker():
    assert bereichsfelder({"name": "brett", "feld": [4, 5]}) == [(4, 5)]


def test_bereichsbefunde():
    zeilen = ["....."] * 4
    szene = {
        "ausloeser": [
            {"name": "gut", "feld": [1, 1], "bereich": [0, 0, 2, 2]},
            {"name": "draussen", "feld": [1, 1], "bereich": [0, 0, 9, 2]},
            {"name": "ohneAnker", "feld": [4, 3], "bereich": [0, 0, 1, 1]},
            {"name": "tuer", "feld": [1, 1], "bereich": [1, 1, 2, 1]},
        ]
    }
    befunde = bereichsbefunde(szene, zeilen, [{"name": "tuer", "art": "uebergang"}])
    assert not any("gut" in b for b in befunde)
    assert any("draussen" in b and "nicht in der Karte" in b for b in befunde)
    assert any("ohneAnker" in b and "Ankerfeld" in b for b in befunde)
    assert any("tuer" in b and "Übergänge" in b for b in befunde)


def test_bahnsteig_desert_springs_vor_dem_fahrplan():
    """Seit dem Befund des Autors 12.12.2026 (Stelle auf dem Bahnsteig nicht zu finden) trägt nicht
    mehr der ganze Bahnsteig den Auslöser, sondern die drei Felder vor der Fahrplantafel (29, 6)."""
    for datei in ("desert-springs-aussen.json", "desert-springs-aussen-meisterschaft.json"):
        karte = json.loads((INHALTE / "karten" / datei).read_text(encoding="utf-8"))
        objekte = next(e["objects"] for e in karte["layers"] if e["name"] == "ausloeser")
        felder = {(o["x"] // 16, o["y"] // 16) for o in objekte if o["name"] == "bahnhof"}
        assert felder == {(x, 8) for x in range(29, 32)}, datei
