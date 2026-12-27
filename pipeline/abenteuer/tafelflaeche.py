"""Kreide auf der Tafel: Was auf einer Tafel gezeichnet ist, liegt ganz auf ihrer dunklen Fläche.

Warum (Befund des Autors, 27.12.2026, Hinterzimmer des Diners): Der Kreidespringer lag mit seiner
Standfläche auf Rahmen und Kreideablage. ``objektgruppen.py`` prüft nur Auflagen, die auf einer Platte
stehen, nicht Zeichnungen an einer Wandtafel.

Regel: Ein Objekt mit ``auf`` eine Tafel aus ``FLAECHE`` liegt mit seinen deckenden Pixeln
(deckrahmen.py, nach ``zuschnitt``) innerhalb der Fläche. Steht eine andere Tafel als Unterlage da,
fehlt ihre Fläche: Dann ist das ein Befund, bis sie am Bild abgelesen ist.
Aufruf: ``python -m pipeline.abenteuer.tafelflaeche``. Dauertest „0 Befunde“.
"""

import json
import re
import sys
from pathlib import Path

from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.deckrahmen import rahmen_von
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.objektzuschnitt import zuschnitt_von

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
# Dunkle Fläche im Bild (links, oben, rechts, unten; rechts und unten ausschließlich), am Bild abgelesen.
FLAECHE = {"mf2Tafel": (4, 11, 28, 25)}
TAFEL = re.compile(r"tafel", re.I)


def zeichnung(objekt: dict, angabe: dict, rahmen: dict) -> tuple[int, int, int, int]:
    """Deckendes Rechteck der Auflage relativ zur Tafel.

    Beispiel: Kreidespringer 16 × 16, Zuschnitt [0, 1, 0, 2], versatz [8, 11] → (9, 11, 22, 24).
    """
    x0, y0, x1, y1 = rahmen_von(objekt["moebel"], angabe, rahmen)
    links, oben, rechts, unten = zuschnitt_von(objekt) or (0, 0, 0, 0)
    x0, y0 = max(x0, links) - links, max(y0, oben) - oben
    x1 = min(x1, angabe["breite"] - rechts) - links
    y1 = min(y1, angabe["hoehe"] - unten) - oben
    dx, dy = objekt.get("versatz", [0, 0])
    return x0 + dx, y0 + dy, x1 + dx, y1 + dy


def pruefe_szene(szene: dict, katalog: dict, rahmen: dict) -> list[str]:
    """Zeichnungen, die über die dunkle Fläche ihrer Tafel ragen."""
    nach_id = {o["id"]: o for o in szene.get("objekte", []) if "id" in o}
    befunde = []
    for o in szene.get("objekte", []):
        tafel = nach_id.get(o.get("auf"))
        if not tafel or not TAFEL.search(tafel["moebel"]):
            continue
        flaeche = FLAECHE.get(tafel["moebel"])
        x0, y0, x1, y1 = zeichnung(o, katalog[o["moebel"]], rahmen)
        if flaeche is None:
            befunde.append(f"{o['moebel']} auf {tafel['moebel']}: Fläche der Tafel fehlt in FLAECHE")
        elif x0 < flaeche[0] or y0 < flaeche[1] or x1 > flaeche[2] or y1 > flaeche[3]:
            befunde.append(f"{o['moebel']} auf {tafel['moebel']}: {(x0, y0, x1, y1)} ragt über {flaeche}")
    return befunde


def pruefe() -> list[str]:
    """Alle Befunde, je Zeile „Szene: Befund“."""
    katalog, rahmen, befunde = lade_moebel(), lade_rahmen(), []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        befunde += [f"{pfad.stem}: {b}" for b in pruefe_szene(szene, katalog, rahmen)]
    return befunde


def main() -> int:
    """Befunde drucken."""
    befunde = pruefe()
    print("\n".join(befunde))
    print(f"{len(befunde)} Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
