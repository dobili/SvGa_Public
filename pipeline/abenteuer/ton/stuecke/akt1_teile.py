"""Neue Teile für Akt 1: die Köpfe von Maple Falls und Cedar Creek in anderen Takten und Harmonien.

Warum (Auftrag des Autors, 14.12.2026, Weg 1): Die Hintergrundmusik klang überall gleich (G-Dur,
4/4, „I | IV | I | IV V“, Gitarre und Klavier). Die Köpfe bleiben erkennbar (Maple Falls
1 – 2 – 3 – 5 | 1' – 6 – 5, Cedar Creek 1 – 3 – 2 – 4 | 5 – 5 – 3), bekommen aber je Fassung
einen anderen Takt und eine eigene Harmonie: modal (Mixolydisch über bVII, Lydisch über II,
Dorisch über IV in Moll), Plagalschlüsse (IV – I) und Orgelpunkte (Akkord über dem Grundton, „/1“).

Schreibweise wie satzplan.py. 6/8 steht als schneller Dreiertakt in Achteln (Taktart 3, Tempo der
Achtel): Ein 6/8-Takt sind zwei Akkordtakte, die Dauern zählen in Achteln.
Die alten Teile in maple.py und cedar.py bleiben unverändert; spätere Akte spielen sie weiter.
"""

from pipeline.abenteuer.ton.satzplan import Teil

# ---------------------------------------------------------------- Maple Falls in 6/8 (Achtel)
# Kopf: punktiert wiegend, der Quartsprung auf die Eins des zweiten Takts.
KOPF_68 = "1:2 2:1 3:2 5:1 | 1':3 6:1 5:2"
MAPLE_68 = {
    "a1": Teil(
        "I | I | IV/1 | IV/1 | vi | vi | ii | V",
        f"{KOPF_68} | 1:2 2:1 3:2 5:1 | 6:3 5:1 2:2",
        {"farbe": "3:6 | 4:6 | 3:6 | 2:6"},
    ),
    "a2": Teil(
        "I | I | IV/1 | IV/1 | ii | iii | IV/1 | I",
        f"{KOPF_68} | 6:2 5:1 3:2 2:1 | 1:6",
        {"farbe": "3:6 | 4:6 | 4:3 5:3 | 1':6"},
    ),
    # B: die Gegenstimme tief, plagal über IV zurück (kein Halbschluss auf V).
    "b": Teil(
        "IV | IV | I/3 | I/3 | ii | ii | V | V",
        "1:3 6,:2 5,:1 | 3:6 | 2:3 4:2 3:1 | 2:6",
        {"farbe": "6:6 | 5:6 | 6:3 4:3 | 5:6"},
    ),
    "a6": Teil(
        "I | I | IV/1 | IV/1 | ii | iii | V | V7",
        f"{KOPF_68} | 6:2 5:1 3:2 2:1 | 5:1 4:1 3:1 2:3",
        {"farbe": "3:6 | 4:6 | 4:3 5:3 | 5:3 4:3"},
    ),
}
MAPLE_68_MELODIE = frozenset({"a1", "a2", "a6"})

# ---------------------------------------------------------------- Maple Falls in 3/4 (Viertel)
KOPF_34 = "1:1 2:1 3:1 | 5:2 r:1 | 1':2 6:1 | 5:3"
# Lydisch (Nacht): die II als Dur wechselt mit der I, Orgelpunkt auf dem Grundton.
MAPLE_34_LYDISCH = {
    "a1": Teil(
        "I | I | IV/1 | I | I | II/1 | II | I",
        f"{KOPF_34} | 1:1 2:1 3:1 | #4:2 3:1 | 2:2 1:1 | 1:3",
        {"farbe": "3:3 | 3:3 | 4:3 | 5:3 | 3:3 | #4:3 | #4:3 | 3:3"},
    ),
    "b": Teil(
        "vi | vi | II | II | IV | IV | I | I",
        "3:2 2:1 | 1:3 | #4:2 3:1 | 2:3 | 1:2 6,:1 | 1:3 | 3:3 | 3:3",
        {"farbe": "6:3 | 6:3 | 6:3 | #4:3 | 6:3 | 4:3 | 5:3 | 5:3"},
    ),
}
# Wiege (im Haus): Orgelpunkt auf dem Grundton, plagal.
MAPLE_34_WIEGE = {
    "a1": Teil(
        "I | I | IV/1 | I | vi | IV | I/5 | V",
        f"{KOPF_34} | 1:1 2:1 3:1 | 6:2 5:1 | 5:2 3:1 | 2:3",
        {"farbe": "3:3 | 3:3 | 4:3 | 3:3 | 3:3 | 4:3 | 3:3 | 2:3"},
    ),
    "b": Teil(
        "IV | IV | I | I | ii | ii | IV | I",
        "6:2 5:1 | 4:3 | 3:2 2:1 | 1:3 | 2:2 3:1 | 4:3 | 4:2 3:1 | 1:3",
        {"farbe": "1':3 | 6:3 | 5:3 | 5:3 | 4:3 | 6:3 | 6:3 | 5:3"},
    ),
}
MAPLE_34_MELODIE = frozenset({"a1"})

