"""Ansprechfeld vor Sitzenden: Hat jede sitzende Figur ein Feld, von dem der Held sie anspricht?

Warum (Spieltest Akt 1, 8.12.2026 abends, Bündel K, Szene 128): Der Held stand zum Ansprechen von
Okafor und Dunmore auf der Stammbank und überdeckte die beiden. Die App lässt ihn seitdem von einer
Sitzfläche auf das nächste freie Feld treten (app/src/abenteuer/oberwelt/heldplatz.ts,
sitzflaeche.ts). Damit das ein Feld findet, braucht jede Sitzende ein Nachbarfeld (oben, unten,
links, rechts), das begehbar ist (Fußstreifen ohne Sperre), keine Sitzfläche ist (Kachelmitte nicht
im Bild eines Sitzmöbels, wie sitzflaeche.ts) und auf dem keine andere Figur der Szene steht.
Eingaben: Stationen und Kartenfassungen wie stationslage.py (Szenen, Tagesabläufe, Ink).
Ausgabe: Befunde „kein_ansprechfeld“ je Station und Fassung; GEPRUEFT mit Grund unten. Statisten
zählen nicht: Sie antworten mit einer Sprechblase, ohne dass der Held den Platz wechselt.
Aufruf: ``python -m pipeline.abenteuer.ansprechfeld`` (letzte Zeile „N Befunde“).
Dauertest: pipeline/tests/test_abenteuer_ansprechfeld.py (Obergrenze, die nur sinkt).
"""

import sys

from pipeline.abenteuer.sitzplatz import K
from pipeline.abenteuer.stationslage import Karte, Station, karten_und_stationen

NACHBARN = ((0, 1), (0, -1), (-1, 0), (1, 0))

# Schlüssel (Karte, Feld) mit Grund.
GEPRUEFT: dict[tuple[str, tuple[int, int]], str] = {}


def ist_sitzflaeche(karte: Karte, feld: tuple[int, int]) -> bool:
    """Liegt die Kachelmitte im Umriss eines Sitzmöbels (wie sitzflaechenKacheln in der App)?"""
    mx, my = (feld[0] + 0.5) * K, (feld[1] + 0.5) * K
    return any(
        s["x"] <= mx < s["x"] + s["breite"] and s["y"] <= my < s["y"] + s["hoehe"] for s in karte.sitze
    )


def ansprechbar(karte: Karte, st: Station) -> bool:
    """Gibt es ein Nachbarfeld, das begehbar, keine Sitzfläche und nicht von einer Figur belegt ist?"""
    for dx, dy in NACHBARN:
        feld = (st.feld[0] + dx, st.feld[1] + dy)
        if feld in karte.eigene or ist_sitzflaeche(karte, feld):
            continue
        if not karte._fuss_gesperrt(feld[0] * K + K / 2, feld[1] * K + K / 2):
            return True
    return False


def befunde() -> list[tuple[Station, str]]:
    """Sitzende ohne Ansprechfeld je Fassung, ohne GEPRUEFT."""
    karten, stationen = karten_und_stationen()
    gefunden = []
    for st in stationen:
        # Statisten antworten mit einer Sprechblase; der Held tritt nur für Gespräche von der Bank.
        if st.haltung != "sitzt" or st.quelle.startswith("statist") or (st.karte, st.feld) in GEPRUEFT:
            continue
        for karte in karten.get(st.karte, []):
            if st.fassung and karte.fassung != st.fassung:
                continue
            if not ansprechbar(karte, st):
                gefunden.append((st, karte.fassung))
    return gefunden


def main() -> int:
    """Befehlszeile; Zweck im Dateikopf."""
    liste = befunde()
    for st, fassung in liste:
        print(f"kein_ansprechfeld  {st.karte} {st.feld} ({fassung}) aus {st.quelle}")
    print(f"{len(liste)} Befunde")
    return 1 if liste else 0


if __name__ == "__main__":
    sys.exit(main())
