"""Glyphen der Pixelschrift Pixelify Sans durch eindeutige ersetzen, Ligaturen herausnehmen.

Warum: In Pixelify Sans ist das große Z wie die Ziffer 2 gezeichnet (Haken oben links, Querstrich
in der Mitte); der Umriss unterscheidet sich von der 2 nur in zwei Ecken. Im Namensschild des
Dialogs las der Autor „2oe“ statt „Zoe“ (18.11.2026); dasselbe gilt für ZERO, Zedernwald und jede
Überschrift mit Z. Die Schrift steht unter der SIL Open Font License 1.1 ohne „Reserved Font
Name“: Ändern und unter dem Namen weitergeben ist erlaubt, Urheberzeile und Lizenz bleiben
(``app/public/lizenzen/ofl-pixelify-sans.txt``, ``docs/LIZENZEN.md``).

Das neue Z folgt dem Raster der Schrift (fünf Spalten, sieben Reihen bis zur Versalhöhe) und dem
kleinen z, das schon eine Schräge hat: oben und unten ein voller Balken, dazwischen eine Treppe von
rechts oben nach links unten. Breite, Abstände und alle anderen Glyphen bleiben, wie sie sind.

Die 5 (Fund der Prüfrunde, 24.12.2026): Sie war eine gespiegelte 2 mit fast geschlossenem Bauch und
sah auf der Schachuhr aus wie eine 8 („8:03“ statt 5:03). Die neue hat den vollen Balken oben, den
Strich links und unten den offenen Bogen (``FUENF``).

Die 7 und die 2 (24.12.2026): Die 7 war eine 1 mit etwas längerem Haken („in 17 Zügen“ las sich „in 11
Zügen“), die 2 klein fast eine 8 („28“ wie „88“). Die neue 7 hat den vollen Balken und einen schrägen
Strich, die neue 2 den runden Kopf, die Schräge und den vollen Fuß (``ZIFFERN``).

Die Ligaturen (Fund vom 27.12.2026): Die Schrift zog „fi“, „fl“ und „ff“ zu einem Zeichen zusammen,
das wie ein A aussieht („final“ las sich „Anal“, „Netze flicken“ „Netze Aicken“). Die Regel „liga“ ist
deshalb leer. Warum in der Schrift und nicht im CSS: So gilt es überall, auch im gezeichneten
Teilbild (Canvas), das keine Schalter für Ligaturen kennt.

Rolle im Gesamtbild: einmaliges Werkzeug für ``app/src/abenteuer/schrift/``; die geänderte Datei
liegt im Repository. Nach einem Tausch der Schriftdatei (neue Fassung von Fontsource) erneut laufen
lassen; der Dauertest ``pipeline/tests/test_abenteuer_schriftglyphe.py`` meldet ein Z, das wieder
wie die 2 aussieht, eine 2, 5 oder 7, die einer anderen Ziffer gleicht, und zurückgekehrte Ligaturen.
Abhängigkeiten: fonttools, brotli (woff2).
Aufruf: ``python -m pipeline.abenteuer.schriftglyphe`` (ändert die Datei, wenn nötig).
"""

import sys
from pathlib import Path

from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

SCHRIFT = Path(__file__).resolve().parents[2] / "app/src/abenteuer/schrift/pixelify-sans-latin-600.woff2"

Punkt = tuple[int, int]

# Raster der Schrift im Schnitt 600 (aus den Glyphen „2“ und „z“ gelesen): linke und rechte Kante
# der fünf Spalten, untere und obere Kante der sieben Reihen. Nachbarn überlappen, weil der fette
# Schnitt jedes Pixel nach allen Seiten wachsen lässt.
SPALTE_LINKS = (61, 150, 238, 328, 417)
SPALTE_RECHTS = (179, 268, 358, 446, 536)
REIHE_UNTEN = (-11, 75, 163, 251, 337, 424, 511)
REIHE_OBEN = (113, 200, 288, 374, 461, 548, 636)
REIHEN = len(REIHE_UNTEN)
SPALTEN = len(SPALTE_LINKS)


