"""Auflagen am Tischrand: nichts ragt seitlich, nach hinten oder in der Höhe unplausibel heraus.

Warum (Befund des Autors, 27.12.2026, Tisch der Varianten in der Raststätte Crossroads): Ein kleines
Brett ragte links über die Tischkante, ein Glasdrache war so hoch wie eine Stuhllehne, ein Aufsteller
schwebte rechts neben dem Tisch. ``objektgruppen.py`` schwieg, weil ``daneben`` erst ab der halben
Breite greift, flache Dinge (Bretter, Hefte) nur an ihrem Fuß gemessen wurden, die Höhe niemand prüfte
und der Aufsteller mit falschem Grund in GEPRUEFT stand. Regeln für objektgruppen.py:

1. ``rand``: Die Auflage ragt seitlich mehr als ``RAND`` Pixel über die Unterlage hinaus. Aneinander
   gestellte Unterlagen einer Reihe (Langtisch aus fünf Stücken) zählen zusammen.
2. ``flach``: Was flach liegt (Brett, Heft, Karte, Zettel), bleibt mit Ober- und Unterkante auf der
   Platte (``HINTEN`` und ``VORN`` Pixel Spiel).
3. ``gross``: Eine Auflage der Art „deko“ ist höher als ``HOCH`` Pixel, mehr als die halbe Figur (30).
   Was wirklich so hoch ist, steht mit Grund in ``HOHE_DINGE``.
"""

import re

RAND = 1
HINTEN, VORN = 1, 0
HOCH = 16
REIHE = 2  # so weit dürfen die Unterkanten zweier Stücke einer Tischreihe auseinanderliegen
FLACH = re.compile(r"brett(?!er|Figuren|DreiFiguren)|karte|heft|zettel|blatt|brief|papier|zeitung", re.I)
HOHE_DINGE: dict[str, str] = {
    "rv12GlasdachTisch": "Glasdach über dem Tisch, steht auf eigenen Pfosten",
    "iw18StuehleHochgestellt": "nach Ladenschluss auf den Tisch gestellte Stühle",
    "mf7Obstkorb": "Korb mit Ananas, am Bild geprüft",
}

Rechteck = tuple[float, float, float, float]


def reihe(unterlage: Rechteck, alle: list[Rechteck]) -> tuple[float, float]:
    """Linke und rechte Kante der Tischreihe, zu der die Unterlage gehört.

    Beispiel: Langtisch aus Stücken 236–256, 256–272 … 304–308 → (236, 308).
    """
    links, rechts = unterlage[0], unterlage[2]
    gewachsen = True
    while gewachsen:
        gewachsen = False
        for r in alle:
            if abs(r[3] - unterlage[3]) > REIHE or r[0] > rechts + 1 or r[2] < links - 1:
                continue
            if r[0] < links or r[2] > rechts:
                links, rechts, gewachsen = min(links, r[0]), max(rechts, r[2]), True
    return links, rechts


def randbefunde(
    name: str, angabe: dict, bild: Rechteck, kanten: tuple[float, float], platte: tuple[float, float] | None
) -> list[tuple[str, str]]:
    """Befunde zu einer Auflage: Rechteck ihrer deckenden Pixel, Kanten der Reihe, Platte (oben, unten).

    Beispiel: Reisebrett 233 bis 241 auf dem Langtisch 236 bis 308 → [("rand", "ragt 3 px …")].
    """
    befunde = []
    ueber = max(kanten[0] - bild[0], bild[2] - kanten[1])
    if ueber > RAND:
        befunde.append(("rand", f"ragt {ueber:.0f} px über den seitlichen Rand"))
    if platte and FLACH.search(name):
        if platte[0] - bild[1] > HINTEN:
            befunde.append(("flach", f"ragt {platte[0] - bild[1]:.0f} px über die Hinterkante"))
        if bild[3] - platte[1] > VORN:
            befunde.append(("flach", f"ragt {bild[3] - platte[1]:.0f} px über die Vorderkante"))
    hoehe = bild[3] - bild[1]
    if angabe.get("art") == "deko" and hoehe > HOCH and name not in HOHE_DINGE:
        befunde.append(("gross", f"{hoehe:.0f} px hoch, mehr als die halbe Figur"))
    return befunde
