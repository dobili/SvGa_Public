"""Akt 3, Wüste und Desert Springs: Wüstenzug, Ortsthema, Clubkampf gegen Mira, Mira und der Held,
Nacht am Motel.

Seit 15.12.2026 (Akt 3 mit eigenem Klang, Klangplan A0.16) stehen die Ortsfassungen in
akt3_sand.py; hier bleiben die Köpfe (Zitate in Akt 4) und die Musik der Figuren.

Warum: Desert Springs ist trocken, hell und tröstlich (Klangplan 3A1), mit viel Raum zwischen den
Tönen; das Ortsthema steht in E-Dur, der Tonart der offenen Gitarre. Seit der Umstellung auf A0
(Etappe Akt 3, 22.11.2026) hat es einen Kopf (H E' Dis H | Cis), Form A A' B A' offen, drei Spuren
(Zusatz: das Windspiel) und Fassungen für Nacht und drinnen. Der Wüstenzug spielt das Thema von
Maple Falls weit und langsam. Miras Motiv ist Ambroses Kopf doppelt so schnell mit der reinen 4
(5 – 3 – 4 – 2, A1, „Mira“), verspielt wiederholt und umspielt; das Thema des Helden ist
2 – 3 – 5 · 2 – 3 – 5 – 6 · 5 – 3 – 2 – 1 (A1, „Held, vollständig“). Der Clubkampf ist die
Steigerung des Kampfthemas von Akt 3 (akt3_siliconbay.py) mit der reinen 4; im B-Teil singt das
Cello den Helden, Miras Motiv auf der Ukulele ist die Zusatzspur. Nach „Atme“ laufen Mira und der
Held im selben Tempo. Am Motel spielt die Slide-Gitarre allein, darüber leise der Held, kein Glockenspiel (das
Nachtstück bleibt Kapitel 14, 55 und 59 vorbehalten).

Ersatz: Die Slide-Gitarre ist die unverzerrte E-Gitarre mit viel Hall (ein Gleiten zwischen den
Tönen kann der Satzplan nicht schreiben), das Windspiel ein leises Glockenspiel in der Pentatonik.
"""

from pipeline.abenteuer.ton.satzplan import Satz, Stimme, Teil

TONART = "E"
OBEN = 1
AKT = 3


def nur(*teile: str) -> frozenset[str]:
    """Kurzform für die Teile, in denen eine Stimme spielt."""
    return frozenset(teile)


# --- Miras Motiv (A1): Kopf doppelt so schnell mit reiner 4, dann umspielt, endet auf der 5 ---
MIRA = (
    "5:1/2 3:1 4:1/2 2:5/4 r:3/4 | "
    "5:1/4 6:1/4 5:1/4 3:1/4 3:1/2 4:1/2 2:1/4 3:1/4 4:1/4 2:1/4 2:1 | "
    "5:1/2 3:1/2 4:1/2 2:1/2 5:1/2 3:1/2 4:1/4 3:1/4 2:1/2 | "
    "2:1/4 3:1/4 2:1/4 7,:1/4 5,:1 r:2"
)
MIRA_AKKORDE = "I ii | I ii | I | V"
# Der Held vollständig in den Werten aus motive.HELD_VOLLSTAENDIG (vier Takte) ...
HELD = "2:1 3:1 5:2 | 2:1 3:1 5:1 6:1 | 5:1 3:1 2:1 1:4 r:1"
HELD_AKKORDE = "V | V vi7 | I | I"

