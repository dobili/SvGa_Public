"""Anschluss: Gehen Zäune, Geländer, Mauern, Gleise, Stege und Brücken ohne Versatz ineinander über?

Warum (Befund des Autors, 22.12.2026, Schleuse): Rechts am Schleusentor saß ein Stück Mauer zu tief und
ging nicht in die übrige Kaimauer über. Das Bild bringt links und rechts je 12 Pixel eigene Mauer mit;
abgeschnitten war nur die linke. Dieselbe Art Fehler entsteht, wo zwei Teile einer Reihe um wenige
Pixel gegeneinander verschoben stehen.

Rechnung (deckende Pixel der Bilder in ihrer Form, Kartenpixel):
- ``versatz``: Zwei Teile derselben Art berühren sich an den Seiten (Abstand -``UEBERLAPPT`` bis
  ``LUECKE``). Verglichen werden Ober- und Unterkante (bei senkrechten Reihen linke und rechte Kante)
  ihrer letzten ``RAND`` Pixel. Sind beide Kanten in dieselbe Richtung verschoben, um ``VERSATZ_AB``
  bis ``VERSATZ_BIS`` Pixel, ist das Teil versetzt. Ist nur eine Kante anders, hat das Nachbarteil eine
  andere Form (Pfosten, Endstück), das ist kein Befund.
- ``ueberstand``: Eine Brücke oder ein Schleusentor quer über Wasser liegt links und rechts (oben und
  unten) gleich weit auf dem Ufer. Ab ``SCHIEF`` Pixeln Unterschied liegt ein Stück der einen Seite auf
  der Kaimauer. Beispiel: Schleusentor vorher links -4, rechts 8 (Befund, 12), jetzt -4 und -4.

Nicht geprüft: Teile auf verschiedenen Höhen (``ebene``-Schichten derselben Brücke) und Reihen, die sich
nur an einer Ecke berühren (gemeinsame Kante unter ``GEMEINSAM``). Gewolltes steht in ``GEPRUEFT``.
Aufruf: ``python -m pipeline.abenteuer.anschluss [--privat PRIVAT] [--json DATEI] [SZENE …]`` (braucht
die Bilder des privaten Pakets und Pillow). Dauertest „0 Befunde“ mit SVGA_PRIVAT.
"""

import argparse
import json
import os
from dataclasses import asdict, dataclass
from pathlib import Path

from pipeline.abenteuer.annaeherung import SZENEN, Bilder
from pipeline.abenteuer.anschluss_geprueft import GEPRUEFT
from pipeline.abenteuer.kartenbau import platziere
from pipeline.abenteuer.moebelliste import lade_moebel

K = 16
REIHEN = {"zaun", "mauer", "gleis", "gelaender", "steg", "bruecke"}
QUER = {"bruecke"}
WASSER = "~"
RAND, UEBERLAPPT, LUECKE = 3, 4, 3
VERSATZ_AB, VERSATZ_BIS = 3, 8  # 2 px: Schräge am Anfang eines Gleisbogens
GEMEINSAM = 0.5  # Anteil der kürzeren Kante, den beide teilen
SCHIEF = 8


@dataclass(frozen=True)
class Anschluss:
    """Ein Befund. Beispiel: ueberstand, weg-riverton-ironwood-2, wrSchleusentorZu (1, 92), 12 px."""

    art: str
    szene: str
    bild: str
    nachbar: str
    feld: tuple[int, int]
    seite: str
    pixel: int


@dataclass(frozen=True)
class Teil:
    """Ein Teil in Kartenpixeln mit den Kanten seiner vier Ränder (von, bis) quer zur Reihe."""

    name: str
    art: str
    rahmen: tuple[int, int, int, int]
    kanten: dict[str, tuple[int, int]]


def _spanne(werte: list[int]) -> tuple[int, int]:
    return (min(werte), max(werte) + 1) if werte else (0, 0)


def teil(stueck: dict, art: str, pixel: list[list[bool]]) -> Teil | None:
    """Rahmen und Randkanten der deckenden Pixel eines gesetzten Möbels; None ohne deckende Pixel."""
    punkte = [(x, y) for y, zeile in enumerate(pixel) for x, da in enumerate(zeile) if da]
    if not punkte:
        return None
    (links, r), (o, u) = _spanne([x for x, _ in punkte]), _spanne([y for _, y in punkte])
    ox, oy = int(stueck["x"]), int(stueck["y"])
    kanten = {
        "links": _spanne([y + oy for x, y in punkte if x < links + RAND]),
        "rechts": _spanne([y + oy for x, y in punkte if x >= r - RAND]),
        "oben": _spanne([x + ox for x, y in punkte if y < o + RAND]),
        "unten": _spanne([x + ox for x, y in punkte if y >= u - RAND]),
    }
    return Teil(stueck["name"], art, (links + ox, o + oy, r + ox, u + oy), kanten)


