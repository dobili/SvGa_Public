"""Neue Teile für Akt 2: die Köpfe von Riverton, Ironwood, Cedar Creek und Maple Falls in neuen Rhythmen.

Warum (Auftrag des Autors, 15.12.2026): Akt 2 soll sich deutlich von Akt 1 unterscheiden. Akt 1
lebt von Bordun, Plagalschlüssen und Modi (Dorisch, Lydisch, Mixolydisch) im 3/4 und 6/8. Akt 2
nimmt andere Rhythmusfamilien (Train-Beat, 12/8-Blues, Polka, Tango, Marsch, Galopp, Big-Band-Swing,
Ragtime, Habanera) und eigene Akkordideen: Moll mit großer Septime über der VI, Mollblues,
Zwischendominanten (II7, VI7, III7), Line-Cliché (chromatisch fallender Bass), Neapolitaner (bII),
Trugschluss (V – VI), Äolisch ohne Leitton (v), Musette mit verminderten Durchgängen.
Die Köpfe bleiben erkennbar: Riverton 1 – 3 – 5 – 6 | 5 – 3 – 1, Ironwood 1 – 3 – 5 | 6 – 5,
Cedar Creek 1 – 3 – 2 – 4 | 5 – 5 – 3, Maple Falls 1 – 2 – 3 – 5 | 1' – 6 – 5.

Schreibweise wie satzplan.py; im 2/4 ist jeder Akkordtakt zwei Schläge lang. Jede Gruppe hat die
Teile a, a2, b, a3 (a3 endet offen für die Schleife); im Teil b singt die Gegenstimme.
"""

from pipeline.abenteuer.ton.satzplan import Teil

# ---------------------------------------------------------------- Riverton: Train-Beat, cis-Moll
KOPF = "1:1/2 3:1/2 5:2 6:1 | 5:3/2 3:1/2 1:2"
# Moll mit großer Septime: die VI als maj7 trägt die Quinte des Kopfs, Halbschluss auf V7.
RIVERTON_ZUG = {
    "a": Teil("i | VImaj7 | iv | V7", f"{KOPF} | 4:1/2 6:1/2 1':2 6:1 | 5:3/2 4:1/2 2:2"),
    "a2": Teil("i | VImaj7 | iv V7 | i", f"{KOPF} | 4:1 6:1 5:1 #7,:1 | 1:4"),
    "b": Teil(
        "VI | III | VII | V | VI | III | iv | V7",
        "3:2 1:2 | 3:2 5:2 | 2:2 4:2 | 5:2 #7,:2 | 1:2 3:2 | 5:2 3:2 | 4:2 1:2 | 2:2 #7,:2",
    ),
    "a3": Teil("i | VImaj7 | iv | V7", f"{KOPF} | 4:1 6:1 5:1 #7,:1 | 5:1 4:1 2:1 #7,:1"),
}

# ---------------------------------------------------------------- Riverton, Nacht: Mollblues im 12/8
BLUES = "i7 | i7 | iv7 | iv7 | i7 | i7 | VI7 | V7 | i7 | iv7 | i7 | V7"
RIVERTON_BLUES = {
    "a": Teil(
        BLUES,
        f"{KOPF} | 4:1/2 6:1/2 1':2 6:1 | 4:4 | {KOPF} | 3:2 1:2 | 2:2 #7,:2 | "
        "1:2 3:1 5:1 | 4:2 6:1 4:1 | 1:4 | r:2 #7,:2",
    ),
    "b": Teil(
        BLUES,
        "5:4 | 3:2 1:2 | 4:3 6:1 | 1':2 6:2 | 5:2 3:2 | 1:4 | 1:2 3:2 | 2:3 #7,:1 | "
        "1:2 5,:2 | 4:2 1:2 | 3:4 | 2:2 #7,:2",
    ),
}

