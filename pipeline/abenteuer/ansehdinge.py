"""Bedienbar aussehende Dinge bekommen einen Satz zum Ansehen (Auftrag des Autors 12.12.2026 abends).

Warum: Die Prüfung ``anfassbares`` (MENSCHLICHES_AUGE B6) fand 93 Dinge, die man antippen möchte
(Kasse, Radio, Jukebox, Schachbrett, Truhe, Briefkasten, Klavier, Automat …), die aber nichts tun.
Ein Spieler merkt sich dann: „Hier geht nichts.“ Statt 93 einzelner Texte gibt es je Art einen
Knoten in ``dialoge/{de,en}/ansehen-dinge.ink`` mit drei zufälligen Sätzen ohne Person, Tageszeit
und Wetter, damit er überall passt; dieses Werkzeug setzt den Auslöser an jedes Ding.

Je Fund (Karte, Möbel, Feld aus ``anfassbares.pruefe``): in jeder Fassung der Karte ein Auslöser
„dingKasse3“ (Art in CamelCase, laufende Nummer je Ort) auf dem Fuß des Dings (``auf_moebel``, die
App löst Dinge im Umkreis eines Feldes aus), dazu ein Eintrag in ``orte.json`` (Art ``gegenstand``,
Dialog ``ansehen-dinge.<art>``). Der Auslöser liegt nur dort, wo der Held hinkommt und keine
Figur steht oder läuft (``platz``); ein Ding ohne solchen Platz (Kasse hinter dem Tresen) oder ohne
passende Art bleibt Fund und wird von Hand geprüft.

Aufruf: ``python -m pipeline.abenteuer.ansehdinge`` (Plan) oder ``--schreiben``; danach prettier auf
orte.json und die Szenen, Kartenbau der geänderten Szenen.
Beispiel: Fund „crossroads.motel cc4Kasse 6,4“ → Auslöser „dingKasse1“ auf dem Fuß der Kasse im Motel.
"""

import argparse
import json
import re
import sys
from pathlib import Path

from pipeline.abenteuer import anfassbares
from pipeline.abenteuer import karten as k
from pipeline.abenteuer.kartenbau import INHALTE, K, platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.spieltest_daten import lade_welt

SZENEN = INHALTE / "szenen"
ORTE = INHALTE / "orte.json"
DIALOG = "ansehen-dinge"
# Art des Dings nach dem Wortstamm im Möbelnamen (Reihenfolge zählt: „kassentheke“ ist eine Kasse).
ARTEN = [
    ("schachuhr", "schachuhr"),
    ("schachbrett|schachtisch", "schachbrett"),
    ("kasse", "kasse"),
    ("radio", "radio"),
    ("jukebox", "jukebox"),
    ("truhe", "truhe"),
    ("briefkasten", "briefkasten"),
    ("klavier", "klavier"),
    ("automat", "automat"),
    ("laptop", "laptop"),
    ("fernglas|teleskop", "fernglas"),
    ("globus", "globus"),
    ("glocke", "glocke"),
    ("tresor", "tresor"),
    ("pumpe|trinkbrunnen", "wasser"),
    ("schalter", "schalter"),
]


# Schachbretter: Der Knoten richtet sich nach dem Bild (Probelauf Akt 3, 23.12.2026), sonst stand
# dasselbe Brett einmal in der Grundstellung und einmal mitten in der Partie.
BRETTKNOTEN = {
    "mf2SchachbrettFiguren": "schachbrett_grundstellung",
    "ccSchachbrettKlein": "schachbrett_partie",
    "cc4Brett": "schachbrett_partie",
    "mf3BrettKlein": "schachbrett_leer",
}


def knoten_von(moebel: str, art: str) -> str:
    """Knoten in ansehen-dinge.ink; bei Brettern nach dem Bild, ein Tisch ohne Figuren ist leer."""
    return BRETTKNOTEN.get(moebel, "schachbrett_leer") if art == "schachbrett" else art


def art_von(moebel: str) -> str | None:
    """Art eines Möbels nach ``ARTEN``. Beispiel: „mf5Kassentheke“ → „kasse“."""
    klein = moebel.lower()
    return next((art for muster, art in ARTEN if re.search(muster, klein)), None)


