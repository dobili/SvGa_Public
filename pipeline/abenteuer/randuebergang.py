"""Randübergänge: Wo eine Straße oder ein Weg am Rand auf die Nachbarkarte passt, kann man hinüber.

Warum: Befund B12 des Autors (18.12.2026, Foto 11): Auf einer Stadtkarte führt am linken Rand eine
Straße hinaus, die Nachbarkarte hat genau dort eine Straße, aber es gibt keinen Übergang; nur
weiter unten geht es hinüber. Wer eine Straße bis an den Rand sieht, erwartet, dass sie weiterführt.
Das Weltpuzzle (``weltpuzzle.py``) legt die Karten über ihre Nähte aneinander und kennt so je Rand
die Lage der Nachbarkarte; ``uebergangssicht.py`` prüft nur die Übergänge, die es gibt.

Regel: Das Weltpuzzle legt die Karten zu Inseln. Je zwei Karten einer Insel, die sich an einem Rand
berühren, sind Nachbarn, auch ohne Übergang zwischen ihnen; ihre Randfelder werden verglichen.
Ein **Bereich** ist eine zusammenhängende Strecke am Rand, auf der hier das Randfeld selbst Straße
oder Weg ist (``bodenklasse``) und drüben die Randklasse (``randklasse``, bis 3 Felder tief) auch.
Gleisbetten zählen nicht (Gleis und Schotter direkt daneben am Rand): Ob das Gleis drüben weitergeht,
prüft ``gleisnaht.py``, zu Fuß folgt man ihm nicht (Bahndamm, Reihe 7 bis 9).
Jeder Bereich braucht mindestens einen Übergangsauslöser auf diesem Rand (beliebiges Ziel), sonst
ist er ein Befund. Breite Stadtflächen zählen als ein Bereich: Ein Übergang darin genügt.
Ausnahmen in ``GEPRUEFT`` (Schlüssel „karte:seite:anfang“) mit Grund.

Aufruf: ``python -m pipeline.abenteuer.randuebergang [--alle] [--staffel N]`` (Rückgabe 1 bei
Befunden). Dauertest: ``pipeline/tests/test_abenteuer_randuebergang.py`` (Obergrenze je Staffel,
die nur sinkt; Ziel 0).
"""

import argparse
import json
import sys
from dataclasses import dataclass

from pipeline.abenteuer.gleisnaht import gleisfelder
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.uebergaenge import GEGENUEBER, INHALTE, rand, regel_fuer, szenen, uebergaenge
from pipeline.abenteuer.weltpuzzle import (
    STRASSE,
    WEG,
    Naht,
    ausnahmen,
    aussenkarten,
    bodenklasse,
    groesse,
    legen,
    naehte,
    randklasse,
)

BEFESTIGT = (STRASSE, WEG)

GEPRUEFT: dict[str, str] = {
    "wegIronwoodSilicon.glasbruecke:ost:1": (
        "Autobahn hinter der Leitplanke (Reihe 5), zu Fuß nicht erreichbar; "
        "der Fußweg geht in Reihe 18 und 19 hinüber"
    ),
    "wegIronwoodSilicon.raststaette:west:1": (
        "Autobahn hinter der Leitplanke (Reihe 5), zu Fuß nicht erreichbar; "
        "der Fußweg geht in Reihe 18 und 19 hinüber"
    ),
}


@dataclass(frozen=True)
class Befund:
    """Ein Bereich am Rand, auf dem Straße oder Weg weiterführt, ohne Übergang."""

    karte: str
    seite: str
    anfang: int
    ende: int
    nach: str
    staffel: int

    @property
    def schluessel(self) -> str:
        return f"{self.karte}:{self.seite}:{self.anfang}"

    def __str__(self) -> str:
        achse = "y" if self.seite in ("ost", "west") else "x"
        return (
            f"randuebergang  {self.karte} ({self.seite}) {achse} {self.anfang}–{self.ende}: "
            f"Straße oder Weg geht auf {self.nach} weiter, kein Übergang"
        )


def randfeld(szene: dict, seite: str, stelle: int) -> tuple[int, int]:
    """Feld am Rand ``seite`` an der Stelle ``stelle`` (Reihe für Ost/West, Spalte für Nord/Süd)."""
    breite, hoehe = groesse(szene)
    return {
        "west": (0, stelle),
        "ost": (breite - 1, stelle),
        "nord": (stelle, 0),
        "sued": (stelle, hoehe - 1),
    }[seite]


def gleisbett(szene: dict, gleis: set[tuple[int, int]], seite: str) -> set[int]:
    """Stellen am Rand, deren Randfeld Gleis ist oder Schotter neben einem Gleisfeld am Rand."""
    laenge = groesse(szene)[1 if seite in ("ost", "west") else 0]
    auf_gleis = {s for s in range(laenge) if randfeld(szene, seite, s) in gleis}
    schotter = {
        s
        for s in range(laenge)
        if {s - 1, s + 1} & auf_gleis and _boden(szene, *randfeld(szene, seite, s)) == "schotter"
    }
    return auf_gleis | schotter


def _boden(szene: dict, x: int, y: int) -> str:
    """Bodenart eines Feldes (Zeichen des Rasters über ``boeden``, sonst ``boden``)."""
    zeichen = szene["raster"][y][x] if x < len(szene["raster"][y]) else "#"
    return szene.get("boeden", {}).get(zeichen, szene.get("boden", ""))