# ---------------------------------------------------------------- Riverton, Pavillon: Polka, Ges-Dur
# Polka im 2/4: der Kopf in Dur, Wechseldominante II7 vor V7; Trio in der IV.
POLKA_A = (
    "1:1/2 3:1/2 5:1 | 6:1 5:1/2 3:1/2 | 1:1 r:1/2 5,:1/2 | 7,:1/2 2:1/2 4:1 | "
    "2:1 7,:1/2 5,:1/2 | 6:1/2 #4:1/2 2:1 | 5:1 4:1/2 2:1/2"
)
RIVERTON_POLKA = {
    "a": Teil("I | I6 | I | V7 | V7 | II7 | V7 | I", f"{POLKA_A} | 1:1 r:1"),
    "a3": Teil("I | I6 | I | V7 | V7 | II7 | V7 | V7", f"{POLKA_A} | 5,:1/2 6,:1/2 7,:1/2 2:1/2"),
    "b": Teil(
        "IV | IV | I | I | II7 | II7 | V7 | V7",
        "1':1 6:1 | 4:1 r:1 | 3:1/2 5:1/2 1':1 | 5:2 | 6:1 #4:1 | 2:1 6,:1 | 5,:1 7,:1 | 2:1 4:1",
    ),
}

# ---------------------------------------------------------------- Riverton, Schuppen: Line-Cliché, Fis-Dur
# Der Bass fällt chromatisch (1 – 7 – b7 – 6), im B-Teil dasselbe in Moll (6 – #5 – 5 – #4).
RIVERTON_CLICHE = {
    "a": Teil(
        "I | I/7 | I/b7 | IV/6 | IV | iv | I | V7",
        f"{KOPF} | 1:1/2 3:1/2 5:2 b7:1 | 6:4 | 6:1 4:1 1':2 | b6:2 4:2 | 3:2 5:1 3:1 | 2:4",
    ),
    "b": Teil(
        "vi | vi/#5 | vi/5 | vi/#4 | IV | I/3 | ii | V7",
        "3:2 1:2 | 3:2 6,:2 | 1:4 | 3:2 r:2 | 1:2 4:2 | 3:2 5:2 | 4:2 2:2 | 5,:2 7,:2",
    ),
    "a3": Teil(
        "I | I/7 | I/b7 | IV/6 | IV | iv | I | V7",
        f"{KOPF} | 1:1/2 3:1/2 5:2 b7:1 | 6:4 | 6:1 4:1 1':2 | b6:2 4:2 | 3:2 5:1 3:1 | 2:2 5,:1 7,:1",
    ),
}

# ---------------------------------------------------------------- Kampfthema Akt 2: Tango (2/4)
# Der Kopf von Riverton geschärft, neapolitanisch: bII vor V7 (Riverton gis-Moll, Ironwood a-Moll).
KAMPF_KOPF = "1:1/2 3:1/2 5:1 | 6:1/2 5:1/2 r:1 | 5:3/4 3:1/4 1:1 | r:1/2 1:1/2 1:1"
KAMPF = {
    "a": Teil(
        "i | VI | i | i | iv | bII | V7 | V7",
        f"{KAMPF_KOPF} | 4:1/2 6:1/2 1':1 | 6:1/2 4:1/2 r:1 | 5:1 4:1/2 2:1/2 | #7,:2",
    ),
    "a2": Teil(
        "i | VI | i | i | iv | bII | V7 | i",
        f"{KAMPF_KOPF} | 4:1/2 6:1/2 1':1 | 6:1/2 4:1/2 r:1 | 5:1 #7,:1 | 1:2",
    ),
    "b": Teil(
        "III | III | VI | VI | bII | bII | V7 | V7",
        "3:1 3:1/2 5:1/2 | 3:1 r:1 | 6:1 1':1 | 6:1 r:1 | 4:1/2 4:1/2 6:1/2 4:1/2 | b2:2 | "
        "5:1/2 5:1/2 4:1/2 2:1/2 | #7,:2",
    ),
    "a3": Teil(
        "i | VI | i | i | iv | bII | V7 | V7",
        f"{KAMPF_KOPF} | 4:1/2 6:1/2 1':1 | 6:1/2 4:1/2 r:1 | 5:1/2 4:1/2 2:1/2 #7,:1/2 | 5,:1 #7,:1",
    ),
}

