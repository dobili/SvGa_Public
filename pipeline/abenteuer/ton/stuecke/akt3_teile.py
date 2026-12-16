"""Neue Teile für Akt 3: Silicon Bay, Port Delacroix, Desert Springs, Fähre, Bus und Wüste.

Warum (Auftrag des Autors, 15.12.2026): Jeder Akt klingt deutlich anders als der davor. Akt 1 lebt
von Bordun, Plagalschlüssen und Modi im 3/4 und 6/8, Akt 2 von Polka, Marsch, Tango, Swing und
Zwischendominanten. Akt 3 nimmt eigene Rhythmen (5/4, Bossa nova, Barkarole, Second Line, Calypso,
Lope des Westerns, Cowboy-Walzer, Boom-Chick) und eigene Akkordideen: lydische Planing mit add9 und
sus2, Ungarisch-Moll im Kampf (i – II mit der ♯4), Tritonus-Substitution (bII7), Terzfall,
Westernkadenz I – bVI – bVII, Terzverwandtschaft (iii, III7).

Die Köpfe bleiben: Silicon Bay 3 – 5 – ♯4 – 5 | 2' – 1' – 5 (die ♯4 ist der Konzernton), Port
Delacroix 5 – 6 – 1' | 6 – 5, Desert Springs 5 – 1' – 7 – 5 | 6 – 5 – 3, Fähre 1 – 2 – 3 | 6 – 5,
auf Bus und Wüste Maple Falls 1 – 2 – 3 – 5 | 1' – 6 – 5. Schreibweise wie satzplan.py; im 5/4 hat
jeder Takt fünf Schläge, im 6/8 ist ein Akkordtakt drei Achtel lang.
"""

from pipeline.abenteuer.ton.satzplan import Teil

FORM = ("a", "a2", "b", "a3")
MELODIE = frozenset({"a", "a2", "a3"})

# ---------------------------------------------------------------- Silicon Bay: 5/4, lydisch
SB_KOPF = "3:1 5:1 #4:1 5:2 | 2':2 1':1 5:2"
# Die ♯4 liegt oben als Fläche (Klangplan 3A1), je Takt fünf Schläge.
OBEN = "#4':5"


def _oben(akkorde: str) -> dict[str, str]:
    """Die liegende ♯4 über alle Takte eines Teils (Linie „oben“)."""
    return {"oben": " | ".join([OBEN] * len(akkorde.split("|")))}


def _sb(akkorde: str, melodie: str) -> Teil:
    """Ein Teil von Silicon Bay mit der liegenden ♯4."""
    return Teil(akkorde, melodie, _oben(akkorde))


SILICON = {
    "a": _sb("Iadd9 | II | Imaj7 | IIsus2", f"{SB_KOPF} | 3:1 5:1 #4:1 2:2 | 3:3 2:2"),
    "a2": _sb("Iadd9 | II | vi7 | Imaj7", f"{SB_KOPF} | 6:1 5:1 #4:1 2:2 | 1:5"),
    "b": _sb(
        "IVmaj7 | V | Imaj7 | vi7 | IVmaj7 | V | IIsus2 | II",
        "6:2 1':1 6:1 4:1 | 5:2 7:1 2':2 | 1':1 7:1 5:1 3:2 | 6:5 | 4:2 6:1 1':2 | 7:2 2':1 5:2 | "
        "6:2 3:1 2:2 | #4:2 2:1 #4:2",
    ),
    "a3": _sb("Iadd9 | II | vi7 | IIsus2", f"{SB_KOPF} | 6:1 5:1 #4:1 2:2 | 3:1 #4:1 5:1 #4:2"),
}

# ---------------------------------------------------------------- Kampfthema Akt 3: 5/4, Ungarisch-Moll
# Der Kopf von Silicon Bay in Achteln über i – II (Moll mit der ♯4); Desert Springs nimmt die reine 4.
KAMPF_KOPF = "3:1/2 5:1/2 #4:1/2 5:1/2 2':1 r:1 5:1 | 2':3/4 1':1/4 5:1 r:1/2 #4:1/2 5:2"
KAMPF = {
    "a": Teil("i | II | i | II", f"{KAMPF_KOPF} | 3:1/2 5:1/2 #4:1/2 2:1/2 3:1 r:1 1:1 | 2:2 #4:2 r:1"),
    "a2": Teil("i | II | VI | V7", f"{KAMPF_KOPF} | 6:1/2 5:1/2 #4:1/2 2:1/2 1:3 | #7,:2 2:1 5:2"),
    "b": Teil(
        "VI | VI | iv | iv | II | II | V7 | V7",
        "1:1/2 1:1/2 3:1 1:1 6,:2 | 3:1 1:1 6,:1 3:2 | 4:1/2 4:1/2 6:1 4:1 1:2 | 6:5 | "
        "2:1/2 2:1/2 #4:1 2:1 6,:2 | #4:5 | 5:1/2 5:1/2 #7,:1 2:1 4:2 | #7,:2 2:1 #7,:2",
    ),
    "a3": Teil(
        "i | II | i | V7", f"{KAMPF_KOPF} | 3:1/2 5:1/2 #4:1/2 2:1/2 3:1 r:1 1:1 | 2:1 #7,:1 5,:1 #7,:2"
    ),
}


