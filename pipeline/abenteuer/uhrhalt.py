"""Stationen der Tagesabläufe, an denen die Figur nie ankommt (V2, Fund N127, 28.12.2026).

Warum: Eine Figur mit erfülltem ``wenn`` bleibt an ihrem Szenenplatz (app: regeln/tagesablauf.ts,
``festgehaltene``), außer sie trägt ``uhr: true``. Haraldsen und Kira bekamen neue Plätze im
Tagesablauf, standen aber den ganzen Tag am alten: Ihr ``wenn`` gilt fast immer. Die übrigen
Prüfungen (stationslage, ortstreue) sahen nur die Felder, nicht, ob die Figur dort hinkommt.

Befunde:

- ``festgehalten``: Figur mit ``wenn`` ohne ``uhr``, deren Ablauf im Heimatort mehr als einen Platz
  nennt. Abhilfe: ``uhr: true``; braucht die Geschichte sie zeitweise am Platz, dazu ``fest_wenn``.
- ``dauerhaft``: Eine zweite Figur derselben Person (gleiches Bild) ohne ``uhr``, deren ``wenn`` nie
  mehr endet (ein „oder“-Glied ohne „nicht“, Vergleich mit „==“ oder „<“): Danach gilt die Uhr nicht mehr.
- ``verdeckt``: Zu jeder Stunde des Blocks gilt schon ein früherer Block ohne ``wenn``.

Ausnahmen mit Grund stehen in ``GEPRUEFT``. Dauertest: pipeline/tests/test_abenteuer_uhrhalt.py.
Aufruf: ``python -m pipeline.abenteuer.uhrhalt [--alle]`` (Rückgabe 1 bei Befunden).
Abhängigkeiten: orte.json, tagesablaeufe.json.
"""

import json
import re
import sys
from pathlib import Path

DATEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
STUNDEN = 24

# Befund → Grund, warum die Geschichte die Figur trotzdem hält.
GEPRUEFT: dict[str, str] = {
    "dauerhaft:mapleFalls.carlaClub": (
        "Ab der Nadel von Ironwood sitzt Carla im Clubraum (Szene der Geschichte, nachts zu Hause); "
        "die Uhr gilt für ihre Plätze in Akt 1."
    ),
    "dauerhaft:cedarCreek.zwillingeDrinnen": (
        "Ab der Nadel von Riverton üben die Zwillinge im Lesesaal (Szene der Geschichte, nachts zu Hause); "
        "die Uhr gilt vorher."
    ),
    "dauerhaft:cedarCreek.jonahDrinnen": "Wie zwillingeDrinnen.",
}
# Ein Glied der Bedingung, das wieder enden kann.
ENDLICH = re.compile(r"\bnicht\b|==|<|\bsaison\b|\bstunde\b")


def _lies(name: str) -> dict:
    return json.loads((DATEN / name).read_text(encoding="utf-8"))


def _plaetze(ablauf: dict) -> set[tuple]:
    """Die verschiedenen Plätze (Karte und Feld) der Blöcke mit Karte."""
    return {(b["karte"], *b["feld"]) for b in ablauf.get("bloecke", []) if b.get("karte") and b.get("feld")}


def festgehalten(orte: list[dict], ablaeufe: dict[str, dict]) -> set[str]:
    """„festgehalten:ort.figur“ je Figur mit ``wenn`` ohne ``uhr`` und mehreren Plätzen.

    Beispiel (vor dem 28.12.2026): summitCity.haraldsen, 8 Uhr in der Hütte statt im Bergladen.
    """
    gefunden = set()
    for ort in orte:
        for figur in ort.get("figuren", []):
            ablauf = ablaeufe.get(figur["kennung"].split(".", 1)[1], {})
            if ablauf.get("ort") != ort["kennung"] or ablauf.get("folgt_geschichte"):
                continue
            if "wenn" in figur and not figur.get("uhr") and len(_plaetze(ablauf)) > 1:
                gefunden.add(f"festgehalten:{figur['kennung']}")
    return gefunden


def _glieder(bedingung: str) -> list[str]:
    """„oder“-Glieder der obersten Ebene. Beispiel: „a oder (b oder c) und d“ → [„a“, „(b oder c) und d“]."""
    glieder, tiefe = [""], 0
    for wort in bedingung.split(" "):
        if wort == "oder" and tiefe == 0:
            glieder.append("")
            continue
        tiefe += wort.count("(") - wort.count(")")
        glieder[-1] += f" {wort}"
    return [g.strip() for g in glieder]


def dauerhaft(orte: list[dict], ablaeufe: dict[str, dict]) -> set[str]:
    """„dauerhaft:ort.figur“ je zweiter Figur einer Person, die sie bis zum Ende festhält.

    Beispiel: mapleFalls.carlaClub, ``wenn`` „nadelIronwood > 0“: Carla geht danach nicht mehr nach der Uhr.
    """
    gefunden = set()
    for ort in orte:
        figuren = [(f["kennung"].split(".", 1)[1], f) for f in ort.get("figuren", [])]
        person = {f["sprite"]: name for name, f in figuren if name in ablaeufe}
        for name, figur in figuren:
            ablauf = ablaeufe.get(person.get(figur["sprite"], ""), {})
            if name in ablaeufe or ablauf.get("ort") != ort["kennung"] or figur.get("uhr"):
                continue
            glieder = _glieder(figur.get("wenn", "nicht"))
            if len(_plaetze(ablauf)) > 1 and any(not ENDLICH.search(g) for g in glieder):
                gefunden.add(f"dauerhaft:{figur['kennung']}")
    return gefunden


def _stunden(block: dict) -> set[int]:
    """Die Stunden eines Blocks; 0 bis 0 ist der ganze Tag (wie ``imBlock`` in der App)."""
    laenge = (block["bis"] - block["von"]) % STUNDEN or STUNDEN
    return {(block["von"] + i) % STUNDEN for i in range(laenge)}


def verdeckt(ablaeufe: dict[str, dict]) -> set[str]:
    """„verdeckt:figur:von-bis“ je Block, den frühere Blöcke ohne ``wenn`` ganz überdecken."""
    gefunden = set()
    for name, ablauf in ablaeufe.items():
        belegt: set[int] = set()
        for block in ablauf.get("bloecke", []):
            if _stunden(block) <= belegt:
                gefunden.add(f"verdeckt:{name}:{block['von']}-{block['bis']}")
            if "wenn" not in block:
                belegt |= _stunden(block)
    return gefunden


def funde() -> set[str]:
    """Alle Befunde, auch die geprüften."""
    ablaeufe = _lies("tagesablaeufe.json")["figuren"]
    orte = _lies("orte.json")["orte"]
    return festgehalten(orte, ablaeufe) | dauerhaft(orte, ablaeufe) | verdeckt(ablaeufe)


def main(argumente: list[str]) -> int:
    """Druckt die offenen Befunde, mit ``--alle`` auch die geprüften."""
    alle = funde()
    offen = sorted(alle - set(GEPRUEFT))
    print("\n".join(offen))
    if "--alle" in argumente:
        print("\n".join(f"geprüft {k}: {GEPRUEFT[k]}" for k in sorted(alle & set(GEPRUEFT))))
    print(f"{len(offen)} Befunde, {len(alle) - len(offen)} geprüft")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
