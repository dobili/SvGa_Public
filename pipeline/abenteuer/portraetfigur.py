"""Porträt gegen Figur (Befund des Autors 10.12.2026, Nr. 38: Kegelbahn Lockport).

Warum: Henrik Dahl hat ein eigenes Porträtblatt (Wirt um die 70, grauer Bart), steht auf der Karte aber
als Statist mit der Rolle „kellner“. Ohne eigene Figur wählt die App sein Bild nach der Rolle
(statistenwahl), und so sprach ein junger schwarzhaariger Kellner mit dem Gesicht eines alten Wirts.
Regel: Ein Statist, dessen Name ein eigenes Porträt hat (``spiel/portraets/blatt`` oder ``gross``), braucht
eine eigene Figur (``spiel/figuren-neu/<name>``) oder ein ausdrücklich gesetztes Bild (Eigenschaft
``bild``, von Claude am Porträt ausgesucht). Bekannte offene Fälle stehen mit Grund in ``OFFEN``; die
Liste wird nur kürzer.
Zweite Regel (22.12.2026, S2 und S3): Eine benannte Figur aus orte.json mit eigenem Porträt trägt nicht
das Kartenbild (``sprite``) einer anderen benannten Figur. Zane, Rae und Kip liefen als Skaterin Jo, Nele
und Luis herum, während im Gespräch ihr eigenes Gesicht zu sehen war (seither eigene Figuren).
Ausnahmen mit Grund: ``GETEILT``.
Dritte Regel (Befund des Autors 25.12.2026): Ein Statist mit eigener Figur trägt kein fremdes ``bild``.
Henriks Figur war seit dem 12.12. im Paket, in der Szene stand noch der Rentner mit Mütze und Stock.
Eingaben: Szenen (``inhalte/abenteuer/szenen``), orte.json, privates Paket (Porträts und Figuren).
Ausgabe: Befunde.
Aufruf: ``python -m pipeline.abenteuer.portraetfigur [--privat PRIVAT]``
"""

import argparse
import json
import os
import re
import sys
from pathlib import Path

from pipeline.abenteuer.kartenbau import INHALTE

SZENEN = INHALTE / "szenen"
PORTRAETORDNER = ("blatt", "gross")
# Offen, bis PixelLab eine eigene Figur liefert (Wortlaut für die Mappe an den Hauptchat, 10.12.2026).
OFFEN: dict[str, str] = {}
# Benannte Figur mit eigenem Porträt und fremdem Kartenbild (Kennung ohne Ort → Grund); wird nur kürzer.
GETEILT: dict[str, str] = {}


def kennung(name: str) -> str:
    """Ordnername einer Figur aus dem Namen im Spiel (``oldPete`` → ``old-pete``)."""
    return re.sub(r"([A-Z])", lambda m: "-" + m.group(1).lower(), name)


def portraetnamen(privat: Path) -> set[str]:
    """Namen mit eigenem Porträt im Paket (ohne Endung)."""
    namen: set[str] = set()
    for ordner in PORTRAETORDNER:
        pfad = privat / "spiel" / "portraets" / ordner
        if pfad.is_dir():
            namen |= {datei.stem for datei in pfad.iterdir()}
    return namen


def befunde(privat: Path) -> list[tuple[str, str]]:
    """(Szene, Name) je Statist mit eigenem Porträt, aber ohne eigene Figur und ohne ``bild``."""
    portraets = portraetnamen(privat)
    figuren = {d.name for d in (privat / "spiel" / "figuren-neu").iterdir()}
    ergebnis = []
    for pfad in sorted(SZENEN.glob("*.json")):
        for eintrag in json.loads(pfad.read_text(encoding="utf-8")).get("belebung", []):
            name = eintrag.get("name", "")
            if eintrag.get("typ") != "statist" or eintrag.get("eigenschaften", {}).get("bild"):
                continue
            if {name, kennung(name)} & portraets and not {name, kennung(name)} & figuren:
                ergebnis.append((pfad.stem, name))
    return ergebnis


def fremde_bilder(szenen: dict[str, dict], figuren: set[str]) -> list[tuple[str, str, str]]:
    """(Szene, Name, Bild) je Statist, der eine eigene Figur hat, aber das ``bild`` einer anderen trägt.
    Beispiel: Henrik mit ``statist.rentner``, obwohl es ``figuren-neu/henrik`` gibt."""
    return [
        (szene, eintrag["name"], eintrag["eigenschaften"]["bild"])
        for szene, daten in sorted(szenen.items())
        for eintrag in daten.get("belebung", [])
        if "bild" in eintrag.get("eigenschaften", {})
        and {eintrag["name"], kennung(eintrag["name"])} & figuren
        and eintrag["eigenschaften"]["bild"] not in (eintrag["name"], kennung(eintrag["name"]))
    ]


def lade_szenen() -> dict[str, dict]:
    """Alle Szenen, Dateiname ohne Endung → Inhalt."""
    return {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in SZENEN.glob("*.json")}


def figuren_mit_bild(orte: dict) -> list[tuple[str, str, str]]:
    """(Kennung ohne Ort, Namensschlüssel, Kartenbild) je Figur in orte.json, etwa
    (``zane``, ``figur.zane.name``, ``skater-jo``)."""
    return [
        (f["kennung"].split(".")[-1], f["name"], Path(f["sprite"]).stem)
        for ort in orte["orte"]
        for f in ort.get("figuren", [])
        if "sprite" in f and "name" in f
    ]


def geteilte_bilder(figuren: list[tuple[str, str, str]], portraets: set[str]) -> list[tuple[str, str]]:
    """(Figur, fremdes Kartenbild) je benannter Figur mit eigenem Porträt, deren Bild auch eine Figur mit
    anderem Namen trägt. Wem das Bild gehört (Bild heißt wie die Figur), der ist kein Befund.
    Sonderfall: Dieselbe Person an mehreren Orten hat denselben Namen und zählt nicht als geteilt."""
    namen: dict[str, set[str]] = {}
    for _, name, bild in figuren:
        namen.setdefault(bild, set()).add(name)
    return sorted(
        {
            (figur, bild)
            for figur, _, bild in figuren
            if len(namen[bild]) > 1 and kennung(figur) != bild and {figur, kennung(figur)} & portraets
        }
    )


def main(argumente: list[str] | None = None) -> int:
    """Befunde ausgeben; Rückgabe 1 bei neuen Befunden (nicht in OFFEN oder GETEILT)."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--privat", type=Path, default=Path(os.environ.get("SVGA_PRIVAT", "")))
    privat = parser.parse_args(argumente).privat
    neu = 0
    for szene, name in befunde(privat):
        offen = name in OFFEN
        neu += not offen
        print(
            f"{szene}: {name} hat ein eigenes Porträt, aber keine Figur und kein bild"
            + (" (offen)" if offen else "")
        )
    figuren = {d.name for d in (privat / "spiel" / "figuren-neu").iterdir()}
    for szene, name, bild in fremde_bilder(lade_szenen(), figuren):
        neu += 1
        print(f"{szene}: {name} hat eine eigene Figur, trägt aber das Bild {bild}")
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))
    for figur, bild in geteilte_bilder(figuren_mit_bild(orte), portraetnamen(privat)):
        neu += figur not in GETEILT
        print(f"{figur}: eigenes Porträt, Kartenbild von {bild}" + (" (offen)" if figur in GETEILT else ""))
    return 1 if neu else 0


if __name__ == "__main__":
    sys.exit(main())
