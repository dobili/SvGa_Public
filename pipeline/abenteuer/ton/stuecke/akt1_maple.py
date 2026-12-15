"""Maple Falls in Akt 1, neu verteilt (Auftrag des Autors, 14.12.2026, Weg 1).

Warum: Sieben Stücke klangen gleich (G-Dur, 4/4, „I | IV | I | IV V“, Gitarre). Jetzt hat jede
Fassung eigene Tonart, Takt, Harmonie und Besetzung; der Kopf 1 – 2 – 3 – 5 | 1' – 6 – 5 bleibt
erkennbar (Teile in akt1_teile.py). Stimmung nach der Regel des Autors (stimmung.py): an Orten und
in Häusern freundlich, warm, neugierig, beim Clubkampf spannend, nie bedrückend.

- Maple Falls (Ort): G-Dur bleibt hier als Heimattonart, aber 6/8 wiegend, Orgelpunkte und
  plagaler Schluss; Flöte über Harfe und Kontrabass, Klarinette antwortet, Horn als Farbe.
- Nacht: Es-Dur lydisch (II als Dur), 3/4; Vibraphon über Glasharfe und Cello.
- Im Haus: B-Dur, 3/4 als Wiege über dem Grundton; Klarinette, Klavier, Fagott, Glockenspiel.
- Clubraum: A mixolydisch (bVII), Shuffle; Mundharmonika über Ukulele, Kontrabass, Klatschen,
  Saxophon antwortet.
- Lernen: F-Dur, helle maj7-Akkorde, Trugschluss in die vi; Oboe über Marimba, Cello antwortet.
- Clubkampf: c-Moll als 6/8-Galopp über i – VI – III und VII; Violinen über Cembalo und
  Marschtrommel, Steigerung die gedämpfte Trompete.
- Busfahrt: As-Dur, absteigender Bass I – I/7 – vi – IV; Horn über altem Klavier.
"""

from pipeline.abenteuer.ton.satzplan import Stimme
from pipeline.abenteuer.ton.stuecke import akt1_teile as T
from pipeline.abenteuer.ton.stuecke.akt1_bau import farbe, satz, singt

# 6/8 als Dreiertakt in Achteln: Tempo der Achtel (punktierte Viertel × 3).
ACHTEL_JE_PUNKTIERTE = 3

MAPLE_FALLS = satz(
    ("mapleFalls", "Maple Falls", "G", 60 * ACHTEL_JE_PUNKTIERTE, 3),
    T.MAPLE_68,
    ("a1", "a2", "b", "a6"),
    (
        (
            Stimme("harfe", "harfe", 0.6, -0.25, 0.3, staerke=44),
            Stimme("kontrabass_pizz", "bass_zweier", 0.65, 0.0, 0.2, 1, 52),
        ),
        singt("floete", 60, T.MAPLE_68_MELODIE, "klarinette"),
        farbe("horn", 46, 0.5, 0),
    ),
    "heiter",
    "Spätsommer, wiegend: die Flöte singt den Kopf im 6/8 über Harfe und Bass, die Klarinette antwortet.",
)

MAPLE_FALLS_NACHT = satz(
    ("mapleFalls.nacht", "Maple Falls, Nacht", "Es", 63, 3),
    T.MAPLE_34_LYDISCH,
    ("a1", "b"),
    (
        (
            Stimme("glasharfe", "halten", 0.75, -0.2, 0.5, 0, 42),
            Stimme("cello", "bass_grund", 0.4, 0.05, 0.45, 1, 36),
        ),
        singt("vibraphon", 56, T.MAPLE_34_MELODIE, "cello", hall=0.45, anhebung=0.55),
        farbe("violinen", 34, 0.4),
    ),
    "vertraeumt",
    "Nacht, lydisch schwebend: Vibraphon im Dreiertakt über Glasharfe, das Cello antwortet.",
)

