"""Zeichenanweisungen der Ortszeichen im Reisefenster: je Stadt ihr Wahrzeichen aus dem Spiel.

Warum: Rückmeldung des Autors (28.12.2026): Alle Ziele zeigten denselben Wegweiser, das „macht keinen
Sinn“. Der Name jeder Funktion ist die Kennung des Orts in ``orte.json``; eine Stadt ohne Zeichen
bekommt in der App den Wegweiser (``pipeline/tests/test_menuesymbole_orte.py`` meldet sie).
Regeln stehen in ``menuesymbole.py``. Abhängigkeiten: Pillow, menuesymbolbilder.py.
"""

from collections.abc import Callable

from pipeline.abenteuer.menuesymbolbilder import (
    BLATT,
    BRAUN,
    CREME,
    GLANZ,
    GOLD,
    GRAU,
    GRUEN,
    HIMMEL,
    HOLZ,
    LINIE,
    NAVY,
    PAPIER,
    ROSA,
    ROT,
    STAHL,
    TIEF,
    Stift,
    strecke,
)


def mapleFalls(d: Stift) -> None:  # noqa: N802 (Kennung des Orts)
    """Ahornblatt."""
    rechts = [(16, 2), (19, 8), (23, 6), (22, 13), (28, 10), (27, 14), (30, 16), (23, 21), (24, 24), (16, 23)]
    d.polygon(rechts + [(31 - x, y) for x, y in reversed(rechts)], fill=ROT)
    strecke(d, [(15, 7), (15, 22)], ROSA, 2)
    for sx in (0, 1):
        d.line([(abs(31 * sx - x), y) for x, y in ((16, 20), (24, 14))], fill=ROSA)
    d.rectangle((15, 23, 16, 29), fill=BRAUN)


def cedarCreek(d: Stift) -> None:  # noqa: N802
    """Zeder am Bach."""
    d.rectangle((14, 21, 17, 26), fill=BRAUN)
    for spitze, unten, breite in ((2, 10, 5), (7, 16, 8), (12, 22, 11)):
        d.polygon([(15, spitze), (16, spitze), (16 + breite, unten), (15 - breite, unten)], fill=GRUEN)
        d.line((14, spitze + 2, 16 - breite, unten - 1), fill=BLATT)
    d.polygon([(2, 27), (10, 25), (20, 27), (29, 25), (29, 29), (2, 29)], fill=HIMMEL)
    d.line((6, 28, 12, 28), fill=CREME)
    d.line((19, 28, 25, 28), fill=CREME)


def riverton(d: Stift) -> None:
    """Pavillon im Park."""
    d.polygon([(15, 3), (16, 3), (28, 12), (3, 12)], fill=ROT)
    d.line((14, 5, 6, 11), fill=ROSA)
    d.rectangle((15, 1, 16, 3), fill=GOLD)
    d.rectangle((5, 13, 26, 14), fill=PAPIER)
    for x in (6, 12, 18, 24):
        d.rectangle((x, 15, x + 1, 24), fill=CREME)
    d.rectangle((6, 20, 25, 20), fill=HOLZ)
    d.rectangle((4, 25, 27, 26), fill=PAPIER)
    d.rectangle((2, 27, 29, 29), fill=GRUEN)


def lockport(d: Stift) -> None:
    """Schleusentor im Kanal."""
    for x in (2, 25):
        d.rectangle((x, 6, x + 4, 29), fill=GRAU)
        d.line((x, 6, x + 4, 6), fill=STAHL)
        for y in (12, 18, 24):
            d.line((x, y, x + 4, y), fill=LINIE)
    for x in (7, 16):
        d.rectangle((x, 9, x + 8, 22), fill=HOLZ)
        strecke(d, [(x + 1, 21), (x + 7, 10)] if x == 7 else [(x + 1, 10), (x + 7, 21)], BRAUN, 2)
    d.line((15, 9, 15, 22), fill=LINIE)
    d.rectangle((7, 7, 24, 8), fill=BRAUN)
    d.rectangle((7, 23, 24, 29), fill=NAVY)
    d.line((7, 23, 24, 23), fill=HIMMEL)
    d.line((10, 26, 15, 26), fill=HIMMEL)
    d.line((18, 28, 22, 28), fill=HIMMEL)


