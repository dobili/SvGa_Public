"""Kartenton: Jede Karte hat Musik oder ein Geräusch (Befund des Autors, 15.12.2026, Ghost Town).

Warum: Auf 0.3.220 war es in Ghost Town ganz still. Die Musik fehlte dort mit Absicht (Klangplan
S71), aber das geplante Geräusch (Wind, Tür, Busch) stand nicht in orte.json; 23 weitere Karten
hatten weder Musik noch Geräusch, meist vergessen. Diese Prüfung findet solche Karten: Jede Karte
braucht `musik`, `geraeusch` oder `klangquellen`; eine gewollte Stille steht nur mit Grund und
Verweis auf den Klangplan in AUSNAHMEN.

Rolle im Gesamtbild: Dauertest ``pipeline/tests/test_abenteuer_kartenton.py``; die Dateien selbst
prüft der Paketbau (fehlt eine, bleibt es still, app/src/abenteuer/ton/tonspieler.ts).
"""

import json
from pathlib import Path

ORTE = Path("inhalte/abenteuer/orte.json")
TON_FELDER = ("musik", "geraeusch", "klangquellen")
# Karte → Grund mit Verweis auf den Klangplan (docs/spiel/21_Klangplan.md, Teil C: Stillen).
AUSNAHMEN: dict[str, str] = {}


def stille_karten(orte: Path = ORTE) -> list[str]:
    """Karten ohne Musik, Geräusch und Klangquelle, die nicht in AUSNAHMEN stehen.

    Beispiel: Ghost Town außen ohne `geraeusch` wäre ein Befund (Klangplan S71 erlaubt nur die
    Stille der Musik, nicht die des Orts).
    """
    daten = json.loads(orte.read_text(encoding="utf-8"))
    return sorted(
        karte["kennung"]
        for ort in daten["orte"]
        for karte in ort.get("karten", [])
        if not any(karte.get(feld) for feld in TON_FELDER) and karte["kennung"] not in AUSNAHMEN
    )


def geraeusche(orte: Path = ORTE) -> set[str]:
    """Alle Geräuschdateien der Karten (Tag und Nacht). Beispiel: {"klang/ghosttown.m4a", …}."""
    daten = json.loads(orte.read_text(encoding="utf-8"))
    return {
        karte[feld]
        for ort in daten["orte"]
        for karte in ort.get("karten", [])
        for feld in ("geraeusch", "geraeusch_nacht")
        if karte.get(feld)
    }
