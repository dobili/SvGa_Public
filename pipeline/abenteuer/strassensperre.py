"""Straßensperren: Wo eine Straße im Bild weitergeht und den Helden doch aufhält, sieht man den Grund.

Warum: Befund des Autors (25.12.2026, Raststätte zwischen Ironwood und Silicon Bay): Die Zufahrt zur
Schnellstraße war über die Szenenliste ``sperren`` gesperrt. Der Held stand mit dem Rad am Bordstein
und kam nicht auf die Straße, nichts im Bild erklärte es. Grundsatz: Was begehbar aussieht, ist
begehbar, oder man sieht, warum nicht.

Regel: Geprüft wird jede Straßenkachel (``STRASSENBODEN``), die nur die Szenenliste ``sperren``
sperrt (kein Möbel steht darauf) und die an eine Kachel grenzt, die der Held vom Start aus erreicht.
Dort muss im Umkreis von ``UMKREIS`` Feldern etwas stehen, das die Sperre zeigt: Katalogart Schild,
Zaun, Absperrung, Geländer oder ein Name wie Planke, Schranke, Poller, Gelaender, Verbot.
Nicht gezählt werden Kacheln am Kartenrand (dort endet die Karte; Übergänge prüft ``randuebergang``)
und Kacheln unter einem Brückenbild. Dass niemand auf die Schnellstraße kommt, prüft ``fahrbahn``.
Ausnahmen in ``GEPRUEFT`` (Schlüssel „szene:x,y“) mit Grund.

Aufruf: ``python -m pipeline.abenteuer.strassensperre [--alle]`` (``--alle`` nennt auch Kacheln mit
sichtbarem Grund). Dauertest „0 Befunde“ (pipeline/tests/test_abenteuer_strassensperre.py).
"""

import argparse
import json
import re
from pathlib import Path

from pipeline.abenteuer.engstelle import HELD, erreichte_kacheln
from pipeline.abenteuer.fahrbahn import brueckenfelder
from pipeline.abenteuer.kartenbau import K, platziere, raster
from pipeline.abenteuer.kollisionfein import sperrzellen
from pipeline.abenteuer.moebelliste import lade_moebel

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
Feld = tuple[int, int]
STRASSENBODEN = re.compile(r"asphalt|strasse|fahrbahn")
UMKREIS = 2
GRUND_ARTEN = {"schild", "zaun", "absperrung", "gelaender"}
GRUND_NAMEN = re.compile(r"planke|schranke|absperr|gesperrt|verbot|poller|gelaender", re.IGNORECASE)
NACHBARN = ((1, 0), (-1, 0), (0, 1), (0, -1))

GEPRUEFT: dict[str, str] = {}


def bildfelder(stueck: dict) -> set[Feld]:
    """Kacheln, die das Bild eines gesetzten Möbels berührt."""
    x0, y0 = int(stueck["x"]) // K, int(stueck["y"]) // K
    x1 = (int(stueck["x"]) + stueck["breite"] - 1) // K
    y1 = (int(stueck["y"]) + stueck["hoehe"] - 1) // K
    return {(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)}


def zeigt_sperre(stueck: dict, katalog: dict) -> bool:
    """Erklärt dieses Möbel eine Sperre (Schild, Zaun, Planke, Schranke)?"""
    art = katalog.get(stueck["name"], {}).get("art")
    return art in GRUND_ARTEN or bool(GRUND_NAMEN.search(stueck["name"]))


def gesperrte_strasse(szene: dict, katalog: dict) -> list[tuple[Feld, bool]]:
    """(Kachel, Grund sichtbar?) jeder Straßenkachel, an der die Szenenliste ``sperren`` den Helden aufhält.

    Beispiel: Raststätte (102, 5) → True, die Schilder stehen bei (100, 6) und (105, 6).
    """
    zeilen = raster(szene)
    breite, hoehe = len(zeilen[0]), len(zeilen)
    zeichen = {z for z, boden in szene.get("boeden", {}).items() if STRASSENBODEN.search(str(boden))}
    listen = {(x, y) for x, y in szene.get("sperren", [])}
    strasse = {
        (x, y) for x, y in listen if 0 < x < breite - 1 and 0 < y < hoehe - 1 and zeilen[y][x] in zeichen
    }
    if not strasse:
        return []
    gesetzt, _ = platziere(szene, katalog)
    sperrend = [s for s in gesetzt if s.get("kollision", True)]
    bedeckt = set().union(*(bildfelder(s) for s in sperrend)) if sperrend else set()
    zeichenfelder = set().union(set(), *(bildfelder(s) for s in gesetzt if zeigt_sperre(s, katalog)))
    start = {tuple(a["feld"]) for a in szene.get("ausloeser", []) if a["name"] == "start"}
    start = start or {tuple(a["feld"]) for a in szene.get("ausloeser", [])[:1]}
    erreicht = erreichte_kacheln(sperrzellen(zeilen, gesetzt, szene), (breite, hoehe), HELD, start)
    ergebnis = []
    for x, y in sorted(strasse - bedeckt - brueckenfelder(gesetzt, katalog)):
        if any((x + dx, y + dy) in erreicht for dx, dy in NACHBARN):
            grund = any(max(abs(x - a), abs(y - b)) <= UMKREIS for a, b in zeichenfelder)
            ergebnis.append(((x, y), grund))
    return ergebnis


def pruefe(alle: bool = False) -> list[str]:
    """Befundzeilen aller Szenen; mit ``alle`` auch die Kacheln mit sichtbarem Grund."""
    katalog = lade_moebel()
    zeilen = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        for (x, y), grund in gesperrte_strasse(szene, katalog):
            schluessel = f"{pfad.stem}:{x},{y}"
            if not grund and schluessel not in GEPRUEFT:
                zeilen.append(f"{schluessel}: Straße gesperrt, kein Schild, Zaun oder Schranke zu sehen")
            elif alle:
                zeilen.append(f"  in Ordnung {schluessel}: {GEPRUEFT.get(schluessel, 'Grund sichtbar')}")
    return zeilen


def main() -> int:
    leser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    leser.add_argument("--alle", action="store_true", help="auch Kacheln mit sichtbarem Grund")
    zeilen = pruefe(leser.parse_args().alle)
    befunde = [z for z in zeilen if not z.startswith("  ")]
    print("\n".join([*zeilen, f"{len(befunde)} Befunde"]))
    return 1 if befunde else 0


if __name__ == "__main__":
    raise SystemExit(main())