# ---------------------------------------------------------------- Maple Falls im 4/4, neu harmonisiert
KOPF_44 = "1:1 2:1 3:1 5:1 | 1':3/2 6:1/2 5:2"
# Mixolydisch (Clubraum, Weg): bVII statt V, plagale Schlüsse.
MAPLE_MIXO = {
    "a1": Teil(
        "I | IV | I | IV bVII",
        f"{KOPF_44} | 1:1 2:1 3:1 5:1 | 6:3/2 5:1/2 b7,:1 1:1",
        {"farbe": "3:4 | 1:4 | 3:4 | 4:4"},
    ),
    "b": Teil(
        "IV | IV | bVII | bVII | IV | IV | bVII | I",
        "6:2 5:1 4:1 | 6:4 | 4:2 2:1 1:1 | b7,:4 | 6:2 1':1 6:1 | 4:2 6:2 | 2:2 b7,:2 | 1:4",
        {"farbe": "1':4 | 1':4 | 2':4 | 2':4 | 1':4 | 1':4 | 2':4 | 1':4"},
    ),
}
# Lernen: helle Septakkorde (maj7) auf I und IV, Trugschluss in die vi.
MAPLE_STUFEN = {
    "a1": Teil(
        "Imaj7 | IVmaj7 | Imaj7 | vi ii",
        f"{KOPF_44} | 1:1 2:1 3:1 5:1 | 6:2 4:2",
        {"farbe": "5:4 | 4:4 | 3:4 | 1':4"},
    ),
    "a2": Teil(
        "Imaj7 | IVmaj7 | V | vi",
        f"{KOPF_44} | 7,:1 2:1 4:1 5:1 | 3:4",
        {"farbe": "5:4 | 4:4 | 2:4 | 3:4"},
    ),
    "b": Teil(
        "IV | V | iii | vi | ii | iii | IV | V",
        "6:2 4:2 | 5:2 2:2 | 3:2 5:2 | 6:4 | 2:2 4:2 | 3:2 5:2 | 4:1 5:1 6:2 | 7:2 5:2",
        {"farbe": "1':4 | 7:4 | 7:4 | 1':4 | 6:4 | 7:4 | 1':4 | 2':4"},
    ),
}
# Absteigender Bass (Busfahrt): I – I/7 – vi – IV, müde und froh.
MAPLE_ABSTIEG = {
    "a1": Teil(
        "I | I/7 | vi | IV",
        f"{KOPF_44} | 1:1 2:1 3:1 5:1 | 6:4",
        {"farbe": "3:4 | 5:4 | 3:4 | 1:4"},
    ),
    "a2": Teil(
        "I | I/7 | ii | IV I",
        f"{KOPF_44} | 6:1 5:1 3:1 2:1 | 1:4",
        {"farbe": "3:4 | 5:4 | 4:4 | 1:2 3:2"},
    ),
}

# ---------------------------------------------------------------- Kampfthema Akt 1 als 6/8-Galopp
# Derselbe Kopf in Moll, aber im Galopp; Harmonie über die andalusische Kadenz (i bVII bVI V).
KAMPF_KOPF_68 = "1:1 2:1 3:1 5:2 r:1 | 1':2 6:1 5:3"
KAMPF_68 = {
    "a": Teil(
        "i | i | VI | III | i | i | VII | VII",
        f"{KAMPF_KOPF_68} | 1:1 2:1 3:1 5:2 3:1 | 2:3 7,:3",
    ),
    "a2": Teil(
        "i | i | VI | III | iv | iv | V | V",
        f"{KAMPF_KOPF_68} | 6:1 5:1 4:1 6:3 | #7,:6",
    ),
    "b": Teil(
        "i | VII | VI | V | i | VII | VI | V",
        "5:2 3:1 | 4:2 2:1 | 3:2 1:1 | #7,:3 | 5:2 3:1 | 4:2 2:1 | 1:2 6,:1 | #7,:3",
    ),
}
KAMPF_68_MELODIE = frozenset({"a", "a2"})