# ---------------------------------------------------------------- Ironwood: Marsch (2/4), es-Moll
IRON_KOPF = "1:1 3:1 | 5:2 | 6:3 5:1"
# Mollmarsch mit Trugschluss (V – VI) im a2, Trio über der Durparallele.
IRONWOOD_MARSCH = {
    "a": Teil("i | i | VI | VI | iv | iv | V | V", f"{IRON_KOPF} | 4:1 6:1 | 1':2 | #7,:1 2:1 | 5:2"),
    "a2": Teil(
        "i | i | VI | VI | iv | V | VI | V i", f"{IRON_KOPF} | 4:1 6:1 | 5:1 #7,:1 | 1:1 3:1 | 2:1 1:1"
    ),
    "b": Teil(
        "III | III | VII | VII | VI | VI | V | V",
        "3:1 5:1 | 7:2 | 2:1 4:1 | 7,:2 | 1:1 3:1 | 6:2 | 5:1 #7,:1 | 2:2",
    ),
    "a3": Teil("i | i | VI | VI | iv | iv | V | V7", f"{IRON_KOPF} | 4:1 6:1 | 1':2 | #7,:1 2:1 | 5:1 4:1"),
}

# ---------------------------------------------------------------- Ironwood, Nacht: Äolisch ohne Leitton
IRON_KOPF_44 = "1:1 3:1 5:2 | 6:3 5:1"
IRONWOOD_AEOLISCH = {
    "a": Teil("i | VI | III | v", f"{IRON_KOPF_44} | 5:2 7:1 5:1 | 2:2 7,:2"),
    "a2": Teil("i | VI | iv | i", f"{IRON_KOPF_44} | 4:2 6:1 4:1 | 1:4"),
    "b": Teil(
        "III | VII | iv | v | VI | III | iv | v",
        "3:2 5:2 | 4:2 2:2 | 1:2 6,:2 | 5,:2 7,:2 | 1:2 3:2 | 5:4 | 4:2 1:2 | 2:4",
    ),
    "a3": Teil("i | VI | III | v", f"{IRON_KOPF_44} | 5:2 7:1 5:1 | 2:2 7,:2"),
}

# ---------------------------------------------------------------- Ironwood, Kantine: Musette (3/4), F-Dur
# Verminderter Durchgang (ii – #ii° – I/3), Moll-Subdominante im B-Teil.
IRON_KOPF_34 = "1:1 3:1 5:1 | 6:2 5:1"
MUSETTE_A = f"{IRON_KOPF_34} | 4:1 6:1 1':1 | 6:3 | 5:1 3:1 1:1"
IRONWOOD_MUSETTE = {
    "a": Teil("I | I6 | ii | #ii° | I/3 | VI7 | II7 | V7", f"{MUSETTE_A} | 3:2 #1:1 | 2:1 #4:1 6:1 | 5:3"),
    "a2": Teil("I | I6 | ii | #ii° | I/3 | II7 | V7 | I", f"{MUSETTE_A} | 2:1 #4:1 6:1 | 5:1 4:1 2:1 | 1:3"),
    "b": Teil(
        "IV | IV | iv | iv | I/5 | VI7 | II7 | V7",
        "1':2 6:1 | 4:3 | b6:2 4:1 | 1:3 | 5:2 3:1 | #1:3 | 2:2 #4:1 | 5:1 7,:1 2:1",
    ),
    "a3": Teil("I | I6 | ii | #ii° | I/3 | VI7 | II7 | V7", f"{MUSETTE_A} | 3:2 #1:1 | 2:1 #4:1 6:1 | 5:3"),
}

# ---------------------------------------------------------------- Ironwood, Feier: Big-Band-Swing, H-Dur
# I – vi – ii – V im Kreis, Brücke über die Zwischendominanten III7 – VI7 – II7 – V7.
SWING_A = f"{IRON_KOPF_44} | 1:1 3:1 5:2 | 6:2 4:2 | 3:1 5:1 1':1 b7:1 | 6:2 b6:2 | 5:2 4:1 2:1"
IRONWOOD_SWING = {
    "a": Teil("I6 vi7 | ii7 V7 | I6 vi7 | ii7 V7 | I6 I7 | IV iv | I6 V7 | I6", f"{SWING_A} | 1:4"),
    "b": Teil(
        "III7 | III7 | VI7 | VI7 | II7 | II7 | V7 | V7",
        "#5,:2 7,:2 | 2:2 #5,:2 | #1:2 3:2 | 6:4 | #4:2 6:2 | 1':2 6:2 | 5:2 2:2 | 4:2 7,:2",
    ),
    "a3": Teil("I6 vi7 | ii7 V7 | I6 vi7 | ii7 V7 | I6 I7 | IV iv | I6 V7 | ii7 V7", f"{SWING_A} | 2:2 5,:2"),
}

