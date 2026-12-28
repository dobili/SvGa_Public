"""Feuer und Becken sind nicht begehbar (Befund des Autors, 28.12.2026: „Ich kann mich hier selber braten“).

Warum: An der Feuerstelle mit vier Baumstämmen (weg-crossroads-pinewood-huetten, ``cp7Feuerstelle``)
sperrte nur die untere Hälfte; der Held stand mitten im Steinring. Dasselbe gilt für den hinteren Rand
runder Brunnen. Ein flaches Möbel, in das man nicht treten kann, sperrt seinen ganzen Grundriss.

Geprüft wird jede Szene mit allen Fassungen am fertigen Sperrraster ohne Figuren
(kollisionfein.sperrzellen, dieselbe Rechnung wie die App): Jede Zelle (4 × 4 Pixel), deren Mitte im
Grundriss liegt, ist gesperrt. ``GRUNDRISSE`` gibt ihn in Bildpixeln an, am Bild abgelesen; was über
dem Boden steht (Flammen, Drachenkopf, Brunnendach), gehört nicht dazu: Dahinter darf man stehen.
Öfen, Herde und Kamine stehen aufrecht, bei ihnen zählt der Fuß (``FUSSHOEHE``).
Auch stehende Figuren der Szene stehen nicht darin (Marisol stand auf dem Baumstamm).
Ein neues Bild dieser Art ohne Grundriss ist ein Befund (``ohne_grundriss``).
Pfützen (Ebene Boden) darf man betreten; Seen und Bäche sperrt das Gelände.
Aufruf: ``python -m pipeline.abenteuer.feuersperre``; Dauertest „0 Befunde“
(pipeline/tests/test_abenteuer_feuersperre.py).
"""

import argparse
import json
import re
from pathlib import Path

from pipeline.abenteuer.kartenbau import platziere, raster
from pipeline.abenteuer.kollisionfein import ZP, sperrzellen
from pipeline.abenteuer.moebelliste import lade_moebel

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
AUFRECHT = {"ofen", "herd", "kamin"}
FLACH = {"feuer", "brunnen", "wasser"}
# Namen, die Feuer oder Wasser meinen, auch wenn die Katalogart anders heißt (geraet, deko, stein)
NAME = re.compile(
    r"Feuerstelle|Feuerschale|Lagerfeuer|Grill|Ofen$|Herd|Kamin$|[Bb]runnen|Traenke|Quelle|Pool|Teich|Geysir"
)
OHNE_NAME = re.compile(r"Dampf|Tresor")
# Fuß aufrechter Geräte: 8 Pixel hoch über dem Schatten, der die untersten 4 Pixel des Bildes füllt
FUSSHOEHE = 8
SCHATTEN = 4
FUSSRAND = 2
KACHEL = 16
FUSSMITTE = 12  # Mitte des Fußstreifens unter der Oberkante der Kachel

Form = tuple[str, int, int, int, int]
RUND, ECKIG = "rund", "eckig"
_FEUERSTELLE: list[Form] = [
    (RUND, 10, 16, 38, 37),
    (ECKIG, 11, 2, 37, 11),
    (ECKIG, 1, 12, 9, 37),
    (ECKIG, 39, 12, 47, 37),
    (ECKIG, 12, 39, 36, 47),
]
_RUNDBRUNNEN: list[Form] = [(RUND, 1, 17, 63, 78)]
_DRACHENBRUNNEN: list[Form] = [(RUND, 1, 41, 63, 73)]
_TRAENKE: list[Form] = [(ECKIG, 0, 4, 32, 16)]
# Grundriss je Bild: Teile (Form, links, oben, rechts, unten) in Bildpixeln
GRUNDRISSE: dict[str, list[Form]] = {
    "cp7Feuerstelle": _FEUERSTELLE,
    "pw7Feuerstelle": _FEUERSTELLE,
    "pwLagerfeuer": [(ECKIG, 0, 24, 16, 32)],
    "mf5Grillplatte": [(ECKIG, 8, 20, 28, 28)],
    "mf8HerdTopf": [(ECKIG, 2, 16, 14, 24)],
    "ca7Brunnen": _RUNDBRUNNEN,
    "rv5Brunnen": _RUNDBRUNNEN,
    "sb5BrunnenWasser": _RUNDBRUNNEN,
    "sc7Brunnen": _DRACHENBRUNNEN,
    "sc28BrunnenWinter": _DRACHENBRUNNEN,
    "sb27Sitzinsel": [(RUND, 2, 5, 46, 45)],
    "lp6Brunnen": [(RUND, 2, 10, 28, 32)],
    "mf9Trinkbrunnen": [(ECKIG, 6, 32, 26, 45)],
    "gt10Traenke": _TRAENKE,
    "gt27TraenkeTrocken": _TRAENKE,
    "n10Traenke": _TRAENKE,
    "wg4Traenke": [(ECKIG, 0, 4, 16, 16)],
    "wds6Quelle": [(ECKIG, 4, 20, 44, 32)],
    "wdsPoolKakteen": [(ECKIG, 8, 4, 88, 64)],
    "sx7Geysir": [(RUND, 6, 38, 42, 62)],
    "sx9GeysirKlein": [(RUND, 3, 27, 29, 46)],
}