# ---------------------------------------------------------------- Cedar Creek in 3/4 (dorisch)
KOPF_C34 = "1:1 3:1 2:1 | 4:2 5:1 | 5:2 3:1 | 3:3"
CEDAR_34 = {
    "a": Teil(
        "i | IV | i | III | i | IV | i | i",
        f"{KOPF_C34} | 1:1 3:1 2:1 | 4:2 #6:1 | 5:2 4:1 | 3:3",
        {"farbe": "5,:3 | #6,:3 | 5,:3 | 5,:3 | 5,:3 | #6,:3 | 5,:3 | 5,:3"},
    ),
    "a2": Teil(
        "i | IV | i | III | VII | VII | IV | i",
        f"{KOPF_C34} | 2:1 4:1 2:1 | 7,:3 | 1:2 #6,:1 | 1:3",
        {"farbe": "5,:3 | #6,:3 | 5,:3 | 5,:3 | 4,:3 | 4,:3 | #6,:3 | 5,:3"},
    ),
    "b": Teil(
        "III | III | VII | VII | IV | V | i | i",
        "3:2 5:1 | 5:3 | 4:2 2:1 | 2:3 | #6,:2 1:1 | 2:3 | 1:3 | 1:3",
        {"farbe": "5:3 | 7,:3 | 7,:3 | 4:3 | 4:3 | 2:3 | 3:3 | 5,:3"},
    ),
}
CEDAR_34_MELODIE = frozenset({"a", "a2"})
# Ambroses Kopf als Gegenstimme am Steg, im Dreiertakt (A – F – Gis – E in d).
AMBROSE_STEG_34 = "5:2 3:1 | #4:2 2:1 | 5:2 3:1 | #4:2 2:1 | 5:2 3:1 | #4:2 2:1 | 5:2 3:1 | 2:3"

# ---------------------------------------------------------------- Cedar Creek in 6/8 (Achtel)
KOPF_C68 = "1:2 3:1 2:2 4:1 | 5:2 5:1 3:3"
CEDAR_68 = {
    "a": Teil(
        "i | VII | i | i | IV | v | i | i",
        f"{KOPF_C68} | 4:2 #6:1 5:2 4:1 | 3:6",
        {"farbe": "5,:6 | 5,:6 | #6,:6 | 5,:6"},
    ),
    "b": Teil(
        "VII | VII | III | III | IV | IV | i | i",
        "2:3 4:3 | 5:6 | #6:2 5:1 4:3 | 3:6",
        {"farbe": "4:6 | 5,:6 | #6,:6 | 1:6"},
    ),
}
CEDAR_68_MELODIE = frozenset({"a"})

