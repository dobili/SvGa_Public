"""Straßenecke: Fahrbahnränder, die an einer Ecke treppenartig springen (Bordstein in Stufen).

Warum: Befund des Autors (12.12.2026, Foto Tankstelle Desert Springs): Wo die Hauptstraße in die
Nebenstraße abbiegt, stießen eine waagrechte und eine senkrechte Fahrbahn aneinander, und der
Gehweg sprang an der Ecke in Kachelstufen. „So würde man das nicht bauen.“ Eine Ecke ist entweder
rechtwinklig (gerade Bordsteine, eine Eckkachel) oder eine echte Kurve; eine Treppe aus zwei oder
mehr Stufen ist keins von beiden. treppenrand.py prüft Ufer und weiche Wegränder, nicht die
Bordsteinkanten der Fahrbahn.

Stufe: ein Feld neben der Fahrbahn (Gehweg, Sand …), an das auf zwei rechtwinklig benachbarten
Seiten Fahrbahn grenzt, dazu das Feld schräg dazwischen. Eine einzelne Stufe ist eine gewöhnliche
Innenecke (Einmündung); zwei oder mehr Stufen schräg hintereinander sind eine Treppe. Stufen auf
Naturboden (Gras, Sand, Erde …) zählen nicht: Dort zeichnet kartenbild die Fahrbahnkante rund (Kurven
der Bergstraße Desert–Summit, am Bild geprüft 12.12.2026); hart bleibt sie an Gehweg und Pflaster.

Aufruf: ``python -m pipeline.abenteuer.strassenecke [SZENE …]`` (Rückgabe 1 bei Befunden).
Dauertest: ``pipeline/tests/test_abenteuer_strassenecke.py`` (Obergrenze, die nur sinkt; Ziel 0).
"""

import json
import sys
from pathlib import Path

from pipeline.abenteuer.uebergangssicht import NATURBOEDEN
from pipeline.abenteuer.verkehrsnetz import Feld, fahrbahn

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
# Böden, an denen kartenbild die Fahrbahnkante rund zeichnet (Erde: Bergstraße, am Bild geprüft).
RUNDE_KANTE = NATURBOEDEN | {"erde"}
TREPPE_AB = 2  # Stufen schräg hintereinander, ab denen eine Ecke als Treppe gilt
# Lage der Fahrbahn zur Stufe: (waagrechter Nachbar, senkrechter Nachbar); die Treppe läuft in
# Richtung des schrägen Nachbarn weiter.
LAGEN = ((-1, 1), (1, 1), (-1, -1), (1, -1))


def hart(szene: dict) -> set[Feld]:
    """Felder mit gebautem Boden (kein Naturboden, keine Wand): Dort bleibt die Fahrbahnkante eckig."""
    boeden = szene.get("boeden") or {}
    grund = szene.get("boden", "gras")
    return {
        (x, y)
        for y, zeile in enumerate(szene["raster"])
        for x, z in enumerate(zeile)
        if z not in "#~ " and boeden.get(z, grund if z == "." else z) not in RUNDE_KANTE
    }


def stufen(strasse: set[Feld], rand: set[Feld], lage: Feld) -> set[Feld]:
    """Felder am harten Rand mit Fahrbahn links/rechts, oben/unten und schräg dazwischen (je Lage)."""
    dx, dy = lage
    return {
        (x, y)
        for x, y in rand
        if (x, y) not in strasse
        and (x + dx, y) in strasse
        and (x, y + dy) in strasse
        and (x + dx, y + dy) in strasse
    }


def treppen(szene: dict) -> list[tuple[Feld, int]]:
    """Treppen am Fahrbahnrand: (erstes Feld, Zahl der Stufen) ab TREPPE_AB Stufen.

    Beispiel: Desert Springs vor dem Umbau, Gehweg (44,18), (45,19), (46,20) → [((44, 18), 3)].
    """
    strasse, rand = fahrbahn(szene), hart(szene)
    gefunden = []
    for dx, dy in LAGEN:
        menge = stufen(strasse, rand, (dx, dy))
        schritt = (-dx, dy)  # die nächste Stufe liegt eine Spalte weiter weg und eine Reihe weiter
        for start in sorted(menge):
            if (start[0] - schritt[0], start[1] - schritt[1]) in menge:
                continue  # nicht der Anfang der Kette
            laenge, feld = 1, start
            while (feld[0] + schritt[0], feld[1] + schritt[1]) in menge:
                feld = (feld[0] + schritt[0], feld[1] + schritt[1])
                laenge += 1
            if laenge >= TREPPE_AB:
                gefunden.append((start, laenge))
    return sorted(gefunden)


def alle_befunde(namen: list[str] | None = None) -> list[str]:
    """Je Treppe eine Zeile „szene: Treppe ab (x, y), N Stufen“ für alle Außenkarten mit Fahrbahn."""
    befunde = []
    for datei in sorted(SZENEN.glob("*.json")):
        if namen and datei.stem not in namen:
            continue
        szene = json.loads(datei.read_text(encoding="utf-8"))
        if szene.get("art") != "aussen":
            continue
        befunde += [f"{datei.stem}: Treppe ab {feld}, {n} Stufen" for feld, n in treppen(szene)]
    return befunde


def main(argumente: list[str]) -> int:
    """Druckt die Treppen; Rückgabe 1, wenn es welche gibt."""
    befunde = alle_befunde(argumente or None)
    print("\n".join(befunde) or "0 Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
