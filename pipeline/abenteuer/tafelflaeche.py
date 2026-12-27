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
from pipeline.abenteuer.kartenbau import platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.objektzuschnitt import zuschnitt_von

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
# Dunkle Fläche im Bild (links, oben, rechts, unten; rechts und unten ausschließlich), am Bild abgelesen.
FLAECHE = {"mf2Tafel": (4, 11, 28, 25)}
TAFEL = re.compile(r"tafel", re.I)


def zeichnung(stueck: dict, tafel: dict, angabe: dict, rahmen: dict) -> tuple[float, float, float, float]:
    """Deckendes Rechteck der Auflage relativ zur Tafel, beide wie im Kartenbau gesetzt.

    Warum über ``platziere``: ``auf`` setzt die Auflage mittig auf die Tafel, der ``versatz`` zählt von
    dort und nicht von der Ecke. Beispiel: Kreidespringer im Hinterzimmer, Zuschnitt [0, 1, 0, 2] →
    (9, 11, 22, 24).
    """
    x0, y0, x1, y1 = rahmen_von(stueck["name"], angabe, rahmen)
    links, oben, rechts, unten = zuschnitt_von(stueck) or (0, 0, 0, 0)
    x0, y0 = max(x0, links) - links, max(y0, oben) - oben
    x1 = min(x1, angabe["breite"] - rechts) - links
    y1 = min(y1, angabe["hoehe"] - unten) - oben
    dx, dy = stueck["x"] - tafel["x"], stueck["y"] - tafel["y"]
    return x0 + dx, y0 + dy, x1 + dx, y1 + dy


def pruefe_szene(szene: dict, katalog: dict, rahmen: dict) -> list[str]:
    """Zeichnungen, die über die dunkle Fläche ihrer Tafel ragen."""
    auf = {o.get("id", f"{o['moebel']}@{i}"): o.get("auf") for i, o in enumerate(szene.get("objekte", []))}
    gesetzt, _ = platziere(szene, katalog)
    nach_id = {s["id"]: s for s in gesetzt}
    befunde = []
    for s in gesetzt:
        tafel = nach_id.get(auf.get(s["id"]))
        if not tafel or not TAFEL.search(tafel["name"]):
            continue
        flaeche = FLAECHE.get(tafel["name"])
        x0, y0, x1, y1 = zeichnung(s, tafel, katalog[s["name"]], rahmen)
        if flaeche is None:
            befunde.append(f"{s['name']} auf {tafel['name']}: Fläche der Tafel fehlt in FLAECHE")
        elif x0 < flaeche[0] or y0 < flaeche[1] or x1 > flaeche[2] or y1 > flaeche[3]:
            befunde.append(f"{s['name']} auf {tafel['name']}: {(x0, y0, x1, y1)} ragt über {flaeche}")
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
