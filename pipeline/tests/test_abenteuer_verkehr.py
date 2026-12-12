"""Verkehr der Szenen (Wunsch des Autors 11.12.2026: Fahrzeuge fahren über die Karten):
kartenverkehr.verkehrsbefunde meldet schiefe Abschnitte, Wände, falsche Enden, doppelte Namen und
unbekannte Dichten; verkehrsebene schreibt die Routen als eigene Objektebene, die die App in
oberwelt/verkehrsroute.ts liest. Gebaute Karten mit Verkehr haben eindeutige Objekt-IDs."""

import json
from pathlib import Path

from pipeline.abenteuer.kartenverkehr import routenfelder, verkehrsbefunde, verkehrsebene

INHALTE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
ZEILEN = ["..........", "....#.....", "..........", ".........."]


def test_routenfelder_gerade_und_schraeg():
    assert routenfelder([[0, 0], [2, 0], [4, 2]]) == [(0, 0), (1, 0), (2, 0), (3, 1), (4, 2)]


def test_verkehrsbefunde_gute_route_ohne_befund():
    szene = {"verkehr": [{"name": "strasse", "route": [[0, 2], [9, 2]], "dichte": "land"}]}
    assert verkehrsbefunde(szene, ZEILEN) == []


def test_verkehrsbefunde_fehler():
    szene = {
        "verkehr": [
            {"name": "schief", "route": [[0, 0], [9, 3]]},
            {"name": "wand", "route": [[0, 1], [9, 1]]},
            {"name": "mitte", "route": [[0, 2], [5, 2]]},
            {"name": "mitte", "route": [[0, 3], [5, 3]], "enden": ["rand", "station"]},
            {"name": "dicht", "route": [[0, 3], [9, 3]], "dichte": "dorf"},
        ]
    }
    text = "\n".join(verkehrsbefunde(szene, ZEILEN))
    assert "schief" in text and "weder gerade noch 45°" in text
    assert "Feld [4, 1] liegt in einer Wand" in text
    assert "Ende [5, 2] liegt nicht am Kartenrand" in text
    assert "Ende [5, 3]" not in text  # als Station markiert
    assert "Name 'mitte' mehrfach" in text
    assert "dichte 'dorf' unbekannt" in text


def test_verkehrsebene_eigenschaften_und_ids():
    szene = {
        "verkehr": [
            {
                "name": "highway",
                "art": "auto",
                "route": [[0, 17], [149, 17]],
                "dichte": "highway",
                "bilder": ["a", "b"],
                "takt": [6, 16],
                "gegen": 2,
            }
        ]
    }
    ebene = verkehrsebene(szene, 5, 40)
    assert ebene is not None and ebene["name"] == "verkehr"
    objekt = ebene["objects"][0]
    assert objekt["id"] == 40 and objekt["type"] == "verkehr"
    werte = {e["name"]: e["value"] for e in objekt["properties"]}
    assert werte["route"] == "0,17;149,17"
    assert werte["bilder"] == "a,b" and werte["takt"] == "6,16" and werte["gegen"] == "2"
    assert verkehrsebene({}, 5, 1) is None


def test_gebaute_karten_mit_verkehr_haben_eindeutige_ids():
    """Jede gebaute Karte mit Verkehrsebene: Objekt-IDs eindeutig und unter nextobjectid."""
    for datei in sorted((INHALTE / "karten").glob("*.json")):
        karte = json.loads(datei.read_text(encoding="utf-8"))
        ebenen = {e.get("name"): e for e in karte.get("layers", [])}
        if "verkehr" not in ebenen:
            continue
        assert all(o["type"] == "verkehr" for o in ebenen["verkehr"]["objects"]), datei.name
        ids = [o["id"] for e in karte["layers"] for o in e.get("objects", [])]
        assert len(ids) == len(set(ids)) and max(ids) < karte["nextobjectid"], datei.name


