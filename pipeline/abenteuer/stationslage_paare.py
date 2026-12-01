"""Zwei Sitzende zugleich auf einem Platz (Teil der Stationsprüfung, stationslage.py).

Warum: Seit lange Bänke in Plätze geteilt sind (sitzplatz.ts, bankplatz; 1.12.2026), rücken zwei
Personen auf benachbarten Feldern einer kleinen Bank auf denselben Platz, wenn die Bank nur einen
hat (mfBank mit Maßstab 0,75 vor dem Rathaus in Ironwood: Teague 18–21 Uhr auf 30, 46 und Big Joe
17–21 Uhr auf 31, 46). Ihre Bilder lägen übereinander. Geprüft wird je Karte und Fassung jedes Paar
von Sitzblöcken der Tagesabläufe mit gemeinsamer Stunde: Überlappen sich ihre Bilder waagerecht um
mehr als ERLAUBT Pixel und liegen ihre Fußlinien weniger als VERSATZ_MINDESTENS auseinander, ist das
ein Befund ``doppelt``. Abhilfe in den Daten: eine der beiden Stationen auf einen anderen Platz.
Abhängigkeiten ohne Pillow.
"""

from itertools import combinations

from pipeline.abenteuer.tagesablauf_entwurf import stunden

# Bild einer Sitzenden (wie stationslage.py): halbe Breite und Höhe in Kartenpixeln.
SITZ_HALB, SITZ_HOEHE = 6, 20
# So viele Pixel dürfen sich zwei Sitzende nebeneinander überlappen (Schultern, Arme).
ERLAUBT = 3
# So weit müssen die Fußlinien zweier Sitzender mindestens auseinander liegen (hintereinander auf einer
# seitlich gesehenen Bank: die untere sitzt vor der oberen).
VERSATZ_MINDESTENS = 6


def sitzbloecke(ablaeufe: dict) -> list[tuple[str, dict, set[int]]]:
    """(Person, Block, Stunden) jedes Sitzblocks mit Karte. Beispiel: Teague 18–21 → {18, 19, 20}."""
    return [
        (name, b, set(stunden(b["von"], b["bis"])))
        for name, eintrag in ablaeufe.items()
        for b in eintrag.get("bloecke", [])
        if b.get("karte") and b.get("tut") == "sitzt"
    ]


def doppelte(karten: dict, ablaeufe: dict, geprueft: dict) -> list:
    """Befunde ``doppelt`` für Paare von Sitzenden mit gemeinsamer Stunde auf demselben Platz."""
    from pipeline.abenteuer.stationslage import Befund, Station

    gefunden = []
    for (a, ba, ha), (b, bb, hb) in combinations(sitzbloecke(ablaeufe), 2):
        gemeinsam = ha & hb
        if a == b or ba["karte"] != bb["karte"] or not gemeinsam or ba["feld"] == bb["feld"]:
            continue
        sa = Station(f"ablauf {a} {ba['von']}–{ba['bis']}", ba["karte"], tuple(ba["feld"]), "sitzt")
        sb = Station(f"ablauf {b} {bb['von']}–{bb['bis']}", bb["karte"], tuple(bb["feld"]), "sitzt")
        if (sa.karte, sa.feld, "doppelt") in geprueft:
            continue
        for karte in karten.get(sa.karte, []):
            (xa, fa, _), (xb, fb, _) = karte.sitzpunkt(sa), karte.sitzpunkt(sb)
            ueberlapp = 2 * SITZ_HALB - abs(xa - xb)
            if ueberlapp > ERLAUBT and abs(fa - fb) < VERSATZ_MINDESTENS:
                wann = min(gemeinsam)
                text = f"{ueberlapp:.0f} px auf demselben Platz wie {sb.quelle} {sb.feld} ({wann} Uhr)"
                gefunden.append(Befund(sa, karte.fassung, "doppelt", text))
    return gefunden
