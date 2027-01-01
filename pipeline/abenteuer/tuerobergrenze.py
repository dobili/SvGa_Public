"""Türen nicht zu groß für die Figur (Befund des Autors, 1.1.2027, Desert Springs).

Warum: Das Antiquariat in Desert Springs stand mit einer 44 Pixel hohen Tür auf der Karte, mehr als
das Doppelte der Spielfigur (20 Pixel); das ganze Haus wirkte zu groß. Die Prüfung der Türgröße
(tuergroesse.py, Regel 10.92) kennt nur eine Untergrenze und meldete nichts. Hier gilt die Obergrenze:
Eine Haustür draußen ist höchstens HOECHSTENS mal so hoch wie die Figur, Oberlicht eingerechnet.

Gemessen wird wie in tuerschwelle.py (Bauteil ``tuer``, sonst tuermasse.json) mal Maßstab der Szene.
Die Häuser in OFFEN waren am 1.1.2027 schon höher (Schulen, Bahnhof, Ladenfassaden mit Oberlicht);
sie sind nicht geändert. Die Liste wird nur kürzer, der Dauertest meldet erledigte Einträge.

Aufruf: ``python -m pipeline.abenteuer.tuerobergrenze``; Dauertest „0 Befunde“
(pipeline/tests/test_abenteuer_tuerobergrenze.py).
"""

import json
import sys

from pipeline.abenteuer.tuergroesse import FIGUR_HOEHE, GEBAEUDE, INHALTE
from pipeline.abenteuer.tuerschwelle import tueren

HOECHSTENS = 2.0
OFFEN = frozenset(
    {
        "hb7Schule",
        "iw18KantineBreit",
        "mf4Schule",
        "pd01KreolhausBlau",
        "pd01KreolhausGelb",
        "pd01KreolhausGruen",
        "pd01KreolhausRosa",
        "pd18MusikhausRuine",
        "rv8Bahnhof",
        "rvPavillonAchteck",
        "sa01Vinyl",
        "sb10HotelBayview",
    }
)


def zu_hoch(szene: dict, moebel: dict, bauteile: dict) -> dict[str, float]:
    """Häuser einer Außenkarte mit zu hoher Tür → Türhöhe in Kartenpixeln.

    Beispiel: ds6BahnhofAlt ohne Maßstab → {"ds6BahnhofAlt": 44}; mit ``massstab`` 0.8 → {}.
    """
    if szene.get("art") != "aussen":
        return {}
    gefunden: dict[str, float] = {}
    for e in szene.get("objekte", []):
        name = e.get("moebel", "")
        angabe = moebel.get(name, {})
        if angabe.get("art") not in GEBAEUDE:
            continue
        hoehen = [(t[3] - t[1]) * float(e.get("massstab", 1)) for t in tueren(name, angabe, bauteile)]
        if hoehen and max(hoehen) > HOECHSTENS * FIGUR_HOEHE:
            gefunden[name] = max(hoehen)
    return gefunden


def pruefe() -> tuple[list[str], set[str]]:
    """(Befunde ohne die offenen Häuser, Namen aller zu hohen Häuser) über alle Außenkarten."""
    from pipeline.abenteuer.bauteilregeln import lade_bauteile
    from pipeline.abenteuer.moebelliste import lade_moebel

    moebel, bauteile = lade_moebel(), lade_bauteile()
    befunde, namen = [], set()
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        for name, hoehe in zu_hoch(szene, moebel, bauteile).items():
            namen.add(name)
            if name not in OFFEN:
                grenze = HOECHSTENS * FIGUR_HOEHE
                befunde.append(f"{pfad.stem}: Tür von {name} {hoehe:g} Pixel hoch, höchstens {grenze:g}")
    return befunde, namen


def main() -> int:
    befunde, namen = pruefe()
    print("\n".join([*befunde, f"{len(befunde)} Befunde, {len(namen & OFFEN)} offen"]))
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
