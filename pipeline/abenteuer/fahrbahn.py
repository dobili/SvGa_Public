"""Fahrbahn: Autobahn und Schnellstraße sind von keinem begehbaren Feld aus erreichbar.

Warum (Befunde des Autors, Spieltest 10.12.2026, Sammlung Nr. 34 und 43): An der Glasbrücke hatte
das Geländer eine Lücke, man lief auf die Autobahn; neben der Schnellstraße an der Raststätte kam
man zwischen den Heckensäulen hindurch. Wunsch des Autors: Niemand soll auf eine Autobahn oder
Schnellstraße kommen. Gewollte Übergänge (eine Brücke über die Fahrbahn) bleiben erlaubt.

Regel: Für jede Szene in ``FAHRBAHN`` (Rasterzeichen der Fahrbahn mit Grund) und jede ihrer Fassungen
läuft der Fußkörper des Helden mit den feinen Sperren (engstelle.erreichte_kacheln, wie die
Engstellenprüfung und die App) vom Start der Karte aus. Befund, wenn er eine Fahrbahnkachel
erreicht, die nicht unter einem Brückenbild liegt (Katalogart ``bruecke`` oder ``steg``). Damit keine
neue Karte mit Autobahn durchrutscht, muss jede Szene, deren Beschreibung „Autobahn“ oder
„Schnellstraße“ nennt, in ``FAHRBAHN`` stehen (Befund ``ungelistet``).

Beheben: ``--beheben`` sperrt den Rand der Fahrbahn (Szene ``sperren``), an dem man hereinkäme
(danach prettier auf die Szene); sonst Geländer oder Hecke ohne Lücke.
Aufruf: ``python -m pipeline.abenteuer.fahrbahn [--beheben]``. Dauertest „0 Befunde“
(pipeline/tests/test_abenteuer_fahrbahn.py).
"""

import json
import re
import sys
from pathlib import Path

from pipeline.abenteuer.engstelle import HELD, erreichte_kacheln
from pipeline.abenteuer.kartenbau import K, platziere, raster
from pipeline.abenteuer.kollisionfein import sperrzellen
from pipeline.abenteuer.moebelliste import lade_moebel

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
# Szenenanfang → (Rasterzeichen der Fahrbahn, Grund).
FAHRBAHN: dict[str, tuple[str, str]] = {
    "weg-ironwood-silicon-glasbruecke": (
        "s",
        "Asphalt ist hier nur Autobahn (Mitte, Nord nach Süd) und Schnellstraße (oben rechts)",
    ),
    "weg-ironwood-silicon-raststaette": (
        "s",
        "Schnellstraße oben bis zur Haltelinie; auf „z“ (Rastplatz und Zufahrt) darf man gehen",
    ),
}
NENNT_FAHRBAHN = re.compile(r"Autobahn|Schnellstraße")
# Szenen, die die Fahrbahn nur nennen, ohne sie zu zeigen (Szenenanfang → Grund).
NUR_GENANNT = {
    "weg-ironwood-silicon-rasthaus": "Innenraum: Die Schnellstraße hört man nur, man sieht sie nicht",
}
NACHBARN = ((1, 0), (-1, 0), (0, 1), (0, -1))
BRUECKENARTEN = {"bruecke", "steg"}


