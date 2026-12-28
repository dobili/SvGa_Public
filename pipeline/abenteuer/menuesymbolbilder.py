"""Zeichenanweisungen der Menüsymbole auf 32 × 32 Punkten (menuesymbole.py setzt sie zum Bogen).

Je Symbol eine Funktion; ihr Name ist der Name in der App (ui/Symbol.tsx). Regeln und Anlass stehen in
``menuesymbole.py``. Abhängigkeiten: Pillow.
"""

from PIL import ImageDraw

LINIE = "#16253d"
NAVY = "#2b4a78"
HIMMEL = "#5f8cc4"
CREME = "#f5f0e6"
PAPIER = "#d8cfba"
GOLD = "#c9a227"
GLANZ = "#edd270"
TIEF = "#8a6a10"
ROT = "#a8473d"
ROSA = "#d6776a"
GRUEN = "#4a7d3a"
BLATT = "#7db061"
BRAUN = "#7a4a2a"
HOLZ = "#b07a45"
GRAU = "#7f8a9c"
STAHL = "#c3cad6"

Stift = ImageDraw.ImageDraw
Punkte = list[tuple[int, int]]


def strecke(d: Stift, punkte: Punkte, farbe: str, dicke: int = 2) -> None:
    """Ein Linienzug mit eckigen Enden."""
    d.line(punkte, fill=farbe, width=dicke)


def menue(d: Stift) -> None:
    for y in (7, 14, 21):
        d.rectangle((5, y, 26, y + 3), fill=NAVY)
        d.line((5, y, 26, y), fill=HIMMEL)


def tagebuch(d: Stift) -> None:
    d.polygon([(2, 8), (15, 11), (15, 27), (2, 24)], fill=ROT)
    d.polygon([(29, 8), (16, 11), (16, 27), (29, 24)], fill=ROT)
    d.polygon([(4, 5), (15, 8), (15, 24), (4, 21)], fill=CREME)
    d.polygon([(27, 5), (16, 8), (16, 24), (27, 21)], fill=CREME)
    d.line((15, 9, 15, 25), fill=PAPIER)
    d.line((16, 9, 16, 25), fill=GRAU)
    for y in (10, 13, 16):
        d.line((6, y - 1, 12, y + 1), fill=GRAU)
        d.line((19, y + 1, 25, y - 1), fill=GRAU)
    d.polygon([(21, 6), (24, 5), (24, 14), (22, 12), (21, 14)], fill=GOLD)


def springer(d: Stift) -> None:
    d.polygon(
        [(9, 24), (10, 19), (14, 15), (8, 17), (5, 15), (6, 11), (11, 7), (13, 3), (15, 6), (21, 8)]
        + [(25, 14), (25, 24)],
        fill=NAVY,
    )
    d.line((16, 7, 21, 10), fill=HIMMEL)
    d.line((21, 10, 23, 15), fill=HIMMEL)
    d.line((23, 15, 23, 22), fill=HIMMEL)
    d.rectangle((11, 10, 12, 11), fill=CREME)
    d.rectangle((7, 25, 26, 28), fill=NAVY)
    d.line((7, 25, 26, 25), fill=HIMMEL)


def fahrkarte(d: Stift) -> None:
    d.rectangle((2, 8, 29, 23), fill=GOLD)
    d.line((2, 8, 29, 8), fill=GLANZ)
    d.line((2, 23, 29, 23), fill=TIEF)
    for x, y in ((2, 14), (29, 14)):
        d.rectangle((min(x, x - 1), y, max(x, x + 1), y + 3), fill=(0, 0, 0, 0))
    for y in range(9, 23, 3):
        d.point((21, y), fill=TIEF)
        d.point((21, y + 1), fill=TIEF)
    d.rectangle((6, 11, 18, 18), fill=CREME)
    d.rectangle((7, 12, 11, 14), fill=NAVY)
    d.rectangle((13, 12, 17, 14), fill=NAVY)
    d.line((6, 16, 18, 16), fill=ROT)
    d.rectangle((8, 19, 9, 20), fill=LINIE)
    d.rectangle((15, 19, 16, 20), fill=LINIE)
    d.line((24, 12, 26, 12), fill=LINIE)
    d.line((24, 15, 26, 15), fill=LINIE)
    d.line((24, 18, 26, 18), fill=LINIE)


