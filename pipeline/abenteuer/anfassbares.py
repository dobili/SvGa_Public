"""B6 Anfassbares ohne Auslöser: Truhe, Briefkasten, Klavier, Glocke … tun nichts, wenn man sie antippt.

Regel: MENSCHLICHES_AUGE B6 („Anfassbares ohne Wirkung“). Ein Mensch tippt, was bedienbar aussieht:
Truhe, Schild, Brett, Glocke. Antwortet das Spiel nicht, merkt er sich: „Hier geht nichts.“

Der Katalog im privaten Repository sagt nicht, was bedienbar aussieht; darum steht die Einordnung
nach dem Wortstamm des Möbelnamens hier (``STARK``: ein Mensch erwartet eine Wirkung; ``LESBAR``:
Schild, Tafel, Plakat: er erwartet einen Satz zum Lesen). Gesucht wird jedes solche Möbel einer
Szene ohne wirksamen Auslöser in der Nähe (``spieltest_daten.ausloeser_nahe``). Das Möbel zählt
mit, auf dem es steht (``auf``). Gewissheit: ``hoch`` für STARK in Innenräumen, ``mittel`` für STARK
draußen und LESBAR in Innenräumen, ``niedrig`` für LESBAR draußen (viele Schilder sind Kulisse).

Aufruf: ``python -m pipeline.abenteuer.anfassbares [--alle] [--lesbar] [--kulisse]`` (ohne
Schalter nur STARK). Der Dauertest zählt STARK gegen eine Obergrenze, die nur sinkt.
Abhängigkeiten: spieltest_daten.py.
"""

import re
import sys

from pipeline.abenteuer.anfassbares_geprueft import GEPRUEFT
from pipeline.abenteuer.kartenbau import K, platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.spieltest_daten import (
    Fund,
    Welt,
    ausloeser_nahe,
    lade_welt,
    melde,
    objektfeld,
)

# Wortstämme (kleingeschrieben im Möbelnamen); Dekor wie „Bretterstapel“ und „Kistenstapel“ zählt nicht.
STARK = re.compile(
    r"truhe|briefkasten|klavier|jukebox|automat|schalter|glocke|kasse|globus|teleskop|fernglas"
    r"|schachbrett|schachuhr|schachtisch|radio|laptop|tresor|trinkbrunnen|pumpe"
    # Kreidebilder (Befund des Autors 25.12.2026, Altstadt Silicon Bay): Ein Springer aus Kreide heißt
    # im Spiel „gehört zur Spur“; einer ohne „Ansehen“ lässt den Spieler vergeblich suchen.
    r"|kreidespringer|kreidezeichnung"
)
# Kulisse: Spind, Kiste, Kühlschrank, Herd stehen meist herum; ein Mensch tippt sie nur manchmal an.
KULISSE = re.compile(r"spind|kuehlschrank|herd(?!topf)|kiste(?!nstapel)")
# Hinweis: Fahrrad, Bank usw. gelten nicht als bedienbar.
LESBAR = re.compile(r"schild|tafel|plakat|weltkarte|sternkarte|wanderkarte|vitrine|infotafel")
KEIN_ZIEL = re.compile(r"stapel|leer|kaputt|kisten|haltestellenschild|ortsschild|stationsschild")


def auflagenfelder(szene: dict, katalog: dict) -> dict[int, tuple[int, int]]:
    """Nummer des Objekts → Feld seiner linken oberen Ecke, nur für Dinge ``auf`` einem anderen.

    Warum (Befund 23.12.2026): ``objektfeld`` gibt für eine Auflage das Feld der Unterlage. Die Kasse am
    rechten Ende einer acht Felder langen Theke galt so als ganz links, und dort lag auch ihr Auslöser.
    Beispiel: Raststätte, Kasse auf der Theke → (8, 4), nicht (2, 5).
    """
    if not any(o.get("auf") for o in szene["objekte"]):
        return {}
    stuecke = platziere(szene, katalog)[0]
    if len(stuecke) != len(szene["objekte"]):  # ein Möbel fehlt im Katalog: Nummern passen nicht
        return {}
    return {
        i: (int(s["x"] // K), int(s["y"] // K))
        for i, (o, s) in enumerate(zip(szene["objekte"], stuecke, strict=True))
        if o.get("auf")
    }


def pruefe(welt: Welt, lesbar: bool = False, kulisse: bool = False) -> list[Fund]:
    """Alle STARK- (mit ``lesbar`` auch LESBAR-, mit ``kulisse`` auch KULISSE-)Möbel ohne Auslöser."""
    funde: dict[str, Fund] = {}
    katalog = lade_moebel()
    for karte, fassungen in sorted(welt.szenen.items()):
        for szene in fassungen:
            auflagen = auflagenfelder(szene, katalog)
            for nummer, objekt in enumerate(szene["objekte"]):
                name = objekt.get("moebel", "")
                klein = name.lower()
                stark = bool(STARK.search(klein)) and not KEIN_ZIEL.search(klein)
                nur_kulisse = kulisse and not stark and bool(KULISSE.search(klein))
                nur_lesbar = not stark and bool(LESBAR.search(klein)) and not KEIN_ZIEL.search(klein)
                feld = auflagen.get(nummer) or objektfeld(szene, objekt)
                if not feld or not (stark or nur_kulisse or (lesbar and nur_lesbar)):
                    continue
                if ausloeser_nahe(welt, szene, feld, links=1, rechts=2):
                    continue
                innen = szene.get("art") == "innen"
                gewissheit = (
                    "niedrig"
                    if nur_kulisse or (nur_lesbar and not innen)
                    else ("hoch" if stark and innen else "mittel")
                )
                stelle = f"{karte} {name} {feld[0]},{feld[1]}"
                satz = (
                    "Ich tippe das Ding an, aber es passiert nichts."
                    if stark or nur_kulisse
                    else "Ich tippe auf das Schild, aber es steht kein Text da."
                )
                funde.setdefault(stelle, Fund("B6", stelle, satz, gewissheit))
    return list(funde.values())


def main(argv: list[str]) -> int:
    funde = pruefe(lade_welt(), "--lesbar" in argv, "--kulisse" in argv)
    offen = melde(funde, GEPRUEFT, "--alle" in argv)
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
