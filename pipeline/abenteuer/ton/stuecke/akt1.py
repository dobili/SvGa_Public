"""Weitere Stücke von Akt 1: das Diner und das Nachtstück.

Warum: Klangplan A0 (einprägsame Ortsthemen, vom Autor freigegeben am 22.11.2026). Das Diner hat
einen eigenen Kopf, einen Blues aus der Jukebox: G A G E | C' B G, die blaue Septime als
Kennzeichen, in drei Spuren (grund, melodie, zusatz). Das Nachtstück (Szenenstück, genau dreimal im
Spiel) bleibt. Die Wege (Landstraße, Kürbishof, Flussweg, Zedernpfad) stehen seit dem 14.12.2026 in
akt1_wege.py, jeder mit eigener Tonart, Takt, Harmonie und Besetzung.
"""

from pipeline.abenteuer.ton.satzplan import Satz, Stimme, Teil
from pipeline.abenteuer.ton.stuecke.maple import GEGEN_ANHEBUNG, mit_spuren

OBEN = 1


def nur(*teile: str) -> frozenset[str]:
    """Kurzform für die Teile, in denen eine Stimme spielt."""
    return frozenset(teile)


# Diner: ein eigener Kopf im Blues, frech und warm, aus der Jukebox (C, 112, geswingt).
DINER_KOPF = "5:1 6:1/2 5:1/2 3:2 | 1':2 b7:1 5:1"
DINER_A = Teil("I7 | IV7 | I7 | V7", f"{DINER_KOPF} | 5:1 6:1/2 5:1/2 3:1 1:1 | 2:2 r:2")
DINER_A2 = Teil("I7 | IV7 | V7 | I7", f"{DINER_KOPF} | 4:1 3:1 2:1 7,:1 | 1:2 r:2")
DINER_B = Teil(
    "IV7 | IV7 | I7 | I7 | IV7 | IV7 | V7 | V7",
    "1:1 b3:1 4:1 #4:1 | 5:2 4:2 | 3:1 1:1 5,:1 6,:1 | b7,:2 1:2 | "
    "1:1 b3:1 4:1 #4:1 | 5:2 b7:2 | 5:2 4:2 | 2:4",
)
# Schluss mit Aufgang zurück zum Kopf, damit die Naht nicht absackt (A0.6).
DINER_OFFEN = Teil("I7 | IV7 | I7 | V7", f"{DINER_KOPF} | 4:1 3:1 2:1 7,:1 | 2:1 3:1 4:1 #4:1")
_DINER_STIMMEN, _DINER_SPUREN = mit_spuren(
    (
        Stimme("kontrabass_pizz", "bass_laufend", 0.8, 0.0, 0.15, 1, 62),
        Stimme("schlagwerk", "besen", 0.45, 0.25, 0.15, staerke=54),
        Stimme("hammond", "halten", 0.4, -0.2, 0.2, 0, 42),
    ),
    (
        Stimme("egitarre", "melodie", 0.8, 0.2, 0.2, OBEN, 64, nur("a", "a2", "a3")),
        Stimme("hammond", "melodie", 0.65 * GEGEN_ANHEBUNG, 0.15, 0.2, 0, 58, nur("b")),
    ),
    (Stimme("egitarre", "tupfen", 0.45, 0.0, 0.2, -1, 46),),
)
DINER = Satz(
    "diner",
    "Diner",
    "C",
    112,
    4,
    {"a": DINER_A, "a2": DINER_A2, "b": DINER_B, "a3": DINER_OFFEN},
    ("a", "a2", "b", "a3"),
    _DINER_STIMMEN,
    swing=1 / 6,
    klangbild="lautsprecher",
    spuren=_DINER_SPUREN,
    zusatz="jukebox",
    beschreibung="Frech, warm, Abend: der Blueskopf aus der Jukebox, E-Gitarre, Orgel, Bass und Besen.",
    stimmung="munter",
)

# Nachtstück: weit und zärtlich, Klavier hoch, Glockenspiel, ein Hauch Streicher (D-Dur).
NACHT_A = Teil(
    "I | iii | IV | I | vi | IV | ii | V",
    "5:3 6:1 | 5:2 3:2 | 4:3 3:1 | 2:4 | 2:1 3:1 5:2 | 6:2 5:2 | 4:1 3:1 2:2 | 2:4",
)
NACHT_B = Teil(
    "IV | V | iii | vi | ii | V | I | I",
    "6:2 1':2 | 7:2 5:2 | 5:3 3:1 | 6:4 | 4:2 6:2 | 5:2 2:2 | 3:4 | 1:4",
)
NACHTSTUECK = Satz(
    "nachtstueck",
    "Nachtstück",
    "D",
    54,
    4,
    {"vor": Teil("I | IV"), "a": NACHT_A, "b": NACHT_B, "a2": NACHT_A, "b2": NACHT_B},
    ("vor", "a", "b", "a2", "b2"),
    (
        Stimme("klavier", "melodie", 0.8, 0.1, 0.5, OBEN, 46, nur("a", "b", "a2", "b2")),
        Stimme("glockenspiel", "melodie", 0.4, 0.3, 0.55, OBEN, 40, nur("b", "b2")),
        Stimme("klavier", "harfe", 0.5, -0.2, 0.5, 0, 34),
        Stimme("violinen", "halten", 0.4, 0.0, 0.5, 0, 30, nur("a2", "b2")),
    ),
    beschreibung="Weit, zärtlich: Klavier in hoher Lage, Glockenspiel, ein Hauch Streicher.",
    stimmung="vertraeumt",
)

STUECKE = (DINER, NACHTSTUECK)
