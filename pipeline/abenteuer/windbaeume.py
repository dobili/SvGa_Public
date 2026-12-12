"""Vom Wind gekrümmte Bäume: auf einer Karte alle in dieselbe Richtung (Befund des Autors 12.12.2026).

Warum: Auf der Bergstraße standen windgebeugte Bergkiefern gespiegelt und ungespiegelt durcheinander,
also im selben Bildausschnitt nach links und nach rechts geweht. Der Wind weht an einem Ort aus einer
Richtung; gekrümmt neben gerade ist in Ordnung, verschieden gekrümmt nicht.

Regel: Katalogfeld ``wind`` (``"links"`` oder ``"rechts"``) bei jedem Baum, dessen Bild vom Wind
gekrümmt ist: die Richtung, in die Krone oder Spitze geweht sind. Ein Szeneneintrag mit
``spiegeln`` kehrt sie um. Je Szene (jede Fassung ist eine eigene Szenendatei) darf es nur eine
Richtung geben. Dazu: Jeder Katalogeintrag mit dem Bild eines Windbaums trägt das Feld auch (sonst
wäre ein neuer Eintrag mit demselben Bild nicht geprüft).

Aufruf: ``python -m pipeline.abenteuer.windbaeume [--alle]`` (mit ``--alle`` auch die Zählung je Szene).
Ausgabe: je Befund Szene und Zahl je Richtung; Dauertest „0 Befunde“
(pipeline/tests/test_abenteuer_windbaeume.py).
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from pipeline.abenteuer.moebelliste import lade_moebel

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
RICHTUNGEN = ("links", "rechts")
GEGEN = {"links": "rechts", "rechts": "links"}


def richtung(angabe: dict, eintrag: dict) -> str | None:
    """Windrichtung eines gesetzten Baums oder None (kein Windbaum).

    Beispiel: Bergkiefer ``wind: "rechts"`` mit ``spiegeln: true`` → „links“."""
    wind = angabe.get("wind")
    if wind not in RICHTUNGEN:
        return None
    return GEGEN[wind] if eintrag.get("spiegeln") else wind


def zaehle(szene: dict, katalog: dict) -> dict[str, int]:
    """Windbäume einer Szene je Richtung. Beispiel: {"links": 45, "rechts": 42}."""
    zahl = {r: 0 for r in RICHTUNGEN}
    for eintrag in szene.get("objekte", []):
        r = richtung(katalog.get(eintrag.get("moebel", ""), {}), eintrag)
        if r:
            zahl[r] += 1
    return zahl


def befunde_szenen(katalog: dict) -> list[str]:
    """Szenen mit Windbäumen in beiden Richtungen."""
    aus = []
    for pfad in sorted(SZENEN.glob("*.json")):
        zahl = zaehle(json.loads(pfad.read_text(encoding="utf-8")), katalog)
        if all(zahl.values()):
            aus.append(f"{pfad.stem}: Windbäume nach links {zahl['links']}, nach rechts {zahl['rechts']}")
    return aus


def befunde_katalog(katalog: dict) -> list[str]:
    """Einträge mit dem Bild eines Windbaums, aber ohne (oder mit anderem) Feld ``wind``."""
    bilder = {a["quelle"]: a["wind"] for a in katalog.values() if a.get("wind") in RICHTUNGEN}
    return [
        f"{name}: Bild eines Windbaums ({angabe['quelle'].split('/')[-1]}) ohne wind: "
        f"{bilder[angabe['quelle']]}"
        for name, angabe in sorted(katalog.items())
        if angabe.get("quelle") in bilder and angabe.get("wind") != bilder[angabe["quelle"]]
    ]


def pruefe() -> list[str]:
    """Alle Befunde: Katalog und Szenen."""
    katalog = lade_moebel()
    return befunde_katalog(katalog) + befunde_szenen(katalog)


def main() -> None:
    """Befunde ausgeben; mit ``--alle`` auch die Zählung jeder Szene mit Windbäumen."""
    teiler = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teiler.add_argument("--alle", action="store_true")
    args = teiler.parse_args()
    if args.alle:
        katalog = lade_moebel()
        for pfad in sorted(SZENEN.glob("*.json")):
            zahl = zaehle(json.loads(pfad.read_text(encoding="utf-8")), katalog)
            if any(zahl.values()):
                print(f"{pfad.stem}: {zahl}")
    befunde = pruefe()
    for b in befunde:
        print(b)
    print(f"{len(befunde)} Befunde")


if __name__ == "__main__":
    main()