def rad(d: Stift) -> None:
    for x in (2, 18):
        d.ellipse((x, 14, x + 11, 25), outline=GRAU, width=2)
        d.point((x + 5, 19), fill=GRAU)
        d.point((x + 6, 20), fill=GRAU)
    strecke(d, [(8, 20), (12, 11), (20, 11), (15, 20), (8, 20)], ROT)
    strecke(d, [(12, 11), (15, 20)], ROT)
    strecke(d, [(24, 20), (20, 8)], ROT)
    d.rectangle((9, 8, 14, 9), fill=LINIE)
    d.line((12, 9, 12, 11), fill=LINIE)
    d.rectangle((19, 6, 24, 7), fill=LINIE)
    d.rectangle((14, 19, 16, 21), fill=GOLD)


def weiter(d: Stift) -> None:
    d.polygon([(9, 4), (26, 16), (9, 28)], fill=GRUEN)
    d.line((9, 4, 26, 16), fill=BLATT, width=2)
    d.line((9, 4, 9, 27), fill=BLATT)


def speichern(d: Stift) -> None:
    d.polygon([(4, 4), (24, 4), (28, 8), (28, 28), (4, 28)], fill=NAVY)
    d.line((4, 4, 24, 4), fill=HIMMEL)
    d.line((4, 4, 4, 28), fill=HIMMEL)
    d.rectangle((9, 4, 22, 12), fill=STAHL)
    d.rectangle((17, 5, 20, 11), fill=LINIE)
    d.rectangle((8, 17, 24, 28), fill=CREME)
    for y in (20, 23, 26):
        d.line((10, y, 22, y), fill=GRAU)


def laden(d: Stift) -> None:
    """Ordner, aus dem ein Blatt kommt (anders als „herunterladen“: Pfeil in eine Schale)."""
    d.polygon([(3, 9), (12, 9), (14, 12), (28, 12), (28, 27), (3, 27)], fill=TIEF)
    d.rectangle((9, 4, 23, 20), fill=CREME)
    for y in (7, 10, 13):
        d.line((12, y, 20, y), fill=GRAU)
    d.polygon([(3, 27), (7, 16), (30, 16), (26, 27)], fill=GOLD)
    d.line((7, 16, 30, 16), fill=GLANZ)


def herunterladen(d: Stift) -> None:
    d.rectangle((13, 3, 18, 13), fill=GRUEN)
    d.polygon([(7, 13), (24, 13), (16, 21), (15, 21)], fill=GRUEN)
    d.line((13, 3, 13, 13), fill=BLATT)
    d.line((8, 13, 15, 20), fill=BLATT)
    d.polygon([(3, 19), (7, 19), (7, 24), (24, 24), (24, 19), (28, 19), (28, 28), (3, 28)], fill=GRAU)
    d.line((3, 19, 3, 28), fill=STAHL)
    d.line((7, 25, 24, 25), fill=STAHL)


def einstellungen(d: Stift) -> None:
    for kasten in ((14, 2, 17, 29), (2, 14, 29, 17)):
        d.rectangle(kasten, fill=GRAU)
    d.polygon([(5, 8), (8, 5), (26, 23), (23, 26)], fill=GRAU)
    d.polygon([(23, 5), (26, 8), (8, 26), (5, 23)], fill=GRAU)
    d.ellipse((6, 6, 25, 25), fill=GRAU)
    d.arc((7, 7, 24, 24), 170, 290, fill=STAHL, width=2)
    d.ellipse((11, 11, 20, 20), fill=LINIE)
    d.ellipse((12, 12, 19, 19), fill=CREME)


def hilfe(d: Stift) -> None:
    d.ellipse((3, 3, 28, 28), fill=NAVY)
    d.arc((4, 4, 27, 27), 170, 290, fill=HIMMEL, width=2)
    d.rectangle((12, 8, 20, 10), fill=CREME)
    d.rectangle((10, 9, 12, 13), fill=CREME)
    d.rectangle((19, 9, 21, 14), fill=CREME)
    d.rectangle((17, 14, 19, 16), fill=CREME)
    d.rectangle((14, 15, 17, 19), fill=CREME)
    d.rectangle((14, 22, 17, 24), fill=CREME)


def info(d: Stift) -> None:
    d.ellipse((4, 4, 27, 27), fill=CREME)
    d.ellipse((4, 4, 27, 27), outline=NAVY, width=2)
    d.rectangle((14, 9, 17, 11), fill=NAVY)
    d.rectangle((13, 14, 17, 15), fill=NAVY)
    d.rectangle((14, 14, 17, 21), fill=NAVY)
    d.rectangle((12, 21, 19, 22), fill=NAVY)


