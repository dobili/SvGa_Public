"""Tagesablauf gegen Kartenfassungen: Wer eine Karte verlassen hat, wird von der Uhr nicht wieder hingestellt.

Warum: Fund vom 24.12.2026 (Ausnahmelisten): Nach Slicks Abschied gehört der Pavillon in Riverton Perfect
Move, die Kartenfassung zeigt ihn nicht mehr. Sein Tagesablauf stellte ihn trotzdem von 14 bis 18 Uhr dort
auf, und der Text sagte „Slick sitzt auf einer Bank am Brunnen“. Regel: Steht eine Person in der Grundkarte,
aber nicht in einer Fassung (orte.json `zustaende`), braucht ihr Block auf dieser Karte einen früheren Block
zu denselben Stunden, dessen `wenn` die Bedingung der Fassung nennt (die App nimmt den ersten, der gilt).

Zweite Regel (Annek, Schulhof der Hochebene, 24.12.2026): Steht der Block in der Grundkarte am Platz der
Szenenfigur, steht er es auch in jeder Fassung mit ihr. Sonst setzt die App `amplatz` auf falsch
(regeln/ortstreue.ts, NAH_AM_PLATZ), und die Person erzählt neben der Schule von der Turnhalle.
"""

from __future__ import annotations

import json
from pathlib import Path

ABENTEUER = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
# Wie in app/src/abenteuer/regeln/ortstreue.ts.
NAH_AM_PLATZ = 2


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


def _plaetze(datei: str) -> dict[str, list[int]]:
    """Figurenname → Feld in der Szene; Innenräume leer (dort gilt der ganze Raum als Platz)."""
    szene = json.loads((ABENTEUER / "szenen" / Path(datei).name).read_text(encoding="utf-8"))
    return {} if szene.get("art") == "innen" else {f["name"]: f["feld"] for f in szene.get("figuren", [])}


def abseits_in_fassung(figuren: dict[str, dict], karten: dict[str, dict], plaetze) -> list[str]:
    """Blöcke, die in der Grundkarte am Szenenplatz stehen, in einer Fassung aber abseits davon."""

    def nah(feld: list[int], platz: list[int]) -> bool:
        return max(abs(feld[0] - platz[0]), abs(feld[1] - platz[1])) <= NAH_AM_PLATZ

    befunde = []
    for person, ablauf in figuren.items():
        for block in ablauf.get("bloecke", []):
            karte = karten.get(block.get("karte", ""), {})
            grund = plaetze(karte["datei"]).get(person) if karte.get("zustaende") else None
            if not grund or not nah(block["feld"], grund):
                continue
            for bedingung, datei in karte["zustaende"].items():
                platz = plaetze(datei).get(person)
                if platz and not nah(block["feld"], platz):
                    befunde.append(f"{person} {block['von']}–{block['bis']} {block['karte']}: {bedingung}")
    return befunde


def test_am_platz_in_jeder_fassung():
    figuren = json.loads((ABENTEUER / "tagesablaeufe.json").read_text(encoding="utf-8"))["figuren"]
    assert abseits_in_fassung(figuren, _karten(), _plaetze) == []


def test_annek_vor_dem_diplomtag():
    """Mit dem alten Platz (34, 27) meldet die Regel den Fall vom 24.12.2026."""
    karten = {"hochebene.schule": {"datei": "schule.json", "zustaende": {"vorher": "vor-diplom.json"}}}
    figuren = {"annek": {"bloecke": [{"von": 8, "bis": 12, "karte": "hochebene.schule", "feld": [28, 29]}]}}
    alt = {"schule.json": {"annek": [28, 29]}, "vor-diplom.json": {"annek": [34, 27]}}
    assert abseits_in_fassung(figuren, karten, alt.__getitem__) == ["annek 8–12 hochebene.schule: vorher"]
    neu = {"schule.json": {"annek": [28, 29]}, "vor-diplom.json": {"annek": [28, 29]}}
    assert abseits_in_fassung(figuren, karten, neu.__getitem__) == []