def test_bogenhalbmesser_als_dritter_wert():
    szene = {"verkehr": [{"name": "zug", "route": [[0, 2], [5, 2, 2.5], [5, 0]], "enden": ["rand", "rand"]}]}
    assert verkehrsbefunde(szene, ZEILEN) == []
    assert routenfelder(szene["verkehr"][0]["route"])[5] == (5, 2)
    werte = {e["name"]: e["value"] for e in verkehrsebene(szene, 5, 1)["objects"][0]["properties"]}
    assert werte["route"] == "0,2;5,2,2.5;5,0"
    zu_gross = {
        "verkehr": [{"name": "zug", "route": [[0, 2], [5, 2, 30], [5, 0]], "enden": ["rand", "rand"]}]
    }
    assert "Bogenhalbmesser" in "\n".join(verkehrsbefunde(zu_gross, ZEILEN))


def test_fahrbahnen_aus_dem_raster():
    """Querschnitt einer Straße: Bordsteine aus dem Raster, Mittelstrich aus asphaltMitte oder Mitte."""
    from pipeline.abenteuer.kartenfahrbahn import fahrbahnen

    zeilen = ["pppppp", "ssssss", "mmmmmm", "ssssss", "pppppp", "......"]
    boeden = {"p": "pflaster", "s": "asphalt", "m": "asphaltMitte"}
    szene = {"boeden": boeden, "verkehr": [{"name": "a", "art": "auto", "route": [[0, 3], [5, 3]]}]}
    assert fahrbahnen(szene, zeilen) == [
        {"a": "w", "von": 0, "bis": 5, "oben": 16, "unten": 64, "linie": 40.0}
    ]
    ohne_strich = ["pppp", "ssss", "ssss", "ssss", "pppp"]
    szene["verkehr"][0]["route"] = [[0, 1], [3, 1]]
    assert fahrbahnen(szene, ohne_strich)[0]["linie"] == 40.0
    zug = {"boeden": boeden, "verkehr": [{"name": "z", "art": "zug", "route": [[0, 3], [5, 3]]}]}
    assert fahrbahnen(zug, zeilen) == []
    # Routen jenseits des Rands: gemessen im sichtbaren Teil, Abschnitte ganz draußen zählen nicht
    # (früher Endlosschleife im Kartenbau der Glasbrücke, 12.12.2026)
    szene["verkehr"][0]["route"] = [[6, 9], [6, 4], [-4, 4], [-4, 3], [12, 3]]
    assert fahrbahnen(szene, zeilen) == [
        {"a": "w", "von": -4, "bis": 6, "oben": 64, "unten": 80, "linie": 72.0},
        {"a": "w", "von": -4, "bis": 12, "oben": 16, "unten": 64, "linie": 40.0},
    ]


def test_fahrbahnen_der_routen_szenen():
    """Jede Straßenroute der Szenen liegt auf einer gemessenen Fahrbahn (waagrecht), Beispiel Diner
    (Route von 4 Feldern vor dem West- bis 4 hinter dem Ostrand, S1 12.12.2026)."""
    from pipeline.abenteuer.kartenfahrbahn import fahrbahnen

    diner = json.loads((INHALTE / "szenen" / "weg-desert-summit-diner.json").read_text(encoding="utf-8"))
    assert {"a": "w", "von": -4, "bis": 153, "oben": 240, "unten": 288, "linie": 264.0} in fahrbahnen(
        diner, diner["raster"]
    )


def test_route_jenseits_des_rands():
    """Route darf aus der Karte hinaus und wieder hinein (Wüstenzug, Vorschlag des Autors 12.12.2026)."""
    szene = {"verkehr": [{"name": "zug", "route": [[5, 3], [5, 1], [12, 1], [12, 2], [0, 2]]}]}
    assert verkehrsbefunde(szene, ZEILEN) == []


def test_fahrbahn_abschnitt_ganz_jenseits_des_rands():
    """Auffahrt Glasbrücke [79, 0] → [79, -4]: Die Mitte liegt außerhalb; früher endlose Suche (S1)."""
    from pipeline.abenteuer.kartenfahrbahn import fahrbahnen

    szene = {"verkehr": [{"name": "a", "route": [[3, 2], [3, 0], [3, -4]]}], "boeden": {"s": "asphalt"}}
    zeilen = ["#sss#", ".sss.", ".sss.", ".sss."]
    assert [f["a"] for f in fahrbahnen(szene, zeilen)] == ["s"]
