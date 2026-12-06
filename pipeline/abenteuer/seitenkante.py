"""Sonderfälle der Seitenkante beim Zeichnen der Höhen (``klippenbild``, braucht kein Pillow).

Warum: Die Großkachel-Durchsicht vom 6.12.2026 fand zwei Stellen, an denen eine Seitenkante (eine
Spalte „#“, Regel 10.74) falsch aussah, weil ``klippe.klippenfeld`` sie anders liest, als man sie
sieht:

1. **Rückwandlücke** (Sternwarte, Felsnase (5, 0..2) und (34, 13..15)): Läuft die Spalte bis in eine
   quer laufende Rückwand hinauf, ist sie dort für ``klippenfeld`` Fläche oben. Die Wand hatte einen
   Spalt mit Plateauboden, wie eine Kluft im Fels. Hier läuft die Wand durch.
2. **Schräger Fuß** (Bahndamm Cedar–Riverton, Spalte 12, Reihen 1..9): Die Spalte endet eine Reihe
   über dem Boden, und die Wand des Damms beginnt schräg darunter im Nachbarfeld (12 → 13). Für
   ``klippe.hochseite`` ist das ein frei stehender Pfosten; gezeichnet wurde Wiese mit einem Klotz in
   den untersten drei Reihen, darüber stand eine unsichtbare Wand. Hier wird die Spalte als
   Seitenkante gezeichnet, die Hochfläche liegt auf der Seite, auf der die Wand am Fuß beginnt.

Rolle im Gesamtbild: ``klippenbild.wandfelder`` und ``klippenbild._seitenwaende`` fragen hier nach;
Raster und Kollision bleiben, wie sie sind.
"""

from pipeline.abenteuer.klippe import SPALTEN, WAND, vorhandene_fassung

Feld = tuple[int, int]
# Eine Seitenkante mit schrägem Fuß ist mindestens zwei Felder hoch; ein einzelnes Feld bleibt, wie es
# war (Summit City (26, 6): Ecke am Plateau, dort zeichnet ``_seitenwaende`` die Ecke unter der Wand).
MINDESTLAENGE = 2


def _wand(zeilen: list[str], x: int, y: int) -> bool:
    return 0 <= y < len(zeilen) and 0 <= x < len(zeilen[y]) and zeilen[y][x] == WAND


def rueckwandluecken(zeilen: list[str], felder: dict, hat) -> dict[Feld, tuple[int, int]]:
    """Wandfelder in einer quer laufenden Rückwand, die ``klippenfeld`` als Fläche liest (Fall 1).

    Eingaben: Raster, schon gefundene Wandfelder (Feld → Kachel), ``hat`` des Kachelsatzes.
    Ausgabe: weitere Wandfelder; liegt links und rechts Wand derselben Rolle, läuft sie durch
    (mittlere Spalte der Fassung des linken Nachbarn). Beispiel: Felsnase (5, 0) → (15, 44).
    """
    luecken = {}
    for y, zeile in enumerate(zeilen):
        for x in range(1, len(zeile) - 1):
            links, rechts = felder.get((x - 1, y)), felder.get((x + 1, y))
            if zeile[x] != WAND or (x, y) in felder or not links or not rechts or links[1] != rechts[1]:
                continue
            spalten = next((s for s in SPALTEN.values() if links[0] in s), SPALTEN["erde"])
            luecken[(x, y)] = vorhandene_fassung((spalten[1], links[1]), hat)
    return luecken


def schraege_seitenkanten(zeilen: list[str]) -> dict[Feld, str]:
    """Felder einzelner Spalten „#“ mit schrägem Fuß (Fall 2) → Seite der Hochfläche.

    Eine Spalte ist hier eine senkrechte Folge von Wandfeldern ohne Wand links und rechts. Unter
    ihrem untersten Feld liegt Boden, schräg darunter genau auf einer Seite Wand: Dort beginnt das
    Band, dort liegt die Hochfläche („links“ oder „rechts“ wie ``klippe.hochseite``).
    Beispiel: Bahndamm, Spalte 12, Reihen 1..9 über (12, 10) Wiese und (13, 10) Wand → „rechts“.
    Sonderfälle: Liegt schräg unten auf beiden Seiten oder keiner Seite Wand, bleibt es ein Pfosten;
    Spalten aus einem Feld bleiben (``MINDESTLAENGE``).
    """
    ergebnis: dict[Feld, str] = {}
    for x in range(1, max(map(len, zeilen), default=0) - 1):
        lauf: list[Feld] = []
        for y in range(len(zeilen) + 1):
            einzeln = _wand(zeilen, x, y) and not _wand(zeilen, x - 1, y) and not _wand(zeilen, x + 1, y)
            if einzeln:
                lauf.append((x, y))
                continue
            links, rechts = _wand(zeilen, x - 1, y), _wand(zeilen, x + 1, y)
            if len(lauf) >= MINDESTLAENGE and y < len(zeilen) and not _wand(zeilen, x, y) and links != rechts:
                ergebnis.update(dict.fromkeys(lauf, "links" if links else "rechts"))
            lauf = []
    return ergebnis
