"""Gebaute Karten auf dem Stand ihrer Szenen: Figuren stehen dort, wo die Szene sie hinstellt.

Warum (22.12.2026): Zwei Statisten wurden in den Szenen zurückgesetzt, die Karten aber nicht neu
gebaut; auf der Beta liefen sie eine Reihe zu weit unten. Abhilfe: Karte mit kartenbau neu bauen.
"""

import json
from collections import Counter
from pathlib import Path

WURZEL = Path("inhalte/abenteuer")
KACHEL = 16
# Listen der Szene mit Name und Feld: Hauptfiguren, Statisten und Tiere, Auslöser.
GRUPPEN = ("figuren", "belebung", "ausloeser")


def test_figuren_der_karten_stehen_wie_in_den_szenen() -> None:
    """Feld und Laufweg (``von``, ``bis``) jeder Figur stimmen in Szene und Karte überein."""
    befunde = []
    for datei in sorted((WURZEL / "szenen").glob("*.json")):
        szene = json.loads(datei.read_text("utf-8"))
        karte = json.loads((WURZEL / szene["datei"]).read_text("utf-8"))
        gebaut: Counter = Counter()
        for ebene in karte["layers"]:
            for o in ebene.get("objects", []):
                wege = {p["name"]: p["value"] for p in o.get("properties", [])}
                feld = (o["x"] / KACHEL, o["y"] / KACHEL)
                gebaut[(o["name"], feld, wege.get("von"), wege.get("bis"))] += 1
        for f in [e for k in GRUPPEN for e in szene.get(k, [])]:
            wege = f.get("eigenschaften", {})
            schluessel = (f["name"], tuple(f["feld"]), wege.get("von"), wege.get("bis"))
            if not gebaut[schluessel]:
                befunde.append(f"{datei.stem}: {schluessel}")
    assert not befunde, "Karte neu bauen (kartenbau): " + "; ".join(befunde)
