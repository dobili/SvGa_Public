"""Winter ohne Schneebilder: Karten im Winterzustand werden umgefärbt (Entscheidung 10.11.2026).

Zwei Jahreszeiten (Szeneneigenschaft ``jahreszeit``, RO53.5 vom 24.11.2026):
- ``winter``: Schnee (Norden und Berge). Gras wird Schnee, Bäume und Büsche tragen Schneekappen, auch
  Herbstlaub; Häuser tragen Schnee auf dem Dach (``dachschnee``).
- ``winter_mild``: Winter ohne Schnee (Süden). Gras wird fahl (``fahlfarbe``), Laubbäume sind kahl
  gezeichnet (Katalogfeld ``kahl``), Büsche und Hecken gedämpft; Nadelbäume und Häuser bleiben.
- ``herbst`` (Epilog in Maple Falls, ``epilogHerbst``, 8.12.2026): buntes Laub, gilbendes Gras, kein
  Schnee; die Regeln stehen in ``herbst.py``.
Welche Sorte ein Möbel ist, sagt ``sorte`` nach Katalogart und Name.

Warum: Die gekauften Pakete haben keinen Schnee. Die Geschichte spielt aber im Winter (Ironwood,
KARTENREGELN 10.63). ``kartenbild`` färbt den Hintergrund einer Szene mit ``"jahreszeit":
"winter"`` um; dieselbe Regel steht in ``app/src/abenteuer/oberwelt/winter.ts`` für die Möbel
(Bäume, Büsche), die die App zeichnet. Möbel bekommen Schneekappen statt ganz weißer Kronen
(``schneekappen``, Regel 10.67). Änderungen gehören in beide.

Regel je Farbe (Farbton H, Helligkeit L, Sättigung S nach ``colorsys.rgb_to_hls``):
- Grün (0,17 < H < 0,45, S > 0,15): Schnee, die Helligkeit bleibt (v = 0,72 + 0,28 · L).
- Braun (0,05 ≤ H ≤ 0,17, S > 0,2, L > 0,35): halb zum Grau gezogen (Erde wird entsättigt).
- Wasser (0,45 ≤ H ≤ 0,6), nur wenn ``wasser``: kühler, × (0,7; 0,8; 0,9).
Beispiel: Gras (106, 170, 72) → Schnee (222, 221, 219); Erde (150, 110, 70) → (130, 110, 90).
"""

from __future__ import annotations

import colorsys
import math
import re
from typing import TYPE_CHECKING

from pipeline.abenteuer.baumkrone import ist_herbstbaum, ist_warm
from pipeline.abenteuer.kartentiled import JAHRESZEITEN
from pipeline.abenteuer.wintersorte import nadelgruen, sorte

if TYPE_CHECKING:
    # Pillow nur für die Bildfunktionen: jahreszeit.py braucht hier bloß Konstanten, und die CI
    # installiert Pillow nicht (Pipeline-Lauf 8.12.2026 brach beim Sammeln der Tests ab).
    from PIL import Image

GRUEN = (0.17, 0.45)
GRUEN_SAETTIGUNG = 0.15
BRAUN = (0.05, 0.17)
BRAUN_SAETTIGUNG = 0.2
BRAUN_HELLIGKEIT = 0.35
WASSER = (0.45, 0.6)
WASSER_FAKTOR = (0.7, 0.8, 0.9)
SCHNEE_GRUND, SCHNEE_ANTEIL = 0.72, 0.28
SCHNEE_FARBE = ((225, 30), (232, 23), (245, 10))
VOLL = 255


def _runde(x: float) -> int:
    """Wie ``Math.round`` in JavaScript (,5 nach oben), damit App und Pipeline gleich rechnen."""
    return math.floor(x + 0.5)


def _schneeton(r: int, g: int, b: int) -> tuple[int, int, int]:
    """Schnee mit der Helligkeit der Farbe (Schatten im Schnee bleiben sichtbar)."""
    v = SCHNEE_GRUND + SCHNEE_ANTEIL * colorsys.rgb_to_hls(r / VOLL, g / VOLL, b / VOLL)[1]
    return tuple(min(VOLL, _runde(f * v + d)) for f, d in SCHNEE_FARBE)


