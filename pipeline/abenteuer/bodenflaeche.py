"""Prüfung Bodenfläche: Kein Boden zeigt das Kachelraster (Kartenblick M01, Welle 1, AP1).

Warum: Der Autor ließ alle Karten aus menschlicher Sicht prüfen (24.11.2026). Häufigster Fund:
Holzdielen als Kästchen, Büschel und Steinchen in Reih und Glied, Erde und Sand als glatte
Farbfläche. Die Bodenvariation (bodenvariation.py) behebt das; diese Prüfung hält es fest.

Gemessen wird am gezeichneten Hintergrund (wie ihn das Spiel bekommt, ohne Winterschleier):
- „gleiche Fläche“: zusammenhängende Fläche von mehr als ``GLEICHE_FELDER`` Feldern eines Bodens,
  in der jedes Feld pixelgleich ist.
- „Stoßfugen übereinander“: Holzboden, dessen Stoßfugen in ``STAPEL`` Brettreihen genau
  übereinander liegen (das Kästchenmuster der Dielen).
- „Fugen an den Kachelgrenzen“ (seit 30.11.2026): Naturboden, in dem eine Linie (Spalte oder
  Zeile, 16 Pixel lang) viel öfter genau auf der Kachelgrenze deutlich dunkler oder heller ist als
  ihre Nachbarn zwei Pixel daneben als irgendwo innerhalb der Kachel. Warum: Die gemalte Nadelstreu
  war nicht nahtlos (dunkle Randspalten); jedes Feld war anders, die Prüfung auf gleiche Felder
  schlug deshalb nicht an, und auf allen Waldkarten lief ein Fugengitter durch den Boden
  (Sichtprüfung 30.11.2026). Beläge mit Fugen von Natur (Pflaster, Fliesen, Dielen) stehen in
  ``FUGENBELAG`` und werden hier nicht gemessen.
- „Einzelflecken“ (seit 26.12.2026): Erdweg, auf dem Tonflecken und Krume nur auf wenigen Feldern
  liegen, weil ringsum Randkacheln sind. Das sah auf schmalen Wegen wie ein eckiger Flicken aus
  (Kartenblick Akt 1, Cedar Creek und Riverton). Abhilfe: Szenenfeld ``boden_glatt``.
Ausnahmen stehen mit Grund in ``AUSNAHMEN`` (Boden) und ``GEPRUEFT`` (Karte und Boden).

Aufruf: ``python -m pipeline.abenteuer.bodenflaeche [--privat PRIVAT] [--alle] [SZENE …]``
(``SZENE`` ist ein Dateiname aus inhalte/abenteuer/szenen ohne Endung; ohne Angabe alle Szenen;
``--alle`` nennt auch die Szenen ohne Befund; das Paket kommt sonst aus ``SVGA_PRIVAT``).
Braucht Pillow und das private Bildpaket; der Dauertest verlangt „0 Befunde“.
"""

import argparse
import functools
import os
import sys
from dataclasses import dataclass
from pathlib import Path
from unittest import mock

import numpy as np
from PIL import Image

from pipeline.abenteuer import kartenbild
from pipeline.abenteuer.bodenraster import randergaenzt
from pipeline.abenteuer.bodenvariation import innenkachel, lade_kachel, variiere
from pipeline.abenteuer.bretterverband import gemessene_stoesse, gestapelt
from pipeline.abenteuer.kartenbau import INHALTE, K, lade, raster
from pipeline.abenteuer.strasse import markiere

