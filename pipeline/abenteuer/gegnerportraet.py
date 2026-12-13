"""Gegner ohne eigenes Porträt (Befund des Autors 12.12.2026: „J. Hale“ zeigte das Platzhaltergesicht).

Warum: Die App sucht das Bild eines Gegners über den Namen aus ``portraet`` in gegner.json
(dialog/portraetpfad.ts: Blatt, Großbild, Einzelbild), sonst baut der Paketbau ein Ersatzporträt aus
der eigenen Figur (skripte/ersatzportraets.mjs). Gibt es beides nicht, erscheint das gezeichnete
Platzhaltergesicht. So ging es J. Hale (1858), dem Hafenarbeiter von 1852 und dem Jungen mit Kapuze.
Regel: Jeder Gegner hat ein Bild in ``spiel/portraets`` (``blatt/``, ``gross/`` oder direkt) oder eine
Figur in ``spiel/figuren-neu`` mit dem Namen aus ``portraet``.
Eingaben: inhalte/abenteuer/gegner.json, privates Paket. Ausgabe: Befunde.
Aufruf: ``python -m pipeline.abenteuer.gegnerportraet [--privat PRIVAT]`` (sonst SVGA_PRIVAT)
"""

import argparse
import json
import os
import re
from pathlib import Path

from pipeline.abenteuer.kartenbau import INHALTE

ORDNER = ("", "blatt", "gross")

# Bestellt, noch nicht geliefert (nur kürzer werden): Varianten-Gegner am Steintisch und am
# Drachentisch (Wunsch des Autors 13.12.2026), Figuren und Porträts zeichnet S3 mit PixelLab.
WARTET_AUF_BILD = {"rafe-vell", "nita-vell", "tilly", "emmett-bramwell", "ines-harrow"}


def kebab(name: str) -> str:
    """camelCase als kebab-case wie die App (``coachDelgado`` → ``coach-delgado``)."""
    return re.sub(r"[A-Z]", lambda m: "-" + m.group(0).lower(), name)


def bildnamen(privat: Path) -> set[str]:
    """Namen (ohne Endung) aller Porträts und Figuren im Paket."""
    spiel = privat / "spiel"
    namen = {
        d.stem
        for o in ORDNER
        if (spiel / "portraets" / o).is_dir()
        for d in (spiel / "portraets" / o).iterdir()
    }
    figuren = spiel / "figuren-neu"
    return namen | ({d.name for d in figuren.iterdir() if d.is_dir()} if figuren.is_dir() else set())


def befunde(privat: Path) -> list[str]:
    """Gegner, deren Porträtname weder Bild noch Figur hat. Beispiel: „desertSprings.hale1858: hale1858“."""
    daten = json.loads((INHALTE / "gegner.json").read_text(encoding="utf-8"))
    vorhanden = bildnamen(privat)
    aus = []
    for gegner in daten.get("gegner", daten) if isinstance(daten, dict) else daten:
        name = kebab(gegner.get("portraet", "").removeprefix("portraets/").removesuffix(".svg"))
        if name and name not in vorhanden and name not in WARTET_AUF_BILD:
            aus.append(f"{gegner['kennung']}: {name} ohne Porträt und ohne Figur")
    return aus


def main() -> None:
    """Befunde ausgeben."""
    teiler = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teiler.add_argument("--privat", type=Path, default=Path(os.environ.get("SVGA_PRIVAT", "")))
    liste = befunde(teiler.parse_args().privat)
    for b in liste:
        print(b)
    print(f"{len(liste)} Befunde")


if __name__ == "__main__":
    main()
