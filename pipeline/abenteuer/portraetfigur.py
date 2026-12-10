"""Porträt gegen Figur (Befund des Autors 10.12.2026, Nr. 38: Kegelbahn Lockport).

Warum: Henrik Dahl hat ein eigenes Porträtblatt (Wirt um die 70, grauer Bart), steht auf der Karte aber
als Statist mit der Rolle „kellner“. Ohne eigene Figur wählt die App sein Bild nach der Rolle
(statistenwahl), und so sprach ein junger schwarzhaariger Kellner mit dem Gesicht eines alten Wirts.
Regel: Ein Statist, dessen Name ein eigenes Porträt hat (``spiel/portraets/blatt`` oder ``gross``), braucht
eine eigene Figur (``spiel/figuren-neu/<name>``) oder ein ausdrücklich gesetztes Bild (Eigenschaft
``bild``, von Claude am Porträt ausgesucht). Bekannte offene Fälle stehen mit Grund in ``OFFEN``; die
Liste wird nur kürzer.
Eingaben: Szenen (``inhalte/abenteuer/szenen``), privates Paket (Porträts und Figuren). Ausgabe: Befunde.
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
OFFEN: dict[str, str] = {
    "ruben": "alter Hafenmann mit Schiffermütze auf dem Poller; kein vorhandenes Bild mit Sitzbild passt",
}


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


def main(argumente: list[str] | None = None) -> int:
    """Befunde ausgeben; Rückgabe 1 bei neuen Befunden (nicht in OFFEN)."""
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
    return 1 if neu else 0


if __name__ == "__main__":
    sys.exit(main())