def fuss(szene: dict, moebel: str, feld: tuple[int, int], katalog: dict) -> tuple[int, int]:
    """Feld unter der Mitte der untersten Bildreihe des Dings (gestapelt: Bild auf der Unterlage),
    beschränkt auf das Fenster, in dem ``anfassbares`` einen Auslöser sucht (ein Feld links und
    oben, zwei rechts und unten von ``feld``). Mehrere gleiche Möbel: das nächste an ``feld``."""
    kandidaten = []
    for st in platziere(szene, katalog)[0]:
        if st["name"] == moebel:
            x = int((st["x"] + st["breite"] / 2) // K)
            y = int((st["y"] + st["hoehe"] - 1) // K)
            kandidaten.append((abs(x - feld[0]) + abs(y - feld[1]), x, y))
    if not kandidaten:
        return feld
    _, x, y = min(kandidaten)
    return x, y


def _laufwege(szene: dict) -> set[tuple[int, int]]:
    """Felder, auf denen Figuren stehen oder Statisten laufen (von–bis waagrecht oder senkrecht)."""
    felder = {tuple(f["feld"]) for f in szene.get("figuren", []) + szene.get("belebung", [])}
    for b in szene.get("belebung", []):
        e = b.get("eigenschaften", {})
        if "von" in e and "bis" in e:
            (x0, y0), (x1, y1) = (tuple(int(z) for z in e[t].split(",")) for t in ("von", "bis"))
            felder |= {
                (x, y)
                for x in range(min(x0, x1), max(x0, x1) + 1)
                for y in range(min(y0, y1), max(y0, y1) + 1)
            }
    return felder


def _erreichbar(szene: dict, uebergaenge: set[str]) -> tuple[set, set]:
    """(begehbar, gesperrt) der gebauten Karte: vom Start und von jedem Übergang aus (wie karten-Test)."""
    karte = k.lade_karte(INHALTE / szene["datei"])
    begehbar: set = set()
    for a in szene.get("ausloeser", []):
        if a["name"] == "start" or a["name"] in uebergaenge:
            x, y = a["feld"]
            for feld in ((x, y), (x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                begehbar |= k.erreichbar(karte, feld)
    return begehbar, k.blockiert(karte)


def platz(szene: dict, uebergaenge: set[str], ding: tuple[int, int], feld: tuple[int, int]) -> tuple | None:
    """Auslöserfeld im Suchfenster von ``anfassbares`` (ein Feld links/oben, zwei rechts/unten von
    ``feld``), nächst am Fuß ``ding``: ein gesperrtes Feld mit erreichbarem Nachbarn oder ein
    erreichbares Feld, beides nicht auf einem Laufweg und nicht auf einem anderen Auslöser. Ohne
    Platz (Kasse hinter dem Tresen) None."""
    begehbar, gesperrt = _erreichbar(szene, uebergaenge)
    weg = _laufwege(szene)
    belegt = {tuple(a["feld"]) for a in szene.get("ausloeser", [])}
    frei = begehbar - weg
    fenster = [(x, y) for x in range(feld[0] - 1, feld[0] + 3) for y in range(feld[1] - 1, feld[1] + 3)]
    for f in sorted(fenster, key=lambda f: (abs(f[0] - ding[0]) + abs(f[1] - ding[1]), f[1], f[0])):
        if f in belegt or f in weg:
            continue
        nachbar = any((f[0] + dx, f[1] + dy) in frei for dx, dy in k.NACHBARN)
        if (f in gesperrt and nachbar) or f in frei:
            return f
    return None


def szenen_der_karte(karte: str) -> list[Path]:
    """Alle Szenendateien (Fassungen) einer Karte."""
    return [p for p in sorted(SZENEN.glob("*.json")) if json.loads(p.read_text())["karte"] == karte]


def plane() -> list[dict]:
    """Je offenem Fund: Karte, Ort, Möbel, Art, Feld des Auslösers; ohne Art mit ``art`` None."""
    welt, katalog = lade_welt(), lade_moebel()
    orte = json.loads(ORTE.read_text(encoding="utf-8"))["orte"]
    uebergaenge = {
        o["kennung"]: {a["name"] for a in o.get("ausloeser", []) if a.get("art") == "uebergang"} for o in orte
    }
    plan = []
    for fund in anfassbares.pruefe(welt):
        if fund.stelle in anfassbares.GEPRUEFT:
            continue
        karte, moebel, xy = fund.stelle.split()
        feld = tuple(int(z) for z in xy.split(","))
        dateien = szenen_der_karte(karte)
        szene = json.loads(dateien[0].read_text())
        ort = karte.split(".")[0]
        ding = fuss(szene, moebel, feld, katalog)
        auslfeld = platz(szene, uebergaenge.get(ort, set()), ding, feld)
        plan.append(
            {
                "karte": karte,
                "ort": ort,
                "moebel": moebel,
                "art": art_von(moebel),
                "feld": auslfeld,
                "dateien": dateien,
            }
        )
    return plan


def _name(art: str, ort: str, belegt: set[str]) -> str:
    """Freier Auslösername je Ort: dingKasse1, dingKasse2 …"""
    n = 1
    while f"ding{art.capitalize()}{n}" in belegt:
        n += 1
    name = f"ding{art.capitalize()}{n}"
    belegt.add(name)
    return name


def schreibe(plan: list[dict]) -> int:
    """Auslöser in Szenen und orte.json eintragen; Rückgabe: Zahl gesetzter Dinge."""
    orte = json.loads(ORTE.read_text(encoding="utf-8"))
    nach_ort = {o["kennung"]: o for o in orte["orte"]}
    belegt = {o: {a["name"] for a in eintrag.get("ausloeser", [])} for o, eintrag in nach_ort.items()}
    gesetzt = 0
    for p in plan:
        if not p["art"] or not p["feld"]:
            continue
        name = _name(p["art"], p["ort"], belegt.setdefault(p["ort"], set()))
        dialog = f"{DIALOG}.{knoten_von(p['moebel'], p['art'])}"
        regel = {"name": name, "karte": p["karte"], "art": "gegenstand", "dialog": dialog}
        nach_ort[p["ort"]].setdefault("ausloeser", []).append(regel)
        for datei in p["dateien"]:
            szene = json.loads(datei.read_text(encoding="utf-8"))
            szene["ausloeser"].append({"name": name, "feld": list(p["feld"]), "auf_moebel": True})
            datei.write_text(json.dumps(szene, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        gesetzt += 1
    ORTE.write_text(json.dumps(orte, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return gesetzt


def main() -> int:
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("--schreiben", action="store_true", help="Auslöser eintragen")
    plan = plane()
    for p in plan:
        print(f"{p['karte']:32} {p['moebel']:26} {p['art'] or '–':12} {p['feld']}")
    ohne = [p for p in plan if not p["art"]]
    kein = [p for p in plan if not p["feld"]]
    print(f"{len(plan)} Dinge, {len(ohne)} ohne Art, {len(kein)} ohne erreichbaren Platz")
    if teile.parse_args().schreiben:
        print(f"{schreibe(plan)} Auslöser gesetzt")
    return 0


if __name__ == "__main__":
    sys.exit(main())