def winterfarbe(r: int, g: int, b: int, wasser: bool = True) -> tuple[int, int, int]:
    """Die Winterfarbe einer Farbe (Regel im Dateikopf); andere Farben bleiben."""
    h, hell, s = colorsys.rgb_to_hls(r / VOLL, g / VOLL, b / VOLL)
    if GRUEN[0] < h < GRUEN[1] and s > GRUEN_SAETTIGUNG:
        return _schneeton(r, g, b)
    if BRAUN[0] <= h <= BRAUN[1] and s > BRAUN_SAETTIGUNG and hell > BRAUN_HELLIGKEIT:
        grau = (r + g + b) / 3
        return tuple(_runde((c + grau) / 2) for c in (r, g, b))
    if wasser and WASSER[0] <= h <= WASSER[1]:
        return tuple(_runde(c * f) for c, f in zip((r, g, b), WASSER_FAKTOR, strict=True))
    return (r, g, b)


# Bäume und Büsche (Möbel, Regel 10.67): nur oben Schnee, darunter gedämpftes Wintergrün, der
# dunkle Kronenrand bleibt. Sonst wurden Laubbäume zu weißen Kugeln ohne Stamm („Schneebälle“).
KAPPE_ANTEIL = 0.35
KAPPE_MINDESTENS = 2
# Lange Hecke in Nord-Süd-Richtung (Bild mindestens doppelt so hoch wie breit): von oben sieht man
# fast nur die Oberseite; bis auf diesen Fuß (Vorderkante unten) liegt Schnee (Autor 9.12.2026).
HECKE_FUSS = 4
# Waagrechte Hecke (doppelt so breit wie hoch): die Vorderseite nimmt diesen Anteil der Höhe ein
HECKE_FRONT_WAAGRECHT = 0.45
HECKE_STRECKUNG = 2
RAND_HELLIGKEIT = 0.22
LAUB_GRAU, LAUB_DUNKEL = 0.45, 0.85
# Mittellinie der Fahrbahn (strasse.GELB): kein Herbstlaub, sonst lag auf der Straßenbrücke von Ironwood
# Schnee auf den Strichen, und sie waren weiß statt gelb (Kartenblick 1.1.2027). Wie FAHRBAHNLINIE in winter.ts.
FAHRBAHNLINIE = (232, 196, 64)


def _laub(r: int, g: int, b: int, herbst: bool = False) -> tuple[bool, bool]:
    """(ist Laub, ist dunkler Rand) nach der Regel für Grün; bei Herbstbäumen auch Rot, Orange, Gelb."""
    if (r, g, b) == FAHRBAHNLINIE:
        return False, False
    h, hell, s = colorsys.rgb_to_hls(r / VOLL, g / VOLL, b / VOLL)
    laub = (GRUEN[0] < h < GRUEN[1] and s > GRUEN_SAETTIGUNG) or (herbst and ist_warm((r, g, b, VOLL)))
    return laub, laub and hell < RAND_HELLIGKEIT


def _ist_laub(p: tuple, herbst: bool) -> bool:
    return bool(p[3]) and _laub(*p[:3], herbst)[0]


def winterlaub(r: int, g: int, b: int) -> tuple[int, int, int]:
    """Laub unter der Schneekappe: zum Grau gezogen und etwas dunkler (Wintergrün)."""
    grau = (r + g + b) / 3
    return tuple(_runde((c * (1 - LAUB_GRAU) + grau * LAUB_GRAU) * LAUB_DUNKEL) for c in (r, g, b))


# Kappe: reinweiß, die beiden untersten Reihen bläulich im Schatten (Kartenblick 28.12.2026: In der Farbe
# des Schneebodens verschwamm sie mit ihm, übrig blieb ein gestrichelter Rand). Wie kappenton.ts.
KAPPE_WEISS, KAPPE_HALB, KAPPE_SCHATTEN = (250, 252, 255), (214, 226, 241), (170, 188, 214)


def kappenton(reihe: int, kappe: int) -> tuple[int, int, int]:
    """Farbe der ``reihe`` (ab 0, von oben) einer Schneekappe aus ``kappe`` Reihen; oben immer weiß.
    Beispiel: Kappe 4 → weiß, weiß, Halbschatten, Schatten; Kappe 2 → weiß, Schatten."""
    rest = kappe - reihe
    return KAPPE_WEISS if reihe == 0 or rest > 2 else KAPPE_HALB if rest == 2 else KAPPE_SCHATTEN


