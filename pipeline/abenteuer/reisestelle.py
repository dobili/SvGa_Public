"""Reisestellen: Wo ein Ding-Auslöser mit Bus, Zug oder Schiff reist, steht ein sichtbares Zeichen.

Warum (Befund des Autors 12.12.2026, Foto Bahnsteig Desert Springs): Der Kartenwechsel mit dem Zug
ging nur an einer unmarkierten Stelle des Bahnsteigs; man sucht ewig und nur, wenn man weiß, dass es
gehen müsste. Wunsch: Bei Bus und Bahn liest man einen Fahrplan, beim Schiff spricht man einen
Seemann oder den Kapitän an. uebergangssicht.py prüft die Übergänge (Art ``uebergang``); dieses
Werkzeug die Auslöser der Arten ``dialog`` und ``gegenstand``, deren Dialog mit einem Fahrzeug reist.

Regel: Ein solcher Auslöser (Dialog ruft ``reise(`` im Knoten oder in einem Knoten, auf den er
direkt verweist, und nennt Bus, Zug, Fähre, Kahn, Boot oder Schiff) braucht auf einem seiner Felder
(mit ``bereich``) oder daneben ein Reisezeichen (uebergangssicht.REISEZEICHEN: Fahrplan, Haltestelle,
Wartehaus, Gangway, Fahrkarte, Abfahrt) oder eine Figur höchstens ``FIGUR_NAH`` Felder entfernt
(Schiffer, Fährmann). Ausnahmen mit Grund in ``GEPRUEFT`` (Schlüssel „szene:auslöser“).

Aufruf: ``python -m pipeline.abenteuer.reisestelle`` (Rückgabe 1 bei Befunden).
Dauertest: pipeline/tests/test_abenteuer_reisestelle.py („0 Befunde“).
"""

import json
import re
import sys
from pathlib import Path

from pipeline.abenteuer.kartenbau import INHALTE
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.uebergangssicht import REISEZEICHEN, objektfelder

INK = INHALTE / "dialoge" / "de"
FIGUR_NAH = 2  # so weit darf der Schiffer oder Fährmann vom Auslöser stehen (Felder)
FAHRZEUGWORT = re.compile(r"\bBus\b|Zug\b|Fähre|Fährmann|Kahn|Boot\b|Schiff|Bahn\b")
KNOTEN = re.compile(r"^===\s*(\w+)\s*===", re.M)

# „szene:auslöser“ → Grund.
_KAHN = "der Kahn liegt sichtbar am Kai, Schiffer Ruben steht daneben und bietet die Fahrt an"
_UHR = "die große Uhr führt in die Erinnerung an London, keine Fahrt mit dem Zug"
GEPRUEFT: dict[str, str] = {
    "lockport-aussen:lastkahn": _KAHN,
    "lockport-aussen-boot-an-land:lastkahn": _KAHN,
    "lockport-aussen-steg-offen:lastkahn": _KAHN,
    "riverton-bahnhofshalle:grosseUhr": _UHR,
    "riverton-bahnhofshalle-plakat:grosseUhr": _UHR,
    "riverton-bahnhofshalle-slick-auf-der-bank:grosseUhr": _UHR,
    "weg-silicon-delacroix-faehre:relingBug": (
        "auf dem Schiff geht man über die Reling an Land (uebergangssicht, Regel fahrzeug)"
    ),
}


def knoten(datei: str) -> dict[str, str]:
    """Knotenname → Text einer Ink-Datei (leer, wenn es sie nicht gibt)."""
    pfad = INK / f"{datei}.ink"
    if not pfad.exists():
        return {}
    teile = KNOTEN.split(pfad.read_text(encoding="utf-8"))
    return {teile[i]: teile[i + 1] for i in range(1, len(teile) - 1, 2)}


def reist_mit_fahrzeug(dialog: str | None) -> bool:
    """Ob der Dialog (Knoten oder direkter Verweis) reist und dabei ein Fahrzeug nennt.

    Beispiel: „desert-springs-aussen.bahnhof“ (Zug nach Port Delacroix) → True.
    """
    if not dialog or "." not in dialog:
        return False
    datei, name = dialog.split(".", 1)
    alle = knoten(datei)
    texte = [alle.get(name, "")]
    texte += [alle[z] for z in re.findall(r"->\s*(\w+)", texte[0]) if z in alle]
    text = "\n".join(texte)
    return "reise(" in text and bool(FAHRZEUGWORT.search(text))


def felder_des_ausloesers(eintraege: list[dict]) -> set[tuple[int, int]]:
    """Alle Felder eines Auslösers samt ``bereich`` [x0, y0, x1, y1]."""
    felder = set()
    for a in eintraege:
        felder.add(tuple(a["feld"]))
        if b := a.get("bereich"):
            felder |= {(x, y) for x in range(b[0], b[2] + 1) for y in range(b[1], b[3] + 1)}
    return felder


def hat_zeichen(szene: dict, felder: set, katalog: dict) -> bool:
    """Reisezeichen auf oder neben den Feldern oder eine Figur in der Nähe."""
    nahe = {(x + dx, y + dy) for x, y in felder for dx in (-1, 0, 1) for dy in (-1, 0, 1)}
    zeichen = re.compile(REISEZEICHEN.pattern + r"|tuer|tür|glastuer", re.I)  # Tür zum Bahnsteig
    if any(zeichen.search(n) and fs & nahe for n, _, fs in objektfelder(szene, katalog)):
        return True
    return any(
        f.get("feld")
        and min(max(abs(f["feld"][0] - x), abs(f["feld"][1] - y)) for x, y in felder) <= FIGUR_NAH
        for f in szene.get("figuren", [])
    )


def alle_befunde() -> list[str]:
    """Je Reisestelle ohne Zeichen eine Zeile „szene:auslöser: Grund“."""
    katalog = lade_moebel()
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]
    szenen: dict[str, list[tuple[str, dict]]] = {}
    for pfad in sorted(Path(INHALTE / "szenen").glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        szenen.setdefault(szene.get("karte", ""), []).append((pfad.stem, szene))
    befunde = []
    for ort in orte:
        alle_karten = [k["kennung"] for k in ort.get("karten", [])]
        for a in ort.get("ausloeser", []):
            if a.get("art") not in ("dialog", "gegenstand") or not reist_mit_fahrzeug(a.get("dialog")):
                continue
            for karte in [a["karte"]] if a.get("karte") else alle_karten:
                for stem, szene in szenen.get(karte, []):
                    eintraege = [x for x in szene.get("ausloeser", []) if x["name"] == a["name"]]
                    if eintraege and not hat_zeichen(szene, felder_des_ausloesers(eintraege), katalog):
                        befunde.append(
                            f"{stem}:{a['name']}: kein Fahrplan, keine Haltestelle, kein Schiffer daneben"
                        )
    return befunde


def befunde() -> list[str]:
    """Offene Befunde (ohne GEPRUEFT)."""
    return [b for b in alle_befunde() if b.rsplit(":", 1)[0] not in GEPRUEFT]


def main() -> int:
    """Befunde ausgeben; Rückgabe 1, wenn es welche gibt."""
    offen = befunde()
    print("\n".join(offen) or "0 Befunde")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main())
