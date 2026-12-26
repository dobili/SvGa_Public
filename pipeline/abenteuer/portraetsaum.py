"""Porträtsaum: grüne Punkte am Rand der Porträts finden und neutral färben.

Warum: Porträtblätter entstehen auf grünem Grund. Beim Freistellen blieben am Umriss einzelne Pixel
mit grünem Ton stehen; im dunkelblauen Gesprächskasten sah man sie als grüne Punkte um Haare, Bart
und Kragen (gesehen am 26.12.2026 an Ambrose, Lou und Harlan). ``--beheben`` senkt bei genau diesen
Pixeln den Grünwert auf den größeren der beiden anderen Werte; Form, Deckkraft und alle übrigen
Pixel bleiben gleich.

Grün gekleidete Figuren bleiben, wie sie sind: Eine zusammenhängende grüne Stelle zählt nur als Saum,
wenn sie fast ganz (``SAUMANTEIL``) am Umriss liegt (eine Jacke reicht ins Innere) und so kräftig grün ist
wie der Malgrund (``SAUMGRUEN``; Lilys Haargummi ist matter).

Aufruf: ``python -m pipeline.abenteuer.portraetsaum PRIVAT [--beheben]`` (braucht Pillow).
Prüfung: pipeline/tests/test_abenteuer_portraetsaum.py („0 Befunde“ mit ``SVGA_PRIVAT``).
"""

import argparse
from pathlib import Path

from PIL import Image

ORDNER = Path("spiel") / "portraets"
FELD = 64  # Seitenlänge eines Porträts auf dem Blatt (3 × 2 Felder)
BLATT = (3 * FELD, 2 * FELD)
# Grün gilt ab diesem Abstand und Verhältnis zum größeren der beiden anderen Farbwerte.
ABSTAND, VERHAELTNIS = 12, 1.25
SAUMANTEIL = 0.7
# Ein Saumpixel mischt das reine Grün des Malgrunds: Grün ist mindestens so viel Mal größer als die anderen
# Werte. Echte grüne Teile sind matter (Lilys Haargummi: 1,6; Saum an Ambrose und Harlan: 1,9 und mehr).
SAUMGRUEN = 1.8
KANTEN = ((1, 0), (-1, 0), (0, 1), (0, -1))
RINGSUM = (*KANTEN, (1, 1), (1, -1), (-1, 1), (-1, -1))

Punkt = tuple[int, int]


def _saum_im_feld(bild: Image.Image) -> set[Punkt]:
    """Saumpixel eines einzelnen Porträts (siehe ``saumpixel``)."""
    p, (breite, hoehe) = bild.load(), bild.size
    gruen = set()
    for y in range(hoehe):
        for x in range(breite):
            r, g, b, deckung = p[x, y]
            rest = max(r, b)
            if deckung and g - rest >= ABSTAND and g > VERHAELTNIS * rest:
                gruen.add((x, y))

    def am_umriss(ort: Punkt) -> bool:
        nachbarn = ((ort[0] + i, ort[1] + j) for i, j in RINGSUM)
        return any(0 <= x < breite and 0 <= y < hoehe and p[x, y][3] == 0 for x, y in nachbarn)

    rand = {ort for ort in gruen if am_umriss(ort)}
    saum, offen = set(), set(gruen)
    while offen:
        stapel = [offen.pop()]
        stelle = set(stapel)
        while stapel:
            x, y = stapel.pop()
            neu = {(x + i, y + j) for i, j in KANTEN} & offen
            offen -= neu
            stelle |= neu
            stapel.extend(neu)
        if len(stelle & rand) >= SAUMANTEIL * len(stelle):
            saum |= stelle & rand
    return {(x, y) for x, y in saum if p[x, y][1] >= SAUMGRUEN * max(p[x, y][0], p[x, y][2])}


def saumpixel(bild: Image.Image) -> set[Punkt]:
    """Die grünen Randpixel eines Porträts oder Porträtblatts (RGBA).

    Ausgabe: Pixel (x, y). Beispiel: Ambroses Blatt vor dem 26.12.2026: 272 Pixel an Haar und
    Mantel; der grüne Kragen des Helden: keine. Sonderfall: Auf dem Blatt zählt jedes Feld für sich,
    der Schnitt am unteren Bildrand ist kein Umriss.
    """
    if bild.size != BLATT:
        return _saum_im_feld(bild)
    return {
        (x + links, y + oben)
        for links in range(0, BLATT[0], FELD)
        for oben in range(0, BLATT[1], FELD)
        for x, y in _saum_im_feld(bild.crop((links, oben, links + FELD, oben + FELD)))
    }


def entfaerbt(bild: Image.Image, saum: set[Punkt]) -> Image.Image:
    """Kopie des Bilds, in der jeder Saumpixel kein Grün mehr übrig hat (Deckkraft bleibt)."""
    neu = bild.copy()
    p = neu.load()
    for ort in saum:
        r, _, b, deckung = p[ort]
        p[ort] = (r, max(r, b), b, deckung)
    return neu


def befunde(privat: Path, beheben: bool = False) -> dict[str, int]:
    """Saumpixel je Porträtdatei (Pfad unter ``ORDNER``); mit ``beheben`` gleich entfernt."""
    funde = {}
    for pfad in sorted((privat / ORDNER).glob("**/*.png")):
        bild = Image.open(pfad).convert("RGBA")
        saum = saumpixel(bild)
        if not saum:
            continue
        funde[str(pfad.relative_to(privat / ORDNER))] = len(saum)
        if beheben:
            entfaerbt(bild, saum).save(pfad, optimize=True)
    return funde


def main() -> None:
    """Meldet oder behebt die Säume; Aufruf im Dateikopf."""
    teiler = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teiler.add_argument("privat", type=Path, help="privates Bildpaket")
    teiler.add_argument("--beheben", action="store_true", help="Saumpixel neutral färben")
    a = teiler.parse_args()
    funde = befunde(a.privat, a.beheben)
    for datei, zahl in funde.items():
        print(f"{datei}: {zahl} grüne Randpixel")
    print(f"{len(funde)} Befunde{' behoben' if a.beheben else ''}")


if __name__ == "__main__":
    main()
