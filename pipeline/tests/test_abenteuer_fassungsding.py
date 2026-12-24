"""Dauertest der Prüfung fassungsding.py: erzählte Dinge am Auslöser fehlen in keiner Kartenfassung.

Warum: Befund des Autors 9.12.2026 (Foto am Kanal in Riverton): „Am Anleger hängt ein Blechschild“,
aber in der Nachspiel-Fassung fehlte das Schild. textgegenstand.py sah das nicht, weil es die Möbel
aller Fassungen zusammenlegt. Ziel „0 offen“; Ausnahmen nur mit Grund in GEPRUEFT.
Abhängigkeiten: pipeline/abenteuer/fassungsding.py, pytest.
"""

import json
from pathlib import Path

import pytest

from pipeline.abenteuer import fassungsding as fd

# Offene Funde; darf nur sinken.
OBERGRENZE = 0


def test_keine_verlorenen_dinge():
    offen = fd.offene(fd.funde())
    assert len(offen) <= OBERGRENZE, "\n".join(f.schluessel for f in offen)


def test_geprueft_ohne_leichen():
    schluessel = {f.schluessel for f in fd.funde()}
    veraltet = sorted(set(fd.GEPRUEFT) - schluessel)
    assert not veraltet, f"GEPRUEFT ohne Fund, bitte löschen: {veraltet}"


def test_knotentext_ohne_tags():
    text = fd.knotentext("riverton-aussen.anleger_schild")
    assert "Blechschild" in text and "#sprecher" not in text


@pytest.mark.parametrize(
    ("satz", "moebel", "ding"),
    [
        ("Auf dem Geländer steht ein Glas Limonade.", "rv5Limonade", "limonade"),
        ("Auf den Tischen liegen Decken über den Kisten.", "mf8FlohmarktTischA", "tisch"),
        ("Drei Steintische warten schon mit Brettern.", "hb7Steintisch", "tisch"),
        ("Auf allen Bildschirmen laufen Partien.", "rv27Bildschirmtisch", "bildschirm"),
        ("Am Aufsteller steht: „Flohmarkt am Wochenende.“", "mf8Aufsteller", "aufsteller"),
    ],
)
def test_gegenprobe_eingebauter_fehler(tmp_path: Path, satz: str, moebel: str, ding: str):
    """Die Fehler vom 24.12.2026, absichtlich nachgebaut: Die Fassung verliert das Ding, der Text nennt es."""

    def karte(datei: str, mit_ding: bool) -> None:
        objekte = [{"type": "ausloeser", "name": "ding", "x": 160, "y": 160, "width": 16, "height": 16}]
        if mit_ding:
            objekte.append({"type": "moebel", "name": moebel, "x": 176, "y": 160, "width": 16, "height": 16})
        (tmp_path / datei).write_text(json.dumps({"layers": [{"objects": objekte}]}), encoding="utf-8")

    karte("grund.json", True)
    karte("ohne.json", False)
    karte("mit.json", True)
    ort = {
        "ausloeser": [{"name": "ding", "dialog": "x.ding"}],
        "karten": [
            {"kennung": "x.aussen", "datei": "grund.json", "zustaende": {"a": "ohne.json", "b": "mit.json"}}
        ],
    }
    (tmp_path / "orte.json").write_text(json.dumps({"orte": [ort]}), encoding="utf-8")
    (tmp_path / "dialoge" / "de").mkdir(parents=True)
    ink = f"=== ding ===\n{satz} #sprecher:erzaehler\n-> END\n"
    (tmp_path / "dialoge" / "de" / "x.ink").write_text(ink, encoding="utf-8")
    assert {f.schluessel for f in fd.funde(tmp_path)} >= {f"x.aussen|ohne.json|ding|{ding}"}
    assert not [f for f in fd.funde(tmp_path) if f.fassung == "mit.json"]