def rein(teile: dict[str, Teil]) -> dict[str, Teil]:
    """Dieselben Teile mit der reinen 4 statt der ♯4 (II wird iiø). Beispiel: Desert Springs, Clubkampf."""
    return {
        name: Teil(
            " ".join("iiø" if a == "II" else a for a in t.akkorde.split(" ")),
            t.melodie.replace("#4", "4"),
            t.linien,
        )
        for name, t in teile.items()
    }


# ---------------------------------------------------------------- Bus: Bossa nova, Moll
MAPLE_KOPF = "1:1 2:1 3:1 5:1 | 1':3/2 6:1/2 5:2"
# Tritonus-Substitution: bII7 statt V7 am Ende des A-Teils.
BOSSA = {
    "a": Teil("i7 | VImaj7 | iiø | bII7", f"{MAPLE_KOPF} | 2:1 4:1 6:1 4:1 | 4:2 6:2"),
    "a2": Teil("i7 | VImaj7 | iiø V7 | i7", f"{MAPLE_KOPF} | 2:1 4:1 5:1 #7,:1 | 1:4"),
    "b": Teil(
        "iv7 | VII7 | IIImaj7 | VImaj7 | iiø | bII7 | i7 | V7",
        "6:2 4:1 1:1 | 7:2 2':2 | 3:1 5:1 7:1 5:1 | 6:4 | 2:2 4:1 6:1 | 6:2 4:2 | 3:2 1:2 | 2:2 #7,:2",
    ),
    "a3": Teil("i7 | VImaj7 | iiø | V7", f"{MAPLE_KOPF} | 2:1 4:1 6:1 4:1 | 5:1 4:1 2:1 #7,:1"),
}

# ---------------------------------------------------------------- Wüste: Lope in Moll
WUESTE = {
    "a": Teil("i | VI | VII | V", f"{MAPLE_KOPF} | 2:1 4:1 7:1 4:1 | 5:2 #7,:2"),
    "a2": Teil("i | VI | iv V | i", f"{MAPLE_KOPF} | 4:2 5:1 #7,:1 | 1:4"),
    "b": Teil(
        "VI | VII | III | III | iv | iv | V | V",
        "1:2 3:2 | 2:2 4:2 | 5:2 7:2 | 3:4 | 4:2 6:2 | 1':4 | 5:2 2:2 | #7,:4",
    ),
    "a3": Teil("i | VI | VII | V", f"{MAPLE_KOPF} | 2:1 4:1 7:1 4:1 | 5:2 #7,:2"),
}

# ---------------------------------------------------------------- Fähre: Barkarole im 6/8
FAEHRE_A = "1:2 2:1 | 3:3 | 6:2 5:1 | 3:3"
# Terzfall I – vi – IV, im B-Teil über die Mediante iii.
FAEHRE = {
    "a": Teil("I | I | vi | vi | IV | IV | V | V", f"{FAEHRE_A} | 4:2 6:1 | 1':3 | 7:2 5:1 | 2:3"),
    "a2": Teil("I | I | vi | vi | ii | V | I | I", f"{FAEHRE_A} | 2:2 4:1 | 5:2 7,:1 | 1:6"),
    "b": Teil(
        "iii | iii | vi | vi | IV | IV | V | V7",
        "7:2 5:1 | 3:3 | 1':2 6:1 | 3:3 | 6:2 4:1 | 1:3 | 2:2 5,:1 | 7,:3",
    ),
    "a3": Teil("I | I | vi | vi | IV | IV | V | V", f"{FAEHRE_A} | 4:2 6:1 | 1':3 | 7:2 5:1 | 2:3"),
}

