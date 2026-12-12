"""Gemeinsame Datenzugriffe der Spieltest-Prüfungen auf den Daten (Paket P3, Spieltest 7.12.2026).

Warum: Die Prüfungen B5 (Türen), B6 (Anfassbares), X3 (Gegenstände), X4 (Tiere) und G12 (Anrede)
lesen dieselben Dinge: Szenen, Auslöser, Regeln aus ``orte.json`` und die Ink-Dialoge. Statt jede
Prüfung neu zu laden, liegen die Zugriffe hier (Regel: MENSCHLICHES_AUGE B5, B6, X3, X4, G12;
Auftrag docs/spiel/auftraege/spieltest_07-12.md, Paket P3).

Eine Szene ist die Grundkarte oder eine Kartenfassung (``zustaende`` in ``orte.json``). Auslöser und
Möbel einer Fassung gehören zur selben Kennung; Befunde werden je Kennung nur einmal gemeldet.

Aufruf: nur als Bibliothek. Abhängigkeiten: Standardbibliothek.
"""

import json
from dataclasses import dataclass
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[2]
INHALTE = WURZEL / "inhalte" / "abenteuer"
DIALOGE = INHALTE / "dialoge" / "de"
# Auslöser-Arten in orte.json, die dem Spieler etwas zeigen oder ihn bewegen.
WIRKSAME_ARTEN = frozenset({"uebergang", "gegenstand", "dialog"})


@dataclass(frozen=True)
class Welt:
    """Alle Szenen und Regeln: ``szenen`` je Kennung (Liste: Grundkarte und Fassungen), ``regeln``."""

    szenen: dict[str, list[dict]]
    zustandsdateien: dict[str, tuple[str, str]]  # Datei → (Kartenkennung, Bedingung)
    regeln: list[dict]  # Auslöser aus orte.json, je mit "ort"
    orte: list[dict]


def lade_welt() -> Welt:
    """Liest orte.json und alle Szenen. Beispiel: ``lade_welt().szenen["mapleFalls.diner"]``."""
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]
    dateien = {k["datei"]: (k["kennung"], "") for o in orte for k in o["karten"]}
    zustaende = {
        d: (k["kennung"], bed) for o in orte for k in o["karten"] for bed, d in k.get("zustaende", {}).items()
    }
    szenen: dict[str, list[dict]] = {}
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        szenen.setdefault(szene["karte"], []).append(szene)
    regeln = [{**a, "ort": o["kennung"]} for o in orte for a in o.get("ausloeser", [])]
    return Welt(szenen, {**dateien, **zustaende}, regeln, orte)


def regel_fuer(welt: Welt, karte: str, name: str) -> dict | None:
    """Regel eines Auslösernamens auf einer Karte: erst mit passender Kartenangabe, sonst die des Orts.

    Beispiel: ``regel_fuer(welt, "mapleFalls.zimmer", "treppe")`` → Übergang mit Ziel.
    """
    ort = karte.split(".")[0]
    genau = [a for a in welt.regeln if a["name"] == name and a.get("karte") == karte]
    allgemein = [a for a in welt.regeln if a["name"] == name and "karte" not in a and a["ort"] == ort]
    return (genau or allgemein or [None])[0]


def wirksam(welt: Welt, karte: str, name: str) -> bool:
    """Hat der Auslöser eine Regel, die etwas bewirkt (Übergang mit Ziel, Gegenstand, Dialog)?"""
    regel = regel_fuer(welt, karte, name)
    if not regel or regel.get("art") not in WIRKSAME_ARTEN:
        return False
    return regel["art"] != "uebergang" or "ziel" in regel


def objektfeld(szene: dict, objekt: dict) -> tuple[int, int] | None:
    """Feld eines Möbels; steht es ``auf`` einem anderen, das Feld von diesem (Auflagen stapeln;
    ein dabei stehendes ``feld`` [0, 0] ist nur Platzhalter)."""
    if "feld" in objekt and not objekt.get("auf"):
        return objekt["feld"][0], objekt["feld"][1]
    ziel = objekt.get("auf")
    for anderes in szene["objekte"]:
        if ziel and anderes.get("id") == ziel and anderes is not objekt:
            return objektfeld(szene, anderes)
    return None


def ausloeser_nahe(
    welt: Welt, szene: dict, feld: tuple[int, int], links: int = 2, rechts: int = 3
) -> list[str]:
    """Namen wirksamer Auslöser in der Nähe eines Möbels (Körper unbekannt: Rechteck um ``feld``).

    Das Möbel nimmt ab ``feld`` nach rechts und unten Platz; der Auslöser, vor dem man steht, liegt
    meist eine Reihe davor oder darunter. Darum ``links`` Felder nach links und oben, ``rechts``
    nach rechts und unten. Beispiel: Truhe bei (5, 4), Auslöser „truhe“ bei (5, 6) → ["truhe"].
    """
    x, y = feld
    return [
        a["name"]
        for a in szene.get("ausloeser", [])
        if x - links <= a["feld"][0] <= x + rechts
        and y - links <= a["feld"][1] <= y + rechts
        and wirksam(welt, szene["karte"], a["name"])
    ]


def lade_ink() -> dict[str, str]:
    """Alle deutschen Ink-Dateien: Dateiname ohne Endung → Text."""
    return {p.stem: p.read_text(encoding="utf-8") for p in sorted(DIALOGE.glob("*.ink"))}


@dataclass(frozen=True)
class Fund:
    """Ein Fund der Spieltest-Prüfungen: Fehlertyp, Stelle, Satz in der Sprache des Spielers, Gewissheit.

    Beispiel: ``Fund("B5", "mapleFalls.diner mf12InnentuerHolz (1, 0)", "Ich tippe die Tür an, nichts
    passiert.", "hoch")``. Die Stelle ist zugleich der Schlüssel in der Liste GEPRUEFT.
    """

    typ: str
    stelle: str
    satz: str
    gewissheit: str  # hoch, mittel, niedrig

    def zeile(self) -> str:
        return f"[{self.typ}] {self.stelle}: {self.satz} (Gewissheit: {self.gewissheit})"


def melde(funde: list[Fund], geprueft: dict[str, str], alle: bool) -> int:
    """Druckt Funde (ohne die mit Grund geprüften, mit ``alle`` samt Grund); Rückgabe: Zahl offener."""
    offen = [f for f in funde if f.stelle not in geprueft]
    for f in funde:
        if f.stelle in geprueft:
            if alle:
                print(f"  geprüft  {f.zeile()}\n           Grund: {geprueft[f.stelle]}")
        else:
            print(f.zeile())
    print(f"{len(offen)} offen, {len(funde) - len(offen)} geprüft")
    return len(offen)