def ironwood(d: Stift) -> None:
    """Stahlwerk mit rauchenden Schloten."""
    for x, y in ((6, 9), (14, 6)):
        d.rectangle((x, y, x + 4, 20), fill=ROT)
        d.line((x, y, x, 20), fill=ROSA)
        d.rectangle((x, y + 3, x + 4, y + 4), fill=CREME)
        d.ellipse((x + 2, y - 6, x + 8, y - 1), fill=STAHL)
    d.polygon([(3, 19), (20, 19), (20, 16), (24, 19), (24, 16), (28, 19), (28, 28), (3, 28)], fill=GRAU)
    d.line((3, 19, 20, 19), fill=STAHL)
    for x in (6, 12, 18):
        d.rectangle((x, 22, x + 3, 25), fill=GOLD)
        d.line((x, 22, x + 3, 22), fill=GLANZ)
    d.rectangle((24, 23, 26, 28), fill=LINIE)


def siliconBay(d: Stift) -> None:  # noqa: N802
    """Mikrochip."""
    for i in (9, 14, 19):
        d.rectangle((i, 2, i + 2, 29), fill=GOLD)
        d.rectangle((2, i, 29, i + 2), fill=GOLD)
    d.rectangle((6, 6, 25, 25), fill=NAVY)
    d.line((6, 6, 25, 6), fill=HIMMEL)
    d.line((6, 6, 6, 25), fill=HIMMEL)
    d.rectangle((11, 11, 20, 20), fill=HIMMEL)
    d.rectangle((13, 13, 18, 18), fill=CREME)


def portDelacroix(d: Stift) -> None:  # noqa: N802
    """Trompete des Musikhauses."""
    d.rectangle((3, 11, 5, 15), fill=GOLD)
    d.rectangle((5, 12, 20, 14), fill=GOLD)
    d.line((5, 12, 20, 12), fill=GLANZ)
    d.polygon([(19, 11), (28, 5), (28, 21), (19, 15)], fill=GOLD)
    d.line((20, 11, 27, 6), fill=GLANZ)
    d.rectangle((27, 5, 29, 21), fill=GLANZ)
    d.rectangle((8, 14, 20, 22), outline=GOLD, width=2)
    for x in (10, 14, 18):
        d.rectangle((x, 7, x + 1, 20), fill=TIEF)
        d.rectangle((x - 1, 6, x + 2, 7), fill=CREME)


def desertSprings(d: Stift) -> None:  # noqa: N802
    """Kaktus im Sand."""
    d.ellipse((21, 2, 28, 9), fill=GOLD)
    d.rounded_rectangle((13, 4, 18, 26), radius=2, fill=GRUEN)
    d.rounded_rectangle((6, 10, 9, 18), radius=1, fill=GRUEN)
    d.rectangle((8, 16, 13, 18), fill=GRUEN)
    d.rounded_rectangle((22, 12, 25, 20), radius=1, fill=GRUEN)
    d.rectangle((18, 18, 23, 20), fill=GRUEN)
    for a in ((15, 6, 15, 24), (7, 11, 7, 16), (23, 13, 23, 18)):
        d.line(a, fill=BLATT)
    d.rectangle((3, 26, 28, 29), fill=HOLZ)
    d.line((3, 26, 28, 26), fill=GLANZ)