# ---------------------------------------------------------------- Port Delacroix: Second Line
PD_KOPF = "5:3/2 6:1/2 1':3/2 r:1/2 | 6:3/2 5:2 r:1/2"
# Septakkorde überall, Tritonus-Substitution bII7, Brücke über VI7 und II7.
SECOND_LINE = {
    "a": Teil("I7 | IV7 | I7 | V7", f"{PD_KOPF} | 3:3/2 2:2 r:1/2 | 2:2 5,:2"),
    "a2": Teil("I7 | IV7 | ii7 bII7 | I", f"{PD_KOPF} | 2:1 4:1 4:3/2 r:1/2 | 1:2 r:2"),
    "b": Teil(
        "IV7 | IV7 | I7 | VI7 | II7 | bII7 | I7 | V7",
        "1':2 6:1 4:1 | b3:2 4:1 6:1 | 5:2 3:2 | #1:2 3:2 | 2:2 #4:2 | 4:2 b6:2 | 5:1 3:1 b7:2 | 2:4",
    ),
    "a3": Teil("I7 | IV7 | I7 | V7", f"{PD_KOPF} | 3:3/2 2:2 r:1/2 | 2:1 3:1 5,:1 2:1"),
}
# Nacht: derselbe Kopf in Moll, Ballade.
DELACROIX_MOLL = {
    "a": Teil("i | iv7 | i | V7", f"{PD_KOPF} | 3:3/2 2:2 r:1/2 | 2:2 5,:2"),
    "a2": Teil("i | iv7 | iiø V7 | i", f"{PD_KOPF} | 2:1 4:1 4:3/2 r:1/2 | 1:2 r:2"),
    "b": Teil(
        "iv7 | iv7 | i | VI | iiø | bII7 | i | V7",
        "6:2 4:1 1:1 | 3:2 4:1 6:1 | 5:2 3:2 | 1:2 3:2 | 2:2 4:2 | 4:2 6:2 | 5:1 3:1 1:2 | 2:2 #7,:2",
    ),
    "a3": Teil("i | iv7 | i | V7", f"{PD_KOPF} | 3:3/2 2:2 r:1/2 | 2:1 3:1 5,:1 2:1"),
}
# Innen: Calypso über Sextakkorden, Halbschluss auf Vsus4.
CALYPSO = {
    "a": Teil("I6 | IV6 | I6 | Vsus4", f"{PD_KOPF} | 3:3/2 2:2 r:1/2 | 2:2 5,:2"),
    "a2": Teil("I6 | IV6 | I6 V | I", f"{PD_KOPF} | 5:1 3:1 2:3/2 r:1/2 | 1:2 r:2"),
    "b": Teil(
        "IV6 | I6 | V | I6 | IV6 | IV6 | ii | V",
        "1':2 6:1 5:1 | 3:1 6:1 5:2 | 5:2 2:1 3:1 | 1:4 | 6:1 1':1 6:1 5:1 | 6:2 5:2 | 2:1 5:1 2:1 1:1 | 2:4",
    ),
    "a3": Teil("I6 | IV6 | I6 | Vsus4", f"{PD_KOPF} | 3:3/2 2:2 r:1/2 | 2:1 3:1 5,:1 2:1"),
}

# ---------------------------------------------------------------- Desert Springs: Lope des Westerns
DS_KOPF = "5:1 1':1 7:1 5:1 | 6:2 5:1 3:1"
# Westernkadenz I – bVI – bVII (Dur mit Akkorden aus Moll), die kleine Terz als Blue Note.
LOPE = {
    "a": Teil("I | IV | bVI | V", f"{DS_KOPF} | 1:2 b3:1 1:1 | 2:2 7,:2"),
    "a2": Teil("I | IV | bVI bVII | I", f"{DS_KOPF} | 1:1 b3:1 2:1 4:1 | 1:4"),
    "b": Teil(
        "bVI | bVII | I | I | bVI | bVII | IV | V",
        "b6:2 1':2 | b7:2 2':2 | 1':2 5:2 | 3:4 | 1:2 b3:2 | 2:2 4:2 | 6:2 4:2 | 5:2 7,:2",
    ),
    "a3": Teil("I | IV | bVI | V", f"{DS_KOPF} | 1:2 b3:1 1:1 | 2:1 3:1 4:1 7,:1"),
}
# Innen: Boom-Chick, Terzverwandtschaft (iii, III7).
BOOM_CHICK = {
    "a": Teil("I | IV | iii | V7", f"{DS_KOPF} | 3:2 5:1 3:1 | 2:2 3:1 2:1"),
    "a2": Teil("I | IV | IV V | I", f"{DS_KOPF} | 4:1 3:1 2:1 7,:1 | 1:4"),
    "b": Teil(
        "IV | I | III7 | vi | II7 | II7 | V7 | V7",
        "1':2 6:2 | 1':2 6:1 5:1 | #5:2 7:2 | 6:4 | #4:2 6:2 | 1':2 6:2 | 5:2 4:2 | 2:2 7,:2",
    ),
    "a3": Teil("I | IV | iii | V7", f"{DS_KOPF} | 3:2 5:1 3:1 | 2:1 3:1 4:1 7,:1"),
}
# Nacht: Cowboy-Walzer in Moll (3/4).
DS_KOPF_34 = "5:1 1':1 7:1 | 6:2 5:1 | 3:3 | 2:3"
WALZER = {
    "a": Teil("i | VI | i | VII | i | VI | iv | V", f"{DS_KOPF_34} | 5:1 1':1 7:1 | 6:2 4:1 | 4:2 6:1 | 5:3"),
    "a2": Teil(
        "i | VI | i | VII | i | VI | V | i", f"{DS_KOPF_34} | 5:1 1':1 7:1 | 6:2 5:1 | #7,:2 2:1 | 1:3"
    ),
    "b": Teil(
        "III | VII | VI | III | iv | i | VI | V",
        "3:2 5:1 | 4:2 2:1 | 1:3 | 3:3 | 4:2 6:1 | 5:2 3:1 | 1:2 6,:1 | #7,:3",
    ),
    "a3": Teil(
        "i | VI | i | VII | i | VI | iv | V", f"{DS_KOPF_34} | 5:1 1':1 7:1 | 6:2 4:1 | 4:2 6:1 | 5:3"
    ),
}
