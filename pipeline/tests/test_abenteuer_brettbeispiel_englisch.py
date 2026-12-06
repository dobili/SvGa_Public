"""Englische Namen der Brettbeispiele passen zum englischen Glossar (Erweiterung H, 6.12.2026).

Warum: Im englischen Spiel sucht „Im Buch nachlesen“ den Glossareintrag mit ``konzeptEn``
(app/src/abenteuer/dialog/buchstelle.ts), und die Beschriftung des Bretts nennt ihn. Kennt das
deutsche Glossar das Konzept, muss ``konzeptEn`` genau der Begriff sein, den die Übersetzungstabelle
dafür liefert; sonst fände die englische App den Eintrag nicht, sobald jemand die Tabelle ändert.
"""

import json
from pathlib import Path

from pipeline.uebersetzen.tabellen import kennung

WURZEL = Path(__file__).resolve().parents[2]
BEISPIELE = WURZEL / "inhalte" / "abenteuer" / "brettbeispiele.json"
GLOSSAR_DE = WURZEL / "app" / "public" / "daten" / "de" / "a1" / "glossar.json"
TABELLE_EN = WURZEL / "inhalte" / "en" / "a1" / "glossar.json"
GLOSSAR_EN = WURZEL / "app" / "public" / "daten" / "en" / "a1" / "glossar.json"


def _begriffe(pfad: Path) -> set[str]:
    return {e["begriff"] for e in json.loads(pfad.read_text(encoding="utf-8"))["eintraege"]}


def test_konzept_en_ist_der_englische_glossarbegriff():
    beispiele = json.loads(BEISPIELE.read_text(encoding="utf-8"))["beispiele"]
    tabelle = json.loads(TABELLE_EN.read_text(encoding="utf-8"))["texte"]
    deutsch, englisch = _begriffe(GLOSSAR_DE), _begriffe(GLOSSAR_EN)
    falsch = []
    for b in beispiele:
        if b["konzept"] not in deutsch:
            continue
        soll = tabelle.get(kennung(b["konzept"]))
        if b["konzeptEn"] != soll or soll not in englisch:
            falsch.append(f"{b['kennung']}: {b['konzeptEn']!r} statt {soll!r}")
    assert falsch == []
