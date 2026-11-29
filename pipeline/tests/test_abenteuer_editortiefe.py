"""Tests für die Zeichentiefe aus dem Karteneditor (Editor 2.0, Heldenprobe, 29.11.2026).

Warum: Der Autor stellt Sortierlinie, Teilbereiche und Bodenebene je Katalogeintrag oder je Stelle
ein. Die Stelle muss im Kartenbau als Tiled-Eigenschaft ankommen (die App liest sie in
objekttiefe.ts), die Z-Prüfung (heldtiefe.py) muss sie sehen, der Rücklauf schreibt den Katalog
mit ``tiefe_von_hand``, und die Ableitungen überschreiben diese Hand nicht mehr.
"""

import json
import re

from pipeline.abenteuer import editorrueck
from pipeline.abenteuer.editorkatalog import bibliothekseintrag
from pipeline.abenteuer.editortiefe import ruecklauf, tiefenzeilen
from pipeline.abenteuer.heldtiefe import app_tiefe, bildteile
from pipeline.abenteuer.kartenbau import HAUPT, platziere
from pipeline.abenteuer.katalogfeld import handtiefe
from pipeline.abenteuer.objekttiefe import befunde, eigenschaften, katalogsicht

HAUS = {"quelle": "haus.png", "breite": 64, "hoehe": 64, "kollision": True, "sortierlinie": 60}
STEG = {"quelle": "steg.png", "breite": 32, "hoehe": 16, "kollision": True, "ebene": "boden"}
KATALOG = (
    '{\n  "moebel": {\n    "haus": {\n      "quelle": "haus.png",\n      "breite": 64,\n'
    '      "hoehe": 64,\n      "kollision": true,\n      "sortierlinie": 60\n    }\n  }\n}\n'
)


def test_katalogsicht_legt_die_stelle_ueber_den_katalog():
    assert katalogsicht(HAUS, {"sortierlinie": 40})["sortierlinie"] == 40
    assert "ebene" not in katalogsicht(STEG, {"bodenebene": False})
    assert katalogsicht(HAUS, {"bodenebene": True})["ebene"] == "boden"
    assert katalogsicht(HAUS, {"feld": [1, 1]}) is HAUS


def test_eigenschaften_fuer_tiled_und_befunde():
    stueck = {"objekttiefe": {"sortierlinie": 40, "teilbereiche": [{"rechteck": [0, 0, 8, 8]}]}}
    eig = {e["name"]: e["value"] for e in eigenschaften(stueck)}
    assert eig == {"sortierlinie": 40, "teilbereiche": '[{"rechteck":[0,0,8,8]}]'}
    assert befunde({"moebel": "haus", "sortierlinie": "hoch"}, HAUS)
    assert befunde({"moebel": "haus", "teilbereiche": [{"rechteck": [0, 0, 99, 8]}]}, HAUS)
    assert not befunde(
        {"moebel": "haus", "teilbereiche": [{"rechteck": [0, 0, 8, 8], "sortierlinie": 5}]}, HAUS
    )


def test_kartenbau_und_z_pruefung_sehen_die_stelle():
    szene = {
        "objekte": [
            {"moebel": "haus", "feld": [1, 1], "sortierlinie": 40},
            {"moebel": "steg", "feld": [6, 1]},
        ]
    }
    gesetzt, fehler = platziere(szene, {"haus": HAUS, "steg": STEG})
    assert not fehler
    haus, steg = gesetzt
    assert haus["objekttiefe"] == {"sortierlinie": 40}
    assert app_tiefe(haus, HAUS) == 16 + 40  # nicht die Linie 60 des Katalogs
    assert steg["tiefe"] == 1  # Bodenebene des Katalogs: flach unter allen Figuren
    szene["objekte"][1]["bodenebene"] = False
    steg = platziere(szene, {"haus": HAUS, "steg": STEG})[0][1]
    assert steg["tiefe"] == 16 + 16 - 8
    teile = bildteile(
        {**haus, "objekttiefe": {"teilbereiche": [{"rechteck": [0, 0, 32, 64], "sortierlinie": 20}]}}, HAUS
    )
    assert [t.tiefe for t in teile][0] == 16 + 20