def brueckenfelder(gesetzt: list[dict], katalog: dict) -> set[tuple[int, int]]:
    """Kacheln unter Brückenbildern (gewollter Weg über die Fahrbahn)."""
    felder = set()
    for s in gesetzt:
        if katalog.get(s["name"], {}).get("art") in BRUECKENARTEN:
            for x in range(int(s["x"]) // K, (int(s["x"]) + s["breite"] - 1) // K + 1):
                for y in range(int(s["y"]) // K, (int(s["y"]) + s["hoehe"] - 1) // K + 1):
                    felder.add((x, y))
    return felder


def offene_fahrbahn(szene: dict, zeichen: str, katalog: dict) -> tuple[list, set, set]:
    """(erreichbare Fahrbahnkacheln ohne Brücken, alle erreichbaren Kacheln, Brückenkacheln)."""
    zeilen = raster(szene)
    gesetzt, _ = platziere(szene, katalog)
    start = {tuple(a["feld"]) for a in szene.get("ausloeser", []) if a["name"] == "start"}
    if not start:
        start = {tuple(a["feld"]) for a in szene.get("ausloeser", [])[:1]}
    erreicht = erreichte_kacheln(
        sperrzellen(zeilen, gesetzt, szene), (len(zeilen[0]), len(zeilen)), HELD, start
    )
    fahrbahn = {(x, y) for y, z in enumerate(zeilen) for x, c in enumerate(z) if c in zeichen}
    bruecken = brueckenfelder(gesetzt, katalog)
    return sorted((erreicht & fahrbahn) - bruecken), erreicht, bruecken


def befunde_szene(name: str, szene: dict, zeichen: str, katalog: dict) -> list[str]:
    """Erreichbare Fahrbahnkacheln einer Szene (ohne Brücken), als Befundzeilen."""
    offen, _, _ = offene_fahrbahn(szene, zeichen, katalog)
    if not offen:
        return []
    return [f"{name}: {len(offen)} Fahrbahnfelder erreichbar, etwa {offen[:6]}"]


def randsperren(szene: dict, zeichen: str, katalog: dict) -> list[list[int]]:
    """Kacheln für ``sperren``: der Rand der Fahrbahn, an dem man von außen oder von der Brücke
    hereinkäme, wiederholt, bis keine Fahrbahn mehr erreichbar ist (höchstens wenige Runden).
    Beispiel: Grünstreifen (53, y) neben der Fahrbahn (54, y) → (54, y) wird gesperrt."""
    neu: list[list[int]] = []
    probe = dict(szene)
    for _ in range(4):
        offen, erreicht, bruecken = offene_fahrbahn(probe, zeichen, katalog)
        if not offen:
            break
        draussen = (erreicht - set(offen)) | bruecken
        rand = [f for f in offen if any((f[0] + dx, f[1] + dy) in draussen for dx, dy in NACHBARN)]
        neu += [list(f) for f in rand]
        probe = {**probe, "sperren": [*probe.get("sperren", []), *[list(f) for f in rand]]}
    return neu


def pruefe() -> list[str]:
    """Alle Befunde über alle Szenen (Grundfassungen und Fassungen im Ordner szenen)."""
    katalog = lade_moebel()
    befunde = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        eintrag = next((v for k, v in FAHRBAHN.items() if pfad.stem.startswith(k)), None)
        if eintrag is None:
            if any(pfad.stem.startswith(n) for n in NUR_GENANNT):
                continue
            if NENNT_FAHRBAHN.search(szene.get("beschreibung", "")):
                befunde.append(f"{pfad.stem}: ungelistet (Beschreibung nennt Autobahn oder Schnellstraße)")
            continue
        befunde += befunde_szene(pfad.stem, szene, eintrag[0], katalog)
    return befunde


def behebe() -> None:
    """Schreibt die Randsperren in die Szenen (``sperren``, ans Ende der Liste)."""
    katalog = lade_moebel()
    for pfad in sorted(SZENEN.glob("*.json")):
        eintrag = next((v for k, v in FAHRBAHN.items() if pfad.stem.startswith(k)), None)
        if eintrag is None:
            continue
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        neu = randsperren(szene, eintrag[0], katalog)
        if neu:
            szene["sperren"] = [*szene.get("sperren", []), *neu]
            pfad.write_text(json.dumps(szene, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            print(f"{pfad.stem}: {len(neu)} Randsperren")


def main() -> int:
    """Befunde drucken (``--beheben``: Randsperren vorher schreiben, danach prettier)."""
    if "--beheben" in sys.argv[1:]:
        behebe()
    befunde = pruefe()
    for b in befunde:
        print(b)
    print(f"{len(befunde)} Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
