"""Zeichenanweisungen der neun Tagebuchreiter und die Reihenfolge aller Menüsymbole.

Regeln und Anlass stehen in ``menuesymbole.py``. Abhängigkeiten: Pillow, menuesymbolbilder.py.
"""

from collections.abc import Callable

from pipeline.abenteuer import menuesymbolbilder as m
from pipeline.abenteuer.menuesymbolbilder import (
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


def aufgaben(d: Stift) -> None:
    d.rectangle((5, 5, 26, 29), fill=BRAUN)
    d.rectangle((8, 8, 23, 27), fill=CREME)
    d.rectangle((11, 2, 20, 7), fill=STAHL)
    d.line((11, 7, 20, 7), fill=GRAU)
    for y in (12, 18, 24):
        d.line((15, y, 21, y), fill=GRAU)
    for y in (11, 17):
        strecke(d, [(9, y), (10, y + 2), (13, y - 1)], GRUEN, 1)
        strecke(d, [(9, y + 1), (10, y + 3), (13, y)], GRUEN, 1)
    d.rectangle((9, 22, 12, 25), outline=GRAU)


def geschichte(d: Stift) -> None:
    """Schriftrolle mit Siegel."""
    d.rectangle((7, 6, 24, 25), fill=CREME)
    for y in (3, 24):
        d.rectangle((4, y, 27, y + 4), fill=PAPIER)
        d.line((4, y, 27, y), fill=CREME)
        d.rectangle((3, y + 1, 4, y + 3), fill=BRAUN)
        d.rectangle((27, y + 1, 28, y + 3), fill=BRAUN)
    for y in (11, 14, 17):
        d.line((10, y, 21, y), fill=GRAU)
    d.line((10, 20, 15, 20), fill=GRAU)
    d.ellipse((17, 18, 22, 23), fill=ROT)


def clubs(d: Stift) -> None:
    """Clubnadel: Medaille am Band."""
    d.polygon([(6, 2), (13, 2), (18, 14), (13, 16)], fill=ROT)
    d.polygon([(25, 2), (18, 2), (13, 14), (18, 16)], fill=NAVY)
    d.ellipse((7, 12, 24, 29), fill=GOLD)
    d.arc((8, 13, 23, 28), 170, 290, fill=GLANZ, width=2)
    d.rectangle((13, 17, 18, 18), fill=TIEF)
    d.rectangle((14, 18, 17, 22), fill=TIEF)
    d.rectangle((12, 23, 19, 24), fill=TIEF)


def karten(d: Stift) -> None:
    d.polygon([(3, 9), (15, 4), (22, 22), (10, 27)], fill=NAVY)
    d.line((3, 9, 15, 4), fill=HIMMEL)
    d.rectangle((13, 8, 28, 28), fill=CREME)
    d.rectangle((15, 10, 26, 26), outline=GOLD)
    d.polygon([(20, 13), (21, 13), (24, 18), (21, 23), (20, 23), (17, 18)], fill=ROT)


def gegner(d: Stift) -> None:
    """Zwei gekreuzte Klingen: die Gegner."""
    for sx in (0, 1):
        p = [(3, 3), (7, 3), (22, 18), (18, 22), (3, 7)]
        s = [(31 - x, y) for x, y in p] if sx else p
        d.polygon(s, fill=STAHL)
        d.line([s[1], s[2]], fill=CREME if not sx else GRAU)
        g = [(14, 25), (25, 14)]
        g = [(31 - x, y) for x, y in g] if sx else g
        d.line(g, fill=GOLD, width=3)
        h = [(22, 22), (27, 27)]
        h = [(31 - x, y) for x, y in h] if sx else h
        d.line(h, fill=BRAUN, width=4)


def funde(d: Stift) -> None:
    d.line((19, 19, 27, 27), fill=BRAUN, width=5)
    d.line((19, 18, 27, 26), fill=HOLZ)
    d.ellipse((3, 3, 22, 22), fill=GOLD)
    d.ellipse((6, 6, 19, 19), fill=HIMMEL)
    d.arc((8, 8, 17, 17), 180, 270, fill=CREME, width=2)


def sammlung(d: Stift) -> None:
    """Pokal."""
    d.arc((2, 5, 13, 17), 60, 300, fill=TIEF, width=2)
    d.arc((18, 5, 29, 17), 240, 120, fill=TIEF, width=2)
    d.polygon([(8, 3), (23, 3), (22, 13), (18, 18), (13, 18), (9, 13)], fill=GOLD)
    d.line((10, 4, 11, 13), fill=GLANZ, width=2)
    d.rectangle((14, 18, 17, 23), fill=TIEF)
    d.rectangle((9, 23, 22, 28), fill=BRAUN)
    d.line((9, 23, 22, 23), fill=HOLZ)


def notizen(d: Stift) -> None:
    d.rectangle((3, 5, 21, 28), fill=CREME)
    d.line((21, 5, 21, 28), fill=PAPIER)
    for y in (10, 14, 18, 22):
        d.line((6, y, 15, y), fill=GRAU)
    d.polygon([(24, 4), (28, 8), (16, 21), (12, 17)], fill=GOLD)
    d.line((24, 4, 12, 17), fill=GLANZ)
    d.polygon([(12, 17), (16, 21), (10, 23)], fill=HOLZ)
    d.point((11, 22), fill=LINIE)
    d.polygon([(26, 2), (30, 6), (28, 8), (24, 4)], fill=ROSA)


def partien(d: Stift) -> None:
    d.rectangle((3, 3, 28, 28), fill=BRAUN)
    d.rectangle((6, 6, 25, 25), fill=CREME)
    for i in range(4):
        for j in range(4):
            if (i + j) % 2:
                d.rectangle((6 + i * 5, 6 + j * 5, 10 + i * 5, 10 + j * 5), fill=GRUEN)


SYMBOLE: tuple[Callable[[Stift], None], ...] = (
    *(m.menue, m.tagebuch, m.springer, m.fahrkarte, m.rad, m.weiter, m.speichern, m.laden),
    *(m.einstellungen, m.hilfe, m.info, m.haus, m.tuer, m.wegweiser, m.melden, m.recht),
    *(m.neuplus, m.ton, m.stumm, m.musik, m.geraeusche, m.untertitel, m.joysticklinks, m.joystickrechts),
    *(m.ambrose, m.herunterladen, m.loeschen, m.zurueck, m.schliessen, aufgaben, geschichte, clubs),
    *(karten, gegner, funde, sammlung, notizen, partien, m.joysticklinksquer, m.joystickrechtsquer),
)
