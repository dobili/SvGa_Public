"""Die Krone eines Laubbaums finden: Kronenmaske und Laubfarben (Herbst, Schneekappe).

Warum: Im Herbst wird nur die Krone bunt, der Schatten am Boden gilbt wie das Gras (herbst.py); im Schnee
zählt das Laub eines Herbstbaums zur Kappe (winter.py). Bis 22.12.2026 hieß die Datei ``kahlbaum`` und
rechnete im Winter ohne Schnee aus einem grünen Baum einen kahlen; der Autor möchte diesen Baum nicht
mehr sehen. Kahle Bäume sind seither gezeichnet (Katalogfeld ``kahl``), Dauertest
``test_abenteuer_kahle_baeume.py``.

Dieselbe Regel steht in ``app/src/abenteuer/oberwelt/baumkrone.ts`` (Änderungen gehören in beide).

Ablauf (``_krone``):
1. Laub: grüne Pixel, bei Herbstbäumen (mehr warme als grüne Pixel) auch rote, orange, gelbe.
2. Holz: braune Pixel in der unteren Hälfte; ihr tiefster Punkt minus 3 ist der Fuß (darunter liegt
   der Schatten am Boden, er bleibt).
3. Krone: alles Deckende von der obersten Laubzeile bis zur untersten über dem Fuß, das Laub oder
   nicht Holz ist; im oberen Zwei-Drittel-Teil alles.
"""

import colorsys

VOLL = 255
# Laub, Holz und Herbstfarben (Farbton H, Helligkeit L, Sättigung S nach colorsys.rgb_to_hls).
GRUEN = (0.17, 0.5)
GRUEN_SAETTIGUNG = 0.15
DUNKELGRUEN = (0.17, 0.6)  # dunkle Kronenränder: Farbton bis ins Blaugrün, kaum gesättigt
DUNKEL_SAETTIGUNG, DUNKEL_HELLIGKEIT = 0.05, 0.35
WARM_BIS, WARM_AB = 0.17, 0.9
WARM_SAETTIGUNG, WARM_HELLIGKEIT = 0.35, 0.3
BRAUN_BIS, BRAUN_AB = 0.13, 0.95
BRAUN_SAETTIGUNG, BRAUN_HELLIGKEIT = 0.12, 0.78
HOLZ_AB = 0.45  # Holz zählt erst in der unteren Bildhälfte
FUSS_ABSTAND = 3

Pixel = tuple[int, int, int, int]


def _hls(p: Pixel) -> tuple[float, float, float]:
    return colorsys.rgb_to_hls(p[0] / VOLL, p[1] / VOLL, p[2] / VOLL)


def ist_gruen(p: Pixel) -> bool:
    """Grünes Laub oder dunkler, blaugrüner Kronenrand."""
    h, hell, s = _hls(p)
    if GRUEN[0] < h < GRUEN[1] and s > GRUEN_SAETTIGUNG:
        return True
    return DUNKELGRUEN[0] < h < DUNKELGRUEN[1] and s > DUNKEL_SAETTIGUNG and hell < DUNKEL_HELLIGKEIT


def ist_warm(p: Pixel) -> bool:
    """Rotes, oranges oder gelbes Herbstlaub."""
    h, hell, s = _hls(p)
    return (h < WARM_BIS or h > WARM_AB) and s > WARM_SAETTIGUNG and hell > WARM_HELLIGKEIT


# Mittellinie der Fahrbahn (GELB in strasse.py), wie FAHRBAHNLINIE in baumkrone.ts
FAHRBAHNLINIE = (232, 196, 64)


def ist_herbstlaub(p: Pixel) -> bool:
    """Warme Farbe, die im Winter Schnee trägt: Herbstlaub, aber nicht die Mittellinie der Fahrbahn.

    Warum: Auf der Straßenbrücke von Ironwood waren die Striche weiß, daneben gelb (1.1.2027).
    """
    return ist_warm(p) and p[:3] != FAHRBAHNLINIE


def ist_braun(p: Pixel) -> bool:
    """Holz: braun bis rotbraun, nicht zu hell."""
    h, hell, s = _hls(p)
    return (h < BRAUN_BIS or h > BRAUN_AB) and s > BRAUN_SAETTIGUNG and hell < BRAUN_HELLIGKEIT


def ist_herbstbaum(pixel: list[Pixel]) -> bool:
    """Mehr warme als grüne Pixel: Rot, Orange und Gelb sind dann Laub."""
    deckend = [p for p in pixel if p[3]]
    return sum(map(ist_warm, deckend)) > sum(map(ist_gruen, deckend))


def _krone(breite: int, hoehe: int, pixel: list[Pixel]) -> list[bool]:
    """Kronenmaske (wahr = Krone), zeilenweise; leer ohne Laub. Beispiel: runde grüne Krone über braunem
    Stamm → wahr in der Krone, falsch am Stammfuß und im Schatten."""
    herbst = ist_herbstbaum(pixel)

    def laub(p: Pixel) -> bool:
        return ist_gruen(p) or (herbst and ist_warm(p))

    holz = [i for i, p in enumerate(pixel) if p[3] and ist_braun(p) and i // breite > hoehe * HOLZ_AB]
    fuss = max((i // breite for i in holz), default=hoehe) - FUSS_ABSTAND
    zeilen = [i // breite for i, p in enumerate(pixel) if p[3] and i // breite < fuss and laub(p)]
    if not zeilen:
        return []
    oben, unten = min(zeilen), max(zeilen)
    voll_bis = unten - (unten - oben) // 3
    return [
        bool(p[3]) and i // breite <= unten and (laub(p) or not ist_braun(p) or i // breite < voll_bis)
        for i, p in enumerate(pixel)
    ]