# ---------------------------------------------------------------- Cedar Creek im 4/4, neu harmonisiert
KOPF_C44 = "1:1 3:1 2:1 4:1 | 5:1 5:1 3:2"
# Orgel über dem Grundton (Archiv): dorischer Pendel i – IV über liegendem Grundton.
CEDAR_PENDEL = {
    "a": Teil(
        "i | i | IV/1 | IV/1",
        f"{KOPF_C44} | 1:1 3:1 2:1 4:1 | #6:2 5:2",
        {"farbe": "5,:4 | 5,:4 | #6,:4 | #6,:4"},
    ),
    "a2": Teil(
        "i | i | VII | i",
        f"{KOPF_C44} | 4:1 2:1 7,:2 | 1:4",
        {"farbe": "5,:4 | 5,:4 | 4,:4 | 5,:4"},
    ),
}
# Über III und VI (Zedernpfad): man kommt woanders an.
CEDAR_WEG = {
    "a": Teil(
        "i | III | VI | VII",
        f"{KOPF_C44} | 1:1 3:1 2:1 4:1 | 4:2 2:2",
        {"farbe": "5,:4 | 5,:4 | 3,:4 | 4,:4"},
    ),
    "a2": Teil(
        "i | III | IV | i",
        f"{KOPF_C44} | #6:1 5:1 4:2 | 3:2 1:2",
        {"farbe": "5,:4 | 5,:4 | 4,:4 | 5,:4"},
    ),
}
# Kampfthema in 4/4 (Cedar Creek): heroisch über i – VI – VII (äolisch) statt i – VI – i – V.
KAMPF_KOPF_44 = "1:1/2 2:1/2 3:1/2 5:1/2 5:1 r:1 | 1':3/4 6:1/4 5:1 r:1/2 5:1/2 5:1"
KAMPF_44 = {
    "a": Teil(
        "i | VI | i | VII",
        f"{KAMPF_KOPF_44} | 1:1/2 2:1/2 3:1/2 5:1/2 6:1 5:1 | 2:2 7,:2",
    ),
    "a2": Teil(
        "i | VI | VI VII | VII",
        f"{KAMPF_KOPF_44} | 6:1/2 5:1/2 3:1/2 2:1/2 7,:2 | 2:4",
    ),
    "b": Teil(
        "VI | VII | i | i | VI | VII | V | V",
        "3:1 3:1 4:1 5:1 | 4:2 2:2 | 3:1 3:1 5:1 3:1 | 1:4 | 1:2 3:2 | 2:2 4:2 | #7,:2 2:2 | #7,:4",
    ),
}
KAMPF_44_MELODIE = frozenset({"a", "a2"})

# ---------------------------------------------------------------- Weitere Fassungen für Wege und Hof
# Bordun (Kürbishof, 6/8): alles über liegendem Grundton wie ein Dudelsack, IV und V über der I.
MAPLE_BORDUN = {
    "a1": Teil(
        "I | I | IV/1 | IV/1 | I | I | IV/1 | V/1",
        f"{KOPF_68} | 1:2 2:1 3:2 5:1 | 6:3 5:1 2:2",
        {"farbe": "5:6 | 4:6 | 5:6 | 4:3 5:3"},
    ),
    "a2": Teil(
        "I | I | IV/1 | IV/1 | IV/1 | I | I | I",
        f"{KOPF_68} | 6:2 5:1 3:2 2:1 | 1:6",
        {"farbe": "5:6 | 4:6 | 4:3 5:3 | 5:6"},
    ),
    "b": Teil(
        "IV/1 | IV/1 | I | I | V/1 | IV/1 | V/1 | V/1",
        "1:3 6,:2 5,:1 | 3:6 | 2:3 4:2 3:1 | 2:6",
        {"farbe": "6:6 | 5:6 | 5:3 6:3 | 5:6"},
    ),
}
# Reel (Landstraße, 4/4): Kopf über I – vi, Schluss über IV – bVII.
MAPLE_REEL = {
    "a1": Teil(
        "I | vi | I/3 | IV bVII",
        f"{KOPF_44} | 1:1 2:1 3:1 5:1 | 6:3/2 5:1/2 b7,:1 1:1",
        {"farbe": "5:4 | 3:4 | 5:4 | 4:4"},
    ),
    "b": Teil(
        "vi | vi | IV | ii | I | vi | V | V",
        "3:2 2:1 1:1 | 6,:4 | 1:2 3:2 | 2:4 | 3:2 2:1 1:1 | 6,:2 1:2 | 2:3 3:1 | 2:2 5,:2",
        {"farbe": "3:4 | 3:4 | 1:4 | 6:4 | 5:4 | 3:4 | 2:4 | 2:4"},
    ),
}
# Flussweg (3/4): ruhig fließend über iii und IV, plagaler Schluss.
MAPLE_FLUSS = {
    "a1": Teil(
        "I | iii | IV | I | vi | IV | V | V",
        f"{KOPF_34} | 1:1 2:1 3:1 | 6:2 5:1 | 5:2 3:1 | 2:3",
        {"farbe": "5:3 | 5:3 | 6:3 | 5:3 | 3:3 | 6:3 | 5:3 | 5:3"},
    ),
    "b": Teil(
        "ii | ii | iii | I | V | IV | IV | I",
        "6:2 5:1 | 4:3 | 3:2 2:1 | 1:3 | 2:2 3:1 | 4:3 | 4:2 3:1 | 1:3",
        {"farbe": "6:3 | 6:3 | 7:3 | 5:3 | 5:3 | 6:3 | 6:3 | 5:3"},
    ),
}
