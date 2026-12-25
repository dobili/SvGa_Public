"""Hinterkante dicker Felsblöcke als schräge Linie statt Kacheltreppe (braucht Pillow).

Warum: Restbefund des Autors (2.12.2026, Diner-Riegel an der Wüstenstraße, Felsbogen): Bei dicken
Felsblöcken, deren Hochfläche mehrere Reihen tief ist, läuft die Vorderwand seit ``felsbahn`` schräg,
die Hinterkante der Hochfläche aber sprang noch je Spalte um eine Kachel, jede Stufe mit einem
dunklen senkrechten Strich (Randkachel links oder rechts). Für das Auge ist das eine Treppe aus
Kacheln, kein gewachsener Fels.

Wie: Je zusammenhängendem Lauf von Spalten mit Hinterkante (Feld der Hochfläche, darüber Boden)
wird die Kantenlinie über ``felsbahn.GLAETTUNG`` Pixel gemittelt und leicht verwackelt, an den Enden
des Laufs (echte Ecken des Blocks) läuft die Verschiebung aus. Jede Pixelspalte des Kantenstreifens
(Feld darüber und Randfeld) wird um die Differenz verschoben; was oben oder unten frei wird, zeigt
den Boden darüber bzw. die Hochfläche darunter, an der Streifengrenze gespiegelt. In Feldern mit
Seitenrand (Stufe) kommen die äußeren Pixelspalten aus der Feldmitte, so verschwindet der Strich.

Rolle im Gesamtbild: ``klippenbild.veredle`` ruft ``glaette`` für gewachsenen Fels als Erstes auf,
vor der Wandschicht, die den Boden über der Kante aus ``grund`` liest. Raster und Kollision bleiben.
"""

from PIL import Image

from pipeline.abenteuer.felsbahn import AUSLAUF, GLAETTUNG, WEICH_REIHEN, WELLE
from pipeline.abenteuer.kartenbau import K
from pipeline.abenteuer.klippe import REIHE_OBEN, REIHE_RAND, klippenfeld
from pipeline.abenteuer.klippenfels import rauschen
from pipeline.abenteuer.klippenrolle import WAND

# Auf und Ab der Hinterkante in Pixeln (ruhiger als die Vorderwand).
WACKELN = 2
# So viele Pixel am linken und rechten Rand eines Stufenfelds tragen den Seitenrand der Kachel.
SEITENRAND = 3
# Ab dieser Verschiebung verlässt die Kantenlinie ihr Randfeld nach unten (sie liegt in Zeile 7 von 16).
STREIFENRAND = 7


def dachfelder(zeilen: list[str], gras: set[str], hoehe: int) -> set[tuple[int, int]]:
    """Felder der Hochfläche (obere Fläche und Rand) im Inneren der Karte."""
    felder = set()
    for y in range(1, len(zeilen) - 1):
        for x in range(1, len(zeilen[0]) - 1):
            if zeilen[y][x] != WAND:
                continue
            feld = klippenfeld(zeilen, x, y, gras, hoehe)
            if feld is not None and feld[1] in (REIHE_OBEN, REIHE_RAND):
                felder.add((x, y))
    return felder


def kantenlaeufe(dach: set[tuple[int, int]], zeilen: list[str]) -> list[list[tuple[int, int]]]:
    """Läufe benachbarter Spalten mit Hinterkante: je Spalte das Feld (x, y) mit Boden darüber.

    Ein Lauf bricht, wo die Kante um mehr als ``WEICH_REIHEN`` Reihen springt oder eine Spalte keine
    Kante hat. Beispiel: Diner-Riegel, Kante in den Reihen 22, 21, 20, 21, 22 → ein Lauf.
    Sonderfall: Hat eine Spalte zwei Kanten (zwei Blöcke übereinander), gilt jede für sich.
    """
    kanten = sorted((x, y) for x, y in dach if zeilen[y - 1][x] != WAND)
    laeufe: list[list[tuple[int, int]]] = []
    offen: list[list[tuple[int, int]]] = []
    for x, y in kanten:
        lauf = next((lf for lf in offen if lf[-1][0] == x - 1 and abs(lf[-1][1] - y) <= WEICH_REIHEN), None)
        if lauf is None:
            lauf = []
            laeufe.append(lauf)
        lauf.append((x, y))
        offen = [lf for lf in laeufe if lf[-1][0] >= x - 1]
    return [lf for lf in laeufe if len(lf) > 1]


