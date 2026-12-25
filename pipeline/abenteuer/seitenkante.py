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

from pipeline.abenteuer.klippe import REIHE_KANTE, SPALTEN, WAND, vorhandene_fassung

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
    Sonderfall: Beginnt die Wand in dieser Spalte eine Reihe tiefer, bleibt das Feld Hochfläche; sonst läge
    eine zweite Kante lose über der ersten (Summit City (5, 1), 25.12.2026).
    """
    luecken = {}
    for y, zeile in enumerate(zeilen):
        for x in range(1, len(zeile) - 1):
            links, rechts = felder.get((x - 1, y)), felder.get((x + 1, y))
            if zeile[x] != WAND or (x, y) in felder or not links or not rechts or links[1] != rechts[1]:
                continue
            unten = felder.get((x, y + 1))
            if links[1] == REIHE_KANTE and unten and unten[1] == REIHE_KANTE:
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


def bis_zum_plateau(zeilen: list[str], x: int, y: int, hoch: str) -> list[Feld]:
    """Felder über (x, y), an denen die Seitenkante neben einer oberen Felswand weiterläuft.

    Warum: Regel des Autors (13.12.2026, Foto 19, Canyonpfad bei (129, 4)): Die Seitenkante läuft
    durchgehend von der unteren Felswand bis oben auf das Plateau über der oberen Felswand. Bisher
    endete der Streifen am Fuß der oberen Wand; daneben sah die Hochfläche ebenerdig aus.
    Regel: Über dem obersten Streifenfeld bleibt die Spalte Wand (Hochfläche) und auf der tiefen Seite
    steht eine Felswand von Süden (Fuß, Wand, Kante); so weit läuft der Streifen hinauf.
    Beispiel: Spalte 129, Streifen ab Reihe 4, rechts davon Wand in den Reihen 1 bis 3 → (129, 3),
    (129, 2), (129, 1).
    """
    from pipeline.abenteuer.klippenrolle import rolle

    tief = x + 1 if hoch == "links" else x - 1
    felder = []
    zeile = y - 1
    while _wand(zeilen, x, zeile) and _wand(zeilen, tief, zeile) and rolle(zeilen, tief, zeile) in WANDROLLEN:
        felder.append((x, zeile))
        zeile -= 1
    return felder


# Rollen einer Felswand von Süden (klippenrolle.rolle), neben denen die Seitenkante weiterläuft.
WANDROLLEN = frozenset({"kante", "wand", "fuss"})
