"""Riverton: das einprägsame Stadtthema in c-Moll, Pops' Erzählung, die Fanfare (Klangplan A0, 2A1).

Warum: Riverton hat einen Kopf zum Mitsummen (Etappe Akt 2, 22.11.2026):

- Kopf (2 Takte): C Es G As | G Es C. Der steigende Moll-Dreiklang, die kleine Sexte As über der
  Quinte ist das Kennzeichen, dann fällt die Linie zurück.
- Die Ortsfassungen (Stadt, Nacht, Pavillon, Schuppen, Clubkampf) stehen seit der Hörprobe Akt 2
  (15.12.2026) in akt2_fluss.py, jede in eigener Tonart und eigenem Rhythmus (akt2_teile.py).
- Hier bleiben das Thema in c-Moll (Zitate in Akt 3 und 4: akt3_motive.py, akt4_koepfe.py) und die
  kurze Szenenmusik aus Ink: Pops' Erzählung (nur Kontrabass). Der Wohnwagen ist seit 15.12.2026
  ebenfalls in akt2_fluss.py (Kartenmusik, Stimmungsregel A0.13: warm statt traurig).
"""

from pipeline.abenteuer.ton.satzplan import Satz, Stimme, Teil
from pipeline.abenteuer.ton.stuecke.kurz import kurz

TONART = "c"
OBEN = 1
AKT = 2
LEICHTER_SWING = 1 / 8

KOPF = "1:1/2 3:1/2 5:2 6:1 | 5:3/2 3:1/2 1:2"
A = Teil("i | i | iv | V7", f"{KOPF} | 4:1/2 6:1/2 1':2 6:1 | 5:3/2 4:1/2 2:2")
A2 = Teil("i | i | iv V7 | i", f"{KOPF} | 4:1 6:1 5:1 #7,:1 | 1:4")
A_OFFEN = Teil("i | i | iv | V7", f"{KOPF} | 4:1 6:1 5:1 #7,:1 | 5:1 4:1 2:1 #7,:1")
# B: Die Trompete schweigt; das Klavier antwortet tief (als Melodie des Teils), endet auf G7.
B = Teil(
    "III | VI | iiø | V7 | III | VI | iv | V7",
    "3:2 5:2 | 6:2 1':2 | 4:2 6:2 | 5:2 #7,:2 | 3:2 5:2 | 6:2 4:2 | 1:2 4:2 | 2:2 #7,:2",
)
TEILE = {"a": A, "a2": A2, "b": B, "a3": A_OFFEN}
# Kurze Form der Solostücke: A, B, A' offen (nicht auf der ausklingenden Tonika, A0.6).
FORM_KURZ = ("a", "b", "a3")


RIVERTON_POPS = Satz(
    "riverton.pops",
    "Riverton, Pops erzählt",
    TONART,
    # 88 statt 80 und ein leise gestrichener Grundton: Bei dünner Besetzung fallen die einzelnen
    # Anschläge sonst als Spitzen über den Pausen auf (A0.6).
    88,
    4,
    TEILE,
    FORM_KURZ,
    (
        # Begleitung kräftiger, Melodie leiser angeschlagen: weniger Spitzen über dem Mittel (A0.6).
        Stimme("kontrabass_pizz", "melodie", 0.6, 0.05, 0.3, 0, 46),
        Stimme("kontrabass_pizz", "bass_grund", 0.7, -0.05, 0.3, 0, 48),
        Stimme("kontrabass", "halten", 0.55, 0.0, 0.35, 0, 40),
    ),
    swing=LEICHTER_SWING,
    akt=AKT,
    stimmung="warm",
    beschreibung="Erinnerung, Respekt: das Stadtthema gezupft, darunter leise gestrichen.",
)

# Fanfare in Riverton: der Dur-Dreiklang über C6, gedämpfte Trompete, endet mit dem Aha.
FANFARE_RIVERTON = kurz(
    "fanfare.riverton",
    "Fanfare, Riverton",
    120,
    4,
    Teil("I6 | I6", "1:0.5 3:0.5 5:0.5 1':2.5 | r:4", {"aha": "r:4 | 2':0.25 5':0.5 1'':3.25"}),
    (
        Stimme("trompete_gedaempft", "melodie", 0.85, 0.15, 0.25, OBEN, 72),
        Stimme("klavier", "stoss", 0.5, -0.25, 0.25, 0, 54),
        Stimme("kontrabass_pizz", "bass_grund", 0.7, 0.0, 0.15, 1, 62),
        Stimme("glockenspiel", "noten", 0.6, 0.3, 0.4, OBEN, 70, kennung="aha"),
    ),
    "Gedämpfte Trompete, Klavier, Bass, Glockenspiel: Dur-Dreiklang aufwärts, endet mit dem Aha.",
    tonart="C",
    akt=AKT,
)

STUECKE = (RIVERTON_POPS, FANFARE_RIVERTON)