def haus(d: Stift) -> None:
    d.rectangle((6, 15, 25, 28), fill=CREME)
    d.line((25, 15, 25, 28), fill=PAPIER)
    d.rectangle((21, 4, 24, 10), fill=BRAUN)
    d.polygon([(16, 3), (30, 16), (1, 16), (15, 3)], fill=ROT)
    d.line((15, 4, 4, 14), fill=ROSA)
    d.rectangle((13, 19, 18, 28), fill=BRAUN)
    d.point((17, 24), fill=GLANZ)
    d.rectangle((8, 18, 11, 21), fill=HIMMEL)
    d.rectangle((20, 18, 23, 21), fill=HIMMEL)


def tuer(d: Stift) -> None:
    """Zurück zur App: Pfeil aus einer offenen Tür."""
    d.rectangle((13, 3, 28, 28), fill=BRAUN)
    d.rectangle((16, 6, 25, 28), fill=LINIE)
    d.polygon([(16, 6), (21, 9), (21, 28), (16, 28)], fill=HOLZ)
    d.rectangle((9, 14, 17, 18), fill=GRUEN)
    d.polygon([(9, 9), (9, 23), (2, 16)], fill=GRUEN)
    d.line((9, 9, 3, 15), fill=BLATT)
    d.line((9, 14, 17, 14), fill=BLATT)


def wegweiser(d: Stift) -> None:
    """Zum Kartenanfang: Pfosten mit zwei Schildern."""
    d.rectangle((14, 3, 17, 29), fill=BRAUN)
    d.line((14, 3, 14, 29), fill=HOLZ)
    d.polygon([(6, 5), (24, 5), (29, 9), (24, 13), (6, 13)], fill=GOLD)
    d.line((6, 5, 24, 5), fill=GLANZ)
    d.polygon([(25, 16), (8, 16), (3, 19), (8, 23), (25, 23)], fill=CREME)
    d.line((9, 9, 21, 9), fill=TIEF)
    d.line((10, 19, 22, 19), fill=GRAU)


def melden(d: Stift) -> None:
    d.rectangle((3, 4, 28, 21), fill=CREME)
    d.polygon([(8, 21), (16, 21), (8, 28)], fill=CREME)
    d.line((4, 21, 28, 21), fill=PAPIER)
    d.rectangle((14, 7, 17, 14), fill=ROT)
    d.rectangle((14, 17, 17, 19), fill=ROT)


def recht(d: Stift) -> None:
    d.polygon([(6, 3), (20, 3), (26, 9), (26, 28), (6, 28)], fill=CREME)
    d.polygon([(20, 3), (26, 9), (20, 9)], fill=PAPIER)
    for y in (9, 13, 17):
        d.line((9, y, 17 if y == 9 else 22, y), fill=GRAU)
    d.ellipse((15, 18, 24, 27), fill=ROT)
    d.rectangle((18, 21, 20, 23), fill=ROSA)


def neuplus(d: Stift) -> None:
    d.polygon(
        [(14, 3), (17, 11), (26, 11), (19, 17), (22, 26), (14, 20), (6, 26), (9, 17), (2, 11), (11, 11)],
        fill=GOLD,
    )
    d.line((14, 4, 11, 11), fill=GLANZ)
    d.line((3, 11, 11, 11), fill=GLANZ)
    d.rectangle((24, 19, 26, 29), fill=GRUEN)
    d.rectangle((20, 23, 30, 25), fill=GRUEN)


def _lautsprecher(d: Stift) -> None:
    d.rectangle((3, 12, 8, 20), fill=GRAU)
    d.polygon([(8, 12), (16, 5), (16, 27), (8, 20)], fill=GRAU)
    d.line((3, 12, 8, 12), fill=STAHL)
    d.line((8, 12, 15, 6), fill=STAHL)


def ton(d: Stift) -> None:
    _lautsprecher(d)
    d.arc((13, 10, 23, 22), 300, 60, fill=GOLD, width=2)
    d.arc((13, 5, 29, 27), 305, 55, fill=GOLD, width=2)


def stumm(d: Stift) -> None:
    _lautsprecher(d)
    strecke(d, [(20, 12), (28, 20)], ROT, 3)
    strecke(d, [(28, 12), (20, 20)], ROT, 3)


