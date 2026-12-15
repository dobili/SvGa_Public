"""Neue Teile für Akt 4: Summit City, Hochebene, Pinewood, Staubstraße, Seeufer und die Fahrt dorthin.

Warum (Auftrag des Autors, 15.12.2026): Jeder Akt klingt deutlich anders als der davor. Akt 3 lebt
von 5/4, Bossa nova, Second Line, Calypso und Lope; Akt 4 nimmt eigene Rhythmen (Minimal-Ostinato,
Motorik, 7/8, Skiffle, Lamento, Gospel im 12/8) und eigene Akkordideen: Quintstieg I – V – ii – vi
(das Endspielmotiv Summit Citys ist ein Quintenturm), Äolisch mit III (i – III – VI – V), Rückung in
die bIII, chromatisch steigender Bass mit verminderten Durchgängen, Lamento-Bass (1 – b7 – #6 – 6),
Gospel mit #iv°7.

Die Köpfe bleiben: Summit City 1 – 5 – 6 | 5 – 2 – 3, Hochebene 1' · 5 – 6 – 1' | 6 – 4 – 5 (mit
Pausen an unerwarteter Stelle), auf den Wegen Maple Falls 1 – 2 – 3 – 5 | 1' – 6 – 5 und das Thema
des Helden 2 – 3 – 5 · 2 – 3 – 5 – 6 · 5 – 3 – 2 – 1. Schreibweise wie satzplan.py; im 7/8 zählt
ein Takt sieben Achtel (Taktart 7, Tempo in Achteln), im 2/4 hat ein Akkordtakt zwei Schläge.
"""

from pipeline.abenteuer.ton.satzplan import Teil

FORM = ("a", "a2", "b", "a3")
MELODIE = frozenset({"a", "a2", "a3"})

# ---------------------------------------------------------------- Summit City: Quintstieg, Ostinato
SC_KOPF = "1:1 5:2 6:1 | 5:1 2:1 3:2"
# Der Turm steigt weiter (1 – 5 – 2' – 6), die Akkorde steigen in Quinten (I – V – ii – vi).
SUMMIT = {
    "a": Teil("I | V | ii | vi", f"{SC_KOPF} | 2:1 6:1 2':2 | 6:2 3:2"),
    "a2": Teil("I | V | ii V | I", f"{SC_KOPF} | 2:1 6:1 5:1 7,:1 | 1:4"),
    "b": Teil(
        "IV | I | V | ii | vi | iii | IV | V",
        "4:2 1':2 | 3:2 5:2 | 2:2 5:2 | 6:2 4:2 | 3:2 1:2 | 7,:2 5:2 | 1:2 4:2 | 5:2 7,:2",
    ),
    "a3": Teil("I | V | ii | V7", f"{SC_KOPF} | 2:1 6:1 2':2 | 2:1 4:1 5,:1 7,:1"),
}

# ---------------------------------------------------------------- Kampfthema Akt 4: Motorik, Moll
KAMPF_KOPF = "1:1/2 5:1 6:1/2 5:1/2 r:1/2 2:1/2 3:1/2 | 5:1/2 6:1/2 5:1/2 2:1/2 3:1 r:1"
# Äolisch mit der III: i – III – VI – V.
KAMPF = {
    "a": Teil("i | III | VI | V", f"{KAMPF_KOPF} | 1:1/2 5:1/2 2':1 r:1/2 1':1/2 6:1 | 5:2 2:2"),
    "a2": Teil("i | III | iv V | i", f"{KAMPF_KOPF} | 4:1/2 6:1/2 1':1 5:1/2 #7,:1/2 2:1 | 1:4"),
    "b": Teil(
        "VI | VI | VII | VII | III | III | V | V",
        "1:1 3:1 6:1 1':1 | 6:4 | 2:1 4:1 7:1 2':1 | 7:4 | 3:1 5:1 7:1 5:1 | 3:4 | 5:1 #7,:1 2:1 4:1 | 5:4",
    ),
    "a3": Teil("i | III | VI | V", f"{KAMPF_KOPF} | 1:1/2 5:1/2 2':1 r:1/2 1':1/2 6:1 | 5:1 4:1 2:1 #7,:1"),
}

# ---------------------------------------------------------------- Hochebene: 7/8 (2 + 2 + 3 Achtel)
# Der Kopf in Achteln, mit der Rückung in die bIII und der Blue Note b7 (Humor).
HOCH_KOPF = "1':1 r:1 5:1 6:1 1':2 r:1 | 6:1 4:1 5:4 r:1"
HOCHEBENE = {
    "a": Teil("I | ii | bIII | IV", f"{HOCH_KOPF} | b3:1 5:1 b7:2 5:1 b3:1 1:1 | 4:1 6:1 1':3 r:2"),
    "a2": Teil("I | ii | V | I", f"{HOCH_KOPF} | 2:1 4:1 7,:2 2:1 5:2 | 1:2 r:1 1:1 1:2 r:1"),
    "b": Teil(
        "vi | IV | bVII | V | vi | IV | bVII | V",
        "6:2 5:1 3:2 1:2 | 4:2 3:1 1:4 | b7:2 6:1 4:2 2:2 | 5:3 7,:2 2:2 | 3:1 5:1 3:1 5:1 1':3 | "
        "4:1 6:1 1':2 6:3 | 2:2 4:1 b7:4 | 5:3 7,:4",
    ),
    "a3": Teil("I | ii | bIII | V", f"{HOCH_KOPF} | b3:1 5:1 b7:2 5:1 b3:1 1:1 | 5:2 7,:1 2:2 5:2"),
}
# Nacht auf der Hochebene: derselbe Kopf in Vierteln, Moll, ruhig.
HOCH_KOPF_44 = "1':1/2 r:1/2 5:1/2 6:1/2 1':1 r:1 | 6:1/2 4:1/2 5:2 r:1"
HOCH_NACHT = {
    "a": Teil("i | iv | VI | V", f"{HOCH_KOPF_44} | 1:1 3:1 6:2 | 5:2 #7,:2"),
    "a2": Teil("i | iv | V | i", f"{HOCH_KOPF_44} | 2:1 4:1 5:1 #7,:1 | 1:4"),
    "b": Teil(
        "VI | III | VII | i | iv | i | iiø | V",
        "1:2 3:2 | 5:2 3:2 | 4:2 2:2 | 1:4 | 4:2 6:2 | 5:2 3:2 | 2:2 4:2 | 5:2 #7,:2",
    ),
    "a3": Teil("i | iv | VI | V", f"{HOCH_KOPF_44} | 1:1 3:1 6:2 | 5:2 #7,:2"),
}

