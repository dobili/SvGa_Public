"""Figuren, die ein dauerhaftes `wenn` rund um die Uhr festhält (Fund 23.12.2026, Zane und Rae).

Zweck: Eine Figur mit erfülltem `wenn` bleibt an ihrem Szenenplatz (tagesablauf.ts, Regel 1), außer
sie trägt `uhr: true`. Hat sie einen Tagesablauf auf mehreren Karten, wirkt der dann nie: Zane stand
auch um 14 Uhr in der Bahnhofshalle, obwohl ihn die Uhr vor den Handyladen stellt.
Rolle: Dauertest über orte.json und tagesablaeufe.json; OFFEN wird nur kürzer (Auftrag Nachtleben).
"""

import json
from pathlib import Path

INHALTE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"

# Noch nicht je Figur entschieden, ob die Geschichte sie halten soll (Auftrag Nachtleben).
OFFEN = {
    "mapleFalls.mutter",
    "mapleFalls.owen",
    "cedarCreek.zwillinge",
    "cedarCreek.jonah",
    "wegMapleCedar.pratt",
    "riverton.tamsin",
    "riverton.albescu",
    "ironwood.bigJoe",
    "ironwood.hank",
    "ironwood.priya",
    "ironwood.grahamHale",
    "desertSprings.mira",
    "hochebene.kira",
    "summitCity.kit",
    "summitCity.haraldsen",
    "summitCity.botDoktorFalk",
    "ghostTown.pruitt",
    "capitalArena.kip",
    "capitalArena.trey",
    "capitalArena.sloane",
}


def _gehaltene() -> set[str]:
    """Kennungen mit `wenn` ohne `uhr`, deren Tagesablauf im Heimatort mehrere Karten nennt."""
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]
    ablaeufe = json.loads((INHALTE / "tagesablaeufe.json").read_text(encoding="utf-8"))["figuren"]
    gefunden = set()
    for ort in orte:
        for figur in ort.get("figuren", []):
            ablauf = ablaeufe.get(figur["kennung"].split(".", 1)[1], {})
            if ablauf.get("ort") != ort["kennung"] or ablauf.get("folgt_geschichte"):
                continue
            karten = {b["karte"] for b in ablauf.get("bloecke", []) if b.get("karte")}
            if "wenn" in figur and not figur.get("uhr") and len(karten) > 1:
                gefunden.add(figur["kennung"])
    return gefunden


def test_kein_neues_dauerhaftes_festhalten():
    """Neue Figuren brauchen `uhr: true` (und bei Bedarf `fest_wenn`); Erledigtes fällt aus OFFEN."""
    assert _gehaltene() == OFFEN
