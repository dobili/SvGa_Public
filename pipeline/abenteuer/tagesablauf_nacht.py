"""Nachtregeln der Tagesabläufe (Wunsch des Autors, 22.12.2026), Teil von tagesablauf.py.

Warum: Bisher schlief jeder Erwachsene genau drei Stunden, und höchstens die Hälfte eines Orts
zugleich. Deshalb saßen um drei Uhr nachts Mrs. Okafor, Dunmore und Mr. Boateng auf Bänken in Cedar
Creek. Der Autor: Wer nachts nicht gebraucht wird, ist einfach nicht anzutreffen, ohne Bett.

Regeln (Hauptchat, 23.12.2026), eingeführt Ort für Ort (``NEUE_NACHT``):

- Erwachsene schlafen sechs Stunden am Stück (auf der echten Uhr knapp 27 Minuten; Warten im
  Spielmenü, auf einer Bank oder im Bett geht sofort).
- Nachtmenschen tragen ``nachtmensch`` mit Grund; sie schlafen drei Stunden, auch morgens, oder mit
  ``ohne_schlaf`` gar nicht.
- In jeder Stadt ist zu jeder Stunde mindestens eine benannte Figur zu treffen (Wege und
  ``NACHTS_LEER`` ausgenommen).

Wer Ziel eines offenen Schritts ist, bleibt da (Regel 1, regeln/tagesablauf.ts); das prüft pfeilziel.cjs.
Abhängigkeiten: tagesablauf_entwurf.py (Stunden).
"""

from pipeline.abenteuer.tagesablauf_entwurf import SCHLAFDAUER, STUNDEN, stunden

# Orte mit den neuen Regeln; die übrigen folgen je Akt nach dem Urteil des Verifizierers.
NEUE_NACHT = frozenset(
    {
        *("mapleFalls", "cedarCreek", "wegMapleCedar", "wegCedarRiverton"),
        *("riverton", "wegRivertonIronwood", "ironwood", "lockport"),
        *("wegIronwoodSilicon", "siliconBay", "pelikaninsel", "wegSiliconDelacroix", "portDelacroix"),
        *("wegDelacroixDesert", "desertSprings", "wegDesertSummit", "hochebene", "summitCity"),
        *("wegSummitCrossroads", "crossroads", "jahrmarkt", "wegCrossroadsPinewood", "pinewoodCamp"),
        *("wegPinewoodGhost", "ghostTown", "goldmine", "wegGhostCapital", "capitalArena"),
        *("steinbruch", "sternwarte", "bayou", "kuerbishof"),
    }
)
# Kein Stadtort: Hier darf nachts niemand sein (Lager, Festplatz, Geisterstadt, einzelne Höfe).
NACHTS_LEER = frozenset(
    {
        *("steinbruch", "goldmine", "pelikaninsel", "hochebene", "jahrmarkt", "pinewoodCamp"),
        *("ghostTown", "bayou", "kuerbishof"),
    }
)
SCHLAF_NEU = 6
WEGE = "weg"
# Warum ein Nachtmensch nachts da ist (Feld ``nachtmensch``).
GRUENDE = {
    "diner": "Das Diner hat die ganze Nacht offen (Hector).",
    "bus": "Der Bus fährt zu jeder Stunde (Mr. Kettering).",
    "nachtzug": "Wartet am Bahndamm auf den Nachtzug (Schaffner).",
    "nachtschwaermer": "Bleibt gern lange wach, damit der Ort nicht leer ist (Skater-Jo, Buck, Mo …).",
    "bahnhof": "Der Zeitungsstand in der Bahnhofshalle hat die ganze Nacht offen (Pops).",
    "nachtschicht": "Das Werk läuft weiter: Pforte, Küche, Hanks Schicht (Nele, Frau Romero, Hank).",
    "sternwarte": "Beobachtet nachts die Sterne (Lucia, Ngata).",
    "roboter": "Der Empfangsroboter in der Lobby schläft nie.",
    "faehre": "Die Fähre fährt auch nachts (Kapitän).",
    "musiker": "Probt nachts in der Turnhalle (Batiste, der Bläser).",
    "schlaflos": "Sitzt nachts am Feuer und spielt nach („nicht geschlafen“, Eleanor Ward).",
}
# Fassungen, in denen die Geschichte die Person immer festhält; ihr Ablauf gilt dort nie.
NIE_NACH_UHR = {
    ("mutter", "maple-falls-wohnzimmer"): "Umzugstag ohne Esstisch: fest_wenn bis zum Ende des ersten Abends",
}


def neu(eintrag: dict) -> bool:
    """Gelten für diese Person die neuen Nachtregeln?"""
    return eintrag.get("ort") in NEUE_NACHT


def schlafsoll(eintrag: dict) -> int:
    """Stunden Schlaf einer Person. Beispiel: Dunmore 6, Skater-Jo (Nachtmensch) 3, Kinder 0."""
    if eintrag.get("ohne_schlaf") or eintrag.get("kind"):
        return 0
    return SCHLAF_NEU if neu(eintrag) and not eintrag.get("nachtmensch") else SCHLAFDAUER


def pruefe_nacht(daten: dict) -> list[str]:
    """Befunde der neuen Regeln: Nachtmensch ohne Grund, Stadt mit einer Stunde ohne jemanden.

    Blöcke mit ``wenn`` zählen nicht, denn sie gelten nur zeitweise.
    """
    befunde = []
    da: dict[str, set[int]] = {ort: set() for ort in NEUE_NACHT - NACHTS_LEER if not ort.startswith(WEGE)}
    for name, e in sorted(daten.items()):
        if not neu(e) or e.get("kind"):
            continue
        if "nachtmensch" in e and e["nachtmensch"] not in GRUENDE:
            befunde.append(f"{name}: nachtmensch „{e['nachtmensch']}“ steht nicht in GRUENDE")
        if e.get("ohne_schlaf") and not e.get("nachtmensch"):
            befunde.append(f"{name}: schläft nie, aber ohne Grund (nachtmensch)")
        for b in e.get("bloecke", []):
            if b.get("karte") and "wenn" not in b and e["ort"] in da:
                da[e["ort"]] |= set(stunden(b["von"], b["bis"]))
    for ort, belegt in sorted(da.items()):
        befunde += [f"{ort} {h} Uhr: niemand zu treffen" for h in range(STUNDEN) if h not in belegt]
    return befunde
