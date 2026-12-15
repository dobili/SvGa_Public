"""Hochebene und die Wege von Akt 4 neu (Akt 4 mit eigenem Klang, 15.12.2026; Klangplan A0.16).

Warum: Akt 4 soll sich deutlich von Akt 3 unterscheiden (Wunsch des Autors). Die Hochebene ist
heutig und hat Humor: 7/8 (2 + 2 + 3 Achtel), Rückung in die bIII, Ukulele. Die Wege spielen das
Thema von Maple Falls in den Rhythmen von Akt 4:

- Hochebene: As-Dur, 7/8; Ukulele über Gitarre, Bass im Siebener und Schlagwerk, Marimba antwortet.
- Hochebene, Nacht: b-Moll, ruhig 4/4; Akkordeon über Bratschen im Tremolo und Bass.
- Fahrt zur Hochebene (weg.wueste.held): Ges-Dur, Motorik; Saxophon über E-Bass und Gitarre, im
  B-Teil spielt die Trompete das Thema des Helden.
- Pinewood: F-Dur, Skiffle 2/4 mit chromatisch steigendem Bass; Gitarre über Waschbrett
  (Schellen), Bass und Ukulele.
- Staubstraße: d-Moll, Lamento-Bass; gedämpfte Trompete über Gitarre und Bass, sparsam.
- Seeufer: D-Dur, Gospel im 12/8 mit #iv°7; Horn über Klavier, Bass, Orgel und Klatschen.
- Maple Falls im Herbst: G-Dur im 6/8 wie Maple Falls in Akt 1, nur Gitarre (Rückblick im Epilog,
  Ausnahme in aktabstand.py).
"""

from pipeline.abenteuer.ton.satzplan import Stimme
from pipeline.abenteuer.ton.stuecke import akt1_teile
from pipeline.abenteuer.ton.stuecke import akt4_teile as T
from pipeline.abenteuer.ton.stuecke.akt1_bau import satz, singt

AKT = 4
TRIOLE = 1 / 6


def _farbe(
    instrument: str, rolle: str, staerke: int, lautstaerke: float = 0.35, oktave: int = 0
) -> tuple[Stimme, ...]:
    """Zusatzspur aus einem Muster (keine eigene Linie)."""
    return (Stimme(instrument, rolle, lautstaerke, 0.0, 0.35, oktave, staerke),)


HOCHEBENE = satz(
    ("hochebene", "Hochebene", "As", 240, 7),
    T.HOCHEBENE,
    T.FORM,
    (
        (
            Stimme("gitarre", "sieben", 0.5, -0.25, 0.25, 0, 44),
            Stimme("kontrabass_pizz", "bass_sieben", 0.7, 0.0, 0.2, 1, 56),
            Stimme("schlagwerk", "sieben_schlag", 0.4, 0.25, 0.2, staerke=52),
        ),
        singt("ukulele", 60, T.MELODIE, "marimba", hall=0.3),
        _farbe("glockenspiel", "stoss", 36, 0.25),
    ),
    "heiter",
    "Heutig, mit Humor: der Kopf der Hochebene im 7/8 auf der Ukulele, Rückung in die bIII.",
    akt=AKT,
)

HOCHEBENE_NACHT = satz(
    ("hochebene.nacht", "Hochebene, Nacht", "b", 66, 4),
    T.HOCH_NACHT,
    T.FORM,
    (
        (
            Stimme("bratschen_trem", "halten", 0.4, -0.2, 0.45, 0, 36),
            Stimme("kontrabass_pizz", "bass_wechsel", 0.6, 0.0, 0.3, 1, 48),
        ),
        singt("akkordeon", 52, T.MELODIE, "cello", hall=0.45),
        _farbe("glockenspiel", "stoss", 30, 0.25),
    ),
    "vertraeumt",
    "Nacht auf der Hochebene: der Kopf in Moll auf dem Akkordeon, Bratschen im Tremolo.",
    akt=AKT,
)