# Größer darf eine Fläche aus lauter pixelgleichen Feldern nicht sein (Arbeitspaket AP1).
GLEICHE_FELDER = 24
# So viele Stoßfugen genau übereinander sind das Kästchenmuster.
STAPEL = 3
UMGEBUNG = "SVGA_PRIVAT"
# Eine Linie ist Fuge, wenn sie um mehr als so viel (Helligkeit 0 bis 255) dunkler oder heller ist
# als beide Linien zwei Pixel daneben.
FUGE_SPRUNG = 8
# Befund, wenn auf den Kachelgrenzen mehr als FUGE_ANTEIL der Linien Fugen sind und das mehr als
# FUGE_VERHAELTNIS-mal so oft wie innen. Messung 30.11.2026: Nadelstreu 16 % und 9- bis 10-mal,
# alle anderen Naturböden höchstens 5 % und 3-mal (Schotter in Cedar Creek: 2 % und 2,9-mal).
FUGE_ANTEIL, FUGE_VERHAELTNIS = 0.05, 4
# Weniger Grenzen misst die Fugenprüfung nicht (zu wenig für eine Häufigkeit).
FUGE_MINDESTENS = 30
# Böden, deren Kacheln Fugen auf der Grenze haben sollen (Steine, Platten, Bretter, Webkante).
FUGENBELAG = {
    "asphalt", "asphaltMitte", "asphaltMitteSenkrecht", "dielen", "fliesenGrau", "fliesenWeiss",
    "hallenboden", "holzDunkel", "holzHell", "landstrasse", "pflaster", "pflasterNass",
    "pflasterWeich", "platten", "stein", "teppichBlau", "teppichRot",
}  # fmt: skip

# Böden, die diese Prüfung nicht misst, mit Grund.
AUSNAHMEN = {
    "wasser": "Wasser ist kein Boden: Farbe und Wellen der Gewässer gehören zu Muster M19",
}
# Einzelne Flächen (Karte, Boden), die so bleiben dürfen, mit Grund.
GEPRUEFT: dict[tuple[str, str], str] = {}
# Bis zu so vielen Feldern am Stück wirkt die Variation wie ein Flicken (am Bild geprüft
# am 26.12.2026: Flicken von 1 bis 6 Feldern fielen auf, größere wirken wie ausgetretener Boden).
FLECK_FELDER = 6
FLECKBODEN = "erde"
# Einzelflecken, die niemand als Flicken sieht (Karte, oberstes linkes Feld), am Bild geprüft.
FLECK_GEPRUEFT: dict[tuple[str, tuple[int, int]], str] = {
    ("mapleFalls.park", (10, 0)): "liegt unter der Steinbrücke",
    ("pinewoodCamp.aussen", (44, 31)): "liegt unter dem Anfang des Stegs",
    ("wegCedarRiverton.zedernwald", (55, 4)): "füllt den Pfad zur Bank in ganzer Breite",
    ("wegCedarRiverton.zedernwald", (89, 14)): "liegt unter der Holzbrücke",
    ("wegRivertonIronwood.bruecke", (10, 18)): "Ton gleicht dem Weg, kein Rand zu sehen",
    ("wegRivertonIronwood.bruecke", (13, 148)): "Ton gleicht dem Weg, kein Rand zu sehen",
}

Feld = tuple[int, int]


@dataclass(frozen=True)
class Befund:
    """Ein Befund: Szene (Dateiname), Karte, Boden, Feld (Spalte, Reihe) und was dort ist."""

    szene: str
    karte: str
    boden: str
    feld: Feld
    was: str

    def text(self) -> str:
        """Eine Zeile für Bericht und Test."""
        return f"{self.szene}: {self.boden} bei {self.feld[0]},{self.feld[1]}: {self.was}"


def ausgenommen(boden: str) -> bool:
    """Ob der Boden nicht gemessen wird (``AUSNAHMEN``; Wasser auch mit Uferart, „wasser_stein“)."""
    return boden.split("_")[0] in AUSNAHMEN


