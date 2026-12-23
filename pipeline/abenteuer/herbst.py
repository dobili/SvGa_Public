"""Herbst im Epilog: Karten und Möbel in Maple Falls nach dem Zeitsprung (``epilogHerbst``, 8.12.2026).

Warum: Der Epilog spielt ein Jahr später im Oktober („Im Herbst werden die Ahornbäume an der Birch Lane
wieder rot“, maple-falls-dachboden.ink), die Pakete zeigen aber Sommer. Wie beim Winter (winter.py)
werden Hintergrund und Möbel umgefärbt; dieselben Regeln stehen in der App
(``app/src/abenteuer/oberwelt/jahreszeitfarben.ts``). Änderungen gehören in beide.

Regeln: Gras gilbt leicht (``herbstgras``, 30 % zum Stroh wie ``fahlfarbe``); grünes Laub wird nach seiner
Helligkeit dunkelrot, orange oder gelb, der dunkle Rand tiefes Rotbraun (``herbstlaub``); bei Laubbäumen
nur die Krone (Kronenmaske aus ``baumkrone``), in der Krone zählt auch Blaugrün, der Schatten am Boden gilbt
wie das Gras (``herbstbaum``); Büsche halb so stark (``herbstbusch``). Nadelbäume, Häuser, Blumen, Wasser
bleiben. Aufruf über ``winter.faerbe`` und ``winter.winterlich`` mit der Jahreszeit ``herbst``.
"""

import colorsys

from pipeline.abenteuer.baumkrone import _krone
from pipeline.abenteuer.winter import FAHL_STROH, GRUEN, GRUEN_SAETTIGUNG, RAND_HELLIGKEIT, VOLL, _runde

# Herbst (Epilog in Maple Falls): Gras mit einem Stich Stroh, Laub nach Helligkeit rot, orange, gelb.
HERBST_GRAS_ANTEIL = 0.3
HERBST_ROT, HERBST_ORANGE, HERBST_GELB = (128, 40, 28), (206, 98, 34), (232, 180, 64)
HERBST_DUNKEL, HERBST_SPANNE = 0.2, 0.35  # Helligkeit, ab der das Laub vom Rot ins Gelb geht
HERBST_RAND = (70, 22, 15)  # dunkler Kronenrand: tiefes Rotbraun
HERBST_BUSCH_ANTEIL = 0.5
HERBST_KRONE_BIS = 0.5  # in der Krone zählt auch Blaugrün (Schattenseite der LimeZu-Bäume) als Laub


def _gruen(r: int, g: int, b: int, bis: float = GRUEN[1]) -> bool:
    h, _, s = colorsys.rgb_to_hls(r / VOLL, g / VOLL, b / VOLL)
    return GRUEN[0] < h < bis and s > GRUEN_SAETTIGUNG


def herbstgras(r: int, g: int, b: int) -> tuple[int, int, int]:
    """Herbst: Grün gilbt leicht (30 % zum Stroh wie ``fahlfarbe``), alles andere bleibt.
    Beispiel: Gras (106, 170, 72) → (114, 155, 75)."""
    if not _gruen(r, g, b):
        return (r, g, b)
    grau = (r + g + b) / 3
    stroh = [grau * f + d for f, d in FAHL_STROH]
    return tuple(
        _runde(c * (1 - HERBST_GRAS_ANTEIL) + z * HERBST_GRAS_ANTEIL)
        for c, z in zip((r, g, b), stroh, strict=True)
    )


def herbstlaub(r: int, g: int, b: int, bis: float = GRUEN[1]) -> tuple[int, int, int]:
    """Herbstlaub: grünes Laub wird nach seiner Helligkeit dunkelrot (Schatten), orange, gelb (Licht);
    der dunkle Kronenrand wird tiefes Rotbraun, alles, was nicht grün ist, bleibt.
    Beispiel: (60, 120, 50) → (187, 84, 33) orangerot; (150, 210, 110) → (232, 180, 64) gelb."""
    if not _gruen(r, g, b, bis):
        return (r, g, b)
    hell = colorsys.rgb_to_hls(r / VOLL, g / VOLL, b / VOLL)[1]
    if hell < RAND_HELLIGKEIT:
        return HERBST_RAND
    t = min(1.0, max(0.0, (hell - HERBST_DUNKEL) / HERBST_SPANNE))
    if t < 0.5:
        von, bis, anteil = HERBST_ROT, HERBST_ORANGE, t * 2
    else:
        von, bis, anteil = HERBST_ORANGE, HERBST_GELB, t * 2 - 1
    return tuple(_runde(a + (z - a) * anteil) for a, z in zip(von, bis, strict=True))


def herbstbusch(r: int, g: int, b: int) -> tuple[int, int, int]:
    """Büsche und Hecken im Herbst: halb zum Herbstlaub."""
    ziel = herbstlaub(r, g, b)
    return tuple(_runde(c + (z - c) * HERBST_BUSCH_ANTEIL) for c, z in zip((r, g, b), ziel, strict=True))


def herbstbaum(breite: int, hoehe: int, pixel: list) -> list:
    """Laubbaum im Herbst: die Krone (Kronenmaske aus ``baumkrone``) wird bunt, der Schatten am Boden
    darunter gilbt nur wie das Gras. Ohne erkennbare Krone wird alles Grün bunt."""
    maske = _krone(breite, hoehe, pixel) or [True] * len(pixel)
    return [
        p if not p[3] else (*(herbstlaub(*p[:3], HERBST_KRONE_BIS) if krone else herbstgras(*p[:3])), p[3])
        for p, krone in zip(pixel, maske, strict=True)
    ]


def herbstlich(wie: str, pixel: list, breite: int = 0, hoehe: int = 0) -> list:
    """Ein Möbelbild im Herbst nach seiner ``sorte`` (Laubbaum, Busch, Pflanze; der Rest bleibt)."""
    if wie == "laubbaum" and breite and hoehe:
        return herbstbaum(breite, hoehe, pixel)
    regel = {"laubbaum": herbstlaub, "busch": herbstbusch, "pflanze": herbstgras, "kahl": herbstgras}.get(wie)
    if regel is None:
        return list(pixel)
    return [(*regel(*p[:3]), p[3]) if p[3] else p for p in pixel]
