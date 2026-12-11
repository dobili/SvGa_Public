"""Tunnelportale: im Fels und in Fahrtrichtung (Befund des Autors 11.12.2026, Fotos 13:41 und 13:42).

Warum: Auf der Wüstenstrecke (0.3.195) standen zwei Tunnelportale falsch. „Weder die Perspektive noch
die Position der beiden Tunneleingänge passt.“ Im Canyonpfad stand das Portal frei auf Sand, ohne Berg
darüber; im Felsbogen ragte es über die Kante des Felsbands. Dazu fuhr ein waagrechtes Gleis seitlich
in ein Portal, das von vorn gezeichnet ist. In dieser Perspektive sieht man Tunnel wie Türen nur in
einer Südwand, also fährt das Gleis senkrecht hinein (Bogen davor).

Regeln je Portal (Katalogname in ``PORTALE`` mit seiner Art):
- ``fels``: Die 3 Reihen über dem Bild (``FELS_DARUEBER``) und die Spalte links und rechts daneben
  (ohne die unterste Reihe, dort ist der Fuß der Wand) sind Fels („#“) oder liegen außerhalb der Karte
  (der Fels geht hinter dem Rand weiter). Das Bild selbst darf eigenen Fels malen (Stollen in Ghost
  Town).
- ``front_ohne_senkrecht``: Ein Frontportal braucht unter seiner Mitte (unterste Reihe oder die Reihe
  darunter) ein Gleis, das hineinfährt; liegt dort keines, ist es ein Stollen ohne Bahn und gilt nur,
  wenn er in ``GEPRUEFT`` steht.
- ``front_quer``: Ein gerades waagrechtes Gleisstück stößt seitlich an ein Frontportal.
- ``seite_ohne_waagrecht``: Ein Seitenportal ohne waagrechtes Gleis links oder rechts daneben.
Ausnahmen in ``GEPRUEFT`` (Schlüssel „szene:moebel:x,y:art“) mit Grund.

Aufruf: ``python -m pipeline.abenteuer.tunnelportal`` (Rückgabe 1 bei Befunden).
Dauertest: ``pipeline/tests/test_abenteuer_tunnelportal.py`` (Obergrenze, die nur sinkt; Ziel 0).
"""

import json
import sys
from dataclasses import dataclass

from pipeline.abenteuer.kartenbau import INHALTE, WAND, K, platziere
from pipeline.abenteuer.moebelliste import lade_moebel

Feld = tuple[int, int]
FELS_DARUEBER = 3
# Katalogname → „front“ (von vorn, Gleis senkrecht hinein) oder „seite“ (Gleis waagrecht hinein).
PORTALE = {
    "dd13TunnelportalSandstein": "front",
    "dd13TunnelportalSandsteinFlach": "front",
    "gt7Stollen": "front",
    "gt9StollenOffen": "front",
    "st14Stolleneingang": "front",
    "st14StolleneingangFels": "front",
    # Hauptchat 11.12.2026: das graue Betonportal ist von vorn gezeichnet, nicht von der Seite.
    "sb9Tunnelportal": "front",
    "sb9TunnelportalFlach": "front",
}
_STOLLEN = (
    "Stollen der Mine am Nordrand von Ghost Town, kein Bahntunnel: Die Gleise der Feldbahn sind ins "
    "Bild gemalt, ein Gleisstück davor gibt es nicht (Prüfung tunnelportal, 11.12.2026)."
)
GEPRUEFT: dict[str, str] = {
    "ghost-town-aussen:gt7Stollen:28,1:front_ohne_senkrecht": _STOLLEN,
    "ghost-town-aussen-mine-offen:gt9StollenOffen:28,1:front_ohne_senkrecht": _STOLLEN,
}


@dataclass(frozen=True)
class Befund:
    """Ein Portal, das nicht im Fels sitzt oder nicht zur Fahrtrichtung passt."""

    szene: str
    moebel: str
    feld: Feld
    art: str
    angabe: str

    @property
    def schluessel(self) -> str:
        return f"{self.szene}:{self.moebel}:{self.feld[0]},{self.feld[1]}:{self.art}"

    def __str__(self) -> str:
        return f"{self.art:22s}{self.szene}: {self.moebel} auf {self.feld}: {self.angabe}"


def _rechteck(stueck: dict) -> tuple[int, int, int, int]:
    """Spalten und Reihen (erste, letzte), die ein gesetztes Stück bedeckt."""
    x0, y0 = stueck["x"] // K, stueck["y"] // K
    return x0, (stueck["x"] + stueck["breite"] - 1) // K, y0, (stueck["y"] + stueck["hoehe"] - 1) // K


