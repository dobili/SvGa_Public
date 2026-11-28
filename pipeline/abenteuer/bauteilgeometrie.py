"""Geometrie der Bauteilrahmen: Zellen, Ränder, Nachbarschaft, Ellipsen, Rechteck minus Rechteck.

Warum: Die Regeln der Bauteile (bauteilregeln.py, KARTENREGELN 10.95) und die Teilbereiche mit
eigener Tiefe (bauteiltiefe.py) rechnen mit denselben Rahmen [x0, y0, x1, y1] in Bildpixeln (Ende
ausschließlich) und denselben Sperrzellen (ZP × ZP Pixel). Ausgelagert, damit jede Datei unter 400
Zeilen bleibt.
"""

from __future__ import annotations

from pipeline.abenteuer.kollisionfein import ZP, K

Zelle = tuple[int, int]
Rahmen = list[int]
NAEHE = ZP  # Teile berühren sich, wenn sie höchstens eine Zelle auseinander liegen
DECKEND = 200  # Alpha, ab dem ein Pixel deckt (wie bauteilausgabe.pixelklassen)
MINDESTENS_DECKEND = ZP * ZP // 4  # so viele deckende Pixel braucht eine Zelle, um sperren zu dürfen


def zellen(rahmen: Rahmen) -> set[Zelle]:
    """Die Zellen, deren Mitte im Rahmen [x0, y0, x1, y1) liegt. Beispiel: [0, 0, 8, 4] → {(0,0), (1,0)}."""
    x0, y0, x1, y1 = rahmen
    return {
        (x, y)
        for y in range(y0 // ZP, -(-y1 // ZP))
        for x in range(x0 // ZP, -(-x1 // ZP))
        if x0 <= x * ZP + ZP / 2 < x1 and y0 <= y * ZP + ZP / 2 < y1
    }


def ellipsenzellen(rahmen: Rahmen) -> set[Zelle]:
    """Die Zellen, deren Mitte in der Ellipse im Rahmen liegt (runde Becken, Sitzinseln).

    Beispiel: [0, 0, 16, 16] → die vier Eckzellen fehlen, die zwölf übrigen gehören dazu.
    """
    x0, y0, x1, y1 = rahmen
    mx, my, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    if rx <= 0 or ry <= 0:
        return set()
    return {
        (x, y)
        for x, y in zellen(rahmen)
        if ((x * ZP + ZP / 2 - mx) / rx) ** 2 + ((y * ZP + ZP / 2 - my) / ry) ** 2 <= 1
    }


def unten(rahmen: Rahmen, hoehe: int) -> Rahmen:
    """Der Streifen der Höhe ``hoehe`` am unteren Rand (mindestens eine Zelle, nie höher als der Rahmen)."""
    x0, y0, x1, y1 = rahmen
    return [x0, max(y0, y1 - max(hoehe, ZP)), x1, y1]


def rand(rahmen: Rahmen, seite: str) -> Rahmen:
    """Der Rand (eine Zelle breit) auf einer Seite. Beispiel: links von [8,0,40,16] → [8,0,12,16]."""
    x0, y0, x1, y1 = rahmen
    return {
        "links": [x0, y0, x0 + ZP, y1],
        "rechts": [x1 - ZP, y0, x1, y1],
        "oben": [x0, y0, x1, y0 + ZP],
        "unten": [x0, y1 - ZP, x1, y1],
    }[seite]


def beruehrt(a: Rahmen, b: Rahmen, abstand: int = NAEHE) -> bool:
    """Ob zwei Rahmen sich überlappen oder höchstens ``abstand`` Pixel auseinander liegen."""
    return a[0] - abstand < b[2] and b[0] - abstand < a[2] and a[1] - abstand < b[3] and b[1] - abstand < a[3]


def innen(a: Rahmen, b: Rahmen) -> bool:
    """Ob a ganz in b liegt (dann ist a kein Nachbar von b, etwa ein Absatz, der die Treppe enthält)."""
    return b[0] <= a[0] and b[1] <= a[1] and a[2] <= b[2] and a[3] <= b[3]


def liegt_an(a: Rahmen, b: Rahmen, seite: str) -> bool:
    """Ob b auf dieser Seite von a anschließt (berührt, außen davor, mit Überlappung längs der Kante).

    Beispiel: Absatz [112,324,272,352], Treppe [98,324,112,362] → links ja, unten nein.
    """
    if not beruehrt(a, b) or innen(b, a) or innen(a, b):
        return False
    return {
        "links": b[0] < a[0] and b[2] <= a[0] + NAEHE,
        "rechts": b[2] > a[2] and b[0] >= a[2] - NAEHE,
        "oben": b[1] < a[1] and b[3] <= a[1] + NAEHE,
        "unten": b[3] > a[3] and b[1] >= a[3] - NAEHE,
    }[seite]


def abziehen(r: Rahmen, weg: Rahmen) -> list[Rahmen]:
    """Ein Rahmen minus ein zweiter: bis zu vier Teile (oben, unten, links, rechts), wie
    ``abziehen`` in app/src/abenteuer/oberwelt/teilbereiche.ts.

    Beispiel: [0, 0, 10, 10] minus [2, 2, 8, 8] → [0,0,10,2], [0,8,10,10], [0,2,2,8], [8,2,10,8].
    """
    x0, y0, x1, y1 = r
    wx0, wy0, wx1, wy1 = weg
    if wx0 >= x1 or wx1 <= x0 or wy0 >= y1 or wy1 <= y0:
        return [list(r)]
    teile = []
    if y0 < wy0:
        teile.append([x0, y0, x1, wy0])
    if wy1 < y1:
        teile.append([x0, wy1, x1, y1])
    oben, unten_ = max(y0, wy0), min(y1, wy1)
    if x0 < wx0:
        teile.append([x0, oben, wx0, unten_])
    if wx1 < x1:
        teile.append([wx1, oben, x1, unten_])
    return teile


def spannen(a: Rahmen, b: Rahmen) -> bool:
    """Ob sich zwei Rahmen waagerecht überlappen (gemeinsame Spalten)."""
    return a[0] < b[2] and b[0] < a[2]


def traegt(wand: Rahmen, dach: Rahmen) -> bool:
    """Ob ein Dach auf dieser Wand sitzt: gemeinsame Spalten, beginnt auf ihrer Höhe oder darüber und
    reicht bis höchstens eine Kachel über ihre Oberkante (Körper, bauteilregeln.koerper).

    Beispiel Schule: Dach [8,2,376,200] auf Wand [8,196,376,330] → ja; ein Vordach daneben → nein.
    """
    return spannen(wand, dach) and dach[1] <= wand[1] and dach[3] >= wand[1] - K


def deckende_zellen(alpha: bytes, breite: int, hoehe: int) -> set[Zelle]:
    """Die Zellen, in denen mindestens MINDESTENS_DECKEND Pixel decken (Alpha über DECKEND).

    Warum: Grundsatz des Autors (28.11.2026): „Ich bin kein Freund von unsichtbaren Wänden.“ Was im
    Bild durchsichtig oder halb durchsichtig ist (Schatten), sperrt nicht.
    Beispiel: 8 × 4 Pixel, links deckend, rechts durchsichtig → {(0, 0)}.
    """
    eins = bytes(1 if a > DECKEND else 0 for a in range(256))  # je Pixel 1, wenn er deckt
    deckt = bytes(alpha).translate(eins)
    zahl: dict[Zelle, int] = {}
    for y in range(hoehe):
        reihe = deckt[y * breite : (y + 1) * breite]
        for x in range(0, breite, ZP):
            if n := sum(reihe[x : x + ZP]):
                z = (x // ZP, y // ZP)
                zahl[z] = zahl.get(z, 0) + n
    return {z for z, n in zahl.items() if n >= MINDESTENS_DECKEND}