WEG_WUESTE_HELD = satz(
    ("weg.wueste.held", "Fahrt zur Hochebene", "Ges", 120, 4),
    T.MOTORIK,
    T.FORM,
    (
        (
            Stimme("ebass", "bass_vierer", 0.7, 0.0, 0.15, 1, 58),
            Stimme("gitarre", "ostinato", 0.45, -0.25, 0.25, 0, 44),
            Stimme("schlagwerk", "motorik", 0.35, 0.25, 0.15, staerke=50),
        ),
        singt("saxophon", 58, T.MELODIE, "trompete", hall=0.3),
        _farbe("hammond", "halten", 32, 0.3),
    ),
    "entschlossen",
    "Aufbruch: der Kopf von Maple Falls auf dem Saxophon über Motorik, im B-Teil das Thema des Helden.",
    akt=AKT,
)

PINEWOOD = satz(
    ("pinewood", "Pinewood Camp", "F", 104, 2),
    T.PINEWOOD,
    T.FORM,
    (
        (
            Stimme("ukulele", "schlagen", 0.5, -0.3, 0.2, 0, 44),
            Stimme("kontrabass_pizz", "bass_zweier", 0.7, 0.0, 0.15, 1, 56),
            Stimme("schlagwerk", "schellen", 0.35, 0.3, 0.2, staerke=48),
        ),
        singt("gitarre", 58, T.MELODIE, "posaune", hall=0.25),
        _farbe("glockenspiel", "stoss", 34, 0.25),
    ),
    "munter",
    "Verspielt: der Kopf von Maple Falls als Skiffle, Gitarre, Ukulele, Waschbrett, steigender Bass.",
    akt=AKT,
)

STAUBSTRASSE = satz(
    ("staubstrasse", "Staubstraße", "d", 72, 4),
    T.STAUB,
    T.FORM,
    (
        (
            Stimme("gitarre", "zupfen", 0.6, -0.25, 0.35, 0, 40),
            Stimme("kontrabass", "bass_grund", 0.5, 0.0, 0.35, 1, 40),
        ),
        singt("trompete_gedaempft", 54, T.MELODIE, "posaune", hall=0.45),
        _farbe("celli_trem", "halten", 32, 0.3),
    ),
    "geheimnisvoll",
    "Die Farbe geht: der Kopf von Maple Falls in Moll über einem chromatisch fallenden Bass.",
    akt=AKT,
)

SEEUFER = satz(
    ("seeufer", "Seeufer", "D", 66, 4),
    T.GOSPEL,
    T.FORM,
    (
        (
            Stimme("klavier", "stride", 0.45, -0.2, 0.3, 0, 44),
            Stimme("kontrabass_pizz", "bass_laufend", 0.7, 0.0, 0.25, 1, 54),
            Stimme("schlagwerk", "klatschen", 0.3, 0.3, 0.25, staerke=46),
        ),
        singt("horn", 58, T.MELODIE, "horn", hall=0.4, anhebung=1.3),
        _farbe("hammond", "halten", 34, 0.3),
    ),
    "warm",
    "Alle Farben zurück: der Kopf von Maple Falls als Gospel im 12/8, Horn, Klavier, Orgel.",
    akt=AKT,
    swing=TRIOLE,
)

MAPLE_FALLS_HERBST = satz(
    ("mapleFalls.herbst", "Maple Falls, Herbst", "G", 150, 3),
    akt1_teile.MAPLE_68,
    ("a1", "a2", "b", "a6"),
    (
        (Stimme("gitarre", "zupfen", 0.85, -0.2, 0.35, 0, 44),),
        singt("gitarre", 50, akt1_teile.MAPLE_68_MELODIE, "gitarre", hall=0.35, anhebung=1.1),
        (Stimme("gitarre", "noten", 0.4, 0.0, 0.35, 1, 40, kennung="farbe"),),
    ),
    "warm",
    "Wie am ersten Tag: das Thema von Maple Falls im 6/8 wie in Akt 1, nur Gitarre.",
    akt=AKT,
)

STUECKE = (HOCHEBENE, HOCHEBENE_NACHT, WEG_WUESTE_HELD, PINEWOOD, STAUBSTRASSE, SEEUFER, MAPLE_FALLS_HERBST)
