"""Laufwege von Statisten führen nicht über den Platz einer benannten Figur.

Warum: Fund von S3 (22.12.2026): In Lockport lief der Kahnmaler jede Runde mitten durch Kapitän Ruben auf
seiner Bank und verdeckte ihn dabei ganz. statistenweg.py prüft nur Möbel und Sperren, feldbelegung.py
nur Stehende.

Geprüft wird je Szene (jede Fassung einer Karte) jede Kachel eines Laufwegs (laufpunkte.py, erst waagerecht,
dann senkrecht) gegen
- **platz**: den Szenenplatz einer Figur, an dem eine Geschichte sie zu jeder Stunde festhalten kann;
- **ablauf**: die Station eines Tagesablaufs auf dieser Karte, wenn beide zur selben Stunde da sind
  (``wann`` des Statisten in Stunden wie ``STUNDEN`` in app/src/abenteuer/oberwelt/belebung.ts).
Ausnahmen mit Grund in ``GEPRUEFT`` (Schlüssel „szene:statist:person“).

Aufruf: ``python -m pipeline.abenteuer.laufplatz``; Rückgabe 1 bei Befunden.
Dauertest: pipeline/tests/test_abenteuer_laufplatz.py. Abhängigkeiten: laufpunkte.py, feldbelegung.py.
"""

import json
import re
import sys
from pathlib import Path

from pipeline.abenteuer.feldbelegung import stationen
from pipeline.abenteuer.laufpunkte import Feld, kacheln, laufweg

DATEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
APP_STUNDEN = Path(__file__).resolve().parents[2] / "app/src/abenteuer/oberwelt/belebung.ts"
TAG = 24
# Szene:Statist:Person → Grund, warum der Weg so bleiben darf.
GEPRUEFT: dict[str, str] = {}


def lade_stunden(pfad: Path = APP_STUNDEN) -> dict[str, tuple[int, int]]:
    """Die Stunden je ``wann`` aus der App, damit beide nicht auseinanderlaufen. „kinder“ → (8, 21)."""
    block = pfad.read_text(encoding="utf-8").split("const STUNDEN", 1)[1].split("};", 1)[0]
    return {n: (int(v), int(b)) for n, v, b in re.findall(r"(\w+): \[(\d+), (\d+)\]", block)}


def unterwegs(wann: str, stunde: int, stunden: dict[str, tuple[int, int]]) -> bool:
    """Ist der Statist zu dieser Stunde da? „immer“ und unbekannte Angaben: ja."""
    if wann not in stunden:
        return True
    von, bis = stunden[wann]
    return von <= stunde < bis if von < bis else stunde >= von or stunde < bis


def befunde_der_szene(name: str, szene: dict, ablaeufe: dict, stunden: dict) -> list[str]:
    """Befunde einer Szene, je Statist und Person einer, mit den ersten Stunden."""
    wege = []
    for b in szene.get("belebung", []):
        if w := laufweg(b):
            wege.append((w.name, set(kacheln(w)), (b.get("eigenschaften") or {}).get("wann", "immer")))
    aus = []
    for statist, felder, wann in wege:
        treffer: dict[str, tuple[str, Feld, list[int]]] = {}
        for f in szene.get("figuren", []):
            if (feld := tuple(f["feld"])) in felder:
                treffer[f["name"]] = ("platz", feld, [])
        for stunde in (s for s in range(TAG) if unterwegs(wann, s, stunden)):
            for person, feld in stationen(ablaeufe, szene["karte"], stunde).items():
                if tuple(feld) in felder:
                    treffer.setdefault(person, ("ablauf", tuple(feld), []))[2].append(stunde)
        for person, (art, feld, zeiten) in sorted(treffer.items()):
            if f"{name}:{statist}:{person}" not in GEPRUEFT:
                uhr = f", {min(zeiten)} bis {max(zeiten) + 1} Uhr" if zeiten else ""
                aus.append(f"{art}: {name}:{statist}:{person} auf {feld}{uhr}")
    return aus


def pruefe(daten: Path = DATEN) -> list[str]:
    """Befunde aller Szenen."""
    ablaeufe = json.loads((daten / "tagesablaeufe.json").read_text(encoding="utf-8"))["figuren"]
    stunden = lade_stunden()
    return [
        befund
        for pfad in sorted((daten / "szenen").glob("*.json"))
        if (szene := json.loads(pfad.read_text(encoding="utf-8"))).get("karte")
        for befund in befunde_der_szene(pfad.stem, szene, ablaeufe, stunden)
    ]


if __name__ == "__main__":
    offen = pruefe()
    print("\n".join([*offen, f"{len(offen)} Befunde (Laufwege über Plätze benannter Figuren)"]))
    sys.exit(1 if offen else 0)
