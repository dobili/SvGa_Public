"""Laufwege der Statisten führen nur über Felder, die auch der Held betreten kann.

Warum: Befund des Autors 13.12.2026 (Foto 12, Maisfeld): Die laufenden Statisten gingen durch das
Feld, der Held kommt nicht hinein; dort kann man sie nicht ansprechen. Die App bewegt Statisten
zwischen ``von`` und ``bis`` erst waagerecht, dann senkrecht (app/src/abenteuer/oberwelt/
belebungsbewegung.ts) und prüft dabei nur ihre eigene, gröbere Sperre.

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
from pathlib import Path

from pipeline.abenteuer.engstelle import sperrzellen
from pipeline.abenteuer.kartenbau import lade_moebel, platziere, raster
from pipeline.abenteuer.kollisionfein import Z

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
# Feinzellen je Kachel (4 × 4) und wie viele davon gesperrt sein dürfen, ohne dass die Kachel zählt.
ZELLEN = Z * Z
GRENZE = ZELLEN // 2
Feld = tuple[int, int]

# Szene:Statist → Grund, warum der Weg so bleiben darf.
GEPRUEFT: dict[str, str] = {}


def _feld(text: str | None) -> Feld | None:
    """„26,4“ → (26, 4); sonst None."""
    if not isinstance(text, str) or "," not in text:
        return None
    x, y = text.split(",", 1)
    return int(x), int(y)


def weg(von: Feld, bis: Feld) -> list[Feld]:
    """Kacheln von ``von`` nach ``bis``: erst waagerecht, dann senkrecht (wie die App).

    Beispiel: (1, 1) → (3, 2) ergibt (1, 1), (2, 1), (3, 1), (3, 2).
    """
    (x0, y0), (x1, y1) = von, bis
    schritt_x = 1 if x1 >= x0 else -1
    schritt_y = 1 if y1 >= y0 else -1
    felder = [(x, y0) for x in range(x0, x1 + schritt_x, schritt_x)]
    return felder + [(x1, y) for y in range(y0 + schritt_y, y1 + schritt_y, schritt_y)]


def gesperrte_kacheln(szene: dict, moebel: dict) -> set[Feld]:
    """Kacheln, in denen mehr als ``GRENZE`` Feinzellen gesperrt sind."""
    zellen = sperrzellen(raster(szene), platziere(szene, moebel)[0], szene)
    zaehler: dict[Feld, int] = {}
    for x, y in zellen:
        kachel = (x // Z, y // Z)
        zaehler[kachel] = zaehler.get(kachel, 0) + 1
    return {k for k, n in zaehler.items() if n > GRENZE}


def befunde_der_szene(name: str, szene: dict, moebel: dict) -> list[str]:
    """Befunde einer Szene: laufende Statisten, deren Weg eine gesperrte Kachel kreuzt."""
    laufende = []
    for b in szene.get("belebung", []):
        e = b.get("eigenschaften", {})
        von, bis = _feld(e.get("von")), _feld(e.get("bis"))
        if b.get("typ") == "statist" and von and bis and von != bis:
            laufende.append((b["name"], von, bis))
    if not laufende:
        return []
    gesperrt = gesperrte_kacheln(szene, moebel)
    aus = []
    for statist, von, bis in laufende:
        if f"{name}:{statist}" in GEPRUEFT:
            continue
        treffer = sorted({f for f in weg(von, bis) + weg(bis, von) if f in gesperrt})
        if treffer:
            aus.append(f"{name}: {statist} {von}→{bis} läuft über gesperrte Kacheln {treffer[:6]}")
    return aus


def pruefe() -> list[str]:
    """Befunde aller Szenen (ohne Varianten zur Wahl)."""
    moebel = lade_moebel()
    aus = []
    for pfad in sorted(SZENEN.glob("*.json")):
        aus += befunde_der_szene(pfad.stem, json.loads(pfad.read_text(encoding="utf-8")), moebel)
    return aus


def main() -> int:
    befunde = pruefe()
    print("\n".join(befunde))
    print(f"{len(befunde)} Befunde (Statistenwege über gesperrte Kacheln)")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
