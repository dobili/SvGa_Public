"""X4 Tiere am falschen Ort: Tierart gegen Ort, Raum und Untergrund.

Regel: MENSCHLICHES_AUGE X4 („Ente auf der Straße, Hund im Laden, Möwe in der Wüste“). Die
Belebung einer Szene (``belebung`` mit ``typ: tier``) setzt Tiere nach Namen; ob die Art zum Ort
passt, prüfte bisher nichts. Vier Prüfungen:

1. **innen:** Ein Tier im Innenraum, das dort nicht hingehört (Hund, Möwe, Hase im Laden). Erlaubt
   sind Hauskatzen, Mäuse, Ratten, Tauben in Bahnhofshallen, Fledermäuse in Stollen und Roboter.
2. **meer:** Eine Küstenart (Möwe, Robbe, Pelikan, Krabbe …) in einem trockenen Ort (Wüste,
   Berge, Prärie), wenn die Karte kein Wasser zeigt.
3. **wueste:** Eine Wüstenart (Roadrunner, Wüstenfuchs, Wüstenhase) im Norden oder an der Küste;
   ``sumpf``: Alligator und Nutria außerhalb des Bayous.
4. **wasser:** Ein Landtier (Hund, Hase, Schaf, Reh …) steht oder läuft auf Wasser (``~`` im
   Raster, Brücken ausgenommen). Schwimmer auf dem Trockenen prüft ``schwimmweg.py``.

Die Orte sind nach Weltbeschreibung (docs/spiel/09_Weltbeschreibung.md) in Gegenden geteilt
(``NORDEN``, ``KUESTE``, ``TROCKEN``). Jeder Fund ist behoben oder steht mit Grund in
``tierort_geprueft.GEPRUEFT``; der Dauertest (pipeline/tests/test_abenteuer_p3b.py) hält eine
Obergrenze, die nur sinkt.

Aufruf: ``python -m pipeline.abenteuer.tierort [--alle]``. Rückgabe 1 bei offenen Funden.
Abhängigkeiten: spieltest_daten.py.
"""

import re
import sys

from pipeline.abenteuer.spieltest_daten import Fund, Welt, lade_welt, melde
from pipeline.abenteuer.tierort_geprueft import GEPRUEFT

NORDEN = {
    "mapleFalls", "cedarCreek", "wegMapleCedar", "wegCedarRiverton", "riverton", "wegRivertonIronwood",
    "lockport", "ironwood", "steinbruch", "kuerbishof",
}  # fmt: skip
KUESTE = {
    "siliconBay", "pelikaninsel", "wegSiliconDelacroix", "portDelacroix", "wegIronwoodSilicon",
    "erinnerungLondon", "bayou", "wegGhostCapital",
}  # fmt: skip
TROCKEN = {
    "wegDelacroixDesert", "desertSprings", "wegDesertSummit", "hochebene", "summitCity",
    "wegSummitCrossroads", "crossroads", "wegPinewoodGhost", "ghostTown", "sternwarte", "goldmine",
}  # fmt: skip
WASSER = "~"
# Mindestanteil Wasser im Raster, ab dem eine Karte „Wasser zeigt“ (Möwen am Teich sind in Ordnung).
WASSERANTEIL = 0.03

ART_INNEN = re.compile(r"katze|maus|ratte|taube|fledermae?us|roboter|staubsauger|wind|nebel")
ART_MEER = re.compile(
    r"moewe|seeadler|seeschwalbe|pelikan|austernfischer|strandlaeufer|robbe|delfin|krabbe|qualle|kormoran|ringelgans"
)
ART_WUESTE = re.compile(r"roadrunner|wuestenfuchs|wuestenhase|praeriehund")
ART_SUMPF = re.compile(r"alligator|nutria")
# Arten, die Wasser brauchen oder fliegen: nie „Landtier auf Wasser“.
ART_WASSERFEST = re.compile(
    r"ente|gans|gaense|schwan|hecht|robbe|delfin|qualle|krabbe|krebs|alligator|nutria|schildkroete|reiher"
    r"|pelikan|kormoran|frosch|libelle|eisvogel|bishop|boot|drohne|moewe|adler|kraehe|falke|eule|geier"
    r"|spatz|amsel|lerche|nachtfalter|fledermaus|schmetterling|eichelhaeher|specht|rabe|wind|nebel|staubteufel"
)