# ---------------------------------------------------------------- Zedernwald: Habanera-Gang, E-Dur
# Der Kopf von Cedar Creek über Medianten (iii statt V), im B-Teil die Wechseldominante II.
CEDAR_KOPF = "1:1/2 3:1/2 2:1/2 4:1/2 | 5:1 5:1/2 3:1/2"
CEDAR_A = f"{CEDAR_KOPF} | 4:1/2 6:1/2 5:1/2 4:1/2 | 3:1 1:1 | 2:1/2 4:1/2 3:1/2 2:1/2 | 3:1 5:1"
CEDAR_HABANERA = {
    "a": Teil("I | iii | IV | I/3 | ii | iii | IV | V", f"{CEDAR_A} | 6:1/2 1':1/2 6:1/2 4:1/2 | 5:2"),
    "a2": Teil("I | iii | IV | I/3 | ii | iii | V7 | I", f"{CEDAR_A} | 4:1/2 2:1/2 7,:1 | 1:2"),
    "b": Teil(
        "vi | iii | IV | I | vi | iii | II | V",
        "6:1 1':1 | 7:1 5:1 | 6:1 4:1 | 3:2 | 1:1 3:1 | 7,:1 3:1 | #4:1 2:1 | 5,:2",
    ),
    "a3": Teil("I | iii | IV | I/3 | ii | iii | IV | V", f"{CEDAR_A} | 6:1/2 1':1/2 6:1/2 4:1/2 | 5:2"),
}

# ---------------------------------------------------------------- Kanalweg und Lockport: Ragtime, B-Dur
# Der Kopf von Maple Falls über die Ragtime-Kette VI7 – II7 – V7, B-Teil über iii und VI7.
MAPLE_RAG = (
    "1:1/2 2:1/2 3:1/2 5:1/2 | 1':1 6:1/2 5:1/2 | 3:1/2 2:1/2 1:1 | #1:1/2 3:1/2 6:1 | "
    "#4:1/2 6:1/2 1':1 | 7:1/2 5:1/2 4:1"
)
# Die Fahrradklingel (Glockenspiel) im letzten Takt jeder Phrase von vier Takten.
KLINGEL = "r:2 | r:2 | r:2 | r:1 5'':1/4 r:1/4 5'':1/2"
MAPLE_RAGTIME = {
    "a": Teil(
        "I | IV | I | VI7 | II7 | V7 | I | V7",
        f"{MAPLE_RAG} | 3:1 1:1 | 2:1 5,:1",
        {"klingel": f"{KLINGEL} | {KLINGEL}"},
    ),
    "a2": Teil(
        "I | IV | I | VI7 | II7 | V7 | V7 | I",
        f"{MAPLE_RAG} | 2:1/2 4:1/2 7,:1 | 1:2",
        {"klingel": f"{KLINGEL} | {KLINGEL}"},
    ),
    "b": Teil(
        "iii | VI7 | ii | V7 | iii | VI7 | II7 | V7",
        "3:1 5:1 | #1:1 6:1 | 4:1 2:1 | 5:2 | 7,:1 3:1 | 6:1 #1:1 | 2:1 #4:1 | 5:1 4:1",
        {"klingel": f"{KLINGEL} | {KLINGEL}"},
    ),
    "a3": Teil(
        "I | IV | I | VI7 | II7 | V7 | I | V7",
        f"{MAPLE_RAG} | 3:1 1:1 | 2:1 5,:1",
        {"klingel": f"{KLINGEL} | {KLINGEL}"},
    ),
}

FORM = ("a", "a2", "b", "a3")
MELODIE = frozenset({"a", "a2", "a3"})
