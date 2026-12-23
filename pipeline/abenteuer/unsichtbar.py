"""Einträge, die im Spiel nie zu sehen sind (Auftrag des Hauptchats, 23.12.2026, Fähre).

Warum: Der Kapitän nimmt drei Zettel vom Rahmen, das Bild mit den Zetteln (``sd12BrettGerahmt``) stand
in der Szene und war im Spiel trotzdem nie zu sehen: Seine Ebene lag über der Vorgabe des Kartenbaus,
aber unter der Sortierlinie, die die Kajüte später bekam. Solche Einträge fallen niemandem auf.

Geprüft wird je Szene jedes Bild gegen alle Bilder, die die App darüber zeichnet (Tiefe je Bildteil wie
die App, heldtiefe.bildteile; bei gleicher Tiefe das spätere): Bleiben weniger als ``SICHTBAR_AB``
seiner deckenden Pixel frei, ist es ein Befund. Ein deckendes Bild mit eigener Bedingung (``wenn``) zählt
nur, wenn das geprüfte dieselbe hat; durchscheinende Bilder (``deckkraft``) zählen nicht.
Pflanzen, Steine, Gleise, Zäune und Bodenstücke (``OHNE_ARTEN``) zählen nicht: Im Wald und an Bauten
liegen sie mit Absicht hintereinander. Dampf (``OHNE_WORTE``) sind Einzelbilder einer Bewegung.
Behebung: ``ebene`` oder ``versatz`` am Eintrag; gewollte Stellen mit Grund in ``GEPRUEFT``.
Aufruf: ``python -m pipeline.abenteuer.unsichtbar [--privat PRIVAT] [SZENE …]`` (braucht Pillow und das
private Paket). Dauertest: pipeline/tests/test_abenteuer_unsichtbar.py.
"""

import argparse
import json
import os
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.annaeherung import SZENEN, Bilder
from pipeline.abenteuer.heldtiefe import bildteile
from pipeline.abenteuer.kartenbau import platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.unsichtbar_geprueft import GEPRUEFT, OFFEN

SICHTBAR_AB = 0.15
KACHEL = 16
OHNE_ARTEN = {
    "busch", "blume", "baum", "stein", "feldfrucht", "gleis", "steg", "zaun", "bordstein", "boden_teil",
}  # fmt: skip
OHNE_WORTE = ("Dampf",)


@dataclass(frozen=True)
class Befund:
    szene: str
    bild: str
    feld: tuple[int, int]
    sichtbar: float
    decker: str

    def text(self) -> str:
        frei = f"{self.sichtbar:.0%} sichtbar"
        return f"{self.szene}: {self.bild} auf {self.feld} zu {frei}, unter {self.decker}"


@dataclass(frozen=True)
class _Teil:
    """Ein Bildteil in Weltpixeln mit Rang (Tiefe, Platz in der Liste)."""

    stueck: int
    rang: tuple[float, int]
    rechteck: tuple[int, int, int, int]


def _teile(gesetzt: list[dict], katalog: dict) -> list[_Teil]:
    ergebnis = []
    for i, s in enumerate(gesetzt):
        for t in bildteile(s, katalog[s["name"]]):
            x0, y0, x1, y1 = (round(v) for v in t.rechteck)
            ergebnis.append(_Teil(i, (t.tiefe, i), (x0, y0, x1, y1)))
    return ergebnis


def _ueberdeckt(a: dict, b: dict) -> bool:
    return (
        a["x"] < b["x"] + b["breite"]
        and b["x"] < a["x"] + a["breite"]
        and a["y"] < b["y"] + b["hoehe"]
        and b["y"] < a["y"] + a["hoehe"]
    )


def _zaehlt(decker: dict, bild: dict) -> bool:
    """Deckt dieses Bild sicher, wenn das andere da ist?"""
    if decker.get("deckkraft"):
        return False
    return "wenn" not in decker or decker["wenn"] == bild.get("wenn")


def pruefe_szene(name: str, szene: dict, katalog: dict, bilder: Bilder) -> list[Befund]:
    """Bilder einer Szene, von denen fast nichts zu sehen ist (ohne GEPRUEFT und OFFEN)."""
    gesetzt, _ = platziere(szene, katalog)
    je_stueck: dict[int, list[_Teil]] = {}
    for t in _teile(gesetzt, katalog):
        je_stueck.setdefault(t.stueck, []).append(t)
    befunde = []
    for i, s in enumerate(gesetzt):
        if katalog[s["name"]].get("art") in OHNE_ARTEN or any(w in s["name"] for w in OHNE_WORTE):
            continue
        pixel = bilder.deckend(s)
        if pixel is None:
            continue
        nachbarn = [j for j, d in enumerate(gesetzt) if j != i and _ueberdeckt(s, d) and _zaehlt(d, s)]
        if not nachbarn:
            continue
        frei, ganz, wer = _freie_pixel(s, pixel, je_stueck[i], nachbarn, gesetzt, je_stueck, bilder)
        feld = (int(s["x"] // KACHEL), int(s["y"] // KACHEL))
        bekannt = GEPRUEFT.keys() | OFFEN.keys()
        if ganz and frei / ganz < SICHTBAR_AB and (name, s["name"], feld) not in bekannt:
            befunde.append(Befund(name, s["name"], feld, frei / ganz, ", ".join(sorted(wer))))
    return befunde


def _freie_pixel(
    s: dict,
    pixel: list[list[bool]],
    eigene: list[_Teil],
    nachbarn: list[int],
    gesetzt: list[dict],
    je_stueck: dict[int, list[_Teil]],
    bilder: Bilder,
) -> tuple[int, int, set[str]]:
    """(freie Pixel, deckende Pixel, Namen der Bilder darüber) eines Stücks."""
    offen: dict[tuple[int, int], tuple[float, int]] = {}
    for t in eigene:
        x0, y0, x1, y1 = t.rechteck
        for y in range(max(0, y0), min(len(pixel), y1)):
            for x in range(max(0, x0), min(len(pixel[0]), x1)):
                if pixel[y][x]:
                    offen[(round(s["x"]) + x, round(s["y"]) + y)] = t.rang
    ganz, wer = len(offen), set()
    for j in nachbarn:
        d, dp = gesetzt[j], bilder.deckend(gesetzt[j])
        if dp is None:
            continue
        dx, dy = round(d["x"]), round(d["y"])
        for t in je_stueck[j]:
            x0, y0, x1, y1 = t.rechteck
            weg = [
                (x, y)
                for (x, y), rang in offen.items()
                if t.rang > rang
                and x0 <= x - dx < min(x1, len(dp[0]))
                and y0 <= y - dy < min(y1, len(dp))
                and dp[y - dy][x - dx]
            ]
            for p in weg:
                del offen[p]
            if weg:
                wer.add(d["name"])
    return len(offen), ganz, wer


def pruefe(privat: Path, namen: list[str] | None = None) -> list[Befund]:
    katalog = lade_moebel()
    bilder = Bilder(privat, katalog)
    befunde = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if szene.get("objekte") and (not namen or pfad.stem in namen):
            befunde += pruefe_szene(pfad.stem, szene, katalog, bilder)
    return befunde


def main() -> int:
    leser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    leser.add_argument("szenen", nargs="*")
    leser.add_argument("--privat", type=Path, default=os.environ.get("SVGA_PRIVAT"))
    args = leser.parse_args()
    if not args.privat:
        leser.error("braucht --privat oder SVGA_PRIVAT")
    befunde = pruefe(Path(args.privat), args.szenen)
    for b in befunde:
        print(b.text())
    print(f"{len(befunde)} Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    raise SystemExit(main())