def schneekappen(breite: int, hoehe: int, pixel: list, pflanze: bool = True) -> list:
    """Möbel im Winter: je Spalte bekommt die oberste Laubstrecke oben eine Schneekappe (35 %,
    mindestens 2 Pixel), darunter und in tieferen Strecken Wintergrün; dunkle Ränder bleiben;
    alles andere wie ``winterfarbe`` ohne Wasser. ``pixel`` zeilenweise RGBA, Ergebnis ebenso. Nur
    Pflanzen tragen die weiße Kappe, Gelbgrünes an Brücken und Ständen (``pflanze=False``) Bodenschnee.
    Herbstbäume (mehr Rot, Orange, Gelb als Grün) bekommen die Kappe auf ihr warmes Laub.
    Beispiel: eine Spalte aus 10 hellgrünen Pixeln → 4 Schnee (die beiden unteren im Schatten), 6 Wintergrün.
    """
    herbst = ist_herbstbaum(pixel)
    neu = list(pixel)
    for x in range(breite):
        y, oben = 0, True  # nur die oberste Laubstrecke einer Spalte trägt Schnee
        while y < hoehe:
            r, g, b, a = pixel[y * breite + x]
            if not a or not _laub(r, g, b, herbst)[0]:
                neu[y * breite + x] = (*winterfarbe(r, g, b, wasser=False), a)
                y += 1
                continue
            ende = y
            while (
                ende < hoehe
                and pixel[ende * breite + x][3]
                and _laub(*pixel[ende * breite + x][:3], herbst)[0]
            ):
                ende += 1
            kappe = max(KAPPE_MINDESTENS, math.ceil((ende - y) * KAPPE_ANTEIL)) if oben else 0
            oben = False
            for t, yy in enumerate(range(y, ende)):
                r, g, b, a = pixel[yy * breite + x]
                if _laub(r, g, b, herbst)[1]:
                    continue
                schnee = kappenton(t, kappe) if pflanze else _schneeton(r, g, b)
                neu[yy * breite + x] = (*(schnee if t < kappe else winterlaub(r, g, b)), a)
            y = ende
    return neu


# Winter ohne Schnee: Grün wird fahles Wintergras (zum Grau mit einem Stich Stroh, 70 %).
FAHL_ANTEIL = 0.7
FAHL_STROH = ((1.08, 6), (1.0, 4), (0.72, 0))


def fahlfarbe(r: int, g: int, b: int) -> tuple[int, int, int]:
    """Winter ohne Schnee: Grün wird fahl, alles andere bleibt.
    Beispiel: Gras (106, 170, 72) → (124, 135, 80)."""
    h, _, s = colorsys.rgb_to_hls(r / VOLL, g / VOLL, b / VOLL)
    if not (GRUEN[0] < h < GRUEN[1] and s > GRUEN_SAETTIGUNG):
        return (r, g, b)
    grau = (r + g + b) / 3
    stroh = [grau * f + d for f, d in FAHL_STROH]
    return tuple(
        _runde(c * (1 - FAHL_ANTEIL) + z * FAHL_ANTEIL) for c, z in zip((r, g, b), stroh, strict=True)
    )


# Häuser im Schnee: je Spalte von oben (nach höchstens zwei dunklen Umrisspixeln) Schnee bis zur
# nächsten dunklen Linie (Traufe, Dachkante), höchstens 60 % der Bildhöhe.
DACH_ANTEIL = 0.6
DACH_UMRISS = 2
DACH_DUNKEL = 0.25
DACH_GLAETTUNG = 2  # Spalten links und rechts, mit denen sich die Haube angleicht


def _hausfarbe(r: int, g: int, b: int) -> tuple[int, int, int]:
    """Häuser außerhalb der Schneehaube: Grün wird Wintergrün, sonst wie ``winterfarbe`` ohne Wasser.

    Warum: Sonst wurde jedes gesättigte Grün eines Hauses zu Schnee, das schwach gesättigte blieb grün;
    das grüne Blechdach des Pavillons in Riverton zerfiel so zu Pixelrauschen (Sichtprüfung 30.11.2026)."""
    return winterlaub(r, g, b) if _laub(r, g, b)[0] else winterfarbe(r, g, b, wasser=False)


# Katalogfeld ``dach``: eine Zeile, Stützstellen über die Breite oder Schneeflächen [x0, y0, x1, y1]
Dach = int | list[int] | list[list[int]] | None


