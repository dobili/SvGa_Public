"""Masten einer Reihe sind mit Draht verbunden (Befund 30 des Autors, 1.1.2027, Feldweg auf der Prärie).

Warum: Vier Strommasten standen hintereinander am Weg, ohne Leitung dazwischen. Auf der Staubstraße war das
schon am 6.12.2026 aufgefallen und von Hand behoben, eine Prüfung gab es nicht.

Regel: Stehen zwei Masten (``MASTEN``) in derselben Spalte oder Reihe höchstens ``ABSTAND`` Felder
auseinander und kein dritter dazwischen, überspannt ein Möbel mit „Leitung“ im Namen die Lücke zwischen
ihren Bildern. Ein einzelner Mast ohne Nachbarn (Sternwarte) braucht keine.

Aufruf: ``python -m pipeline.abenteuer.leitungen``; Dauertest „0 Befunde“
(pipeline/tests/test_abenteuer_leitungen.py).
"""

import json
import sys
from pathlib import Path

from pipeline.abenteuer.kartenbau import platziere
from pipeline.abenteuer.moebelliste import lade_moebel

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
MASTEN = ("iwStrommast",)
LEITUNG = "eitung"
ABSTAND = 16  # Felder
KACHEL = 16
SPIEL = 10  # so viele Pixel darf der Draht neben dem Mastbild beginnen oder enden


def nachbarn(masten: list[dict]) -> list[tuple[dict, dict, str]]:
    """Aufeinanderfolgende Masten je Spalte und je Reihe mit ihrer Richtung („x“ oder „y“)."""
    paare = []
    for laengs, quer in (("y", "x"), ("x", "y")):
        for linie in {m[quer] for m in masten}:
            reihe = sorted((m for m in masten if m[quer] == linie), key=lambda m: m[laengs])
            for a, b in zip(reihe, reihe[1:], strict=False):
                if b[laengs] - a[laengs] <= ABSTAND * KACHEL:
                    paare.append((a, b, laengs))
    return paare


def verbunden(a: dict, b: dict, laengs: str, leitungen: list[dict]) -> bool:
    """Überspannt eine Leitung die Lücke zwischen den Bildern der beiden Masten?"""
    mass, quer, dicke = ("hoehe", "x", "breite") if laengs == "y" else ("breite", "y", "hoehe")
    von, bis = a[laengs] + a[mass], b[laengs]
    return any(
        s[laengs] <= von + SPIEL
        and s[laengs] + s[mass] >= bis - SPIEL
        and s[quer] < a[quer] + a[dicke]
        and a[quer] < s[quer] + s[dicke]
        for s in leitungen
    )


def pruefe_stuecke(name: str, gesetzt: list[dict]) -> list[str]:
    """Befunde einer Karte aus ihren gesetzten Möbeln."""
    masten = [s for s in gesetzt if s["name"] in MASTEN]
    leitungen = [s for s in gesetzt if LEITUNG in s["name"]]
    return [
        f"{name}: Masten ({a['x'] // KACHEL}, {a['y'] // KACHEL}) und "
        f"({b['x'] // KACHEL}, {b['y'] // KACHEL}) ohne Leitung"
        for a, b, laengs in nachbarn(masten)
        if not verbunden(a, b, laengs, leitungen)
    ]


def pruefe() -> list[str]:
    """Befunde aller Karten in allen Fassungen."""
    katalog, befunde = lade_moebel(), []
    for pfad in sorted(SZENEN.glob("*.json")):
        text = pfad.read_text(encoding="utf-8")
        if any(m in text for m in MASTEN):
            befunde += pruefe_stuecke(pfad.stem, platziere(json.loads(text), katalog)[0])
    return befunde


def main() -> int:
    befunde = pruefe()
    print("\n".join([*befunde, f"{len(befunde)} Befunde"]))
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
