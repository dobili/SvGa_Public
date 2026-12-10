"""Offene Türöffnung ohne Eingang (Befund des Autors 10.12.2026, Nr. 39: Hütte im Schnee, Lockport).

Warum: Die Blockhütte mit Kamin zeigte eine offene schwarze Türöffnung, man konnte aber nicht hinein. Eine
dunkle Öffnung lädt zum Hineingehen ein; ohne Übergang dahinter wirkt das wie ein Fehler. Behoben mit einer
gemalten Brettertür (privat: werkzeuge/huettentuer_1012.py).
Regel: Ein Gebäude auf einer Außenkarte, dessen Bild eine große, fast schwarze, fast rechteckige Fläche in
der unteren Hälfte zeigt (mindestens ``BREITE_MIN`` × ``HOEHE_MIN`` Pixel, gefüllt zu ``FUELLUNG``), braucht
einen Auslöser höchstens ``NAEHE`` Felder vor dieser Öffnung. Sonst: Tür ins Bild malen oder Innenraum.
Echte Ausnahmen (Fenster, die wie Türen aussehen) stehen mit Grund in ``GEPRUEFT``.
Eingaben: Szenen, Katalog, privates Paket (Bilder). Ausgabe: Befunde (Szene, Katalogname, Feld).
Aufruf: ``python -m pipeline.abenteuer.tueroeffnung [--privat PRIVAT]``
"""

import argparse
import json
import os
import sys
from pathlib import Path

from PIL import Image

from pipeline.abenteuer.figurensperre import lade_moebel
from pipeline.abenteuer.kartenbau import INHALTE, K

GEBAEUDE = ("gebaeude", "haus")
DUNKEL = 130  # Summe der Farbkanäle, unter der ein Pixel als schwarz gilt
BREITE_MIN, HOEHE_MIN = 8, 12
FUELLUNG = 0.85
NAEHE = 1.5
GEPRUEFT: dict[str, str] = {
    "gt7SaloonFassade": "dunkle Fensterhälften rechts (am Bild geprüft); die Tür hat Schwingtüren",
}
Rechteck = tuple[int, int, int, int]


def _flaechen(maske: list[list[bool]]) -> list[tuple[Rechteck, int]]:
    """Zusammenhängende dunkle Flächen: (links, oben, breite, hoehe) und Pixelzahl."""
    hoehe, breite = len(maske), len(maske[0])
    gesehen = [[False] * breite for _ in range(hoehe)]
    ergebnis = []
    for y0 in range(hoehe):
        for x0 in range(breite):
            if not maske[y0][x0] or gesehen[y0][x0]:
                continue
            stapel, punkte = [(x0, y0)], []
            gesehen[y0][x0] = True
            while stapel:
                x, y = stapel.pop()
                punkte.append((x, y))
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < breite and 0 <= ny < hoehe and maske[ny][nx] and not gesehen[ny][nx]:
                        gesehen[ny][nx] = True
                        stapel.append((nx, ny))
            xs, ys = [p[0] for p in punkte], [p[1] for p in punkte]
            rechteck = (min(xs), min(ys), max(xs) - min(xs) + 1, max(ys) - min(ys) + 1)
            ergebnis.append((rechteck, len(punkte)))
    return ergebnis


def oeffnung(bild: Image.Image) -> Rechteck | None:
    """Größte türartige dunkle Fläche in der unteren Bildhälfte, sonst None."""
    rgba = bild.convert("RGBA")
    px = rgba.load()
    maske = [
        [px[x, y][3] > 0 and sum(px[x, y][:3]) < DUNKEL for x in range(rgba.width)]
        for y in range(rgba.height)
    ]
    passend = [
        (r, n)
        for r, n in _flaechen(maske)
        if r[2] >= BREITE_MIN
        and r[3] >= HOEHE_MIN
        and n >= FUELLUNG * r[2] * r[3]
        and r[1] + r[3] > rgba.height / 2
    ]
    return max(passend, key=lambda e: e[1])[0] if passend else None


def _vor_der_oeffnung(eintrag: dict, r: Rechteck) -> tuple[float, float]:
    """Feld (auch gebrochen) an der Unterkante der Öffnung auf der Karte."""
    massstab = eintrag.get("massstab", 1)
    vx, vy = eintrag.get("versatz", [0, 0])
    x, y = eintrag["feld"]
    return x + ((r[0] + r[2] / 2) * massstab + vx) / K, y + ((r[1] + r[3]) * massstab + vy) / K


def befunde(privat: Path) -> list[tuple[str, str, list[int]]]:
    """(Szene, Katalogname, Feld) je Gebäude mit offener Türöffnung ohne Auslöser davor."""
    moebel, oeffnungen = lade_moebel(), {}
    ergebnis = []
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if szene.get("art") != "aussen":
            continue
        ausloeser = [tuple(a["feld"]) for a in szene.get("ausloeser", [])]
        for eintrag in szene.get("objekte", []):
            name = eintrag["moebel"]
            angabe = moebel.get(name, {})
            if angabe.get("art") not in GEBAEUDE or "ausschnitt" in angabe or name in GEPRUEFT:
                continue
            if name not in oeffnungen:
                datei = privat / angabe["quelle"]
                oeffnungen[name] = oeffnung(Image.open(datei)) if datei.exists() else None
            if oeffnungen[name] is None:
                continue
            tx, ty = _vor_der_oeffnung(eintrag, oeffnungen[name])
            if not any(abs(ax - tx) <= NAEHE and abs(ay - ty) <= NAEHE for ax, ay in ausloeser):
                ergebnis.append((pfad.stem, name, eintrag["feld"]))
    return ergebnis


def main(argumente: list[str] | None = None) -> int:
    """Befunde ausgeben; Rückgabe 1, wenn es welche gibt."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--privat", type=Path, default=Path(os.environ.get("SVGA_PRIVAT", "")))
    funde = befunde(parser.parse_args(argumente).privat)
    for szene, name, feld in funde:
        print(f"{szene}: {name} bei {feld} zeigt eine offene Türöffnung ohne Eingang")
    print(f"{len(funde)} Befunde")
    return 1 if funde else 0


if __name__ == "__main__":
    sys.exit(main())
