"""Felswände als durchgehende Bahn: schräge Abschnitte statt Kacheltreppen, unruhige Kanten (Pillow).

Warum: Befund des Autors (2.12.2026, Zedernpfad): Lange Felswände liefen gerade über die Karte, jeder
Versatz war ein Klotz mit senkrechtem Umriss, die Wand „zu ordentlich und glatt“. Das Raster der
Szene bleibt kachelgenau (Kollision, Wege); das Bild aber darf zwischen den Feldern vermitteln: Springt
die Wand von einer Spalte zur nächsten um ein oder zwei Reihen, zeichnet dieses Modul eine schräge
Wand statt einer Stufe. Ober- und Unterkante bekommen ein leichtes, ruhiges Auf und Ab, und der Körper
der Wand zeigt das Felsbild aus ``felstextur`` statt der einen Kachel.

Begriffe: Ein Stapel ist eine Spalte der Wand (``klippenrolle.Stapel``), ein Abschnitt eine Folge
benachbarter Stapel eines Bands ohne harten Sprung. Hart ist ein Sprung um mehr als ``WEICH_REIHEN``
Reihen, das Ende eines Bands und der Kartenrand: Dort bleibt das Bild kachelgenau (Treppen, Wasser-
fälle, Nachbarkarten passen), dazwischen gleitet die Wand.

Vorgehen je Spalte von Pixeln: Ober- und Unterkante des Stapels werden über ``GLAETTUNG`` Pixel
gemittelt (eine Stufe wird zur Rampe), mit Rauschen verwackelt und zu den harten Enden hin auf die
Kachelkante zurückgeführt. Dann wird die Spalte der fertig gelegten Wandschicht verschoben: das obere
Stück mit der Oberkante, das untere mit dem Fuß; frei werdende Pixel zeigen den Boden darüber oder
darunter.

Rolle im Gesamtbild: ``klippenbild.veredle`` ruft ``ziehe`` für gewachsenen Fels (nicht für Deich und
Stützmauer, die gebaut und gerade sein dürfen) und danach ``fuelle``.
"""

from typing import NamedTuple

from PIL import Image

from pipeline.abenteuer.felstextur import BREITE, HOEHE
from pipeline.abenteuer.kartenbau import GESPERRT, K
from pipeline.abenteuer.klippenfels import rauschen, streuwert
from pipeline.abenteuer.klippenrolle import WASSER, Stapel

# Sprünge bis zu so vielen Reihen zwischen Nachbarspalten zeichnet die Bahn schräg.
WEICH_REIHEN = 2
# Breite der Mittelung in Pixeln (je Seite): eine Stufe von einer Reihe wird eine Rampe von 2 K.
GLAETTUNG = K
# Auf und Ab der Oberkante und des Fußes in Pixeln, Wellenlänge des Rauschens in Pixeln.
WACKELN_OBEN, WACKELN_UNTEN, WELLE = 3, 2, 22
# Über so viele Pixel läuft die Verschiebung zu einem harten Ende hin aus.
AUSLAUF = K // 2
# Kleinste Höhe der gezeichneten Wand (Pixel), damit eine Spalte nie verschwindet.
MINDESTHOEHE = K + 4
# Lichtkante unter der Oberkante (bleibt aus der Kachel) und unterste Wandzeile (Fußlinie), Pixel.
LICHTKANTE, FUSSLINIE = 3, 1
# Wasser unter dem Fuß: so viele Felder weit sucht ``_landquelle`` daneben Land.
LANDSUCHE = 6


class Spalte(NamedTuple):
    """Eine Pixelspalte eines Stapels: Pixel x, Oberkante und Unterkante vorher (Kachelraster) und
    die Verschiebung beider Kanten in Pixeln."""

    a: int
    oben: int
    unten: int
    schub_oben: int
    schub_unten: int


def abschnitte(band: tuple[Stapel, ...]) -> list[list[Stapel]]:
    """Das Band in Abschnitte ohne harten Sprung geteilt (siehe Dateikopf).

    Beispiel: Wand in den Reihen 10–12, ab Spalte 8 in 11–13 → ein Abschnitt; ab Spalte 8 in
    14–16 (drei Reihen) → zwei Abschnitte. Sonderfall: Spalten mit zwei Stapeln (Überhang) sind
    je ein eigener Abschnitt.
    """
    doppelt = {s.x for s in band if sum(t.x == s.x for t in band) > 1}
    teile: list[list[Stapel]] = []
    for s in band:
        vorher = teile[-1][-1] if teile else None
        weich = (
            vorher is not None
            and s.x == vorher.x + 1
            and s.x not in doppelt
            and vorher.x not in doppelt
            and abs(s.oben - vorher.oben) <= WEICH_REIHEN
            and abs(s.unten - vorher.unten) <= WEICH_REIHEN
        )
        if weich:
            teile[-1].append(s)
        else:
            teile.append([s])
    return teile