def dachschnee(breite: int, hoehe: int, pixel: list[tuple[int, int, int, int]], dach: Dach = None) -> list:
    """Schnee auf dem Dach (Regel oben), der Rest wie ``_hausfarbe``.
    ``dach`` (Katalogfeld, in Zeilen dieses Bilds): Schnee in jeder Spalte genau bis dorthin, ohne die
    Suche nach der dunklen Linie. Warum (Großkacheln Riverton 6.12.2026): Ohne dunkle Linie unter dem
    Dach lief der Schnee über die Fassade, auf dunklen Schindeln endete er in weißen Streifen.
    Als Liste: Stützstellen gleichmäßig von der ersten bis zur letzten Spalte, dazwischen linear
    (``dachende``). Warum (Durchsicht Riverton 6.12.2026): Giebel und Pavillondach enden schräg, eine
    einzige Zeile ließ dort Streifen stehen oder lief über den Giebel.
    Die Haube endet in keiner Spalte tiefer als in den Spalten bis ``DACH_GLAETTUNG`` daneben (sonst
    liefen in Spalten ohne dunkle Linie weiße Streifen übers Dach, Pavillon Riverton 30.11.2026).
    Beispiel: Spalte aus Umriss, 5 roten Ziegeln, dunkler Traufe, Wand → Umriss, 5 Schnee, Traufe, Wand."""
    from pipeline.abenteuer.schneeflaechen import flaechenschnee, ist_flaechenliste  # nutzt diese Datei

    if ist_flaechenliste(dach):
        return flaechenschnee(breite, hoehe, pixel, dach)
    neu = [(*_hausfarbe(*p[:3]), p[3]) if p[3] else p for p in pixel]
    hauben = [_haube(pixel, breite, hoehe, x) for x in range(breite)]
    for x, (anfang, ende) in enumerate(hauben):
        nachbarn = hauben[max(0, x - DACH_GLAETTUNG) : x + DACH_GLAETTUNG + 1]
        ende = min([ende] + [e for a, e in nachbarn if a < e]) if dach is None else dachende(dach, breite, x)
        for y in range(anfang, ende):
            neu[y * breite + x] = (*_schneeton(*pixel[y * breite + x][:3]), pixel[y * breite + x][3])
    return neu


def dachende(dach: int | list[int], breite: int, x: int) -> int:
    """Ende der Schneehaube in Spalte ``x`` nach dem Katalogfeld ``dach`` (Zahl oder Stützstellen).
    Beispiel Schuppen 48 Pixel breit, ``[44, 28, 44]``: Spalte 0 → 44, Spalte 23 → 28, Spalte 47 → 44.
    Wie dachende in winter.ts (gleiche Rundung)."""
    if isinstance(dach, int):
        return dach
    if len(dach) == 1 or breite <= 1:
        return dach[0]
    lage = x * (len(dach) - 1) / (breite - 1)
    links = min(int(lage), len(dach) - 2)
    return _runde(dach[links] + (dach[links + 1] - dach[links]) * (lage - links))


def _haube(pixel: list, breite: int, hoehe: int, x: int) -> tuple[int, int]:
    """Zeilen (von, bis) der Schneehaube in Spalte ``x``: nach dem Umriss bis zur dunklen Linie."""
    y = next((y for y in range(hoehe) if pixel[y * breite + x][3]), hoehe)
    ende, umriss = min(hoehe, y + max(DACH_UMRISS, math.floor(hoehe * DACH_ANTEIL))), 0
    while y < ende and umriss < DACH_UMRISS and _hell(pixel[y * breite + x]) < DACH_DUNKEL:
        y, umriss = y + 1, umriss + 1
    anfang = y
    while y < ende and pixel[y * breite + x][3] and _hell(pixel[y * breite + x]) >= DACH_DUNKEL:
        y += 1
    return anfang, y


def _hell(p: tuple) -> float:
    return colorsys.rgb_to_hls(p[0] / VOLL, p[1] / VOLL, p[2] / VOLL)[1]


def gedaempft(breite: int, hoehe: int, pixel: list) -> list:
    """Büsche und Hecken im Winter ohne Schnee: Laub wird Wintergrün, der Rest bleibt."""
    return [(*winterlaub(*p[:3]), p[3]) if p[3] and _laub(*p[:3])[0] else p for p in pixel]


