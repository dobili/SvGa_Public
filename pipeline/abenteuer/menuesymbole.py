"""Menüsymbole des Spiels zeichnen (Wunsch des Autors, 28.12.2026).

Warum: Die Symbole der Knopfleiste waren Emojis (Fahrkarte winzig, Rad blass), die der Menüs grob
im 16er-Raster. Der Autor möchte sie „feiner gezeichnet“, aber weiter in Pixeloptik. Jedes Symbol ist
eine kleine Zeichenanweisung auf 32 × 32 Punkten (``menuesymbolbilder.py``, ``menuesymbole_tagebuch.py``):
Flächen in den Farben des Spiels, oben links eine hellere Kante, unten rechts eine dunklere. Die dunkle
Außenlinie (ein Punkt) zieht ``kontur`` für alle gleich, so haben alle dieselbe Strichstärke.

Ausgabe: ein Bogen ``app/src/abenteuer/ui/menuesymbole.png`` (eine Reihe je acht Symbole) und die
Liste der Namen ``menuesymbole.json``; die App zeigt sie mit ``ui/Symbol.tsx`` in ganzen Vielfachen.
Aufruf: ``python -m pipeline.abenteuer.menuesymbole [--blatt ZIEL.png] [--orte ZIEL.png]``
(Übersichten für den Autor: alle Symbole, nur die Ortszeichen). Eigene Zeichnung, keine
gekaufte Grafik. Abhängigkeiten: Pillow.
"""

import json
import sys
from collections.abc import Callable
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from pipeline.abenteuer.menuesymbolbilder import CREME, LINIE, Stift
from pipeline.abenteuer.menuesymbole_orte import ORTSZEICHEN
from pipeline.abenteuer.menuesymbole_tagebuch import SYMBOLE as MENUESYMBOLE

SYMBOLE = (*MENUESYMBOLE, *ORTSZEICHEN)
GROESSE = 32
JE_REIHE = 8
ZIEL = Path("app/src/abenteuer/ui")


def kontur(bild: Image.Image) -> Image.Image:
    """Zieht eine dunkle Linie von einem Punkt um alle Flächen (auf freie Nachbarpunkte)."""
    fertig = bild.copy()
    deckung = bild.getchannel("A").tobytes()
    linie = (*bytes.fromhex(LINIE[1:]), 255)
    for x in range(GROESSE):
        for y in range(GROESSE):
            if deckung[y * GROESSE + x]:
                continue
            nachbarn = ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
            innen = [(a, b) for a, b in nachbarn if 0 <= a < GROESSE and 0 <= b < GROESSE]
            if any(deckung[b * GROESSE + a] for a, b in innen):
                fertig.putpixel((x, y), linie)
    return fertig


def zeichne(symbol: Callable[[Stift], None]) -> Image.Image:
    """Ein Symbol auf 32 × 32 Punkten mit Kontur, ohne Glättung."""
    bild = Image.new("RGBA", (GROESSE, GROESSE), (0, 0, 0, 0))
    stift = ImageDraw.Draw(bild)
    stift.fontmode = "1"
    symbol(stift)
    return kontur(bild)


def bogen() -> Image.Image:
    """Alle Symbole auf einem Bogen, acht je Reihe, in der Ordnung von SYMBOLE."""
    reihen = -(-len(SYMBOLE) // JE_REIHE)
    blatt = Image.new("RGBA", (JE_REIHE * GROESSE, reihen * GROESSE), (0, 0, 0, 0))
    for i, symbol in enumerate(SYMBOLE):
        blatt.paste(zeichne(symbol), (i % JE_REIHE * GROESSE, i // JE_REIHE * GROESSE))
    return blatt


def uebersicht(ziel: Path, symbole: tuple[Callable[[Stift], None], ...] = SYMBOLE) -> None:
    """Blatt für den Autor: jedes Symbol in Originalgröße und vierfach, mit Namen, hell und dunkel."""
    breite, hoehe, mal = 210, 190, 4
    reihen = -(-len(symbole) // JE_REIHE)
    blatt = Image.new("RGB", (JE_REIHE * breite, reihen * hoehe), CREME)
    stift = ImageDraw.Draw(blatt)
    schrift = ImageFont.load_default(16)
    for i, symbol in enumerate(symbole):
        x, y = i % JE_REIHE * breite, i // JE_REIHE * hoehe
        bild = zeichne(symbol)
        gross = bild.resize((GROESSE * mal, GROESSE * mal), Image.Resampling.NEAREST)
        blatt.paste(gross, (x + 10, y + 10), gross)
        blatt.paste(bild, (x + 150, y + 20), bild)
        stift.rectangle((x + 146, y + 70, x + 185, y + 109), fill=LINIE)
        blatt.paste(bild, (x + 150, y + 74), bild)
        stift.text((x + 10, y + 150), symbol.__name__, fill=LINIE, font=schrift)
    blatt.save(ziel)


def main(argumente: list[str]) -> int:
    """Schreibt Bogen und Namensliste; mit ``--blatt`` dazu die Übersicht."""
    ZIEL.mkdir(parents=True, exist_ok=True)
    bogen().save(ZIEL / "menuesymbole.png", optimize=True)
    namen = [s.__name__ for s in SYMBOLE]
    (ZIEL / "menuesymbole.json").write_text(json.dumps(namen, indent=2) + "\n", encoding="utf-8")
    if "--blatt" in argumente:
        uebersicht(Path(argumente[argumente.index("--blatt") + 1]))
    if "--orte" in argumente:
        uebersicht(Path(argumente[argumente.index("--orte") + 1]), ORTSZEICHEN)
    print(f"{len(namen)} Symbole")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
