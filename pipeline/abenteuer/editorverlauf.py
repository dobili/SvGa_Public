"""Verlauf je Karte für den Karteneditor (Stufe 3 im Dashboard, Wunsch des Autors, 20.12.2026).

Warum: Der Autor will frühere Stände einer Karte sehen und zwei Stände vergleichen (nebeneinander
oder überblendet, Unterschiede markiert; werkzeuge/karteneditor/js/verlauf.js). Die Szenen liegen in
``inhalte/abenteuer/szenen/`` unter Git; dieses Werkzeug schreibt beim Bau je Szene die letzten
``HOECHSTENS`` verschiedenen Stände in eine eigene Datei, die der Editor erst beim Öffnen lädt.

Ausgabe: ``ZIEL/<name>.json`` (Unterordner ``varianten/`` als ``varianten__<name>.json``) mit
``{"datei", "staende": [{"commit", "datum", "betreff", "szene"}]}``, neueste zuerst, und
``ZIEL/index.json`` (Datei → Zahl der Stände). Größe: rund 20 MB für alle Karten (gemessen
20.12.2026). Ist der Klon flach (Bau mit wenig Geschichte), stehen eben weniger Stände darin.

Aufruf: ``python -m pipeline.abenteuer.editorverlauf ZIEL [--hoechstens 10]`` (im Hauptordner,
skripte/baue-editor.mjs nach dem Editorpaket).
"""

import argparse
import json
import subprocess
import sys
from pathlib import Path

from pipeline.abenteuer.kartenbau import HAUPT, INHALTE

HOECHSTENS = 10
SZENEN = INHALTE / "szenen"


def git(*argumente: str) -> str:
    """Ein Git-Befehl im Hauptordner; Ausgabe als Text (leer bei Fehler, etwa ohne Geschichte)."""
    ergebnis = subprocess.run(["git", *argumente], cwd=HAUPT, capture_output=True, text=True, check=False)
    return ergebnis.stdout if ergebnis.returncode == 0 else ""


def staende(pfad: Path, hoechstens: int = HOECHSTENS) -> list[dict]:
    """Die letzten verschiedenen Stände einer Szene aus Git, neueste zuerst.

    Beispiel: maple-falls-diner.json mit 14 Commits → 10 Stände; zwei Commits mit gleichem Inhalt
    (etwa nur eine andere Datei im selben Commit) zählen einmal.
    """
    relativ = pfad.relative_to(HAUPT).as_posix()
    zeilen = git("log", "--format=%H%x09%cs%x09%s", "-n", str(hoechstens * 2), "--", relativ).splitlines()
    aus, zuletzt = [], None
    for zeile in zeilen:
        commit, datum, betreff = (zeile.split("\t", 2) + ["", ""])[:3]
        text = git("show", f"{commit}:{relativ}")
        if not text or text == zuletzt:
            continue
        try:
            szene = json.loads(text)
        except json.JSONDecodeError:
            continue
        zuletzt = text
        aus.append({"commit": commit[:9], "datum": datum, "betreff": betreff, "szene": szene})
        if len(aus) >= hoechstens:
            break
    return aus


def dateiname(relativ: str) -> str:
    """Name der Verlaufsdatei. Beispiel: „varianten/park-b.json“ → „varianten__park-b.json“."""
    return relativ.replace("/", "__")


def schreibe(ziel: Path, hoechstens: int = HOECHSTENS) -> dict[str, int]:
    """Verlauf aller Szenen nach ZIEL; Ausgabe: Datei → Zahl der Stände."""
    ziel.mkdir(parents=True, exist_ok=True)
    index = {}
    for pfad in sorted([*SZENEN.glob("*.json"), *(SZENEN / "varianten").glob("*.json")]):
        relativ = pfad.relative_to(SZENEN).as_posix()
        liste = staende(pfad, hoechstens)
        if not liste:
            continue
        inhalt = {"datei": relativ, "staende": liste}
        (ziel / dateiname(relativ)).write_text(
            json.dumps(inhalt, ensure_ascii=False, separators=(",", ":")), "utf-8"
        )
        index[relativ] = len(liste)
    (ziel / "index.json").write_text(json.dumps(index, ensure_ascii=False), "utf-8")
    return index


def main(argumente: list[str] | None = None) -> int:
    """Befehlszeile; Aufruf und Zweck im Dateikopf."""
    teiler = argparse.ArgumentParser(description="Verlauf je Karte für den Karteneditor")
    teiler.add_argument("ziel", type=Path)
    teiler.add_argument("--hoechstens", type=int, default=HOECHSTENS)
    a = teiler.parse_args(argumente)
    index = schreibe(a.ziel, a.hoechstens)
    groesse = sum(p.stat().st_size for p in a.ziel.glob("*.json")) / 1e6
    print(f"Verlauf: {len(index)} Karten, {sum(index.values())} Stände, {groesse:.1f} MB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