def faerbe(wie: str, zeit: str, breite: int, hoehe: int, pixel: list, dach: Dach = None) -> list:
    """Ein Möbelbild (zeilenweise RGBA) für die Jahreszeit nach seiner ``sorte``."""
    if zeit == "herbst":
        from pipeline.abenteuer.herbst import herbstlich  # herbst.py nutzt die Farbregeln dieser Datei

        return herbstlich(wie, pixel, breite, hoehe)
    if zeit == "winter_mild":
        # Schilf, Strandgras und der Boden unter Bäumen: fahl wie das Gras. Das Laub fällt nicht durch
        # Rechnen; in diesen Szenen stehen gezeichnete kahle Bäume (test_abenteuer_kahle_baeume.py).
        if wie in ("laubbaum", "pflanze", "kahl"):
            return [(*fahlfarbe(*p[:3]), p[3]) if p[3] else p for p in pixel]
        return gedaempft(breite, hoehe, pixel) if wie == "busch" else list(pixel)
    if wie == "schild":
        return list(pixel)
    if wie == "haus":
        return dachschnee(breite, hoehe, pixel, dach)
    from pipeline.abenteuer.schneeflaechen import heckenschnee, kahlschnee  # nutzt diese Datei

    if wie == "kahl":
        return kahlschnee(breite, hoehe, pixel)
    if wie == "busch" and max(hoehe, breite) >= HECKE_STRECKUNG * min(hoehe, breite):
        return heckenschnee(breite, hoehe, pixel)
    pixel = nadelgruen(pixel) if wie == "nadelbaum" else pixel
    return schneekappen(breite, hoehe, pixel, wie != "sonst")


def winterliche_moebel(
    bild: Image.Image, name: str = "", art: str | None = None, szene=None, angabe: dict | None = None
) -> Image.Image:
    """Ein Möbelbild in der Jahreszeit der Szene (ohne Szene: Schnee wie bisher).
    ``angabe`` (Katalogeintrag): sein ``dach`` in Spielpixeln wird auf die Bildbreite umgerechnet. Warum
    nicht auf die Höhe: Die Blockhütten in Lockport sind höher als ihre Katalogangabe, das Spiel zeigt sie
    unverzerrt; die Vorschau legte den Schnee dort zu tief (Deckungsprüfung 22.12.2026)."""
    if szene and szene.get("art") == "innen" and jahreszeit(szene):
        from pipeline.abenteuer.offenehalle import moebel_in_halle  # nutzt diese Datei

        return moebel_in_halle(bild, art)
    rgba = bild.convert("RGBA")
    zeit = jahreszeit(szene) if szene is not None else "winter"
    dach = (angabe or {}).get("dach")
    zeilen = _umgerechnet(dach, rgba.width / angabe["breite"]) if dach is not None and angabe else None
    from PIL import Image

    neu = Image.new("RGBA", rgba.size)
    pixel = list(rgba.getdata())
    # Schon kahl gezeichnete Laubbäume (Katalogfeld ``kahl``): nur ihr Rasenfleck am Stamm wird fahl oder weiß
    wie = "kahl" if (angabe or {}).get("kahl") else sorte(name, art)
    farben = faerbe(wie, zeit or "winter", rgba.width, rgba.height, pixel, zeilen)
    if wie == "haus" and (angabe or {}).get("dach_umriss") and (zeit or "winter") == "winter":
        from pipeline.abenteuer.schneeflaechen import umriss_bewahrt  # nutzt diese Datei

        farben = umriss_bewahrt(rgba.width, rgba.height, pixel, farben, zeilen)
    neu.putdata(farben)
    return neu


def winterlich(bild: Image.Image, szene=None, wasser: bool = True) -> Image.Image:
    """Das ganze Bild umgefärbt (RGBA, Transparenz bleibt); je Farbe nur einmal gerechnet.
    Im Winter ohne Schnee (``szene`` mit ``winter_mild``) wird Grün fahl statt Schnee, im Herbst gilbt es."""
    rgba = bild.convert("RGBA")
    zeit = jahreszeit(szene) if szene is not None else "winter"
    from pipeline.abenteuer.herbst import herbstgras

    regel = {"winter_mild": fahlfarbe, "herbst": herbstgras}.get(zeit or "winter")
    gemerkt: dict[tuple[int, int, int], tuple[int, int, int]] = {}

    def farbe(px: tuple[int, int, int, int]) -> tuple[int, int, int, int]:
        rgb = px[:3]
        if rgb not in gemerkt:
            gemerkt[rgb] = regel(*rgb) if regel else winterfarbe(*rgb, wasser=wasser)
        return (*gemerkt[rgb], px[3])

    from PIL import Image

    neu = Image.new("RGBA", rgba.size)
    neu.putdata([farbe(px) for px in rgba.getdata()])
    return neu