def gleiche_flaechen(bild: Image.Image, gezeichnet: dict, mehr_als: int = GLEICHE_FELDER) -> list[tuple]:
    """Zusammenhängende Flächen pixelgleicher Felder eines Bodens, größer als ``mehr_als``.

    Warum: Eine solche Fläche ist entweder kariert (Kachel mit Zeichnung) oder leer (Kachel in
    einer Farbe). Eingaben: Hintergrund, ``gezeichnet`` (Feld → (Boden, Kachel)). Ausgabe:
    (Boden, Größe, oberstes linkes Feld) je Fläche. Beispiel: Jahrmarkt ohne Variation: Erde, 1400
    Felder ab 9,9. Sonderfall: Nachbarn zählen nur über die Kante, nicht über die Ecke.
    """
    inhalt = {
        ort: (name, bild.crop((ort[0] * K, ort[1] * K, (ort[0] + 1) * K, (ort[1] + 1) * K)).tobytes())
        for ort, (name, _) in gezeichnet.items()
        if not ausgenommen(name)
    }
    funde, offen = [], set(inhalt)
    while offen:
        start = offen.pop()
        flaeche, rand = [start], [start]
        while rand:
            x, y = rand.pop()
            for nachbar in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if nachbar in offen and inhalt[nachbar] == inhalt[start]:
                    offen.remove(nachbar)
                    flaeche.append(nachbar)
                    rand.append(nachbar)
        if len(flaeche) > mehr_als:
            funde.append((inhalt[start][0], len(flaeche), min(flaeche, key=lambda f: (f[1], f[0]))))
    return sorted(funde)


def einzelflecken(szene: dict, gezeichnet: dict, boeden: dict) -> list[tuple]:
    """Erdweg mit Variation auf höchstens ``FLECK_FELDER`` Feldern am Stück: (Boden, Zahl, erstes Feld).

    Warum: Randkacheln bekommen keine Tonflecken; bleiben nur wenige Innenkacheln, sieht man ihre
    eckigen Umrisse. Eingaben: Szene (``karte``, ``boden_glatt``), ``gezeichnet`` wie
    ``gleiche_flaechen``, Böden aus materialien.json. Beispiel: Riverton, Weg zum Bahnsteig, Feld
    18,8. Sonderfälle: Felder in ``boden_glatt`` zählen nicht; Ausnahmen in ``FLECK_GEPRUEFT``.
    """
    glatt = {
        (x + i, y + j) for x, y, b, h in szene.get("boden_glatt", []) for i in range(b) for j in range(h)
    }
    offen = {
        ort
        for ort, (name, feld) in gezeichnet.items()
        if name == FLECKBODEN and ort not in glatt and innenkachel(boeden[name], feld)
    }
    funde = []
    while offen:
        rand = [offen.pop()]
        fleck = list(rand)
        while rand:
            x, y = rand.pop()
            nachbarn = {(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)} & offen
            offen -= nachbarn
            fleck.extend(nachbarn)
            rand.extend(nachbarn)
        erstes = min(fleck, key=lambda f: (f[1], f[0]))
        if len(fleck) <= FLECK_FELDER and (szene["karte"], erstes) not in FLECK_GEPRUEFT:
            funde.append((FLECKBODEN, len(fleck), erstes))
    return sorted(funde)


