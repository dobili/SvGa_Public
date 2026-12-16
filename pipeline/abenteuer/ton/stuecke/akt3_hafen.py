"""Port Delacroix und die Fähre neu (Akt 3 mit eigenem Klang, 15.12.2026; Klangplan A0.16).

Warum: Akt 3 soll sich deutlich von Akt 2 (Blech, Polka, Marsch) und Akt 1 unterscheiden (Wunsch des
Autors). Port Delacroix ist Hafen und Straßenmusik: Second Line aus New Orleans, Septakkorde und
Tritonus-Substitution; die Melodie trägt das Kneipenklavier, die Tuba spielt Sousaphon.

- Port Delacroix: Es-Dur, Second Line 4/4; Kneipenklavier über Tuba, Strumstick (Banjo) und
  Second-Line-Trommel, Posaune antwortet, Trompetenstöße als Farbe.
- Nacht: c-Moll, Ballade 4/4; Violinen über Klavier, laufendem Bass und Besen, Cello antwortet.
- Innen: E-Dur, Calypso über Sextakkorden; Orgel über Gitarre und Tresillo-Bass, Marimba antwortet.
- Fähre: C-Dur, Barkarole im 6/8 mit Terzfall; Cello über Gitarre und Bass, Schiffsglocke.

Odile, die Trauer, Rémy und Céleste bleiben in akt3_delacroix.py (Szenenmusik der Figuren).
"""

from pipeline.abenteuer.ton.satzplan import Stimme
from pipeline.abenteuer.ton.stuecke import akt3_teile as T
from pipeline.abenteuer.ton.stuecke.akt1_bau import satz, singt

AKT = 3


def _farbe(
    instrument: str, rolle: str, staerke: int, lautstaerke: float = 0.4, oktave: int = 0
) -> tuple[Stimme, ...]:
    """Zusatzspur aus einem Muster (keine eigene Linie)."""
    return (Stimme(instrument, rolle, lautstaerke, 0.0, 0.3, oktave, staerke),)


PORT_DELACROIX = satz(
    ("portDelacroix", "Port Delacroix", "Es", 112, 4),
    T.SECOND_LINE,
    T.FORM,
    (
        (
            Stimme("tuba", "bass_zweier", 0.75, 0.0, 0.2, 1, 60),
            Stimme("strumstick", "schlagen", 0.45, -0.3, 0.2, 0, 46),
            Stimme("schlagwerk", "zweite_linie", 0.4, 0.25, 0.15, staerke=56),
        ),
        singt("kneipenklavier", 60, T.MELODIE, "posaune", hall=0.25),
        _farbe("trompete", "stoss", 48, 0.35),
    ),
    "munter",
    "Hafen, Straßenmusik: der Kopf auf dem Kneipenklavier als Second Line, Tuba, Banjo, Trommel.",
    akt=AKT,
)

PORT_DELACROIX_NACHT = satz(
    ("portDelacroix.nacht", "Port Delacroix, Nacht", "c", 72, 4),
    T.DELACROIX_MOLL,
    T.FORM,
    (
        (
            Stimme("klavier", "tupfen", 0.35, -0.25, 0.35, 0, 36),
            Stimme("kontrabass_pizz", "bass_laufend", 0.7, 0.0, 0.25, 1, 54),
            Stimme("schlagwerk", "besen", 0.3, 0.25, 0.25, staerke=44),
        ),
        singt("violinen", 54, T.MELODIE, "cello", hall=0.45),
        _farbe("klarinette", "halten", 32, 0.3),
    ),
    "vertraeumt",
    "Nacht am Hafen: der Kopf in Moll als Ballade, Violinen über Klavier, Bass und Besen.",
    akt=AKT,
)

PORT_DELACROIX_INNEN = satz(
    ("portDelacroix.innen", "Port Delacroix, innen", "E", 104, 4),
    T.CALYPSO,
    T.FORM,
    (
        (
            Stimme("gitarre", "schlagen", 0.5, -0.3, 0.2, 0, 44),
            Stimme("ebass", "tresillo", 0.7, 0.0, 0.15, 1, 58),
            Stimme("schlagwerk", "schellen", 0.3, 0.25, 0.2, staerke=48),
        ),
        singt("hammond", 54, T.MELODIE, "marimba", hall=0.3, anhebung=1.2),
        _farbe("marimba", "tupfen", 40, 0.3),
    ),
    "heiter",
    "Drinnen, warm: der Kopf als Calypso, Orgel über Gitarre und Tresillo-Bass, Marimba.",
    akt=AKT,
)

FAEHRE = satz(
    ("faehre", "Fähre", "C", 150, 3),
    T.FAEHRE,
    T.FORM,
    (
        (
            Stimme("gitarre", "zupfen", 0.6, -0.25, 0.35, 0, 42),
            Stimme("kontrabass", "bass_grund", 0.5, 0.0, 0.35, 1, 40),
        ),
        singt("cello", 56, T.MELODIE, "bratschen", oktave=0, hall=0.4),
        _farbe("roehrenglocken", "stoss", 34, 0.25, 1),
    ),
    "ruhig",
    "Weit und salzig: der Kopf der Fähre als Barkarole im 6/8, Cello, Gitarre, Schiffsglocke.",
    akt=AKT,
)

STUECKE = (PORT_DELACROIX, PORT_DELACROIX_NACHT, PORT_DELACROIX_INNEN, FAEHRE)