MAPLE_FALLS_INNEN = satz(
    ("mapleFalls.innen", "Maple Falls, Haus", "B", 76, 3),
    T.MAPLE_34_WIEGE,
    ("a1", "b"),
    (
        (Stimme("klavier", "wiegen", 0.5, -0.1, 0.3, -1, 36),),
        singt("klarinette", 48, T.MAPLE_34_MELODIE, "fagott"),
        farbe("glockenspiel", 38, 0.4),
    ),
    "geborgen",
    "Im Haus, eine Wiege über dem Grundton: Klarinette über Klavier, das Fagott antwortet.",
)

MAPLE_FALLS_CLUB = satz(
    ("mapleFalls.club", "Maple Falls, Clubraum", "A", 108, 4),
    T.MAPLE_MIXO,
    ("a1", "a1", "b"),
    (
        (
            Stimme("ukulele", "schlagen", 0.6, -0.35, 0.2, staerke=48),
            Stimme("kontrabass_pizz", "bass_wechsel", 0.65, 0.0, 0.15, 1, 54),
            Stimme("schlagwerk", "klatschen", 0.3, 0.3, 0.2, staerke=46),
        ),
        singt("mundharmonika", 60, frozenset({"a1"}), "saxophon"),
        farbe("marimba", 42, 0.45, 0),
    ),
    "munter",
    "Munter, mixolydisch: Mundharmonika im Shuffle über Ukulele und Bass, das Saxophon antwortet.",
    swing=1 / 6,
)

MAPLE_FALLS_LERNEN = satz(
    ("mapleFalls.lernen", "Maple Falls, Lernen", "F", 100, 4),
    T.MAPLE_STUFEN,
    ("a1", "a2", "b"),
    (
        (
            Stimme("marimba", "tupfen", 0.5, -0.25, 0.25, 0, 44),
            Stimme("kontrabass_pizz", "bass_zweier", 0.6, 0.0, 0.15, 1, 50),
        ),
        singt("oboe", 58, frozenset({"a1", "a2"}), "cello", anhebung=1.0),
        farbe("glockenspiel", 40, 0.45),
    ),
    "neugierig",
    "Neugierig, hell: Oboe über Marimba und Bass, maj7-Klänge, das Cello antwortet.",
)

MAPLE_FALLS_CLUBKAMPF = satz(
    ("mapleFalls.clubkampf", "Maple Falls, Clubkampf", "c", 68 * ACHTEL_JE_PUNKTIERTE, 3),
    T.KAMPF_68,
    ("a", "a2", "b"),
    (
        (
            Stimme("kontrabass_pizz", "bass_zweier", 0.85, 0.0, 0.1, 1, 70),
            Stimme("cembalo", "stoss", 0.55, -0.2, 0.15, staerke=58),
            Stimme("schlagwerk", "marsch", 0.4, 0.2, 0.1, staerke=56),
        ),
        singt("violinen", 70, T.KAMPF_68_MELODIE, "cello"),
        (Stimme("trompete_gedaempft", "melodie", 0.55, 0.0, 0.2, 1, 64),),
    ),
    "spannend",
    "Kampfthema Akt 1 als Galopp: der Kopf in c-Moll über Cembalo und Trommel, Steigerung Trompete.",
    zusatz="steigerung",
)

BUSFAHRT = satz(
    ("busfahrt", "Busfahrt nach Maple Falls", "As", 76, 4),
    T.MAPLE_ABSTIEG,
    ("a1", "a2"),
    (
        (
            Stimme("klavier_alt", "tupfen", 0.5, -0.15, 0.3, 0, 40),
            Stimme("kontrabass_pizz", "bass_grund", 0.55, 0.0, 0.2, 1, 46),
        ),
        singt("horn", 50, frozenset({"a1", "a2"})),
        farbe("vibraphon", 36, 0.4),
    ),
    "warm",
    "Müde und froh: das Horn singt den Kopf über einem absteigenden Bass, altes Klavier.",
)

STUECKE = (
    MAPLE_FALLS,
    MAPLE_FALLS_NACHT,
    MAPLE_FALLS_INNEN,
    MAPLE_FALLS_CLUB,
    MAPLE_FALLS_LERNEN,
    MAPLE_FALLS_CLUBKAMPF,
    BUSFAHRT,
)
