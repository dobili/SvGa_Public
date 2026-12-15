"""Ironwood: das einprägsame Ortsthema in f-Moll, der Schmiedehammer, die Fanfare (Klangplan A0, 2A1).

Warum: Ironwood ist fest und schwer, das Gegenstück zu Riverton (Etappe Akt 2, 22.11.2026):

- Kopf (2 Takte): F As C | Des C. Steigender Moll-Dreiklang, dann das lange Des (kleine Sexte) als
  Kennzeichen, zurück auf C. Seit 7.12.2026 dorisch (Wunsch des Autors: Moll auf Dauer zu schwer).
- Die Ortsfassungen (Stadt, Nacht, Kantine, Feier, Clubkampf) stehen seit der Hörprobe Akt 2
  (15.12.2026) in akt2_eisen.py, jede in eigener Tonart und eigenem Rhythmus (akt2_teile.py).
- Hier bleiben das Thema (Zitate in Akt 4: akt4_koepfe.py), der Schmiedehammer für alle Fassungen
  und die Fanfare.

Ersatz (die freien Bibliotheken haben keinen Amboss): Der Schmiedehammer ist ein kurzer, sehr
tiefer Ton des trockenen Flügels (der Schlag) zusammen mit einer kurzen Röhrenglocke (das Metall).
"""

from pipeline.abenteuer.ton.satzplan import Stimme, Teil
from pipeline.abenteuer.ton.stuecke.kurz import kurz

TONART = "f"
AKT = 2
OBEN = 1
# Kennung der Linie, auf der der Hammer schlägt (akt2_eisen.py setzt sie je Takt).
HAMMER = "hammer"

# Dorisch seit 7.12.2026 (Wunsch des Autors: Moll auf acht Karten tags und nachts war auf Dauer
# zu schwer): Die Unterdominante ist Dur (B statt b), die Melodie nimmt darüber das D statt Des.
KOPF = "1:1 3:1 5:2 | 6:3 5:1"
A_AKKORDE = "i | VI | IV | V"
A_MELODIE = f"{KOPF} | 4:1 #6:1 1':2 | 5:4"


def hammerstimmen(lautstaerke: float, hall: float) -> tuple[Stimme, ...]:
    """Der Schmiedehammer: tiefer Schlag des trockenen Flügels und das Klingen der Röhrenglocke."""
    return (
        Stimme("klavier_trocken", "noten", lautstaerke, 0.0, hall, -2, 72, kennung=HAMMER),
        Stimme("roehrenglocken", "noten", lautstaerke * 0.45, 0.3, hall + 0.15, OBEN, 50, kennung=HAMMER),
    )


FANFARE_IRONWOOD = kurz(
    "fanfare.ironwood",
    "Fanfare, Ironwood",
    112,
    4,
    Teil(
        "I | I",
        "1:0.5 3:0.5 5:0.5 1':2.5 | r:4",
        {"aha": "r:4 | 2':0.25 5':0.5 1'':3.25", HAMMER: ">1:0.25 r:3.75 | r:4"},
    ),
    (
        Stimme("horn", "melodie", 0.85, 0.15, 0.3, OBEN, 72),
        Stimme("posaune", "stoss", 0.6, -0.25, 0.3, -1, 60),
        Stimme("tuba", "bass_grund", 0.65, 0.0, 0.3, 1, 60),
        *hammerstimmen(0.8, 0.3),
        Stimme("glockenspiel", "noten", 0.6, 0.3, 0.4, OBEN, 70, kennung="aha"),
    ),
    "Horn, Posaune, Tuba und ein Hammerschlag: F-Dur-Dreiklang aufwärts, endet mit dem Aha.",
    tonart="F",
    akt=AKT,
)

STUECKE = (FANFARE_IRONWOOD,)
