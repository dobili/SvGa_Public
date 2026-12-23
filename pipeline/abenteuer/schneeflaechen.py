"""Schnee auf langen Hecken und auf den Flächen eines Gebäudes, die zum Himmel zeigen.

Warum (Fotos des Autors 9.12.2026): Hecken trugen oben eine Kappe wie Bäume, Gebäude ohne Dachangabe
bekamen einen Schleier über Fassade, Türme und Portal. Seine Regel: Schnee nur auf Flächen, die nach
oben zeigen (Dach, Simse, Oberkanten, Heckenoberseite). Ausgelagert aus winter.py (Dateigröße);
winter.py ruft diese Funktionen auf, dieselben Regeln stehen in app/src/abenteuer/oberwelt/winter.ts.
"""

from __future__ import annotations

import colorsys

from pipeline.abenteuer.winter import (
    HECKE_FRONT_WAAGRECHT,
    HECKE_FUSS,
    VOLL,
    Dach,
    _hausfarbe,
    _hell,
    _runde,
    _schneeton,
    dachende,
    winterfarbe,
    winterlaub,
)

# In Schneeflächen bleiben nur Umrisse stehen; Schattenseiten des Daches tragen auch Schnee (Kantine).
FLAECHE_DUNKEL = 0.05
# Nur dunkle Randpixel sind Umriss (``umriss_bewahrt``); helle Kanten tragen weiter Schnee.
UMRISS_DUNKEL = 0.35
# So weit (Spielpixel) reicht der dunkle Rand über eine helle Lücke (Dachstreifen des Wohnwagens)
UMRISS_LUECKE = 6
# Anteil der Dachfarbe am Rand, der Rest ist Schnee: Der Rand scheint durch (Autor, 22.12.2026)
UMRISS_ANTEIL = 0.5


def ist_flaechenliste(dach: Dach) -> bool:
    """``dach`` als Schneeflächen (Rechtecke, leer: kein Schnee)? Beispiel: [[0, 4, 48, 20]] → True."""
    return isinstance(dach, list) and (not dach or isinstance(dach[0], list))


def flaechenschnee(breite: int, hoehe: int, pixel: list, flaechen: list[list[int]]) -> list:
    """Schnee nur in den Flächen, die zum Himmel zeigen (Dach, Simse, Oberkanten), der Rest ``_hausfarbe``.
    Warum (Fotos des Autors 9.12.2026): Die Suche nach der dunklen Linie ließ den Schnee als Schleier
    über helle Fassaden, Türme und Portale laufen (Kirche Ironwood). Seine Regel: Schnee nur auf Flächen,
    die nach oben zeigen. Claude bestimmt sie je Bild am vergrößerten Bild (Regel 7a). Innerhalb einer
    Fläche bleiben dunkle Pixel (Umriss, Fugen) stehen. Beispiel: 48 × 64, [[2, 6, 46, 26]] → Dach weiß,
    Wand und Tür wie im Sommer (Grün wintergrün)."""
    neu = [(*_hausfarbe(*p[:3]), p[3]) if p[3] else p for p in pixel]
    for x0, y0, x1, y1 in flaechen:
        for y in range(max(0, y0), min(hoehe, y1)):
            for x in range(max(0, x0), min(breite, x1)):
                p = pixel[y * breite + x]
                if p[3] and _hell(p) >= FLAECHE_DUNKEL:
                    neu[y * breite + x] = (*_schneeton(*p[:3]), p[3])
    return neu


def auf_dach(dach: Dach, breite: int, x: int, y: int) -> bool:
    """Liegt (x, y) nach dem Katalogfeld ``dach`` auf dem Dach? Beispiel: Schuppen [44, 28, 44], Spalte 0,
    Zeile 30 → True, Zeile 50 (Wand) → False. Ohne Angabe False. Wie aufDach in winterumriss.ts."""
    if dach is None:
        return False
    if ist_flaechenliste(dach):
        return any(x0 <= x < x1 and y0 <= y < y1 for x0, y0, x1, y1 in dach)
    return 0 <= x < breite and y < dachende(dach, breite, x)


