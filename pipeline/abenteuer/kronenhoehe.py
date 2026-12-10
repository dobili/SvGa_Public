"""Reicht ein Objekt in Innenräumen in die weiße Mauerkrone? (AP8a, Gutachten des Autors, 24.11.2026)

Warum: Innenwände im Stil von LimeZu sind von oben gesehen eine weiße Krone mit dunklem Rand,
darunter zwei Reihen Wandfläche (kartenbild.py, ``flaechen``). Möbel vor der Wandfläche sind gewollt;
ragt aber ein Bild, Ofenrohr oder Schalter in die Krone, sieht es aus, als stecke es in der Decke. Die
Gutachter fanden acht solche Stellen (Fahrkartenschalter Riverton, Kamin der Hütte in Summit City,
zwei Graffiti im U-Bahnhof, Bild im Gasthaus Lockport, Ofenrohr in Siedlungshütte und Laden Ghost
Town, Pokal in der Kantine Ironwood); sie sind seit dem 24.11.2026 tiefer gesetzt (``versatz``).

Regel: Krone ist jede Wandkachel über der Wandfläche einer Nordwand (dieselbe Spalte, bis zur
nächsten Nicht-Wand), dazu die obersten ``LIPPE`` Pixel der oberen Wandfläche: Die Wandkachel trägt
dort den weißen Rand der Krone und ihren dunklen Strich (in allen Innenräumen mit weißer Krone 6 px,
gemessen am gezeichneten Hintergrund, 9.12.2026). Ohne diese Lippe fand die Prüfung die Duschkabine in
der Umkleide Ironwood nicht, die genau diese 6 px überdeckte (Befund des Autors 9.12.2026, Nr. 12).
Wandstile mit eigener Krone (Fels der Stollen) haben keine Lippe. Befund, wenn der deckende Teil
eines Objekts (deckrahmen.py) mindestens ``MIN_PIXEL`` Pixel in eine Kronenkachel ragt (in die Lippe
``LIPPE_MIN``), seitlich mindestens ``MIN_BREITE`` Pixel. Behoben am 9.12.2026 mit ``versatz`` nach
unten, bis höchstens 1 px der Lippe gedeckt ist (160 Stellen in 61 Szenen). Für Türen und Treppen
gilt nur die Krone (``OHNE_LIPPE``); stehende Möbel, die tiefer einen Weg sperren, stehen mit Grund
in ``AUSNAHMEN``. Türen und Matten in Südwänden zählen nicht: Unter ihnen liegt keine Wandfläche.
Aufruf: ``python -m pipeline.abenteuer.kronenhoehe [--alle]``. Dauertest: obergrenzen in
``pipeline/tests/test_abenteuer_querschnitt.py`` (Ziel 0). Ausnahmen mit Grund in ``AUSNAHMEN``.
"""

import argparse
import json
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.deckrahmen import rahmen_von
from pipeline.abenteuer.kartenbau import WAND, K, platziere, raster
from pipeline.abenteuer.kartenbild import INHALTE, flaechen
from pipeline.abenteuer.moebelliste import lade_moebel

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
MIN_PIXEL = 1  # so tief muss ein Objekt in die Krone ragen
MIN_BREITE = 4  # und so breit (ein Pixel Kante am Rand zählt nicht)
LIPPE = 6  # Kronenrand oben in der oberen Wandfläche (weißer Streifen und dunkler Strich)
# Die Lippe ist von oben: dunkler Strich (Zeile 0), vier weiße Zeilen (1 bis 4, sehen aus wie Krone),
# dunkler Strich (Zeile 5, Unterkante der Krone). Bis an den unteren Strich darf ein Objekt reichen
# (1 bis 2 px); ab 3 px steht es sichtbar im Weißen (Dusche: 6 px, am Bild geprüft 9.12.2026).
LIPPE_MIN = 3
# Türen und Treppen in der Nordwand sind höher als die Wandfläche und schließen unten mit dem Boden ab;
# Zarge und Lauf reichen bis an die Krone. Für sie gilt die Lippe nicht, nur die Krone selbst.
OHNE_LIPPE = {"tuer", "treppe"}
# (Szenenanfang, Möbel) → Grund.
AUSNAHMEN: dict[tuple[str, str], str] = {
    ("riverton-pavillon", "rv18SchraegzaunObenLinks"): (
        "Offener Pavillon: Die „Wand“ oben ist das Geländer unter dem Dach, die Schrägzäune bilden "
        "die Ecken des Geländers (Gutachten Runde 7)."
    ),
    ("riverton-pavillon", "rv18SchraegzaunObenRechts"): "wie rv18SchraegzaunObenLinks",
    # Stehende Möbel, deren Kollision beim Tieferschieben (9.12.2026) einen Weg zusperrte; sie decken
    # die Lippe weiter, bis jemand das Bild oben kürzt.
    ("crossroads-raststaette", "mf9Vorrat100"): "tiefer gesetzt erreicht der Held den Automaten nicht",
    ("crossroads-raststaette", "mf9Vorrat105"): "wie mf9Vorrat100",
    ("crossroads-raststaette", "mf9Vorrat99"): "wie mf9Vorrat100",
    ("ironwood-museum", "iw18SchalterWand"): "tiefer: Nische hinter dem Lehrer (fussstreifen)",
    ("summit-city-huette", "sc7Kamin"): "tiefer gesetzt versperren Figuren den Weg zum Kaminfeuer",
    ("summit-city-huette", "sc12HolzstapelHoch"): "wie sc7Kamin (Holzstapel neben dem Kamin)",
    ("maple-falls-wohnzimmer", "mf4RegalSchmal"): (
        "ragt 4 px in die Lippe; schon 1 px tiefer läge sein Fuß in der Reihe des Teppichs "
        "(kartenregeln 8.4.1, Teppich nie unter Regalen), der Rand ist kaum zu sehen (9.12.2026)"
    ),
}

