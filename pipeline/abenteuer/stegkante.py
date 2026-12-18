"""Stegkante mit Pfählen unter Holzböden über Wasser (Befund B21 des Autors, 18.12.2026).

Warum: Querstege über Wasser lagen wie flache Aufkleber auf dem Wasser (Fotos 21, 22, Pelikaninsel):
Der Holzboden endete ohne Vorderkante, das Wasser lief darunter weiter (bodenraster.brueckenzeichen).
Wo ein Holzfeld Wasser direkt südlich von sich hat, sieht man von schräg oben die Stirnseite der Bohlen
und die Pfähle ins Wasser. Der Autor hat dafür den Streifen B der Mappe gewählt (64 × 12, vier Kacheln,
privat spiel/eigene/stegkante_pfaehle.png, werkzeuge/stegkante_1812.py). kartenbild zeichnet ihn vor der
Jahreszeit in die obere Hälfte jeder solchen Wasserkachel, Stück nach Spalte (x mod 4), damit die Pfähle
über lange Stege gleichmäßig stehen.

Prüfung: pipeline/tests/test_abenteuer_stegkante.py (Feldregel ohne Pillow, Streifen mit SVGA_PRIVAT).
"""

from pathlib import Path

from pipeline.abenteuer.bodenraster import brueckenzeichen
from pipeline.abenteuer.kartenbau import WASSER, raster

K = 16
STREIFEN = Path("spiel") / "eigene" / "stegkante_pfaehle.png"
STUECKE = 4  # Kacheln je Streifen


def kantenfelder(szene: dict) -> list[tuple[int, int]]:
    """Wasserfelder direkt südlich eines Holzbodens der Szene (dort kommt die Kante hin).

    Eingabe: Szene mit ``raster`` und ``boeden``. Ausgabe: Felder (x, y) der Wasserkacheln.
    Beispiel: Pelikaninsel „b“ (holzDunkel) über „~“ → das „~“-Feld darunter.
    Sonderfälle: Das Deck der Fähre („ufer“: „rumpf“) ist kein Steg (brueckenzeichen leer); Zeichen aus
    „bruecken“ zeichnet kartenbild als Wasser, sie zählen also als Wasser, nicht als Holz.
    """
    holz = brueckenzeichen(szene)
    if not holz:
        return []
    bruecken = set(szene.get("bruecken", []))
    zeilen = raster(szene)
    felder = []
    for y in range(len(zeilen) - 1):
        for x, zeichen in enumerate(zeilen[y]):
            unten = zeilen[y + 1][x]
            if zeichen in holz and zeichen not in bruecken and (unten == WASSER or unten in bruecken):
                felder.append((x, y + 1))
    return felder


def stegkanten(grund, szene: dict, privat: Path):
    """Den Streifen in jede Kantenkachel zeichnen (Pillow-Bild, wird verändert und zurückgegeben)."""
    felder = kantenfelder(szene)
    pfad = privat / STREIFEN
    if not felder or not pfad.exists():
        return grund
    from PIL import Image

    streifen = Image.open(pfad).convert("RGBA")
    breite = streifen.width // STUECKE
    for x, y in felder:
        stueck = streifen.crop(((x % STUECKE) * breite, 0, (x % STUECKE + 1) * breite, streifen.height))
        grund.alpha_composite(stueck, (x * K, y * K))
    return grund