def _durchscheinend(farbe: tuple) -> tuple:
    """Dachfarbe unter dünnem Schnee: ``UMRISS_ANTEIL`` Farbe, der Rest Schneeton. Schwarz wird grau."""
    schnee = _schneeton(*farbe[:3])
    teile = zip(farbe[:3], schnee, strict=True)
    return (*(_runde(UMRISS_ANTEIL * f + (1 - UMRISS_ANTEIL) * w) for f, w in teile), farbe[3])


def umriss_bewahrt(breite: int, hoehe: int, alt: list, neu: list, dach: Dach = None) -> list:
    """Der dunkle Rand des Dachs scheint durch den Schnee (Katalogfeld ``dach_umriss``).
    Warum (Fund D6 und Autor, 22.12.2026): Schneehaube und Schneeflächen färben auch den dunklen Dachrand
    weiß, der Wasserturm in Riverton verlor vor Schnee seine Form. Ganz dunkel wirkte der Rand zu hart,
    deshalb Dachfarbe und Schnee gemischt (``_durchscheinend``). ``alt`` und ``neu`` zeilenweise RGBA vor
    und nach dem Schnee, ``dach`` in Zeilen dieses Bilds; der Bildrand zählt als Rand. Dunkle Randpixel
    neben dem Dach (Wand) behalten ihre Farbe. Verschneite Lücken im Rand schließt ``_luecke`` (Wohnwagen).
    Beispiel: oberste Dachreihe (58, 58, 80) → Mittelgrau, der Schnee beginnt darunter.
    Wie umrissBewahrt in app/src/abenteuer/oberwelt/winterumriss.ts."""

    def deckend(x: int, y: int) -> bool:
        return 0 <= x < breite and 0 <= y < hoehe and alt[y * breite + x][3] > 0

    def am_dach(x: int, y: int) -> bool:  # Dach darunter oder daneben: Die Angabe beginnt oft unter dem Rand
        return any(auf_dach(dach, breite, x + dx, y + dy) for dx, dy in ((0, 1), (1, 0), (-1, 0)))

    fertig = list(neu)
    dunkel, luecken = {}, []
    for i, p in enumerate(alt):
        x, y = i % breite, i // breite
        if not p[3]:
            continue
        rand = not all(deckend(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        verschneit = tuple(neu[i][:3]) == _schneeton(*p[:3])
        if _hell(p) >= UMRISS_DUNKEL:
            if rand and verschneit:
                luecken.append((x, y))
        elif auf_dach(dach, breite, x, y) or (rand and am_dach(x, y)):
            if rand or not verschneit:
                fertig[i] = _durchscheinend(p)
            if rand:
                dunkel[x, y] = fertig[i]
        elif rand:
            fertig[i] = dunkel[x, y] = p
    for x, y in luecken:
        farbe = _luecke(x, y, dunkel)
        if farbe:
            fertig[y * breite + x] = farbe
    return fertig


def _luecke(x: int, y: int, dunkel: dict) -> tuple | None:
    """Farbe des nächsten dunklen Randpixels, wenn (x, y) zwischen zweien liegt, sonst None.
    Warum beide Seiten: Nur eine Lücke wird geschlossen, helle Spitzen und Giebel am Ende eines Rands
    bleiben Schnee. Je Seite höchstens ``UMRISS_LUECKE`` Pixel (waagrecht plus senkrecht); bei gleichem
    Abstand zählt das obere, dann das linke. Beispiel: dunkel über und unter (0, 5) → Farbe des näheren."""
    nah = [
        (dx * dx + dy * dy, dy, dx)
        for dy in range(-UMRISS_LUECKE, UMRISS_LUECKE + 1)
        for dx in range(abs(dy) - UMRISS_LUECKE, UMRISS_LUECKE - abs(dy) + 1)
        if (x + dx, y + dy) in dunkel
    ]
    if not nah:
        return None
    _, dy, dx = min(nah)
    return dunkel[x + dx, y + dy] if any(dx * ax + dy * ay < 0 for _, ay, ax in nah) else None


def heckenschnee(breite: int, hoehe: int, pixel: list) -> list:
    """Lange Hecke Nord-Süd im Schnee: die ganze Oberseite weiß, nur Umriss und Fuß nicht.
    Warum (Fotos des Autors 9.12.2026): Die Hecke trug oben eine Kappe wie ein Baum; von oben sieht man
    bei ihr aber fast nur die Oberseite, so lang wie die Hecke. Schnee je Spalte bis ``HECKE_FUSS`` über
    dem untersten deckenden Pixel; Pixel am Rand der Form (ein Nachbar durchsichtig) bleiben Umriss in
    Wintergrün. Waagrechte Hecke (doppelt so breit wie hoch): Fuß ``HECKE_FRONT_WAAGRECHT`` der Höhe, das ist
    ihre Vorderseite. Beispiel: Spalte mit 40 deckenden Pixeln → 35 Schnee, 1 Umriss oben, 4 Fuß."""

    def deckend(x: int, y: int) -> bool:
        return 0 <= x < breite and 0 <= y < hoehe and pixel[y * breite + x][3] > 0

    fuss = HECKE_FUSS if hoehe >= breite else max(HECKE_FUSS, round(hoehe * HECKE_FRONT_WAAGRECHT))
    neu = list(pixel)
    for x in range(breite):
        unten = max((y for y in range(hoehe) if deckend(x, y)), default=-1)
        for y in range(hoehe):
            r, g, b, a = pixel[y * breite + x]
            if not a:
                continue
            rand = not all(deckend(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            schnee = y < unten - fuss and not rand
            neu[y * breite + x] = (*(_schneeton(r, g, b) if schnee else winterlaub(r, g, b)), a)
    return neu


# Farbton (colorsys) bis zum blaugrünen Schatten im Rasenfleck kahler Bäume; Rinde liegt außerhalb.
RASENFLECK, RASENFLECK_SAETTIGUNG = (0.17, 0.55), 0.15
# Helligkeit, unter der ein Pixel zwischen Fleck und Luft zum Umriss des Flecks zählt (63, 63, 75).
FLECKRAND_DUNKEL = 0.35


def kahlschnee(breite: int, hoehe: int, pixel: list) -> list:
    """Ein kahl gezeichneter Laubbaum im Schnee: Der Rasenfleck am Stamm wird Schnee, das Holz winterlich.

    Warum (Hauptchat 23.12.2026, Riverton): Die kahlen Bilder tragen unter dem Stamm denselben grünen Fleck
    wie die belaubten; im Schnee blieb er als Wintergrün stehen. Zweige haben kein Laub für eine Kappe.
    Der dunkle Umriss des Flecks (zwischen Fleck und Luft) wird ebenfalls Schnee, sonst bliebe ein Ring.
    Eingabe und Ausgabe: RGBA je Pixel, zeilenweise. Gleiche Regel in jahreszeitfarben.ts (App).
    Beispiel: Fleck (56, 140, 80) → Schnee; Rinde (130, 105, 90) bleibt braungrau.
    """
    (ab, bis), hls = RASENFLECK, [colorsys.rgb_to_hls(*(c / VOLL for c in p[:3])) for p in pixel]
    fleck = [
        bool(p[3]) and ab < h < bis and s > RASENFLECK_SAETTIGUNG
        for p, (h, _, s) in zip(pixel, hls, strict=True)
    ]

    def fleckrand(i: int) -> bool:
        if hls[i][1] >= FLECKRAND_DUNKEL:
            return False
        x, y = i % breite, i // breite
        nachbarn = [
            v * breite + u
            for v in range(max(0, y - 1), min(hoehe, y + 2))
            for u in range(max(0, x - 1), min(breite, x + 2))
        ]
        return any(fleck[n] for n in nachbarn) and any(not pixel[n][3] for n in nachbarn)

    return [
        (*(_schneeton(*p[:3]) if fleck[i] or fleckrand(i) else winterfarbe(*p[:3], wasser=False)), p[3])
        if p[3]
        else p
        for i, p in enumerate(pixel)
    ]