def betrifft(name: str, angabe: dict) -> bool:
    """Ob ein Bild Feuer oder ein Becken zeigt, in das man nicht treten darf."""
    if angabe.get("ebene") == "boden" or OHNE_NAME.search(name):
        return False
    if angabe.get("art") in ("haus", "gebaeude", "gebaeude_teil"):
        return False
    return angabe.get("art") in AUFRECHT | FLACH or bool(NAME.search(name))


def grundriss(name: str, angabe: dict) -> list[Form] | None:
    """Der Grundriss in Bildpixeln oder None, wenn er fehlt.

    Beispiel: Ofen 32 × 48 → Fuß 2 bis 30, 36 bis 44.
    """
    if name in GRUNDRISSE:
        return GRUNDRISSE[name]
    if angabe.get("art") not in AUFRECHT and not re.search(r"Ofen$|Herd|Kamin$", name):
        return None
    unten = angabe["hoehe"] - SCHATTEN
    return [(ECKIG, FUSSRAND, unten - FUSSHOEHE, angabe["breite"] - FUSSRAND, unten)]


def im_grundriss(formen: list[Form], x: float, y: float) -> bool:
    """Liegt der Bildpunkt in einem Teil des Grundrisses?"""
    for form, links, oben, rechts, unten in formen:
        if form == ECKIG and links <= x < rechts and oben <= y < unten:
            return True
        rx, ry = (rechts - links) / 2, (unten - oben) / 2
        if form == RUND and ((x - links - rx) / rx) ** 2 + ((y - oben - ry) / ry) ** 2 <= 1:
            return True
    return False


def _offene_zellen(stueck: dict, angabe: dict, formen: list[Form], gesperrt: set) -> list[tuple[int, int]]:
    """Zellen der Karte im Grundriss, die nicht gesperrt sind (Maßstab und Spiegelung eingerechnet)."""
    offen = []
    fx, fy = angabe["breite"] / stueck["breite"], angabe["hoehe"] / stueck["hoehe"]
    for y in range(int(stueck["y"] // ZP), int((stueck["y"] + stueck["hoehe"]) // ZP) + 1):
        for x in range(int(stueck["x"] // ZP), int((stueck["x"] + stueck["breite"]) // ZP) + 1):
            bx, by = (x * ZP + ZP / 2 - stueck["x"]) * fx, (y * ZP + ZP / 2 - stueck["y"]) * fy
            if stueck.get("spiegeln"):
                bx = angabe["breite"] - bx
            if im_grundriss(formen, bx, by) and (x, y) not in gesperrt:
                offen.append((x, y))
    return offen


def _figuren_darin(szene: dict, stuecke: list[dict], katalog: dict) -> list[str]:
    """Stehende Figuren und Statisten, deren Fuß im Grundriss liegt. Sitzende dürfen es (Baumstamm)."""
    darin = []
    belebung = [b for b in szene.get("belebung", []) if b.get("typ") == "statist"]
    for f in szene.get("figuren", []) + belebung:
        if f.get("sitzt") or f.get("eigenschaften", {}).get("sitzt"):
            continue
        fx, fy = f["feld"][0] * KACHEL + KACHEL / 2, f["feld"][1] * KACHEL + FUSSMITTE
        for s in stuecke:
            formen = grundriss(s["name"], katalog[s["name"]]) or []
            masse = katalog[s["name"]]["breite"] / s["breite"]
            if im_grundriss(formen, (fx - s["x"]) * masse, (fy - s["y"]) * masse):
                darin.append(f"{f['name']} {tuple(f['feld'])} in {s['name']}")
    return darin


def pruefe_szene(name: str, szene: dict, katalog: dict) -> list[str]:
    """Befunde einer Szene: offene Zellen im Grundriss, Figur darin, Bild ohne Grundriss."""
    gesetzt, _ = platziere(szene, katalog)
    stuecke = [s for s in gesetzt if betrifft(s["name"], katalog[s["name"]])]
    if not stuecke:
        return []
    gesperrt = sperrzellen(raster(szene), gesetzt, szene)
    befunde = [f"{name}: {f} steht darin" for f in _figuren_darin(szene, stuecke, katalog)]
    for s in stuecke:
        ort = f"{name}: {s['name']} auf {(int(s['x'] // 16), int(s['y'] // 16))}"
        formen = grundriss(s["name"], katalog[s["name"]])
        if formen is None:
            befunde.append(f"{ort} ohne_grundriss (in GRUNDRISSE eintragen)")
        elif offen := _offene_zellen(s, katalog[s["name"]], formen, gesperrt):
            befunde.append(f"{ort} begehbar: {len(offen)} Zellen, zuerst {offen[0]}")
    return befunde


def pruefe() -> list[str]:
    """Alle Befunde über alle Szenen und Fassungen."""
    katalog = lade_moebel()
    befunde = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if szene.get("objekte"):
            befunde += pruefe_szene(pfad.stem, szene, katalog)
    return befunde


def main() -> int:
    argparse.ArgumentParser(description=__doc__.splitlines()[0]).parse_args()
    befunde = pruefe()
    print("\n".join(befunde + [f"{len(befunde)} Befunde"]))
    return 1 if befunde else 0


if __name__ == "__main__":
    raise SystemExit(main())
