"""Tagesablauf gegen Kartenfassungen: Wer eine Karte verlassen hat, wird von der Uhr nicht wieder hingestellt.

Warum: Fund vom 24.12.2026 (Ausnahmelisten): Nach Slicks Abschied gehört der Pavillon in Riverton Perfect
Move, die Kartenfassung zeigt ihn nicht mehr. Sein Tagesablauf stellte ihn trotzdem von 14 bis 18 Uhr dort
auf, und der Text sagte „Slick sitzt auf einer Bank am Brunnen“. Regel: Steht eine Person in der Grundkarte,
aber nicht in einer Fassung (orte.json `zustaende`), braucht ihr Block auf dieser Karte einen früheren Block
zu denselben Stunden, dessen `wenn` die Bedingung der Fassung nennt (die App nimmt den ersten, der gilt).
"""

from __future__ import annotations

import json
from pathlib import Path

ABENTEUER = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"


def _karten() -> dict[str, dict]:
    """Kartenkennung → Eintrag aus orte.json."""
    orte = json.loads((ABENTEUER / "orte.json").read_text(encoding="utf-8"))
    return {k["kennung"]: k for ort in orte["orte"] for k in ort["karten"]}


def _figuren(datei: str) -> set[str]:
    """Namen der Szenenfiguren einer Karte."""
    szene = json.loads((ABENTEUER / "szenen" / Path(datei).name).read_text(encoding="utf-8"))
    return {f["name"] for f in szene.get("figuren", [])}


def ohne_ausweichplatz(figuren: dict[str, dict], karten: dict[str, dict], in_karte) -> list[str]:
    """Blöcke, die eine Person auf eine Karte stellen, deren Fassung sie nicht mehr zeigt."""
    befunde = []
    for person, ablauf in figuren.items():
        frueher: list[dict] = []
        for block in ablauf.get("bloecke", []):
            karte = karten.get(block.get("karte", ""), {})
            if karte.get("zustaende") and person in in_karte(karte["datei"]):
                for bedingung, datei in karte["zustaende"].items():
                    gedeckt = any(
                        bedingung in f.get("wenn", "")
                        and f["von"] <= block["von"]
                        and f["bis"] >= block["bis"]
                        for f in frueher
                    )
                    if person not in in_karte(datei) and not gedeckt:
                        befunde.append(
                            f"{person} {block['von']}–{block['bis']} {block['karte']}: {bedingung}"
                        )
            frueher.append(block)
    return befunde


def test_echte_daten_ohne_befund():
    figuren = json.loads((ABENTEUER / "tagesablaeufe.json").read_text(encoding="utf-8"))["figuren"]
    assert ohne_ausweichplatz(figuren, _karten(), _figuren) == []


def test_slick_nach_dem_abschied():
    """Ohne den Block mit Bedingung meldet die Regel genau den Fall vom 24.12.2026."""
    karten = {
        "riverton.pavillon": {
            "datei": "pavillon.json",
            "zustaende": {"slickAbschiedGesehen": "perfect-move.json"},
        }
    }
    pavillon = {"von": 14, "bis": 18, "karte": "riverton.pavillon"}
    brunnen = {"von": 14, "bis": 18, "karte": "riverton.aussen", "wenn": "slickAbschiedGesehen"}
    in_karte = {"pavillon.json": {"slick"}, "perfect-move.json": set()}.__getitem__
    assert ohne_ausweichplatz({"slick": {"bloecke": [pavillon]}}, karten, in_karte) == [
        "slick 14–18 riverton.pavillon: slickAbschiedGesehen"
    ]
    assert ohne_ausweichplatz({"slick": {"bloecke": [brunnen, pavillon]}}, karten, in_karte) == []