def z_umriss() -> list[Punkt]:
    """Der Umriss des neuen Z im Uhrzeigersinn, beginnend unten links.

    Ausgabe: Eckpunkte in Schrifteinheiten. Das Pixelbild dazu (Reihe 6 oben, Reihe 0 unten):
    ``#####``, ``....#``, ``...#.``, ``..#..``, ``.#...``, ``#....``, ``#####``.
    Die Treppe steht in Reihe r (1 bis 5) auf Spalte r − 1.
    """
    oben, unten, rand = REIHEN - 1, 0, SPALTEN - 1
    links: list[Punkt] = [(SPALTE_LINKS[0], REIHE_UNTEN[unten])]
    for reihe in range(1, oben - 1):
        links += [(SPALTE_LINKS[reihe - 1], REIHE_OBEN[reihe]), (SPALTE_LINKS[reihe], REIHE_OBEN[reihe])]
    balken_oben: list[Punkt] = [
        (SPALTE_LINKS[rand], REIHE_UNTEN[oben]),
        (SPALTE_LINKS[0], REIHE_UNTEN[oben]),
        (SPALTE_LINKS[0], REIHE_OBEN[oben]),
        (SPALTE_RECHTS[rand], REIHE_OBEN[oben]),
    ]
    rechts: list[Punkt] = []
    for reihe in range(oben - 1, 1, -1):
        rechts += [
            (SPALTE_RECHTS[reihe - 1], REIHE_UNTEN[reihe]),
            (SPALTE_RECHTS[reihe - 2], REIHE_UNTEN[reihe]),
        ]
    balken_unten: list[Punkt] = [
        (SPALTE_RECHTS[0], REIHE_OBEN[unten]),
        (SPALTE_RECHTS[rand], REIHE_OBEN[unten]),
        (SPALTE_RECHTS[rand], REIHE_UNTEN[unten]),
    ]
    return links + balken_oben + rechts + balken_unten


# Die neue 5 im Raster der Schrift, oberste Reihe zuerst.
FUENF = (
    "#####",
    "#....",
    "####.",
    "....#",
    "....#",
    "#...#",
    ".###.",
)
ZWEI = (
    ".###.",
    "#...#",
    "....#",
    "...#.",
    "..#..",
    ".#...",
    "#####",
)
SIEBEN = (
    "#####",
    "....#",
    "....#",
    "...#.",
    "..#..",
    "..#..",
    "..#..",
)
# Die neu gezeichneten Ziffern und ihr Bild.
ZIFFERN = {"2": ZWEI, "5": FUENF, "7": SIEBEN}