def musik(d: Stift) -> None:
    d.rectangle((11, 5, 12, 23), fill=NAVY)
    d.rectangle((24, 3, 25, 20), fill=NAVY)
    d.polygon([(11, 5), (25, 3), (25, 8), (11, 10)], fill=NAVY)
    d.line((11, 5, 25, 3), fill=HIMMEL)
    d.ellipse((4, 20, 12, 27), fill=NAVY)
    d.ellipse((17, 17, 25, 24), fill=NAVY)
    d.line((6, 22, 8, 21), fill=HIMMEL)
    d.line((19, 19, 21, 18), fill=HIMMEL)


def geraeusche(d: Stift) -> None:
    """Glocke: Geräusche der Welt."""
    d.rectangle((14, 3, 17, 6), fill=TIEF)
    d.polygon([(11, 6), (20, 6), (23, 10), (24, 20), (27, 24), (4, 24), (7, 20), (8, 10)], fill=GOLD)
    d.line((11, 7, 9, 11), fill=GLANZ, width=2)
    d.line((9, 11, 9, 19), fill=GLANZ)
    d.line((5, 23, 26, 23), fill=TIEF)
    d.rectangle((13, 25, 18, 28), fill=TIEF)


def untertitel(d: Stift) -> None:
    d.rectangle((3, 6, 28, 25), fill=CREME)
    d.rectangle((3, 6, 28, 8), fill=NAVY)
    d.rectangle((6, 13, 15, 14), fill=NAVY)
    d.rectangle((18, 13, 25, 14), fill=NAVY)
    d.rectangle((6, 19, 11, 20), fill=NAVY)
    d.rectangle((14, 19, 25, 20), fill=NAVY)


def _handy(d: Stift, x: int) -> None:
    d.rectangle((8, 2, 24, 29), fill=GRAU)
    d.rectangle((10, 5, 22, 26), fill=BLATT)
    d.ellipse((x, 18, x + 7, 25), fill=CREME)
    d.rectangle((x + 2, 20, x + 5, 23), fill=GOLD)


def joystickrechts(d: Stift) -> None:
    _handy(d, 15)


def joysticklinks(d: Stift) -> None:
    _handy(d, 10)


def _handyquer(d: Stift, x: int) -> None:
    d.rectangle((2, 8, 29, 24), fill=GRAU)
    d.rectangle((5, 10, 26, 22), fill=BLATT)
    d.ellipse((x, 14, x + 7, 21), fill=CREME)
    d.rectangle((x + 2, 16, x + 5, 19), fill=GOLD)


def joystickrechtsquer(d: Stift) -> None:
    _handyquer(d, 18)


def joysticklinksquer(d: Stift) -> None:
    _handyquer(d, 6)


def ambrose(d: Stift) -> None:
    """Der Geist: helle Gestalt mit Hut."""
    d.ellipse((7, 7, 24, 24), fill=CREME)
    saum = [(24, 28), (21, 25), (18, 28), (15, 25), (12, 28), (9, 25), (7, 28)]
    d.polygon([(7, 15), (24, 15), *saum], fill=CREME)
    d.line((24, 14, 24, 26), fill=PAPIER)
    d.rectangle((4, 8, 27, 10), fill=NAVY)
    d.rectangle((9, 2, 22, 8), fill=NAVY)
    d.rectangle((9, 6, 22, 7), fill=GOLD)
    d.rectangle((11, 14, 13, 17), fill=LINIE)
    d.rectangle((18, 14, 20, 17), fill=LINIE)


def loeschen(d: Stift) -> None:
    d.rectangle((12, 3, 19, 5), fill=GRAU)
    d.rectangle((5, 6, 26, 9), fill=GRAU)
    d.line((5, 6, 26, 6), fill=STAHL)
    d.polygon([(7, 11), (24, 11), (22, 28), (9, 28)], fill=ROT)
    d.line((7, 11, 9, 27), fill=ROSA)
    for x in (12, 16, 20):
        d.line((x, 14, x, 25), fill=LINIE)


def zurueck(d: Stift) -> None:
    d.rectangle((13, 13, 28, 18), fill=NAVY)
    d.polygon([(14, 6), (14, 25), (4, 16), (4, 15)], fill=NAVY)
    d.line((13, 7, 5, 14), fill=HIMMEL)
    d.line((14, 13, 28, 13), fill=HIMMEL)


def schliessen(d: Stift) -> None:
    strecke(d, [(8, 8), (23, 23)], ROT, 5)
    strecke(d, [(23, 8), (8, 23)], ROT, 5)