def test_ruecklauf_schreibt_katalog_mit_hand_und_meldet_konflikt(tmp_path):
    (tmp_path / "ort.json").write_text(KATALOG, encoding="utf-8")
    nachher = {
        "sortierlinie": 50,
        "ebene": None,
        "teilbereiche": [{"rechteck": [0, 0, 16, 16], "sortierlinie": 10}],
    }
    daten = {
        "zeitstempel": "2026-11-29T20:00:00Z",
        "katalog": {
            "haus": {"vorher": {"sortierlinie": 60, "ebene": None, "teilbereiche": None}, "nachher": nachher}
        },
    }
    zeilen, konflikte = ruecklauf(daten, tmp_path)
    assert not konflikte and "sortierlinie 60 → 50" in zeilen[0]
    text = (tmp_path / "ort.json").read_text(encoding="utf-8")
    haus = json.loads(text)["moebel"]["haus"]
    assert haus["sortierlinie"] == 50 and haus["teilbereiche"] == nachher["teilbereiche"]
    assert haus["tiefe_von_hand"].startswith("Karteneditor 2026-11-29")
    assert handtiefe(text, "haus", "sortierlinie") and not handtiefe(text, "haus", "maske_fein")
    # Ein zweiter Lauf mit demselben „vorher“ trifft auf den neuen Stand: Konflikt, nichts geschrieben.
    assert ruecklauf(daten, tmp_path)[1]


def test_editorrueck_schreibt_katalog_und_berichtet_die_stelle(tmp_path):
    (tmp_path / "moebel").mkdir()
    (tmp_path / "moebel" / "ort.json").write_text(KATALOG, encoding="utf-8")
    szenen = tmp_path / "szenen"
    szenen.mkdir()
    vorher = {"karte": "ort.raum", "raster": ["...."], "objekte": [{"moebel": "haus", "feld": [0, 0]}]}
    nachher = {**vorher, "objekte": [{"moebel": "haus", "feld": [0, 0], "bodenebene": True}]}
    (szenen / "raum.json").write_text(editorrueck.als_text(vorher), encoding="utf-8")
    daten = {
        "format": "karteneditor-aenderungen",
        "fassung": 1,
        "szenen": [
            {
                "datei": "raum.json",
                "karte": "ort.raum",
                "vorher": vorher,
                "nachher": nachher,
                "zuordnung": [0],
            }
        ],
        "katalog": {"haus": {"vorher": {"sortierlinie": 60}, "nachher": {"sortierlinie": 30}}},
    }
    datei = tmp_path / "aenderung.json"
    datei.write_text(json.dumps(daten), encoding="utf-8")
    argumente = [str(datei), "--szenen", str(szenen), "--moebel", str(tmp_path / "moebel")]
    assert editorrueck.main([*argumente, "--bericht", str(tmp_path / "b")]) == 0
    assert json.loads((szenen / "raum.json").read_text(encoding="utf-8")) == nachher
    bericht = (tmp_path / "b" / "aenderung" / "bericht.md").read_text(encoding="utf-8")
    assert "Tiefe hier: haus (0, 0) bodenebene ohne → true" in bericht
    assert "Katalog haus (ort.json): sortierlinie 60 → 30" in bericht
    assert tiefenzeilen(vorher["objekte"][0], vorher["objekte"][0], "(0, 0)") == []


def test_bibliothek_traegt_alle_felder_die_der_editor_wie_die_app_liest():
    """Das Paket muss jedes Feld liefern, das js/tiefe.js (APP_FELDER) an die App weitergibt."""
    js = (HAUPT / "werkzeuge/karteneditor/js/tiefe.js").read_text(encoding="utf-8")
    block = re.search(r"KE\.APP_FELDER = \[(.*?)\]", js, re.S)
    assert block
    felder = re.findall(r'"(\w+)"', block.group(1))
    angabe = {f: 1 for f in felder} | {"quelle": "x.png", "art": "haus", "breite": 16, "hoehe": 16}
    eintrag = bibliothekseintrag("x", angabe, "ort", None)
    assert set(felder) <= set(eintrag)
    assert bibliothekseintrag("y", {"quelle": "y.png", "breite": 16, "hoehe": 16}, "ort", {"art": "baum"})[
        "art_katalog"
    ]


def test_ableitungen_lassen_die_hand_stehen(tmp_path):
    """konturkollision.schreibe_katalog überschreibt eine Linie mit tiefe_von_hand nicht."""
    from pipeline.abenteuer.konturkollision import Kontur, schreibe_katalog

    text = KATALOG.replace(
        '"sortierlinie": 60', '"sortierlinie": 60,\n      "tiefe_von_hand": "Karteneditor"'
    )
    (tmp_path / "ort.json").write_text(text, encoding="utf-8")
    kontur = Kontur(name="haus", sperre=set(), linie_alt=60, sortierlinie=44)
    schreibe_katalog({"haus": kontur}, tmp_path)
    assert (
        json.loads((tmp_path / "ort.json").read_text(encoding="utf-8"))["moebel"]["haus"]["sortierlinie"]
        == 60
    )