def offene_felsfelder(zeilen: list[str], rechteck: tuple[int, int, int, int]) -> list[Feld]:
    """Felder über dem Bild und neben ihm (ohne seine unterste Reihe), die kein Fels sind.

    Beispiel: Canyonpfad 0.3.195, Portal (129,4) bis (133,7): darüber Fels, aber das Bild selbst lag
    zur Hälfte auf Sand (134,4 und 135,4 offen) – im Spiel stand es frei.
    """
    x0, x1, y0, y1 = rechteck
    hoehe, breite = len(zeilen), len(zeilen[0])
    felder = {(x, y) for x in range(x0 - 1, x1 + 2) for y in range(y0 - FELS_DARUEBER, y0)}
    felder |= {(x, y) for x in (x0 - 1, x1 + 1) for y in range(y0, y1)}
    drinnen = [(x, y) for x, y in felder if 0 <= x < breite and 0 <= y < hoehe]
    return sorted((x, y) for x, y in drinnen if zeilen[y][x] != WAND)


def _gleise(gesetzt: list[dict], katalog: dict) -> tuple[set[Feld], set[Feld]]:
    """Alle Gleiskacheln und die der geraden waagrechten Stücke (höher als breit)."""
    alle: set[Feld] = set()
    waagrecht: set[Feld] = set()
    for stueck in gesetzt:
        name = stueck["name"]
        if katalog[name].get("art") != "gleis" or "Prellbock" in name:
            continue
        x0, x1, y0, y1 = _rechteck(stueck)
        felder = {(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)}
        alle |= felder
        if "bogen" not in name.lower() and stueck["hoehe"] > stueck["breite"]:
            waagrecht |= felder
    return alle, waagrecht


def pruefe_portal(art: str, rechteck: tuple, zeilen: list[str], gleis: set, waagrecht: set) -> list[tuple]:
    """(Art, Angabe) je Befund eines Portals; Regeln im Dateikopf."""
    x0, x1, y0, y1 = rechteck
    befunde = []
    offen = offene_felsfelder(zeilen, rechteck)
    if offen:
        befunde.append(("fels", f"kein Fels auf {', '.join(f'{x},{y}' for x, y in offen[:6])}"))
    seitlich = {(x, y) for x in (x0 - 1, x1 + 1) for y in range(y0, y1 + 1)}
    if art == "front":
        mitte = {(x, y) for x in range((x0 + x1) // 2, (x0 + x1 + 1) // 2 + 1) for y in (y1, y1 + 1)}
        if not mitte & gleis:
            befunde.append(("front_ohne_senkrecht", "kein Gleis fährt unten in die Öffnung"))
        if seitlich & waagrecht:
            befunde.append(("front_quer", "waagrechtes Gleis stößt seitlich an ein Frontportal"))
    elif not seitlich & waagrecht:
        befunde.append(("seite_ohne_waagrecht", "kein waagrechtes Gleis fährt seitlich hinein"))
    return befunde


def pruefe_szene(name: str, szene: dict, katalog: dict) -> list[Befund]:
    """Befunde aller Portale einer Szene."""
    if not any(o.get("moebel") in PORTALE for o in szene.get("objekte", [])):
        return []
    gesetzt, _ = platziere(szene, katalog)
    gleis, waagrecht = _gleise(gesetzt, katalog)
    befunde = []
    for stueck in gesetzt:
        if stueck["name"] not in PORTALE:
            continue
        rechteck = _rechteck(stueck)
        feld = (rechteck[0], rechteck[2])
        for art, angabe in pruefe_portal(
            PORTALE[stueck["name"]], rechteck, szene["raster"], gleis, waagrecht
        ):
            befunde.append(Befund(name, stueck["name"], feld, art, angabe))
    return befunde


def alle_befunde() -> list[Befund]:
    """Alle Szenen, ohne Filter nach GEPRUEFT."""
    katalog, befunde = lade_moebel(), []
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        befunde += pruefe_szene(pfad.stem, json.loads(pfad.read_text(encoding="utf-8")), katalog)
    return befunde


def befunde() -> list[Befund]:
    """Offene Befunde (ohne die geprüften)."""
    return [b for b in alle_befunde() if b.schluessel not in GEPRUEFT]


def main(argv: list[str]) -> int:
    """Befunde ausgeben; mit ``--alle`` auch die geprüften."""
    liste = alle_befunde()
    offen = [b for b in liste if b.schluessel not in GEPRUEFT]
    for b in liste if "--alle" in argv else offen:
        print(b)
    print(f"{len(offen)} offen, {len(liste) - len(offen)} geprüft")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
