"""Geprüfte Ausnahmen der Prüfung X3 (gegenstandswechsel.py): Stelle → Grund. Regel: MENSCHLICHES_AUGE X3."""

# Schlüssel: „Karte [Bedingung] Stichwort“ wie im Bericht.
GEPRUEFT: dict[str, str] = {
    "wegMapleCedar.landstrasse [nadelMapleFalls < 1] fahrrad": (
        "Flohmarkt an der Landstraße: Der Aufsteller sagt „Flohmarkt am Wochenende“; wenn {held} "
        "mit der Nadel aus Maple Falls weiterzieht, ist der Markt abgebaut (Fassung flohmarkt-leer,"
        " leere Stände)."
    ),
    "wegMapleCedar.landstrasse [nadelMapleFalls < 1] karton": (
        "Flohmarkt an der Landstraße: Der Aufsteller sagt „Flohmarkt am Wochenende“; wenn {held} "
        "mit der Nadel aus Maple Falls weiterzieht, ist der Markt abgebaut (Fassung flohmarkt-leer,"
        " leere Stände)."
    ),
    "wegMapleCedar.landstrasse [nadelMapleFalls < 1] kiste": (
        "Flohmarkt an der Landstraße: Der Aufsteller sagt „Flohmarkt am Wochenende“; wenn {held} "
        "mit der Nadel aus Maple Falls weiterzieht, ist der Markt abgebaut (Fassung flohmarkt-leer,"
        " leere Stände)."
    ),
    "wegMapleCedar.landstrasse [wegMapleCedarTafelBestanden und nadelMapleFalls < 1] fahrrad": (
        "Flohmarkt an der Landstraße: Der Aufsteller sagt „Flohmarkt am Wochenende“; wenn {held} "
        "mit der Nadel aus Maple Falls weiterzieht, ist der Markt abgebaut (Fassung flohmarkt-leer,"
        " leere Stände)."
    ),
    "wegMapleCedar.landstrasse [wegMapleCedarTafelBestanden und nadelMapleFalls < 1] karton": (
        "Flohmarkt an der Landstraße: Der Aufsteller sagt „Flohmarkt am Wochenende“; wenn {held} "
        "mit der Nadel aus Maple Falls weiterzieht, ist der Markt abgebaut (Fassung flohmarkt-leer,"
        " leere Stände)."
    ),
    "wegMapleCedar.landstrasse [wegMapleCedarTafelBestanden und nadelMapleFalls < 1] kiste": (
        "Flohmarkt an der Landstraße: Der Aufsteller sagt „Flohmarkt am Wochenende“; wenn {held} "
        "mit der Nadel aus Maple Falls weiterzieht, ist der Markt abgebaut (Fassung flohmarkt-leer,"
        " leere Stände)."
    ),
    "wegMapleCedar.landstrasse [wegMapleCedarTafelBestanden] holztor": (
        "Holztor am Kürbishof: Der Zettel am Gatter kündigt es an, und Walt ruft {held} herein "
        "(gatter_s1), sobald die Tafel am Ortsausgang gelöst ist."
    ),
    "wegMapleCedar.landstrasse [wegMapleCedarTafelBestanden und nadelMapleFalls < 1] holztor": (
        "Holztor am Kürbishof: Der Zettel am Gatter kündigt es an, und Walt ruft {held} herein "
        "(gatter_s1), sobald die Tafel am Ortsausgang gelöst ist."
    ),
    "ironwood.kantine [nadelSiliconBay >= 1] bildschirm": (
        "Der Dialog zum Kauf kündigt es an („Eröffnung im Januar“), Big Joe erzählt in Crossroads davon "
        "(„Die Tische in der Kantine leuchten“)."
    ),
    "wegRivertonIronwood.kanalweg [nadelIronwood >= 1] graffiti": (
        "Noors Wandbild am Kanalweg wächst mit der Nadel von Ironwood; weg-riverton-ironwood.ink "
        "erzählt es (Kapitel 24, nadelIronwood > 0)."
    ),
    "wegRivertonIronwood.bruecke [nadelIronwood >= 1 und nadelDesertSprings < 1] klapptisch": (
        "Dime unter der Brücke erzählt es: „Die Klapptische hat er für den Winter weggeräumt“ "
        "(Spieltest P6 Akt 2, 8.12.2026)."
    ),
}
