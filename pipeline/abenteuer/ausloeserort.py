"""Auslöser am Ding: Wo „Ansehen“ oder „Sprechen“ erscheint, steht auch, was gemeint ist.

Warum (Befund des Autors, 28.12.2026, Greifarm Z-1 in der alten Tankstelle): „Ich muss hier stehen,
um gegen Z-1 spielen zu können über Ansehen. Das ist nicht sehr intuitiv.“ Der Auslöser lag drei
Felder neben dem Tisch mitten im Raum. ``dingstelle`` prüft nur die allgemeinen Sätze zu Kasse,
Klavier und Kreidebild, hier geht es um jeden Auslöser mit eigenem Dialog.

Geprüft wird je Fassung jeder Karte jeder Auslöser mit Dialog (orte.json ``art`` dialog oder
gegenstand). Übergänge und Auslöser mit ``vorbei`` zählen nicht, Auslöser mit ``braucht`` hängen an einer
Figur, Ereignisse (``ereignis…``) an einer Stelle des Wegs:
- ``abseits``: Ein Möbel trägt den Namen des Auslösers (``id`` gleich, oder ein Wort des Namens ab
  ``WORTLAENGE`` Buchstaben steckt im Namen des Möbels), aber keins davon ist höchstens ein Feld
  entfernt. So weit reicht das Ansehen in der App (oberwelt/ausloeserebene.ts, dingInDerNaehe).
- ``leer``: Im Umkreis eines Feldes ist gar nichts: kein Möbel, keine Figur, keine Wand, kein Wasser.
Beispiel: „greifarm“ auf (7, 7), ``cp8Greifarm`` auf (4, 3) bis (5, 5) → abseits, zwei Felder.

Gewolltes steht mit Grund in ``GEPRUEFT``.
Aufruf: ``python -m pipeline.abenteuer.ausloeserort``; Dauertest mit Obergrenze, die nur sinkt
(pipeline/tests/test_abenteuer_ausloeserort.py).
"""

import argparse
import json
import re
from pathlib import Path

from pipeline.abenteuer.kartenbau import K, platziere, raster
from pipeline.abenteuer.ausrichtung import GESPERRT
from pipeline.abenteuer.moebelliste import lade_moebel

INHALTE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
WORTLAENGE = 5
UMKREIS = 1
EREIGNIS = "ereignis"
WORT = re.compile(r"[A-ZÄÖÜ]?[a-zäöüß]+")

# (Karte, Auslöser) → Grund
GEPRUEFT: dict[tuple[str, str], str] = {}


def dialogausloeser(orte: list[dict]) -> set[tuple[str, str]]:
    """(Karte, Auslöser) aller Auslöser mit Dialog, die der Held anspricht oder ansieht."""
    return {
        (a["karte"], a["name"])
        for ort in orte
        for a in ort.get("ausloeser", [])
        if a.get("art") in ("dialog", "gegenstand")
        and "karte" in a
        and not (a.get("vorbei") or a.get("braucht") or a["name"].startswith(EREIGNIS))
    }


def woerter(name: str) -> set[str]:
    """Wörter eines Namens, klein, ohne Kürzel. Beispiel: „greifarmKabel2“ → {greifarm, kabel}."""
    return {w.lower() for w in WORT.findall(name) if len(w) >= WORTLAENGE}


def abstand(feld: tuple[int, int], stueck: dict) -> int:
    """Felder zwischen Auslöser und Bild (0: darauf, 1: daneben, auch schräg)."""
    links, oben = int(stueck["x"] // K), int(stueck["y"] // K)
    rechts = int((stueck["x"] + stueck["breite"] - 1) // K)
    unten = int((stueck["y"] + stueck["hoehe"] - 1) // K)
    return max(links - feld[0], feld[0] - rechts, oben - feld[1], feld[1] - unten, 0)


def gleichnamige(name: str, szene: dict, gesetzt: list[dict]) -> list[dict]:
    """Möbel, die zum Namen des Auslösers gehören: zuerst nach ``id``, sonst nach einem Wort."""
    objekte = szene.get("objekte", [])
    nach_id = [
        s for s, o in zip(gesetzt, objekte, strict=True) if str(o.get("id", "")).lower() == name.lower()
    ]
    gesucht = woerter(name)
    return nach_id or [s for s in gesetzt if any(w in s["name"].lower() for w in gesucht)]


def _ist_leer(feld: tuple[int, int], szene: dict, gesetzt: list[dict], zeilen: list[str]) -> bool:
    """Weder Möbel noch Figur, Wand oder Wasser im Umkreis eines Feldes."""
    if any(abstand(feld, s) <= UMKREIS for s in gesetzt):
        return False
    for f in szene.get("figuren", []) + szene.get("belebung", []):
        if max(abs(f["feld"][0] - feld[0]), abs(f["feld"][1] - feld[1])) <= UMKREIS:
            return False
    for dy in range(-UMKREIS, UMKREIS + 1):
        for dx in range(-UMKREIS, UMKREIS + 1):
            x, y = feld[0] + dx, feld[1] + dy
            if not (0 <= y < len(zeilen) and 0 <= x < len(zeilen[y])) or zeilen[y][x] in GESPERRT:
                return False
    return True


def pruefe_szene(name: str, szene: dict, katalog: dict, gesucht: set[tuple[str, str]]) -> list[str]:
    """Befunde einer Fassung; ein Auslöser auf mehreren Feldern zählt mit seinem besten Feld."""
    felder: dict[str, list[tuple[int, int]]] = {}
    for a in szene.get("ausloeser", []):
        if (szene.get("karte"), a["name"]) in gesucht:
            felder.setdefault(a["name"], []).append(tuple(a["feld"]))
    if not felder:
        return []
    gesetzt = platziere(szene, katalog)[0]
    zeilen = raster(szene)
    befunde = []
    for ausloeser, plaetze in felder.items():
        if (szene["karte"], ausloeser) in GEPRUEFT:
            continue
        ort = f"{name}: {ausloeser} auf {plaetze[0]}"
        dinge = gleichnamige(ausloeser, szene, gesetzt)
        if dinge:
            weite, ding = min(((abstand(f, s), s["name"]) for f in plaetze for s in dinge))
            if weite > UMKREIS:
                befunde.append(f"{ort} abseits, {weite} Felder von {ding}")
        elif all(_ist_leer(f, szene, gesetzt, zeilen) for f in plaetze):
            befunde.append(f"{ort} leer, nichts im Umkreis eines Feldes")
    return befunde


def pruefe() -> list[str]:
    """Alle Befunde über alle Fassungen aller Karten."""
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]
    gesucht, katalog = dialogausloeser(orte), lade_moebel()
    befunde = []
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        befunde += pruefe_szene(pfad.stem, json.loads(pfad.read_text(encoding="utf-8")), katalog, gesucht)
    return befunde


def main() -> int:
    argparse.ArgumentParser(description=__doc__.splitlines()[0]).parse_args()
    befunde = pruefe()
    print("\n".join(befunde + [f"{len(befunde)} Befunde"]))
    return 1 if befunde else 0


if __name__ == "__main__":
    raise SystemExit(main())