# --- Desert Springs (A0, Etappe Akt 3): Kopf H E' Dis H | Cis H Gis ---
# Der Quartsprung hinauf ist das Kennzeichen; die Linie fällt in Schritten. Ohne Pausen: Mit Pausen
# und langen Tönen der Slide-Gitarre schwankte die Lautheit zu stark (LRA über 5, A0.6).
KOPF = "5:1 1':1 7:1 5:1 | 6:2 5:1 3:1"
A = Teil("I | IV | I | V", f"{KOPF} | 3:2 5:1 3:1 | 2:2 3:1 2:1")
A2 = Teil("I | IV | IV V | I", f"{KOPF} | 4:1 3:1 2:1 7,:1 | 1:4")
# Letzter Takt in Vierteln zurück zum Kopf (Naht der Schleife, A0.6).
A_OFFEN = Teil("I | IV | ii | V", f"{KOPF} | 4:1 3:1 2:1 7,:1 | 2:1 3:1 4:1 7,:1")
# B: Die Slide-Gitarre schweigt, die Gitarre antwortet (als Melodie des Teils), endet auf V7.
B = Teil(
    "IV | I | vi | V | IV | I | ii | V7",
    "1':2 6:2 | 1':2 6:1 5:1 | 6:2 4:2 | 5:4 | 4:2 6:2 | 5:2 3:2 | 2:2 4:2 | 5:2 7,:2",
)
WINDSPIEL_1 = "r:4 | r:2.5 5':0.25 1'':0.25 6':1 | r:4 | r:1 3':0.25 5':0.25 2':0.5 r:2"
WINDSPIEL_2 = "r:4 | r:3 6':0.25 5':0.25 3':0.5 | r:4 | r:2 2':0.25 3':0.25 5':1.5"
WIND = {"a": WINDSPIEL_1, "a2": WINDSPIEL_2, "b": f"{WINDSPIEL_1} | {WINDSPIEL_2}", "a3": WINDSPIEL_1}
WIND_STIMME = (Stimme("glockenspiel", "noten", 0.3, 0.4, 0.55, OBEN, 30, kennung="wind"),)


# --- Nach „Atme“: Miras Motiv und der Held im selben Tempo ---
MIRA_HELD_AKKORDE = "V | V | I | Imaj7"
MIRA_HELD = Satz(
    "mira.held",
    "Mira und der Held",
    TONART,
    120,
    4,
    {
        "m1": Teil(MIRA_HELD_AKKORDE, MIRA, {"held": HELD}),
        "m2": Teil(MIRA_HELD_AKKORDE, MIRA, {"held": HELD}),
    },
    ("m1", "m1", "m2", "m2", "m1", "m2", "m1", "m2"),
    (
        Stimme("gitarre", "melodie", 0.75, 0.25, 0.25, OBEN, 54),
        Stimme("klavier", "noten", 0.95, -0.15, 0.3, OBEN, 54, nur("m1"), "held"),
        Stimme("cello", "noten", 0.9, -0.1, 0.3, 0, 56, nur("m2"), "held"),
        Stimme("gitarre", "zupfen", 0.45, -0.3, 0.25, 0, 34),
        Stimme("kontrabass_pizz", "bass_grund", 0.55, 0.0, 0.2, 1, 46),
        Stimme("schlagwerk", "klatschen", 0.25, 0.3, 0.2, staerke=42, teile=nur("m2")),
    ),
    akt=AKT,
    stimmung="entschlossen",
    beschreibung="Zäh und schön: Miras Motiv und das Thema des Helden miteinander, im selben Tempo.",
)

# --- Nacht am Motel (Kap. 46): Slide-Gitarre allein, darüber leise der Held ---
STILL_1 = Teil("I | IV | vi | V", linien={"slide": "5:4 | 6:2 5:2 | 3:4 | 2:4"})
STILL_2 = Teil("vi | IV | I | V", linien={"slide": "3:4 | 4:2 6:2 | 5:4 | 2:4"})
MOTEL_NACHT = Satz(
    "motel.nacht",
    "Nacht am Motel",
    TONART,
    50,
    4,
    {"s1": STILL_1, "s2": STILL_2, "held": Teil(HELD_AKKORDE, HELD)},
    ("s1", "held", "s1", "held", "s2", "held", "s1", "held"),
    (
        Stimme("egitarre", "zupfen", 0.7, -0.2, 0.55, 0, 34),
        Stimme("egitarre", "noten", 0.7, 0.1, 0.6, OBEN, 46, kennung="slide"),
        Stimme("gitarre", "melodie", 0.65, 0.25, 0.45, OBEN, 40, nur("held")),
    ),
    akt=AKT,
    stimmung="vertraeumt",
    beschreibung="Weit, leer, zärtlich: Slide-Gitarre allein, darüber leise das Thema des Helden.",
)

STUECKE = (
    MIRA_HELD,
    MOTEL_NACHT,
)