def stossbefunde(bild: Image.Image, gezeichnet: dict, boeden: dict) -> list[tuple]:
    """Holzböden mit Stoßfugen in ``STAPEL`` Reihen übereinander: (Boden, Zahl, erstes Feld).

    Eingaben wie ``gleiche_flaechen``, dazu die Böden aus materialien.json (Holz ist, was dort
    einen ``verband`` hat). Beispiel: Dielen ohne Verband: Fuge in jeder Reihe bei 15, 31, 47 …
    """
    funde = []
    for name in sorted({name for name, _ in gezeichnet.values()}):
        verband = boeden.get(name, {}).get("variation", {}).get("verband")
        if not verband:
            continue
        felder = {ort for ort, (art, _) in gezeichnet.items() if art == name}
        stapel = gestapelt(gemessene_stoesse(bild, felder, verband), STAPEL)
        if stapel:
            reihe, stelle = stapel[0]
            ort = (reihe * verband["brett"] // K, stelle // K)
            feld = ort if verband.get("richtung") == "laengs" else ort[::-1]
            funde.append((name, len(stapel), feld))
    return funde


def _linienfugen(L: np.ndarray, links: tuple[int, int], schritt: tuple[int, int]) -> tuple[int, int]:
    """Fugen in drei Feldern hintereinander ab Feld ``links`` in Richtung ``schritt``.

    Ausgabe: (Fugen auf den beiden Kachelgrenzen, Fugen innen); gemessen an Linien 2 bis 45.
    """
    x, y = links
    if schritt == (1, 0):
        streifen = L[y * K : (y + 1) * K, x * K : (x + 3) * K]
    else:
        streifen = L[y * K : (y + 3) * K, x * K : (x + 1) * K].T
    linie = streifen.mean(axis=0)
    grenze = innen = 0
    for c in range(2, 3 * K - 2):
        nachbarn = (linie[c - 2], linie[c + 2])
        fuge = linie[c] < min(nachbarn) - FUGE_SPRUNG or linie[c] > max(nachbarn) + FUGE_SPRUNG
        if c % K in (0, K - 1):
            grenze += fuge
        else:
            innen += fuge
    return grenze, innen


def fugenbefunde(bild: Image.Image, gezeichnet: dict, boeden: dict) -> list[tuple]:
    """Naturböden mit Fugen auf den Kachelgrenzen: (Boden, Anteil auf der Grenze, Verhältnis, Feld).

    Zweck: findet nicht nahtlose Texturen, deren Felder alle verschieden sind (``gleiche_flaechen``
    sieht sie nicht). Eingaben wie ``gleiche_flaechen``, dazu die Böden aus materialien.json.
    Gemessen wird nur an Innenkacheln, je drei hintereinander (waagrecht und senkrecht).
    Beispiel: Nadelstreu im Zedernpfad vor dem 30.11.2026: 16,8 % der Grenzlinien, 9,2-mal so oft
    wie innen. Sonderfall: ``FUGENBELAG`` und Wasser werden nicht gemessen.
    """
    L = np.asarray(bild.convert("RGB"), dtype=np.float64).mean(axis=2)
    je_boden: dict[str, set] = {}
    for ort, (name, feld) in gezeichnet.items():
        gemessen = name in boeden and name not in FUGENBELAG and not ausgenommen(name)
        if gemessen and innenkachel(boeden[name], feld):
            je_boden.setdefault(name, set()).add(ort)
    funde = []
    for name, felder in sorted(je_boden.items()):
        grenze = innen = zahl = 0
        for x, y in sorted(felder, key=lambda f: (f[1], f[0])):
            for dx, dy in ((1, 0), (0, 1)):
                if {(x + dx, y + dy), (x + 2 * dx, y + 2 * dy)} <= felder:
                    g, i = _linienfugen(L, (x, y), (dx, dy))
                    grenze, innen, zahl = grenze + g, innen + i, zahl + 1
        if zahl < FUGE_MINDESTENS:
            continue
        anteil = grenze / (4 * zahl)
        verhaeltnis = anteil / max(innen / ((3 * K - 4 - 4) * zahl), 1e-3)
        if anteil > FUGE_ANTEIL and verhaeltnis > FUGE_VERHAELTNIS:
            funde.append((name, anteil, verhaeltnis, min(felder, key=lambda f: (f[1], f[0]))))
    return funde


@functools.cache
def _bogen(pfad: Path) -> Image.Image:
    """Ein Kachelbogen, nur einmal geladen."""
    return Image.open(pfad).convert("RGBA")


def _kachel(privat: Path, boegen: dict, angabe: dict, feld: list[int]) -> Image.Image:
    """Wie ``kartenbild.kachel``, aber mit Zwischenspeicher (sonst dauert der Lauf über alle
    Szenen eine halbe Stunde: Jede Kachel öffnete ihren Bogen neu)."""
    bogen = _bogen(privat / boegen[angabe["bogen"]])
    return bogen.crop((feld[0] * K, feld[1] * K, (feld[0] + 1) * K, (feld[1] + 1) * K))


def bodenbild(szene: dict, privat: Path, materialien: dict) -> tuple[Image.Image, dict]:
    """Der Hintergrund der Szene wie im Spiel (Böden, Variation, Säume, Linien) und seine Felder.

    Wie ``kartenbild.zeichne`` ohne Vorschau und ohne Winterschleier (der färbt nur um).
    """
    gezeichnet: dict = {}
    with mock.patch.object(kartenbild, "kachel", _kachel):
        grund = kartenbild.hintergrund(szene, privat, gezeichnet)
    grund = variiere(szene, grund, gezeichnet, materialien, lade_kachel(privat, materialien["boegen"]))
    markiere(grund, randergaenzt(raster(szene), "wandart" in szene), szene, gezeichnet, materialien["boeden"])
    return grund, gezeichnet


def pruefe_szene(
    name: str, szene: dict, privat: Path, materialien: dict, im_spiel: bool = True
) -> list[Befund]:
    """Die Befunde einer Szene (Dateiname ``name``), ohne die Ausnahmen in ``GEPRUEFT``.

    ``im_spiel`` ist falsch für frühere Kartenentwürfe in Unterordnern: Sie werden nie gezeichnet,
    Einzelflecken darin sieht niemand.
    """
    bild, gezeichnet = bodenbild(szene, privat, materialien)
    funde = (
        [
            (boden, feld, f"{groesse} gleiche Felder am Stück (höchstens {GLEICHE_FELDER})")
            for boden, groesse, feld in gleiche_flaechen(bild, gezeichnet)
        ]
        + [
            (boden, feld, f"Stoßfugen an {zahl} Stellen in {STAPEL} Reihen übereinander")
            for boden, zahl, feld in stossbefunde(bild, gezeichnet, materialien["boeden"])
        ]
        + [
            (boden, feld, f"Einzelfleck aus {zahl} Feldern wirkt wie ein Flicken (boden_glatt setzen)")
            for boden, zahl, feld in einzelflecken(szene, gezeichnet, materialien["boeden"])
            if im_spiel
        ]
        + [
            (
                boden,
                feld,
                f"Fugen an den Kachelgrenzen: {anteil:.0%} der Grenzlinien, {mal:.1f}-mal wie innen",
            )
            for boden, anteil, mal, feld in fugenbefunde(bild, gezeichnet, materialien["boeden"])
        ]
    )
    return [
        Befund(name, szene["karte"], boden, feld, was)
        for boden, feld, was in funde
        if (szene["karte"], boden) not in GEPRUEFT
    ]


def szenendateien(namen: list[str] | None = None) -> list[Path]:
    """Alle Szenen (auch Varianten), oder nur die genannten (Dateiname ohne Endung)."""
    alle = sorted((INHALTE / "szenen").glob("**/*.json"))
    return [p for p in alle if p.stem in namen] if namen else alle


def alle_befunde(privat: Path, namen: list[str] | None = None) -> dict[str, list[Befund]]:
    """Befunde je Szene (Dateiname → Liste, auch leere), für alle oder die genannten Szenen."""
    materialien = lade(INHALTE / "materialien.json")
    return {
        pfad.stem: pruefe_szene(pfad.stem, lade(pfad), privat, materialien, pfad.parent == INHALTE / "szenen")
        for pfad in szenendateien(namen)
    }


def main() -> None:
    """Prüft die Szenen und meldet die Befunde; Aufruf im Dateikopf."""
    teiler = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teiler.add_argument("szenen", nargs="*", help="Dateinamen ohne Endung (ohne Angabe: alle)")
    teiler.add_argument("--privat", type=Path, default=os.environ.get(UMGEBUNG), help="privates Paket")
    teiler.add_argument("--alle", action="store_true", help="auch Szenen ohne Befund nennen")
    a = teiler.parse_args()
    if not a.privat:
        sys.exit(f"Das private Paket fehlt: --privat PRIVAT oder {UMGEBUNG} setzen.")
    je_szene = alle_befunde(Path(a.privat), a.szenen)
    for name, befunde in je_szene.items():
        if a.alle and not befunde:
            print(f"{name}: in Ordnung")
        for befund in befunde:
            print(befund.text())
    print(f"{sum(map(len, je_szene.values()))} Befunde in {len(je_szene)} Szenen")


if __name__ == "__main__":
    main()