def _gemittelt(werte: list[int]) -> list[float]:
    """Gleitender Mittelwert über ``2 GLAETTUNG + 1`` Pixel, an den Enden mit dem Randwert fortgesetzt."""
    n = len(werte)
    summe = [0]
    for i in range(-GLAETTUNG, n + GLAETTUNG):
        summe.append(summe[-1] + werte[min(n - 1, max(0, i))])
    breite = 2 * GLAETTUNG + 1
    return [(summe[i + breite] - summe[i]) / breite for i in range(n)]


def spalten(abschnitt: list[Stapel], saat: str) -> list[Spalte]:
    """Die Pixelspalten eines Abschnitts mit ihrer Verschiebung.

    Eingaben: Stapel des Abschnitts, Saat (Kartenname und Band). Ausgabe: je Pixelspalte eine
    ``Spalte``. Beispiel: Stufe um eine Reihe in der Mitte → die Oberkante steigt über 2 K Pixel
    gleichmäßig um 16 Pixel, statt senkrecht zu springen.
    Sonderfall: An beiden Enden ist die Verschiebung 0 (``AUSLAUF``).
    """
    a0 = abschnitt[0].x * K
    oben = [s.oben * K for s in abschnitt for _ in range(K)]
    unten = [(s.unten + 1) * K for s in abschnitt for _ in range(K)]
    glatt_oben, glatt_unten = _gemittelt(oben), _gemittelt(unten)
    ergebnis = []
    for i, (o, u) in enumerate(zip(oben, unten, strict=False)):
        a = a0 + i
        auslauf = min(1.0, min(i, len(oben) - 1 - i) / AUSLAUF)
        wackel_o = (rauschen(saat + "o", a / WELLE, 0.5) - 0.5) * 2 * WACKELN_OBEN
        wackel_u = (rauschen(saat + "u", a / WELLE, 0.5) - 0.5) * 2 * WACKELN_UNTEN
        schub_o = round((glatt_oben[i] - o + wackel_o) * auslauf)
        schub_u = round((glatt_unten[i] - u + wackel_u) * auslauf)
        if (u + schub_u) - (o + schub_o) < MINDESTHOEHE:
            schub_o, schub_u = 0, 0
        ergebnis.append(Spalte(a, o, u, schub_o, schub_u))
    return ergebnis


def bahnspalten(baender: list[tuple[Stapel, ...]], saat: str) -> list[tuple[Spalte, bool, bool]]:
    """Alle Pixelspalten aller Bänder, je mit der Angabe, ob links bzw. rechts ein hartes Ende ist.

    Hart ist die erste bzw. letzte Pixelspalte eines Abschnitts: Dort zeichnet ``klippenbild``
    den Umriss, sonst nirgends (eine Schräge hat keinen senkrechten Strich).
    """
    alle = []
    for nummer, band in enumerate(baender):
        for teil in abschnitte(band):
            liste = spalten(teil, f"{saat}/{nummer}/{teil[0].x}")
            for i, sp in enumerate(liste):
                alle.append((sp, i == 0, i == len(liste) - 1))
    return alle


def _landquelle(zeilen: list[str] | None, a: int, y: int) -> tuple[int, int]:
    """Der Pixel, dessen Boden unter einem zurückweichenden Fuß durchscheint.

    Warum (Restbefund 2.12.2026, Canyonrand): Liegt unter dem Fuß Wasser, zeigten die frei
    werdenden Pixel kleine blaue Wasserstücke unter dem Fels. Dann gilt das nächste Landfeld neben
    dem Fuß in seiner Reihe (der Felsboden zwischen Wand und Fluss), bis ``LANDSUCHE`` Felder weit.
    Eingaben: Raster (oder None), Pixel im Feld unter dem Stapel. Ausgabe: Pixel der Quelle.
    Beispiel: Fuß über „~“, links daneben „f“ → derselbe Pixel im Feld links neben dem Fuß.
    """
    x, ry = a // K, y // K - 1
    if zeilen is None or not 0 <= ry + 1 < len(zeilen) or zeilen[ry + 1][x] != WASSER:
        return a, y
    for abstand in range(1, LANDSUCHE + 1):
        for nx in (x - abstand, x + abstand):
            if 0 <= nx < len(zeilen[ry]) and zeilen[ry][nx] not in GESPERRT:
                return nx * K + a % K, ry * K + y % K
    return a, y