def gegend(karte: str) -> str:
    """Gegend einer Karte: norden, kueste, trocken oder leer (Beispiel: „desertSprings.aussen“ → trocken)."""
    ort = karte.split(".")[0]
    return "norden" if ort in NORDEN else "kueste" if ort in KUESTE else "trocken" if ort in TROCKEN else ""


def wasseranteil(szene: dict) -> float:
    """Anteil Wasserfelder (``~``) am Raster der Szene."""
    zeichen = [c for z in szene["raster"] for c in z if c != " "]
    return zeichen.count(WASSER) / max(1, len(zeichen))


def ist_wasser(szene: dict, x: int, y: int) -> bool:
    """Liegt das Feld auf Wasser, das keine Brücke ist (Brücken: ``bruecken`` der Szene)?"""
    if not (0 <= y < len(szene["raster"]) and 0 <= x < len(szene["raster"][y])):
        return False
    zeichen = szene["raster"][y][x]
    return zeichen == WASSER and zeichen not in szene.get("bruecken", [])


def tierfelder(tier: dict) -> list[tuple[int, int]]:
    """Start-, ``von``- und ``bis``-Feld eines Tiers (mehr braucht der Wasserbefund nicht)."""
    felder = []
    if "feld" in tier:
        felder.append((tier["feld"][0], tier["feld"][1]))
    eig = tier.get("eigenschaften", {})
    for schluessel in ("von", "bis"):
        if eig.get(schluessel):
            x, y = (int(t) for t in eig[schluessel].split(","))
            felder.append((x, y))
    return felder


def pruefe(welt: Welt) -> list[Fund]:
    """Alle Tiere am falschen Ort, je Karte, Tier und Befundart einmal."""
    funde: dict[str, Fund] = {}

    def melden(karte: str, tier: str, art: str, satz: str, gewissheit: str) -> None:
        stelle = f"{karte} {tier} {art}"
        funde.setdefault(stelle, Fund("X4", stelle, satz, gewissheit))

    for karte, fassungen in sorted(welt.szenen.items()):
        for szene in fassungen:
            for tier in szene.get("belebung", []):
                if tier.get("typ") != "tier":
                    continue
                name = re.sub(r"\d+$", "", tier["name"]).lower()
                _pruefe_tier(szene, karte, tier, name, melden)
    return list(funde.values())


def _pruefe_tier(szene: dict, karte: str, tier: dict, name: str, melden) -> None:
    ort_gegend = gegend(karte)
    if szene.get("art") == "innen" and not ART_INNEN.search(name):
        melden(
            karte,
            tier["name"],
            "innen",
            f"Im Raum läuft plötzlich ein Tier herum, das nicht hierher gehört: {name}.",
            "hoch",
        )
    if ART_MEER.search(name) and ort_gegend in ("trocken",) and wasseranteil(szene) < WASSERANTEIL:
        melden(karte, tier["name"], "meer", f"{name} mitten im Trockenen, weit weg vom Meer.", "hoch")
    if ART_WUESTE.search(name) and ort_gegend in ("norden", "kueste"):
        melden(
            karte,
            tier["name"],
            "wueste",
            f"{name} hier im Norden? Das gibt es doch nur in der Wüste.",
            "mittel",
        )
    if ART_SUMPF.search(name) and not karte.startswith("bayou"):
        melden(karte, tier["name"], "sumpf", f"{name} außerhalb des Sumpfs.", "mittel")
    if not ART_WASSERFEST.search(name) and tier.get("eigenschaften", {}).get("verhalten") != "fliegen":
        if any(ist_wasser(szene, x, y) for x, y in tierfelder(tier)):
            melden(karte, tier["name"], "wasser", f"{name} steht mitten im Wasser.", "mittel")


def main(argv: list[str]) -> int:
    offen = melde(pruefe(lade_welt()), GEPRUEFT, "--alle" in argv)
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