def _linie(lauf: list[tuple[int, int]], saat: str) -> list[int]:
    """Verschiebung je Pixelspalte des Laufs: gemittelte, verwackelte Kante minus Kachelkante."""
    roh = [y * K for _, y in lauf for _ in range(K)]
    n, breite = len(roh), 2 * GLAETTUNG + 1
    summe = [0]
    for i in range(-GLAETTUNG, n + GLAETTUNG):
        summe.append(summe[-1] + roh[min(n - 1, max(0, i))])
    schub = []
    for i in range(n):
        a = lauf[0][0] * K + i
        auslauf = min(1.0, min(i, n - 1 - i) / AUSLAUF)
        wackel = (rauschen(saat, a / WELLE, 1.5) - 0.5) * 2 * WACKELN
        schub.append(round(((summe[i + breite] - summe[i]) / breite - roh[i] + wackel) * auslauf))
    return schub


def _quelle_a(a: int, stufe: bool) -> int:
    """Pixelspalte, aus der eine Spalte ihr Bild holt: in Stufenfeldern ohne Seitenrand."""
    lage = a % K
    if not stufe or SEITENRAND <= lage < K - SEITENRAND:
        return a
    return a - lage + K // 2 + (lage % SEITENRAND) - 1


def glaette(grund: Image.Image, zeilen: list[str], gras: set[str], hoehe: int, saat: str) -> None:
    """Die Hinterkanten aller dicken Blöcke glätten (ändert ``grund``, siehe Dateikopf).

    Beispiel: Diner-Riegel rechts unten → die Hochfläche endet hinten in einer welligen Schräge.
    Sonderfall: Blöcke ohne Stufe in der Hinterkante bleiben fast gleich (nur leichtes Wackeln).
    """
    dach = dachfelder(zeilen, gras, hoehe)
    alt = grund.copy()
    px, quelle = grund.load(), alt.load()
    for nummer, lauf in enumerate(kantenlaeufe(dach, zeilen)):
        schub = _linie(lauf, f"{saat}/decke/{nummer}")
        for i, d in enumerate(schub):
            x, y = lauf[i // K]
            nachbarn = [lauf[j][1] for j in (i // K - 1, i // K + 1) if 0 <= j < len(lauf)]
            a = x * K + i % K
            sa = _quelle_a(a, any(n != y for n in nachbarn))
            # An einer Stufe von zwei Reihen liegt die schräge Linie außerhalb des Streifens; darin blieben
            # ihr Spiegelbild und der Seitenrand des Felds darunter als lose Striche stehen (Canyonpfad,
            # 25.12.2026). Dort reicht der Streifen in Richtung der Verschiebung ein Feld weiter, nach oben
            # nur über demselben Boden (sonst wanderte am Diner die Straße mit).
            weit = any(abs(n - y) > 1 for n in nachbarn) or abs(d) > STREIFENRAND
            hoch = weit and d < 0 and y > 1 and zeilen[y - 2][x] == zeilen[y - 1][x]
            tiefer = weit and d > 0 and y + 1 < len(zeilen) and zeilen[y + 1][x] == WAND
            oben, unten = (y - 1 - hoch) * K, (y + 1 + tiefer) * K
            # Wandert die Linie nach oben, rückt von unten Fels nach, nicht das Spiegelbild der Linie.
            fels = weit and d < 0 and y + 1 < len(zeilen) and zeilen[y + 1][x] == WAND
            quellende = unten + fels * K
            for b in range(oben, unten):
                px[a, b] = quelle[sa, _gespiegelt(b - d, oben, quellende)]


def _gespiegelt(b: int, oben: int, unten: int) -> int:
    """Zeile ``b`` an den Grenzen des Streifens [oben, unten) gespiegelt und begrenzt."""
    if b < oben:
        b = 2 * oben - 1 - b
    elif b >= unten:
        b = 2 * unten - 1 - b
    return min(max(b, oben), unten - 1)