def jahreszeit(szene: dict) -> str | None:
    """Die Jahreszeit der Szene (``winter``, ``winter_mild``, ``herbst``) oder None (wie die Pakete)."""
    wert = szene.get("jahreszeit")
    return wert if wert in JAHRESZEITEN else None


def _umgerechnet(dach: Dach, faktor: float) -> Dach:
    """Katalogfeld ``dach`` von Spielpixeln auf Bildpixel (Zahl, jede Stützstelle, jede Flächenkante)."""
    if isinstance(dach, int):
        return round(dach * faktor)
    return [_umgerechnet(d, faktor) for d in dach]


def ist_winter(szene: dict) -> bool:
    """Szene mit Schnee (``"jahreszeit": "winter"``, Entscheidung 10.11.2026)."""
    return szene.get("jahreszeit") == "winter"


# Blumen und Pilze bleiben beim Umfärben bunt; in Winterszenen (mit und ohne Schnee) kommen sie weg.
# Dazu Löwenzahn und reife Kürbisse, Korn und Mais im Feld (geerntet); Kürbisware im Korb bleibt.
BLUEHT = re.compile(
    r"blume|pilz(?!kiosk)|loewenzahn|^(n1|wr5)Kuerbis$|KuerbisFeld$|^ccKorn$|^(cc|n\d|wr8)Mais",
    re.I,
)


# Pfützen sind offenes Wasser; im Schnee gehören sie weg (Durchsicht Riverton 6.12.2026, Vorplatz und
# Promenade im Zustand „tische-kaputt“). Im Winter ohne Schnee (Süden, Regen) dürfen sie bleiben.
# Seerosen trugen Schneehauben auf offenem Wasser (Steinbruchgrube, 22.12.2026).
PFUETZE = re.compile(r"pfuetze|seerose", re.I)

# Tiere, die man im Winter (mit und ohne Schnee) nicht sieht: Insekten fliegen nicht, Frösche, Echsen,
# Schildkröten, Fledermäuse und Murmeltiere ruhen (Spieltest 8.12.2026: Libellen im Schneetreiben am
# Kanalweg). Gleiche Regel in app/src/abenteuer/oberwelt/kartenjahreszeit.ts (SOMMERTIER).
SOMMERTIER = re.compile(
    r"libell|schmetterling|nachtfalter|frosch|echse|schildkroete|flederm|murmeltier", re.I
)


def sommertiere(szene: dict) -> list[str]:
    """Namen der Tiere der Belebung, die im Winter fortbleiben. Beispiel: „libellen“ → ja, „enten“ → nein."""
    return sorted(
        {
            b["name"]
            for b in szene.get("belebung", [])
            if b.get("typ") == "tier" and SOMMERTIER.search(b["name"])
        }
    )


def winterbefunde(szene: dict) -> list[str]:
    """Blumen, Pilze und Sommertiere (``SOMMERTIER``) in einer Winterszene, Pfützen in einer Szene mit
    Schnee (sie gehören weg). Im Herbst bleiben alle."""
    if jahreszeit(szene) in (None, "herbst"):
        return []
    objekte = [o.get("moebel", "") for o in szene.get("objekte", [])]
    befunde = [
        f"{n}: Blumen und Pilze gehören nicht in eine Winterszene"
        for n in sorted(set(filter(BLUEHT.search, objekte)))
    ]
    befunde += [
        f"{n}: Tier ruht im Winter oder fliegt nicht, gehört nicht in eine Winterszene"
        for n in sommertiere(szene)
    ]
    if ist_winter(szene):
        pfuetzen = sorted(set(filter(PFUETZE.search, objekte)))
        befunde += [f"{n}: offene Pfützen und Seerosen gehören nicht in den Schnee" for n in pfuetzen]
    return befunde
