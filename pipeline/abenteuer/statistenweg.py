"""Laufwege der Statisten führen nur über Felder, die auch der Held betreten kann.

Warum: Befund des Autors 13.12.2026 (Foto 12, Maisfeld): Die laufenden Statisten gingen durch das
Feld, der Held kommt nicht hinein; dort kann man sie nicht ansprechen. Die App bewegt Statisten
zwischen ``von`` und ``bis`` erst waagerecht, dann senkrecht (app/src/abenteuer/oberwelt/
belebungsbewegung.ts) und prüft dabei nur ihre eigene, gröbere Sperre.

Seit 20.12.2026 auch Wege mit mehreren Punkten (``weg``, ``wegart``, ``halt``; Lesart in
laufpunkte.py, gemeinsam mit laufbahn.py): geprüft werden alle Abschnitte, dazu das Format und bei
``wegart`` „durch“ der letzte Punkt (an einem Übergang, einer Tür oder am Kartenrand, dort geht die
Figur fort; mitten auf dem Platz verschwände sie vor den Augen des Spielers).

Regel: Jede Kachel auf dem Hin- und Rückweg (je erst waagerecht, dann senkrecht) ist für den Helden
überwiegend begehbar: höchstens ``GRENZE`` der 16 Feinzellen gesperrt (Raster, Möbel mit Kollision,
gemalte Sperren; engstelle.sperrzellen). Tiere, Flieger und Schwimmer zählen nicht (eigene Prüfungen
schwimmweg.py, tierort.py).
Eingaben: alle Szenen in inhalte/abenteuer/szenen. Ausgabe: Befunde „Szene: Statist (x, y) gesperrt“.
Aufruf: ``python -m pipeline.abenteuer.statistenweg``;
Dauertest pipeline/tests/test_abenteuer_statistenweg.py.
Ausnahmen mit Grund in ``GEPRUEFT`` (Schlüssel „szene:statist“).
"""

import json
import sys

__all__ = ["GEPRUEFT", "befunde_der_szene", "pruefe", "weg"]
from pathlib import Path

from pipeline.abenteuer.engstelle import sperrzellen
from pipeline.abenteuer.figurensperre import uebergangsnamen
from pipeline.abenteuer.kartenbau import lade_moebel, platziere, raster
from pipeline.abenteuer.kollisionfein import Z
from pipeline.abenteuer.laufpunkte import Feld, formatbefunde, kacheln, laufweg, weg

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
# Feinzellen je Kachel (4 × 4) und wie viele davon gesperrt sein dürfen, ohne dass die Kachel zählt.
ZELLEN = Z * Z
GRENZE = ZELLEN // 2

# Szene:Statist → Grund, warum der Weg so bleiben darf.
GEPRUEFT: dict[str, str] = {}


def gesperrte_kacheln(szene: dict, moebel: dict) -> set[Feld]:
    """Kacheln, in denen mehr als ``GRENZE`` Feinzellen gesperrt sind."""
    zellen = sperrzellen(raster(szene), platziere(szene, moebel)[0], szene)
    zaehler: dict[Feld, int] = {}
    for x, y in zellen:
        kachel = (x // Z, y // Z)
        zaehler[kachel] = zaehler.get(kachel, 0) + 1
    return {k for k, n in zaehler.items() if n > GRENZE}


def befunde_der_szene(name: str, szene: dict, moebel: dict, uebergaenge: set[str] | None = None) -> list[str]:
    """Befunde einer Szene: Format, Wege über gesperrte Kacheln, „durch“ ohne Ausgang."""
    aus = [
        f"{name}: {t}"
        for b in szene.get("belebung", [])
        if b.get("typ") == "statist"
        for t in formatbefunde(b)
    ]
    laufende = [w for b in szene.get("belebung", []) if (w := laufweg(b))]
    if not laufende:
        return aus
    gesperrt = gesperrte_kacheln(szene, moebel)
    for w in laufende:
        if f"{name}:{w.name}" in GEPRUEFT:
            continue
        treffer = sorted({f for f in kacheln(w) if f in gesperrt})
        if treffer:
            strecke = "→".join(str(p) for p in w.punkte)
            aus.append(f"{name}: {w.name} {strecke} läuft über gesperrte Kacheln {treffer[:6]}")
        if w.art == "durch" and not am_ausgang(w.punkte[-1], szene, uebergaenge or set()):
            aus.append(f"{name}: {w.name} geht bei {w.punkte[-1]} fort, dort ist weder Übergang noch Rand")
    return aus


AUSGANG_ABSTAND = 1  # so viele Kacheln darf der letzte Punkt neben einem Übergang liegen


def am_ausgang(f: Feld, szene: dict, uebergaenge: set[str]) -> bool:
    """Liegt das Feld am Kartenrand oder höchstens AUSGANG_ABSTAND neben einem Übergang (orte.json)
    oder Durchgang (Auslöser mit ``durchgang``)?"""
    zeilen = raster(szene)
    hoehe, breite = len(zeilen), len(zeilen[0]) if zeilen else 0
    if f[0] <= 0 or f[1] <= 0 or f[0] >= breite - 1 or f[1] >= hoehe - 1:
        return True  # auf dem Randfeld: die Figur geht aus dem Bild
    for a in szene.get("ausloeser", []):
        tuer = a["name"] in uebergaenge or "durchgang" in a.get("eigenschaften", {})
        x, y = a["feld"]
        if tuer and abs(x - f[0]) <= AUSGANG_ABSTAND and abs(y - f[1]) <= AUSGANG_ABSTAND:
            return True
    return False


def pruefe() -> list[str]:
    """Befunde aller Szenen (ohne Varianten zur Wahl)."""
    moebel = lade_moebel()
    namen = uebergangsnamen()
    aus = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        aus += befunde_der_szene(pfad.stem, szene, moebel, namen.get(szene.get("karte", ""), set()))
    return aus


def main() -> int:
    befunde = pruefe()
    print("\n".join(befunde))
    print(f"{len(befunde)} Befunde (Statistenwege über gesperrte Kacheln)")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
