"""Fahrzeugankünfte im Gespräch: wie lange „Weiter“ gesperrt ist, Teil von gehdauer.py.

Aussteigen (seit 23.12.2026, Probelauf Akt 3): ``#fahrzeug:ROUTE>ankunft>aus:X`` führt X danach vom Halt
der Route (Szenenfeld ``verkehr``) zum Helden oder auf ``>zu:x,y``; auch dieser Weg zählt, dazu
EINFAHRT_MS für die Anfahrt. Für Fahrzeuge gilt die strengere Grenze FAHRZEUG_GRENZE_MS (8 s, Auftrag
23.12.2026: Überlandbus Ghost Town 12 s, Morgenzug Desert Springs 12 s): Man sieht lange nur eine
leere Haltestelle. Dass jedes Fahrzeug in EINFAHRT_MS am Halt steht, prüft die App mit ihrer eigenen
Fahrlogik (app/src/abenteuer/oberwelt/fahrzeugankunft.karten.test.ts).

Abhängigkeiten: figurenort.py (Orte), sichtbarkeit_karte.py (Feld).
"""

import json
import re
from functools import lru_cache
from pathlib import Path

from pipeline.abenteuer.figurenort import DATEN, lade_orte
from pipeline.abenteuer.sichtbarkeit_karte import Feld

# Einfahrt eines Fahrzeugs der Geschichte bis zum Halt (Obergrenze aus fahrzeugankunft.karten.test.ts).
EINFAHRT_MS = 5000
# Ab dieser Sperrzeit ist eine Fahrzeugankunft (Einfahrt und Weg danach) ein Befund.
FAHRZEUG_GRENZE_MS = 8000
# Ziel eines Funds, der eine Fahrzeugankunft ist.
AUSGESTIEGEN = "ausgestiegen"
AUSSTEIGEN = re.compile(r"(\w+)>ankunft>aus:([\w,]+)(?:>zu:(\d+),(\d+))?")


@lru_cache(maxsize=1)
def haltepunkte(daten: Path = DATEN) -> dict[tuple[str, str], Feld]:
    """(Karte, Route) → Halt aus dem Szenenfeld ``verkehr``, erste Fassung mit dieser Route zuerst."""
    punkte: dict[tuple[str, str], Feld] = {}
    for ort in lade_orte(daten):
        for karte in ort["karten"]:
            for datei in [karte.get("datei"), *(karte.get("zustaende") or {}).values()]:
                pfad = daten / "szenen" / Path(datei or "").name
                if not datei or not pfad.exists():
                    continue
                for r in json.loads(pfad.read_text(encoding="utf-8")).get("verkehr") or []:
                    if r.get("halt"):
                        x, y = r["halt"][:2]
                        punkte.setdefault((karte["kennung"], r["name"]), (round(x), round(y)))
    return punkte


def aussteigen(
    karte: str, held: frozenset[Feld], wert: str
) -> list[tuple[str, frozenset[Feld], frozenset[Feld], int]]:
    """(wer, Start, Ziel, Einfahrt in ms) je Person aus ``#fahrzeug:ROUTE>ankunft>aus:…``: vom Halt zum
    Helden oder auf ``>zu:x,y``. Leer ohne Aussteigende, ohne Halt oder wenn der Held selbst aussteigt.
    Beispiel: „ueberlandbus>ankunft>aus:victorBus>zu:50,24“ → [("victorBus", {(49, 22)}, {(50, 24)}, 5000)].
    """
    treffer = AUSSTEIGEN.fullmatch(wert)
    halt = haltepunkte().get((karte, treffer[1])) if treffer else None
    if halt is None or "held" in treffer[2].split(","):
        return []
    ziel = frozenset({(int(treffer[3]), int(treffer[4]))}) if treffer[3] else held
    return [(wer, frozenset({halt}), ziel, EINFAHRT_MS) for wer in treffer[2].split(",")]
