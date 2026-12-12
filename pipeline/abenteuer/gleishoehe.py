"""Gleishöhen: Sprünge zwischen ebenerdigem Gleis und Gleis auf einer Felskante (Befund 11.12.2026).

Warum: In der Wüste (weg-delacroix-desert-felsbogen) sprangen die Schienen in der Höhe. Großteils lag
das Gleis ebenerdig zwischen Felsen, an anderen Stellen wirkte es, als laufe es oben auf dem Fels.
Das entsteht aus dem Raster: Unter (südlich) dem waagrechten Gleis liegt mal offener Boden, mal ein
schmales Felsband, dessen Wand gleich darunter zu sehen ist (der Gleisstreifen wirkt wie ein Absatz
über dem tieferen Boden). Wechselt das von einer Spalte zur nächsten, springt das Gleis eine ganze
Felshöhe. Ein Wechsel ist nur über eine Brücke plausibel (oder Rampe, Tunnel; beides gibt es auf den
Gleiskarten bisher nicht).

Regel je Spalte eines waagrechten Gleises (Bild zwei Reihen hoch, ``cc4Gleis``), auf die Reihe direkt
südlich des Gleises geschaut:
- ``bruecke``: Ein Katalogeintrag mit ``art: "bruecke"`` liegt in dieser Spalte unter dem Gleis.
- ``offen``: kein Fels; das Gleis liegt ebenerdig neben dem Boden südlich davon.
- ``kante``: ein Felsband von höchstens ``KANTE_HOECHSTENS`` Reihen, danach Boden: Seine Wand ist zu
  sehen, das Gleis wirkt erhöht.
- ``einschnitt``: Fels bis zum Kartenrand oder dicker als ``KANTE_HOECHSTENS``: Das Gleis liegt im
  Einschnitt, ebenerdig.
- ``tunnel``: ein Tunnelportal (Name mit „Tunnelportal“) deckt die Spalte; das Gleis verschwindet im Berg.
Befund ``sprung``: zwei benachbarte Spalten ``offen`` und ``kante``, nicht in der Randspalte der Karte
(dort steht oft eine Reihe Fels, die nur den Kartenrand schließt). Nur Außenkarten mit Felsen
(``kante: "klippe"``): Sonst ist „#“ eine Mauer oder ein Rand (Ironwood, Riverton). Ausnahmen in
``GEPRUEFT`` (Schlüssel „szene:x,y“) mit Grund.

Aufruf: ``python -m pipeline.abenteuer.gleishoehe [SZENE …]`` (Rückgabe 1 bei Befunden).
Dauertest: pipeline/tests/test_abenteuer_gleishoehe.py (Obergrenze, die nur sinkt; Ziel 0).
"""

import json
import sys
from dataclasses import dataclass

from pipeline.abenteuer.kartenbau import INHALTE, WAND, K
from pipeline.abenteuer.moebelliste import lade_moebel

Feld = tuple[int, int]
GLEISE = frozenset({"cc4Gleis"})  # waagrechte Gleisstücke, zwei Reihen hoch
GLEIS_REIHEN = 2
KANTE_HOECHSTENS = 6  # dickere Felsbänder südlich des Gleises gelten als Einschnitt
GEPRUEFT: dict[str, str] = {}


@dataclass(frozen=True)
class Befund:
    """Ein Höhensprung des Gleises zwischen zwei Spalten."""

    szene: str
    feld: Feld  # Gleisfeld der östlichen der beiden Spalten
    links: str
    rechts: str

    @property
    def schluessel(self) -> str:
        return f"{self.szene}:{self.feld[0]},{self.feld[1]}"

    def __str__(self) -> str:
        x, y = self.feld
        ort = f"{self.szene}: {x - 1}→{x},{y}"
        return f"sprung      {ort}: {self.links} neben {self.rechts} (Brücke, Rampe oder gleiche Höhe)"


