"""Heimat in Akt 2: das Klavier in Maple Falls nach dem Verbot (Kapitel 23, Klangplan 2A1).

Warum: In der Küche von Maple Falls nach dem Verbot spielt das Thema von Maple Falls langsam auf dem
Klavier allein (Ink: ``#musik:mapleFalls.klavier``, kurze Szenenmusik). Die Wege von Akt 2
(Zedernwald, Kanalweg) stehen seit der Hörprobe Akt 2 (15.12.2026) in akt2_strecken.py.
"""

from pipeline.abenteuer.ton.satzplan import Satz, Stimme
from pipeline.abenteuer.ton.stuecke.maple import teile as maple_teile

AKT = 2
OBEN = 1

MAPLE_FALLS_KLAVIER = Satz(
    "mapleFalls.klavier",
    "Maple Falls, Klavier allein",
    "G",
    # 66 statt 60: Die einzelnen Anschläge fallen sonst als Spitzen auf (A0.6).
    66,
    4,
    maple_teile(),
    ("a1", "a2", "b", "a5", "a6"),
    (
        # Wiegende Begleitung kräftiger: weniger Spitzen der Melodie über dem Mittel (A0.6).
        Stimme("klavier", "melodie", 0.65, 0.1, 0.4, OBEN, 44),
        Stimme("klavier", "wiegen", 0.8, -0.1, 0.4, -1, 40),
    ),
    akt=AKT,
    stimmung="traurig",
    beschreibung="Allein, traurig: das Thema von Maple Falls langsam auf dem Klavier allein.",
)

STUECKE = (MAPLE_FALLS_KLAVIER,)