def _verschoben(a: tuple[int, int], b: tuple[int, int]) -> int:
    """Um wie viele Pixel die Kante ``b`` gegen ``a`` verschoben ist (0: passt oder andere Form).
    Beispiel: (10, 30) und (14, 34) → 4; (10, 30) und (10, 34) → 0."""
    gemeinsam = min(a[1], b[1]) - max(a[0], b[0])
    if gemeinsam < GEMEINSAM * min(a[1] - a[0], b[1] - b[0]):
        return 0
    vorn, hinten = b[0] - a[0], b[1] - a[1]
    if vorn * hinten <= 0:
        return 0
    betrag = min(abs(vorn), abs(hinten))
    return betrag if VERSATZ_AB <= betrag <= VERSATZ_BIS else 0


def versatzbefunde(name: str, teile: list[Teil]) -> list[Anschluss]:
    """Nachbarn einer Reihe, deren Kanten gegeneinander verschoben sind."""
    befunde = []
    for a in teile:
        for b in teile:
            if a is b or a.art != b.art:
                continue
            for seite, gegen, ende, anfang in (("rechts", "links", 2, 0), ("unten", "oben", 3, 1)):
                if not -UEBERLAPPT <= b.rahmen[anfang] - a.rahmen[ende] <= LUECKE:
                    continue
                if pixel := _verschoben(a.kanten[seite], b.kanten[gegen]):
                    feld = (a.rahmen[0] // K, a.rahmen[1] // K)
                    befunde.append(Anschluss("versatz", name, a.name, b.name, feld, seite, pixel))
    return befunde


def _ufer(raster: list[str], x: int, y: int, dx: int, dy: int) -> int | None:
    """Pixel, an dem das Wasser vom Feld (x, y) aus in Richtung (dx, dy) endet; None am Kartenrand."""
    while 0 <= y < len(raster) and 0 <= x < len(raster[y]):
        if raster[y][x] != WASSER:
            return (x + (dx < 0)) * K if dx else (y + (dy < 0)) * K
        x, y = x + dx, y + dy
    return None


def ueberstand(raster: list[str], t: Teil) -> tuple[str, int] | None:
    """(Seite, Pixel), um die ein Teil quer über Wasser auf der einen Seite weiter aufliegt.

    Beispiel: Tor 36 bis 168 über dem Kanal 32 bis 160 → links -4, rechts 8 → („rechts“, 12).
    """
    links, o, r, u = t.rahmen
    x, y = (links + r) // 2 // K, (o + u) // 2 // K
    if not (0 <= y < len(raster) and 0 <= x < len(raster[y])) or raster[y][x] != WASSER:
        return None
    quer = r - links >= u - o
    paar = ((-1, 0), (1, 0)) if quer else ((0, -1), (0, 1))
    vorn, hinten = (_ufer(raster, x, y, *richtung) for richtung in paar)
    if vorn is None or hinten is None:
        return None
    auf_vorn, auf_hinten = (vorn - links, r - hinten) if quer else (vorn - o, u - hinten)
    if min(auf_vorn, auf_hinten) < -K or abs(auf_vorn - auf_hinten) < SCHIEF:
        return None
    namen = ("links", "rechts") if quer else ("oben", "unten")
    return namen[auf_hinten > auf_vorn], abs(auf_vorn - auf_hinten)


def pruefe_szene(name: str, szene: dict, katalog: dict, bilder: Bilder) -> list[Anschluss]:
    """Alle Befunde einer Szene, auch die geprüften."""
    teile = []
    for s in platziere(szene, katalog)[0]:
        art = katalog[s["name"]].get("art")
        pixel = bilder.deckend(s) if art in REIHEN else None
        if pixel and (t := teil(s, art, pixel)):
            teile.append(t)
    befunde = versatzbefunde(name, teile)
    for t in teile:
        if t.art in QUER and (schief := ueberstand(szene["raster"], t)):
            feld = (t.rahmen[0] // K, t.rahmen[1] // K)
            befunde.append(Anschluss("ueberstand", name, t.name, "Ufer", feld, *schief))
    return befunde


def pruefe(privat: Path, namen: list[str] | None = None, mit_geprueften: bool = False) -> list[Anschluss]:
    """Befunde aller Szenen, ohne die geprüften Ausnahmen (oder mit ihnen, für den Test)."""
    katalog = lade_moebel()
    bilder = Bilder(privat, katalog)
    befunde = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if not szene.get("objekte") or (namen and pfad.stem not in namen):
            continue
        befunde += pruefe_szene(pfad.stem, szene, katalog, bilder)
    return [b for b in befunde if mit_geprueften or (b.bild, b.nachbar, b.art) not in GEPRUEFT]


def main() -> int:
    """Kommandozeile: Befunde ausgeben, auf Wunsch als JSON; 1 bei Befunden."""
    teiler = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teiler.add_argument("szenen", nargs="*")
    teiler.add_argument("--privat", type=Path, default=os.environ.get("SVGA_PRIVAT"))
    teiler.add_argument("--json", type=Path)
    angaben = teiler.parse_args()
    if not angaben.privat:
        teiler.error("--privat oder SVGA_PRIVAT fehlt")
    befunde = pruefe(Path(angaben.privat), angaben.szenen)
    for b in befunde:
        print(f"{b.art}: {b.szene} {b.bild} {b.feld} {b.seite} gegen {b.nachbar}: {b.pixel} px")
    if angaben.json:
        angaben.json.write_text(json.dumps([asdict(b) for b in befunde]), encoding="utf-8")
    print(f"{len(befunde)} Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    raise SystemExit(main())
