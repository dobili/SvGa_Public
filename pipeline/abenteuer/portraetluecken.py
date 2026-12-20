"""Porträtlücken: jede sprechende Figur hat ein gezeichnetes Porträt oder einen Grund (Befund 20.12.2026).

Warum: Der Autor sah im Spiel zwei Sprecher ohne Porträt (Statist mit Blumenhemd im Wald, Farmerin am
Zaun der Landstraße); sie zeigten nur den vergrößerten Kopf aus dem Figurenbogen. Das ist das
Ersatzporträt (app/skripte/ersatzportraets.mjs), das die App nimmt, wenn weder ein großes Porträt
(``portraets/gross/<name>.png|webp``) noch ein Porträtblatt (``portraets/blatt/<name>.png``) da ist
(dialog/Portraet.tsx, Reihenfolge gross, blatt, ersatz, Sprechbogen, Ersatzbild). Weil das Ersatzporträt
vor den alten Sprechbögen kommt, zählt als Porträt nur gross oder blatt.
Wer spricht:
- benannte Figuren über ``#sprecher:NAME`` in den deutschen Dialogen (Name in kebab-case wie
  dialog/portraetpfad.ts),
- Statisten mit Eigenschaft ``sagt``; ihr Porträt ist der Typ ihres Bildes (oberwelt/belebung.ts
  statistenportraet, gleiche Wahl wie statistenwahl.py, Vorratsbögen statist-NN über kennbild).
Ausnahmen mit Grund in GRUND (Erzähler, Held); bekannte offene Lücken mit Grund in OFFEN (nur kürzer).
Eingaben: Dialoge und Szenen (öffentlich), Porträts im privaten Paket. Ausgabe: Liste der Lücken mit Fundort.
Aufruf: ``python -m pipeline.abenteuer.portraetluecken [--privat PRIVAT] [--json DATEI]``
"""

import argparse
import json
import os
import re
import sys
from pathlib import Path

from pipeline.abenteuer import statistenwahl
from pipeline.abenteuer.kartenbau import INHALTE

DIALOGE = INHALTE / "dialoge" / "de"
SZENEN = INHALTE / "szenen"
SPRECHER = re.compile(r"#sprecher:([A-Za-z0-9_]+)")
# Sprecher ohne eigenes Gesicht im Dialog, je mit Grund
GRUND: dict[str, str] = {
    "erzaehler": "Erzähler, kein Porträt (Dialogfenster ohne Bild)",
    "held": "der Spieler selbst; Held oder Heldin, das Dialogfenster zeigt kein Porträt des Spielers",
}
# Bekannte Lücken mit Grund; die Liste wird nur kürzer (Dauertest test_abenteuer_portraetluecken.py)
OFFEN: dict[str, str] = {
    typ: "Porträt in der Mappe portraets2012 (20.12.2026), Einbau nach der Wahl des Autors"
    for typ in (
        "statist.baeckerin",
        "statist.buerokraft",
        "statist.einkaeuferin",
        "statist.gaertnerin",
        "statist.handwerker",
        "statist.lehrer",
        "statist.oma-strick",
        "statist.opa-windjacke",
        "statist.sportler",
        "statist.tourist",
    )
}


def kebab(name: str) -> str:
    """camelCase als kebab-case wie dialog/portraetpfad.ts: ``coachDelgado`` → ``coach-delgado``."""
    return re.sub(r"[A-Z]", lambda m: "-" + m.group(0).lower(), name)


def porträts(privat: Path) -> set[str]:
    """Namen mit großem Porträt oder Porträtblatt (ohne Endung)."""
    namen: set[str] = set()
    for ordner in ("gross", "blatt"):
        pfad = privat / "spiel" / "portraets" / ordner
        if pfad.is_dir():
            namen |= {d.stem for d in pfad.iterdir() if d.suffix in (".png", ".webp")}
    return namen


def sprecher() -> dict[str, str]:
    """Porträtname → erster Fundort (Dialogdatei) aller ``#sprecher``-Tags."""
    fundorte: dict[str, str] = {}
    for datei in sorted(DIALOGE.glob("*.ink")):
        for name in SPRECHER.findall(datei.read_text(encoding="utf-8")):
            fundorte.setdefault(kebab(name), datei.name)
    return fundorte


def statisten() -> dict[str, tuple[str, str, str]]:
    """Porträtname (Bildtyp) → (Szene, Statistenname, Textschlüssel) des ersten sprechenden Statisten."""
    fundorte: dict[str, tuple[str, str, str]] = {}
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        angaben = statistenwahl.angaben_der_szene(szene)
        bilder = statistenwahl.waehle(angaben)
        eintraege = [b for b in szene.get("belebung", []) if b.get("typ") == "statist"]
        for eintrag, bild in zip(eintraege, bilder, strict=True):
            sagt = eintrag.get("eigenschaften", {}).get("sagt")
            if sagt:
                fundorte.setdefault(statistenwahl.kennbild(bild), (pfad.stem, eintrag["name"], sagt))
    return fundorte


def luecken(privat: Path) -> list[dict]:
    """Sprechende ohne Porträt und ohne Grund, sortiert (Figuren zuerst)."""
    da = porträts(privat)
    ergebnis = []
    for name, ort in sorted(sprecher().items()):
        if name not in da and name not in GRUND:
            ergebnis.append({"art": "figur", "name": name, "ort": ort})
    for name, (szene, statist, sagt) in sorted(statisten().items()):
        if name not in da and name not in GRUND:
            ergebnis.append({"art": "statist", "name": name, "ort": szene, "statist": statist, "sagt": sagt})
    return ergebnis


def main(argumente: list[str] | None = None) -> int:
    """Lücken ausgeben; Rückgabe 1, wenn es welche außerhalb von OFFEN gibt."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--privat", type=Path, default=os.environ.get("SVGA_PRIVAT"))
    parser.add_argument("--json", type=Path)
    args = parser.parse_args(argumente)
    if not args.privat:
        print("Ohne privates Paket (--privat oder SVGA_PRIVAT) keine Prüfung.")
        return 0
    liste = luecken(Path(args.privat))
    for eintrag in liste:
        zusatz = f" ({eintrag['statist']}, {eintrag['sagt']})" if eintrag["art"] == "statist" else ""
        print(f"{eintrag['art']:8} {eintrag['name']:28} {eintrag['ort']}{zusatz}")
    if args.json:
        args.json.write_text(json.dumps(liste, ensure_ascii=False, indent=1), encoding="utf-8")
    neu = [e for e in liste if e["name"] not in OFFEN]
    print(f"{len(liste)} Lücken, davon {len(neu)} ohne Grund")
    return 1 if neu else 0


if __name__ == "__main__":
    sys.exit(main())
