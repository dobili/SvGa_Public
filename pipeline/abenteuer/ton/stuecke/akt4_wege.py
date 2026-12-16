"""Akt 4, Wege und Landschaften: Hochebene, Pinewood, Staubstraße, Seeufer, Herbst, Wald, Leuchtturm.

Seit 15.12.2026 (Akt 4 mit eigenem Klang, Klangplan A0.16) stehen Hochebene, Fahrt, Pinewood,
Staubstraße, Seeufer und Herbst in akt4_land.py; hier bleiben der Kopf der Hochebene, der Wald
und der Leuchtturm.

Warum: Das Wegthema ist in jedem Akt das Thema von Maple Falls in anderer Besetzung (Klangplan A2,
„weg“; Grundsatz 2). In Akt 4 fährt es mit der Slide-Gitarre zur Hochebene und nimmt das Thema
des Helden als zweite Stimme mit (`weg.wueste.held`), wird in Pinewood verspielt, verliert auf der
Staubstraße die Farbe und kehrt am Seeufer in voller Besetzung zurück. Im Herbst klingt es wie in
Kapitel 1, nur Gitarre. Die Hochebene bekommt ein eigenes, heutiges Thema (Flöte, Handtrommel,
Gitarre). Der Wald hat nur einen Orgelpunkt, der Leuchtturm einen tiefen Ton je Aufleuchten.

Ersatz: Die Slide-Gitarre ist die E-Gitarre (clean, mit viel Hall), das Banjo der Strumstick, die
Fiedel die Geige, die Handtrommel das Tamburin mit Schellenei. Die Staubstraße verliert ihre
Obertöne im Klangplan mit den Farbstufen der Karte (T22, Tiefpass, dann Hochpass); ein Filter je
Farbstufe gehört in die App. Diese Datei liefert das Wegthema dafür, leise und schlicht besetzt.
"""

from pipeline.abenteuer.ton.satzplan import Satz, Stimme, Teil

AKT = 4
# --- Hochebene (A0, Etappe Akt 4): D-Dur, heutig, mit Humor ---
# Kopf D' A H D' | H G A: Er tippt zweimal auf das hohe D, mit Pausen an unerwarteter Stelle.
KOPF = "1':1/2 r:1/2 5:1/2 6:1/2 1':1 r:1 | 6:1/2 4:1/2 5:2 r:1"
# Wald: ein tiefer Orgelpunkt auf der 1, zwei Stimmen versetzt, damit der Ton nie abreißt.
ORGELPUNKT = Teil(
    "N.C. | N.C. | N.C. | N.C.",
    linien={"orgel": "1,:8 1,:8", "bass": "r:4 1,:8 1,:4"},
)
WALD_ORGELPUNKT = Satz(
    "wald.orgelpunkt",
    "Wald, Orgelpunkt",
    "G",
    60,
    4,
    {"p": ORGELPUNKT},
    ("p",) * 8,
    (
        Stimme("orgel", "noten", 0.7, 0.0, 0.5, -1, 40, kennung="orgel"),
        Stimme("kontrabass", "noten", 0.5, 0.0, 0.5, 0, 34, kennung="bass"),
    ),
    akt=AKT,
    pegel_db=-10.0,
    stimmung="geheimnisvoll",
    beschreibung="Stille, Ehrfurcht: ein tiefer, langer Ton wie ein Orgelpunkt, kaum hörbar.",
)

# Leuchtturm: zwei Aufleuchten in zwölf Sekunden, je ein tiefer Ton (Klavier und Kontrabass).
LICHT = Teil("N.C. | N.C. | N.C. | N.C.", linien={"licht": "1,:5 r:1 1,:5 r:1"})
LEUCHTTURM = Satz(
    "leuchtturm",
    "Leuchtturm",
    "G",
    60,
    3,
    {"l": LICHT},
    ("l",),
    (
        Stimme("klavier", "noten", 0.7, 0.0, 0.5, 0, 50, kennung="licht"),
        Stimme("kontrabass", "noten", 0.6, 0.0, 0.5, 0, 46, kennung="licht"),
    ),
    akt=AKT,
    pegel_db=-6.0,
    stimmung="ruhig",
    beschreibung="Ruhig: ein tiefer, langsamer Ton für jedes Aufleuchten.",
)

STUECKE = (WALD_ORGELPUNKT, LEUCHTTURM)