def pixelumriss(bild: tuple[str, ...]) -> list[Punkt]:
    """Der äußere Umriss eines Pixelbilds (``#`` gesetzt) im Raster der Schrift, im Uhrzeigersinn.

    Zweck: Glyphen als Bild hinschreiben statt als Punktliste. Jedes Pixel ist ein Rechteck, Nachbarn
    überlappen; der Umriss folgt der Vereinigung. Sonderfall: nur Bilder aus einem Stück ohne Loch
    (sonst ``ValueError``). Beispiel: ``pixelumriss(FUENF)``.
    """
    kaesten = [
        (SPALTE_LINKS[s], REIHE_UNTEN[REIHEN - 1 - r], SPALTE_RECHTS[s], REIHE_OBEN[REIHEN - 1 - r])
        for r, zeile in enumerate(bild)
        for s, zeichen in enumerate(zeile)
        if zeichen == "#"
    ]
    xs = sorted({x for k in kaesten for x in (k[0], k[2])})
    ys = sorted({y for k in kaesten for y in (k[1], k[3])})

    def voll(i: int, j: int) -> bool:
        if not (0 <= i < len(xs) - 1 and 0 <= j < len(ys) - 1):
            return False
        x, y = (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2
        return any(k[0] < x < k[2] and k[1] < y < k[3] for k in kaesten)

    # Kanten zwischen voll und leer, so gerichtet, dass das Volle rechts liegt (Uhrzeigersinn).
    kanten: dict[Punkt, Punkt] = {}
    for i in range(len(xs) - 1):
        for j in range(len(ys) - 1):
            if not voll(i, j):
                continue
            lu, lo = (xs[i], ys[j]), (xs[i], ys[j + 1])
            ro, ru = (xs[i + 1], ys[j + 1]), (xs[i + 1], ys[j])
            for leer, von, nach in (
                (not voll(i - 1, j), lu, lo),
                (not voll(i, j + 1), lo, ro),
                (not voll(i + 1, j), ro, ru),
                (not voll(i, j - 1), ru, lu),
            ):
                if leer:
                    kanten[von] = nach
    start = min(kanten)
    weg = [start]
    while (naechster := kanten.pop(weg[-1])) != start:
        weg.append(naechster)
    if kanten:
        raise ValueError("Das Bild hat ein Loch oder mehrere Teile.")
    # Punkte mitten auf einer geraden Kante fallen weg.
    return [
        p
        for i, p in enumerate(weg)
        if not (weg[i - 1][0] == p[0] == weg[(i + 1) % len(weg)][0])
        and not (weg[i - 1][1] == p[1] == weg[(i + 1) % len(weg)][1])
    ]


def umriss(schrift: TTFont, glyphe: str) -> list[Punkt]:
    """Die Eckpunkte des ersten Umrisses einer Glyphe (Beispiel: ``umriss(schrift, "Z")``)."""
    stift = RecordingPen()
    schrift.getGlyphSet()[glyphe].draw(stift)
    return [punkte[0] for befehl, punkte in stift.value if befehl in ("moveTo", "lineTo")]


def ersetze(schrift: TTFont, glyphe: str, neu: list[Punkt]) -> bool:
    """Setzt den Umriss einer Glyphe. Ausgabe: wahr, wenn sich die Schrift geändert hat."""
    if umriss(schrift, glyphe) == neu:
        return False
    stift = TTGlyphPen(None)
    stift.moveTo(neu[0])
    for punkt in neu[1:]:
        stift.lineTo(punkt)
    stift.closePath()
    schrift["glyf"][glyphe] = stift.glyph()
    return True


def ersetze_z(schrift: TTFont) -> bool:
    """Setzt das neue Z ein. Ausgabe: wahr, wenn sich die Schrift geändert hat."""
    return ersetze(schrift, "Z", z_umriss())


def ersetze_ziffer(schrift: TTFont, ziffer: str) -> bool:
    """Setzt eine neue Ziffer aus ``ZIFFERN`` ein. Ausgabe: wahr, wenn sich die Schrift geändert hat."""
    return ersetze(schrift, schrift.getBestCmap()[ord(ziffer)], pixelumriss(ZIFFERN[ziffer]))


def ligaturregeln(schrift: TTFont) -> list[int]:
    """Nummern der Regeln, die der Browser von selbst als Ligatur anwendet (Merkmal „liga“)."""
    merkmale = schrift["GSUB"].table.FeatureList.FeatureRecord
    return [n for m in merkmale if m.FeatureTag == "liga" for n in m.Feature.LookupListIndex]


def ohne_ligaturen(schrift: TTFont) -> bool:
    """Leert das Merkmal „liga“. Ausgabe: wahr, wenn sich die Schrift geändert hat.

    Beispiel: „final“ bleibt f, i, n, a, l. Brüche („1/2“) hängen an „frac“ und bleiben.
    """
    if not ligaturregeln(schrift):
        return False
    for merkmal in schrift["GSUB"].table.FeatureList.FeatureRecord:
        if merkmal.FeatureTag == "liga":
            merkmal.Feature.LookupListIndex = []
            merkmal.Feature.LookupCount = 0
    return True


def haupt() -> int:
    """Liest die Schrift des Spiels, ersetzt Z, 2, 5 und 7, leert die Ligaturen und schreibt sie zurück."""
    schrift = TTFont(SCHRIFT)
    geaendert = ["Z"] if ersetze_z(schrift) else []
    geaendert += [z for z in ZIFFERN if ersetze_ziffer(schrift, z)]
    geaendert += ["Ligaturen"] if ohne_ligaturen(schrift) else []
    if not geaendert:
        print("Z, 2, 5 und 7 sind schon ersetzt, Ligaturen sind keine da.")
        return 0
    schrift.save(SCHRIFT)
    print(f"Geändert: {', '.join(geaendert)} in {SCHRIFT}")
    return 0


if __name__ == "__main__":
    sys.exit(haupt())