def bereiche(naht: Naht, aussen: dict[str, dict], betten: dict | None = None) -> list[tuple[int, int]]:
    """Zusammenhängende Strecken am Rand, auf denen hier und drüben Straße oder Weg liegt.

    Beispiel: Nachbar 1 Reihe tiefer, hier Straße auf Reihe 4 bis 6, drüben auf 3 bis 9:
    Bereich (4, 6).
    """
    von, nach = aussen[naht.von], aussen[naht.nach]
    laengs = naht.seite in ("ost", "west")
    schub = naht.versatz[1] if laengs else naht.versatz[0]
    laenge = groesse(von)[1 if laengs else 0]
    ziel_laenge = groesse(nach)[1 if laengs else 0]
    betten = betten or {}
    ausgenommen = betten.get((naht.von, naht.seite), set()) | {
        s + schub for s in betten.get((naht.nach, GEGENUEBER[naht.seite]), set())
    }
    ergebnis: list[tuple[int, int]] = []
    for stelle in range(max(0, schub), min(laenge, schub + ziel_laenge)):
        if stelle in ausgenommen:
            continue
        hier = bodenklasse(von, *randfeld(von, naht.seite, stelle))
        dort = randklasse(nach, GEGENUEBER[naht.seite], stelle - schub)
        if hier not in BEFESTIGT or dort not in BEFESTIGT:
            continue
        if ergebnis and ergebnis[-1][1] == stelle - 1:
            ergebnis[-1] = (ergebnis[-1][0], stelle)
        else:
            ergebnis.append((stelle, stelle))
    return ergebnis


def uebergangsstellen(karte: str, szene: dict, liste: list[dict]) -> dict[str, set[int]]:
    """Je Rand die Stellen mit einem Übergangsauslöser (Art ``uebergang`` in orte.json)."""
    stellen: dict[str, set[int]] = {s: set() for s in GEGENUEBER}
    for a in szene.get("ausloeser", []):
        regel = regel_fuer(liste, karte, a["name"])
        seite = rand(szene, tuple(a["feld"]))
        if not regel or regel.get("art") != "uebergang" or seite is None:
            continue
        x, y = a["feld"]
        stellen[seite].add(y if seite in ("ost", "west") else x)
    return stellen


def staffeln() -> dict[str, int]:
    """Ort → Staffel (1: Akt 1 und 2, 2: Akt 3 und 4) aus orte.json."""
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]
    return {o["kennung"]: int(o.get("staffel", 0)) for o in orte}


def nachbarn(aussen: dict[str, dict], insel: dict[str, tuple[int, int]]) -> list[Naht]:
    """Je Paar von Karten einer Insel, die sich mit einem Rand berühren (überlappende Strecke), eine
    Naht in jeder Richtung (Name leer). Beispiel: A auf (0, 0) 40 × 30, B auf (40, 10): A ost an B,
    Versatz (40, 10), und B west an A, Versatz (-40, -10)."""
    ergebnis = []
    for a, (ax, ay) in insel.items():
        ab, ah = groesse(aussen[a])
        for b, (bx, by) in insel.items():
            bb, bh = groesse(aussen[b])
            versatz = (bx - ax, by - ay)
            if bx == ax + ab and by < ay + ah and ay < by + bh:
                ergebnis.append(Naht(a, "", b, "ost", versatz))
            elif bx + bb == ax and by < ay + ah and ay < by + bh:
                ergebnis.append(Naht(a, "", b, "west", versatz))
            elif by == ay + ah and bx < ax + ab and ax < bx + bb:
                ergebnis.append(Naht(a, "", b, "sued", versatz))
            elif by + bh == ay and bx < ax + ab and ax < bx + bb:
                ergebnis.append(Naht(a, "", b, "nord", versatz))
    return ergebnis


def alle_befunde() -> list[Befund]:
    """Alle Befunde, ohne Filter nach GEPRUEFT; je Karte, Seite und Bereich nur einer."""
    aussen = aussenkarten(szenen())
    liste = uebergaenge()
    staffel = staffeln()
    stellen = {k: uebergangsstellen(k, s, liste) for k, s in aussen.items()}
    katalog = lade_moebel()
    betten = {}
    for k, s in aussen.items():
        gleis = gleisfelder(s, katalog)[0]
        for seite in GEGENUEBER:
            betten[(k, seite)] = gleisbett(s, gleis, seite) if gleis else set()
    gesehen: dict[str, Befund] = {}
    inseln, _ = legen(aussen, naehte(aussen, liste), ausnahmen()["zwischenstuecke"])
    for naht in (n for insel in inseln for n in nachbarn(aussen, insel)):
        for anfang, ende in bereiche(naht, aussen, betten):
            if any(anfang <= s <= ende for s in stellen[naht.von][naht.seite]):
                continue
            befund = Befund(
                naht.von, naht.seite, anfang, ende, naht.nach, staffel.get(naht.von.split(".")[0], 0)
            )
            gesehen.setdefault(befund.schluessel, befund)
    return sorted(gesehen.values(), key=lambda b: (b.karte, b.seite, b.anfang))


def befunde() -> list[Befund]:
    """Offene Befunde (ohne die geprüften)."""
    return [b for b in alle_befunde() if b.schluessel not in GEPRUEFT]


def main() -> int:
    """Befunde ausgeben; mit ``--alle`` auch die geprüften, mit ``--staffel`` nur eine Staffel."""
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("--alle", action="store_true")
    teile.add_argument("--staffel", type=int)
    args = teile.parse_args()
    liste = [b for b in alle_befunde() if args.staffel in (None, b.staffel)]
    offen = [b for b in liste if b.schluessel not in GEPRUEFT]
    for b in liste if args.alle else offen:
        print(f"S{b.staffel} {b}")
    print(f"{len(offen)} offen, {len(liste) - len(offen)} geprüft")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main())