def summitCity(d: Stift) -> None:  # noqa: N802
    """Verschneiter Gipfel mit kleinerem Nachbarn."""
    d.polygon([(22, 11), (30, 28), (13, 28)], fill=NAVY)
    d.polygon([(22, 11), (25, 17), (22, 16), (20, 17)], fill=CREME)
    d.polygon([(12, 3), (24, 28), (1, 28)], fill=GRAU)
    d.polygon([(12, 3), (24, 28), (14, 28)], fill=NAVY)
    d.polygon([(12, 3), (17, 14), (14, 12), (12, 15), (10, 12), (7, 14)], fill=CREME)
    d.line((12, 4, 16, 12), fill=STAHL)


def crossroads(d: Stift) -> None:
    """Straßenkreuzung im Grünen."""
    d.rectangle((3, 3, 28, 28), fill=GRUEN)
    d.line((3, 3, 28, 3), fill=BLATT)
    d.rectangle((11, 3, 20, 28), fill=GRAU)
    d.rectangle((3, 11, 28, 20), fill=GRAU)
    for i in (4, 8, 22, 26):
        d.rectangle((15, i, 16, i + 1), fill=GLANZ)
        d.rectangle((i, 15, i + 1, 16), fill=GLANZ)


def pinewoodCamp(d: Stift) -> None:  # noqa: N802
    """Zelt vor einer Kiefer."""
    d.rectangle((23, 18, 24, 27), fill=BRAUN)
    for spitze, unten, breite in ((2, 10, 3), (6, 15, 5), (11, 20, 6)):
        d.polygon([(23, spitze), (24, spitze), (24 + breite, unten), (23 - breite, unten)], fill=GRUEN)
    d.polygon([(12, 9), (23, 27), (2, 27)], fill=GOLD)
    d.line((12, 9, 3, 26), fill=GLANZ)
    d.polygon([(12, 14), (17, 27), (8, 27)], fill=BRAUN)
    d.polygon([(12, 14), (12, 27), (8, 27)], fill=LINIE)
    d.rectangle((2, 28, 29, 29), fill=GRUEN)


def ghostTown(d: Stift) -> None:  # noqa: N802
    """Saloon mit Schwingtür."""
    d.rectangle((6, 3, 25, 11), fill=HOLZ)
    d.rectangle((9, 5, 22, 8), fill=CREME)
    d.line((11, 7, 20, 7), fill=BRAUN)
    d.rectangle((3, 12, 28, 14), fill=BRAUN)
    d.rectangle((5, 15, 26, 27), fill=HOLZ)
    for y in (18, 21, 24):
        d.line((5, y, 26, y), fill=BRAUN)
    for x in (3, 27):
        d.rectangle((x, 15, x + 1, 27), fill=BRAUN)
    d.rectangle((12, 16, 19, 27), fill=LINIE)
    d.rectangle((12, 18, 14, 24), fill=GLANZ)
    d.rectangle((17, 18, 19, 24), fill=GLANZ)
    d.rectangle((2, 28, 29, 29), fill=PAPIER)


def capitalArena(d: Stift) -> None:  # noqa: N802
    """Halle mit Säulen, Treppe und Fahne."""
    d.rectangle((15, 2, 15, 8), fill=GRAU)
    d.polygon([(16, 2), (22, 4), (16, 6)], fill=ROT)
    d.polygon([(15, 7), (16, 7), (28, 13), (3, 13)], fill=PAPIER)
    d.line((14, 8, 5, 12), fill=CREME)
    d.rectangle((4, 14, 27, 15), fill=GOLD)
    d.rectangle((6, 16, 25, 24), fill=NAVY)
    for x in (6, 11, 18, 23):
        d.rectangle((x, 16, x + 2, 24), fill=CREME)
        d.line((x + 2, 16, x + 2, 24), fill=PAPIER)
    d.rectangle((4, 25, 27, 26), fill=PAPIER)
    d.rectangle((2, 27, 29, 29), fill=STAHL)


ORTSZEICHEN: tuple[Callable[[Stift], None], ...] = (
    *(mapleFalls, cedarCreek, riverton, lockport, ironwood, siliconBay, portDelacroix),
    *(desertSprings, summitCity, crossroads, pinewoodCamp, ghostTown, capitalArena),
)