def bruecken_spalten(szene: dict, katalog: dict[str, dict]) -> set[int]:
    """Spalten, die ein Brückenbild (Katalog ``art: "bruecke"``) überdeckt.

    Beispiel: Felsbogen, ``dd6Bruecke1879`` auf (48, 15), 192 px breit → Spalten 48 bis 59.
    """
    spalten: set[int] = set()
    for eintrag in szene.get("objekte", []):
        angabe = katalog.get(eintrag.get("moebel", ""), {})
        if angabe.get("art") != "bruecke":
            continue
        links = eintrag["feld"][0] * K + eintrag.get("versatz", [0, 0])[0]
        breite = angabe.get("breite", K) * eintrag.get("massstab", 1)
        spalten |= set(range(links // K, int((links + breite - 1) // K) + 1))
    return spalten


def tunnel_spalten(szene: dict, katalog: dict[str, dict]) -> set[int]:
    """Spalten, die ein Tunnelportal deckt (Wüstenstrecke 11.12.2026: Felsbogen 85 bis 89)."""
    spalten: set[int] = set()
    for eintrag in szene.get("objekte", []):
        name = eintrag.get("moebel", "")
        if "Tunnelportal" in name and "feld" in eintrag:
            breite = katalog.get(name, {}).get("breite", K) * eintrag.get("massstab", 1)
            spalten |= set(range(eintrag["feld"][0], eintrag["feld"][0] + int(breite // K)))
    return spalten


def art_der_spalte(
    zeilen: list[str], x: int, y: int, bruecken: set[int], tunnel: frozenset[int] = frozenset()
) -> str:
    """„bruecke“, „tunnel“, „offen“, „kante“ oder „einschnitt“ für das Gleisfeld (x, y), siehe Dateikopf."""
    if x in bruecken:
        return "bruecke"
    if x in tunnel:
        return "tunnel"
    sued = y + GLEIS_REIHEN
    dicke = 0
    while sued + dicke < len(zeilen) and zeilen[sued + dicke][x] == WAND:
        dicke += 1
    if dicke == 0:
        return "offen"
    bis_zum_rand = sued + dicke >= len(zeilen)
    return "einschnitt" if bis_zum_rand or dicke > KANTE_HOECHSTENS else "kante"


def gleisfelder(szene: dict) -> set[Feld]:
    """Felder (oberste Reihe) aller waagrechten Gleisstücke der Szene."""
    return {tuple(o["feld"]) for o in szene.get("objekte", []) if o.get("moebel") in GLEISE}


def pruefe_szene(name: str, szene: dict, katalog: dict[str, dict]) -> list[Befund]:
    """Sprünge entlang jedes waagrechten Gleiszugs einer Szene."""
    zeilen = szene.get("raster", [])
    felder = gleisfelder(szene)
    if not zeilen or not felder or szene.get("kante") != "klippe":
        return []
    bruecken, tunnel = bruecken_spalten(szene, katalog), frozenset(tunnel_spalten(szene, katalog))
    rand = {0, len(zeilen[0]) - 1}
    befunde = []
    for x, y in sorted(felder):
        if (x - 1, y) not in felder or y + GLEIS_REIHEN >= len(zeilen) or {x - 1, x} & rand:
            continue
        links = art_der_spalte(zeilen, x - 1, y, bruecken, tunnel)
        rechts = art_der_spalte(zeilen, x, y, bruecken, tunnel)
        if {links, rechts} == {"offen", "kante"}:
            befunde.append(Befund(name, (x, y), links, rechts))
    return befunde


def alle_befunde(nur: list[str] | None = None) -> list[Befund]:
    """Alle Szenen (oder die genannten), ohne Filter nach GEPRUEFT."""
    katalog, befunde = lade_moebel(), []
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        if not nur or pfad.stem in nur:
            befunde += pruefe_szene(pfad.stem, json.loads(pfad.read_text(encoding="utf-8")), katalog)
    return befunde


def befunde(nur: list[str] | None = None) -> list[Befund]:
    """Offene Befunde (ohne die geprüften)."""
    return [b for b in alle_befunde(nur) if b.schluessel not in GEPRUEFT]


def main(argv: list[str]) -> int:
    """Befunde ausgeben; mit ``--alle`` auch die geprüften."""
    nur = [a for a in argv if not a.startswith("--")] or None
    liste = alle_befunde(nur)
    offen = [b for b in liste if b.schluessel not in GEPRUEFT]
    for b in liste if "--alle" in argv else offen:
        print(b)
    print(f"{len(offen)} offen, {len(liste) - len(offen)} geprüft")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