# ---------------------------------------------------------------- Pinewood: Skiffle (2/4)
MAPLE_2 = "1:1/2 2:1/2 3:1/2 5:1/2 | 1':1 6:1/2 5:1/2"
# Chromatisch steigender Bass mit verminderten Durchgängen (#iv°, #ii°).
PINE_A = f"{MAPLE_2} | 6:1/2 #4:1/2 1':1 | 5:1 3:1 | 2:1/2 4:1/2 6:1 | 6:1 #4:1 | 5:1/2 4:1/2 2:1"
PINEWOOD = {
    "a": Teil("I | IV | #iv° | I/5 | ii | #ii° | V7 | I", f"{PINE_A} | 1:2"),
    "a2": Teil("I | IV | #iv° | I/5 | ii | #ii° | V7 | I", f"{PINE_A} | 1:2"),
    "b": Teil(
        "IV | #iv° | I/5 | VI7 | II7 | V7 | I | V7",
        "1':1 6:1 | 6:1/2 1':1/2 #4:1 | 5:2 | #1:1 3:1 | #4:1 2:1 | 4:1 7,:1 | 1:1 3:1 | 2:1 5,:1",
    ),
    "a3": Teil("I | IV | #iv° | I/5 | ii | #ii° | V7 | V7", f"{PINE_A} | 2:1 5,:1"),
}

# ---------------------------------------------------------------- Staubstraße: Lamento-Bass, Moll
MAPLE_4 = "1:1 2:1 3:1 5:1 | 1':3/2 6:1/2 5:2"
# Der Bass fällt chromatisch: 1 – b7 – #6 (i, i/7, IV/#6), dann V.
STAUB = {
    "a": Teil("i | i/7 | IV/#6 | V", f"{MAPLE_4} | 4:2 1:2 | 5:2 #7,:2"),
    "a2": Teil("i | i/7 | iv/6 V | i", f"{MAPLE_4} | 4:2 5:1 #7,:1 | 1:4"),
    "b": Teil(
        "iv | i/5 | VI | III | iv | iiø | V | V",
        "4:2 6:2 | 5:2 3:2 | 1:2 3:2 | 5:2 7:2 | 4:2 1:2 | 2:2 4:2 | 5:2 2:2 | #7,:4",
    ),
    "a3": Teil("i | i/7 | IV/#6 | V", f"{MAPLE_4} | 4:2 1:2 | 5:2 #7,:2"),
}

# ---------------------------------------------------------------- Seeufer: Gospel im 12/8
# Der verminderte Septakkord auf der #4 führt zurück in die I (Gospel).
GOSPEL = {
    "a": Teil("I | IV | #iv°7 | I/5", f"{MAPLE_4} | 6:1 #4:1 1':2 | 5:4"),
    "a2": Teil("I | IV | #iv°7 V7 | I", f"{MAPLE_4} | 6:1 #4:1 5:1 4:1 | 3:4"),
    "b": Teil(
        "IV | I | IV | I/3 | ii7 | I/5 | #iv°7 | V7",
        "4:2 6:2 | 5:2 3:2 | 1':2 6:2 | 3:4 | 2:2 4:2 | 5:2 3:2 | 1':2 6:2 | 5:2 7,:2",
    ),
    "a3": Teil("I | IV | #iv°7 | V7", f"{MAPLE_4} | 6:1 #4:1 1':2 | 2:1 4:1 5,:1 7,:1"),
}

# ---------------------------------------------------------------- Fahrt zur Hochebene: Motorik
HELD = "2:1 3:1 5:2 | 2:1 3:1 5:1 6:1 | 5:1 3:1 2:2 | 1:4"
HELD_OFFEN = "2:1 3:1 5:2 | 2:1 3:1 5:1 6:1 | 5:1 3:1 4:1 3:1 | 2:4"
# Lange auf einem Akkord (I – I), dann die Mediante iii; im B-Teil fährt das Thema des Helden.
MOTORIK = {
    "a": Teil("I | I | iii | IV", f"{MAPLE_4} | 3:2 5:1 7:1 | 6:4"),
    "a2": Teil("I | I | iii | IV V", f"{MAPLE_4} | 3:2 5:1 7:1 | 4:2 2:2"),
    "b": Teil("ii | ii | V | I | ii | ii | iii | V", f"{HELD} | {HELD_OFFEN}"),
    "a3": Teil("I | I | iii | IV", f"{MAPLE_4} | 3:2 5:1 7:1 | 6:4"),
}