Feld = tuple[int, int]
Rechteck = tuple[int, int, int, int]
# Kronenstück: Rechteck in Kartenpixeln und wie tief ein Objekt mindestens hineinragen muss.
Kronenstueck = tuple[Rechteck, int]


@dataclass
class Befund:
    """Ein Objekt, das in die Mauerkrone ragt."""

    szene: str
    moebel: str
    feld: list | None
    pixel: int

    def text(self) -> str:
        return f"{self.szene}: {self.moebel} {self.feld} ragt {self.pixel} px in die Mauerkrone"


def kronenfelder(zeilen: list[str]) -> set[Feld]:
    """Krone über den Wandflächen: von der oberen Flächenreihe aufwärts, solange Wand ohne Fläche."""
    flaeche = flaechen(zeilen, True)
    krone: set[Feld] = set()
    for (x, y), lage in flaeche.items():
        if lage != "oben":
            continue
        yy = y - 1
        while yy >= 0 and zeilen[yy][x] == WAND and (x, yy) not in flaeche:
            krone.add((x, yy))
            yy -= 1
    return krone


def kronenflaechen(zeilen: list[str], mit_lippe: bool) -> list[Kronenstueck]:
    """Krone in Kartenpixeln: die Kronenkacheln und (mit_lippe) die Lippe jeder oberen Wandfläche."""
    stuecke = [((x * K, y * K, (x + 1) * K, (y + 1) * K), MIN_PIXEL) for x, y in kronenfelder(zeilen)]
    if mit_lippe:
        oben = [f for f, lage in flaechen(zeilen, True).items() if lage == "oben"]
        stuecke += [((x * K, y * K, (x + 1) * K, y * K + LIPPE), LIPPE_MIN) for x, y in oben]
    return stuecke


def ragt_hinein(stueck: dict, angabe: dict, rahmen: tuple, krone: list[Kronenstueck]) -> int:
    """Wie viele Pixel der deckende Teil des Stücks höchstens in die Krone ragt (0: nicht genug)."""
    links, oben, rechts, unten = rahmen
    sx, sy = stueck["breite"] / angabe["breite"], stueck["hoehe"] / angabe["hoehe"]
    x0, x1 = stueck["x"] + links * sx, stueck["x"] + rechts * sx
    y0, y1 = stueck["y"] + oben * sy, stueck["y"] + unten * sy
    tiefste = 0.0
    for (kx0, ky0, kx1, ky1), mindest in krone:
        breit = min(x1, kx1) - max(x0, kx0)
        hoch = min(y1, ky1) - max(y0, ky0)
        if breit >= MIN_BREITE and round(hoch) >= mindest and hoch > tiefste:
            tiefste = hoch
    return round(tiefste)


def _weisse_krone(szene: dict) -> bool:
    """Zeichnet der Wandstil die weiße Krone (mit Lippe)? Stile mit eigener „krone“ (Fels) nicht."""
    waende = json.loads((INHALTE / "materialien.json").read_text(encoding="utf-8"))["waende"]
    return "krone" not in waende[szene.get("wand", "creme")]


def ausgenommen(szene: str, moebel: str) -> bool:
    """Steht die Stelle mit Grund in AUSNAHMEN?"""
    return any(szene.startswith(a) and moebel == m for a, m in AUSNAHMEN)


def pruefe_szene(name: str, szene: dict, katalog: dict, rahmen: dict) -> list[Befund]:
    """Die Befunde einer Innenszene (außen: keine)."""
    if szene.get("art") != "innen":
        return []
    krone = kronenflaechen(raster(szene), _weisse_krone(szene))
    gesetzt, _ = platziere(szene, katalog)
    felder = {
        o.get("id", f"{o['moebel']}@{i}"): o.get("feld") for i, o in enumerate(szene.get("objekte", []))
    }
    befunde = []
    nur_krone = [k for k in krone if k[1] == MIN_PIXEL]
    for stueck in gesetzt:
        angabe = katalog[stueck["name"]]
        teile = nur_krone if angabe.get("art") in OHNE_LIPPE else krone
        pixel = ragt_hinein(stueck, angabe, rahmen_von(stueck["name"], angabe, rahmen), teile)
        if pixel >= MIN_PIXEL and not ausgenommen(name, stueck["name"]):
            befunde.append(Befund(name, stueck["name"], felder.get(stueck["id"]), pixel))
    return befunde


def pruefe() -> list[Befund]:
    """Alle Befunde über alle Szenen."""
    katalog, rahmen = lade_moebel(), lade_rahmen()
    befunde: list[Befund] = []
    for pfad in sorted(SZENEN.glob("*.json")):
        befunde += pruefe_szene(pfad.stem, json.loads(pfad.read_text(encoding="utf-8")), katalog, rahmen)
    return befunde


def main() -> int:
    """Befunde drucken (``--alle``: ohne Kürzung)."""
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("--alle", action="store_true", help="alle Befunde drucken")
    args = teile.parse_args()
    befunde = pruefe()
    for b in befunde if args.alle else befunde[:40]:
        print(b.text())
    print(f"{len(befunde)} Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