def ziehe(
    schicht: Image.Image, maske: Image.Image, grund: Image.Image, liste: list, zeilen: list[str] | None = None
) -> None:
    """Die Wandschicht spaltenweise verschieben (ändert ``schicht`` und ``maske``).

    Das obere Stück (Kante) folgt der Oberkante, das untere (Fuß) dem Fuß; reicht die Wand weiter
    als vorher, füllt das Mittelstück die Lücke (``fuelle`` malt dort den Fels). Frei werdende
    Pixel im alten Bereich zeigen den Boden darüber bzw. darunter (aus ``grund``); unter dem Fuß
    nie Wasser (``_landquelle``, mit dem Raster ``zeilen``).
    """
    alt, alte_maske = schicht.copy(), maske.copy()
    px, wand, quelle, qwand, boden = schicht.load(), maske.load(), alt.load(), alte_maske.load(), grund.load()
    for sp, _, _ in liste:
        if not (sp.schub_oben or sp.schub_unten):
            continue
        a, laenge = sp.a, sp.unten - sp.oben
        for y in range(sp.oben, sp.unten):
            px[a, y], wand[a, y] = (0, 0, 0, 0), 0
        ziel_o, ziel_u = sp.oben + sp.schub_oben, sp.unten + sp.schub_unten
        for y in range(max(0, ziel_o), min(schicht.height, ziel_u)):
            if y - ziel_o < laenge // 2:
                q = y - sp.schub_oben
            elif ziel_u - y <= laenge - laenge // 2:
                q = y - sp.schub_unten
            else:
                q = sp.oben + laenge // 2
            px[a, y], wand[a, y] = quelle[a, q], qwand[a, q]
        # Frei gewordene Pixel: Boden aus dem Feld über bzw. unter dem Stapel (dort liegt kein Fels),
        # an der Feldgrenze gespiegelt: Der Rand des Nachbarfelds auf seiner fernen Seite (Grasfransen
        # eines Sandsaums, Canyonrand 2.12.2026) kommt so nicht an die Felskante.
        for y in range(sp.oben, min(ziel_o, sp.unten)):
            px[a, y] = boden[a, max(0, sp.oben - 1 - (y - sp.oben) % K)]
        for y in range(max(ziel_u, sp.oben), sp.unten):
            px[a, y] = boden[_landquelle(zeilen, a, min(grund.height - 1, sp.unten + (sp.unten - 1 - y) % K))]


def fuelle(schicht: Image.Image, maske: Image.Image, liste: list, fels: Image.Image, saat: str) -> None:
    """Den Körper der Wand mit dem Felsbild füllen (ändert ``schicht``).

    Körper: Wandpixel der Spalte von der Lichtkante unter der Oberkante bis über die Fußlinie. Das
    Felsbild läuft mit der Oberkante mit (Schichten folgen einer schrägen Wand) und ist je Band
    versetzt, damit zwei Wände nicht gleich aussehen.
    """
    px, wand, quelle = schicht.load(), maske.load(), fels.load()
    versatz = streuwert(saat) % BREITE
    for sp, _, _ in liste:
        a = sp.a
        von, bis = sp.oben + min(0, sp.schub_oben), sp.unten + max(0, sp.schub_unten)
        reihen = [y for y in range(max(0, von), min(schicht.height, bis)) if wand[a, y]]
        if not reihen:
            continue
        oben, unten = reihen[0], reihen[-1]
        for y in range(oben + LICHTKANTE, unten + 1 - FUSSLINIE):
            if wand[a, y]:
                px[a, y] = quelle[(a + versatz) % BREITE, (y - oben + versatz // 7) % HOEHE]


def fusslinien(maske: Image.Image, liste: list) -> dict[int, list[int]]:
    """Je Pixelspalte die unterste Wandzeile jedes Stapels (für den Schatten auf dem Boden)."""
    wand, linien = maske.load(), {}
    for sp, _, _ in liste:
        von, bis = sp.oben + min(0, sp.schub_oben), sp.unten + max(0, sp.schub_unten)
        reihen = [y for y in range(max(0, von), min(maske.height, bis)) if wand[sp.a, y]]
        if reihen:
            linien.setdefault(sp.a, []).append(reihen[-1])
    return linien
