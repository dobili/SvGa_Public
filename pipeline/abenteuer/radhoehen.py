"""Befehl: Größe der Figuren auf dem Rad messen und auf den Maßstab des stehenden Helden bringen.

Warum: Befund des Autors, 20.12.2026 (Fotos rad-held-1/2): „Die Fahranimation hat eine andere
Größe als die Aufsteiganimation … beim Aufsteigen wächst er sichtbar.“ PixelLab hat die drei
Radzustände (pixellabrad.py) einzeln gezeichnet. Beim Helden sind Fahren und Stehen auf dem Rad
in längeren Proportionen geraten: Der Scheitel liegt 43 bis 45 Pixel über dem Boden, am Ende des
Aufsteigens (er sitzt schon) nur etwa 35, und das Rad ist 39 statt 28 Pixel breit. Bei der Heldin
und bei Juno passen die Zustände zueinander.

Gemessen wird die Scheitelhöhe: von der Bodenzeile der Folge (tiefste deckende Zeile aller Bilder
einer Richtung und eines Zustands, so setzt app/skripte/figurrad.mjs die Reifen auf die Fußlinie)
bis zur obersten deckenden Zeile, ohne den Bodenschatten des Exports (pixellabhoehen.SCHATTEN).
Alle Bilder stehen im selben Maßstab (App: Rahmen ab 32 Pixel Breite im PixelLab-Maßstab, dazu
derselbe Höhenfaktor der Figur für Geh- und Radbogen, radbild.ts uebernimmHoehenfaktor).

Regeln (Maßstab: der stehende Held, figuren-neu/<figur>/rotations):
- Das erste Aufsteigebild (die Figur steht neben dem Rad) ist von der Seite höchstens um
  TOLERANZ_STEHEN größer oder kleiner als das Standbild zu Fuß.
- Fahren und Stehen auf dem Rad haben die Scheitelhöhe des letzten Aufsteigebilds (die Figur sitzt
  dort schon), höchstens TOLERANZ_RAD Abweichung. Sonst bekommt der Zustand in dieser Richtung
  einen Faktor in figurhoehen.json (Feld `rad`: Figur → Zustand → Richtung → Faktor, nur
  verkleinern); der Paketbau verkleinert die Bilder damit um den Fußpunkt (figurrad.mjs,
  radmassstab.mjs), die App bleibt unverändert.

Ablauf (im Hauptordner): python -m pipeline.abenteuer.radhoehen PRIVAT [--schreiben]
  ohne --schreiben: Tabelle und Befunde; mit: Faktoren nach figurhoehen.json.
Abhängigkeiten: Pillow (nur hier), pixellabhoehen.py (Tabelle, Schatten).
"""

import argparse
import json
import statistics
from pathlib import Path

from pipeline.abenteuer.pixellabhoehen import SCHATTEN, SCHATTEN_ZEILEN, TABELLE

FIGUREN = Path("spiel") / "figuren-neu"
RADZUSTAENDE = ("radstehen", "radfahren", "radaufsteigen")
VERKLEINERT = ("radstehen", "radfahren")
RICHTUNGEN = ("east", "north", "west", "south", "north-east", "north-west", "south-west", "south-east")
# Fehlende Aufsteigeanimation einer Schräge: die waagrechte Hauptrichtung (wie figurrad.mjs).
NAECHSTE = {"north-east": "east", "north-west": "west", "south-west": "west", "south-east": "east"}
TOLERANZ_STEHEN = 0.12
TOLERANZ_RAD = 0.06
STELLEN = 3
# Geprüfte Größenunterschiede, die keine sind (Figur, Richtung) → Grund.
GEPRUEFT = {
    (
        "juno",
        "east",
    ): "Kopf im ersten Aufsteigebild so breit wie im Stand (22 px), sie steht nur höher am Rad",
    (
        "juno",
        "west",
    ): "Kopf im ersten Aufsteigebild so breit wie im Stand (22 px), sie steht nur höher am Rad",
}
# Seitenansichten: dort steht die Figur beim ersten Aufsteigebild neben dem Rad, nicht dahinter.
SEITEN = ("east", "west")


def _zeilen(pfad: Path) -> tuple[int, int] | None:
    """Oberste und unterste deckende Zeile ohne Bodenschatten, oder None (leeres Bild)."""
    from PIL import Image

    bild = Image.open(pfad).convert("RGBA")
    breite, hoehe = bild.size
    pixel = bild.load()
    schatten_ab = hoehe - SCHATTEN_ZEILEN
    zeilen = [
        y
        for y in range(hoehe)
        if any(
            pixel[x, y][3] > 0 and not (y >= schatten_ab and pixel[x, y][:3] == SCHATTEN)
            for x in range(breite)
        )
    ]
    return (zeilen[0], zeilen[-1]) if zeilen else None


def scheitelhoehen(bilder: list[Path]) -> list[int]:
    """Scheitelhöhe je Bild über der gemeinsamen Bodenzeile der Folge. Beispiel: Held fahrend 43."""
    zeilen = [z for z in (_zeilen(p) for p in bilder) if z]
    if not zeilen:
        return []
    boden = max(unten for _, unten in zeilen)
    return [boden - oben + 1 for oben, _ in zeilen]


def folge(ordner: Path, zustand: str, richtung: str) -> list[Path]:
    """Bilder eines Zustands in einer Richtung wie im Paketbau (figurrad.mjs): eigene Animation,
    sonst die der nächsten Richtung (NAECHSTE), sonst das eigene Standbild."""
    basis = ordner / "zustaende" / zustand
    naechste = NAECHSTE.get(richtung)
    for r in (richtung, naechste):
        bilder = sorted((basis / "animations" / r).glob("*.png")) if r else []
        if bilder:
            return bilder
    for r in (richtung, naechste):
        if r and (basis / "rotations" / f"{r}.png").exists():
            return [basis / "rotations" / f"{r}.png"]
    return []


def messe_figur(ordner: Path) -> dict[str, dict[str, float]]:
    """Je Richtung: stehen, aufErst, aufLetzt, radstehen, radfahren (Median der Tretbilder)."""
    ergebnis: dict[str, dict[str, float]] = {}
    for richtung in RICHTUNGEN:
        stand = _zeilen(ordner / "rotations" / f"{richtung}.png")
        auf = scheitelhoehen(folge(ordner, "radaufsteigen", richtung))
        werte: dict[str, float] = {}
        if stand:
            werte["stehen"] = stand[1] - stand[0] + 1
        if auf:
            werte["aufErst"], werte["aufLetzt"] = auf[0], auf[-1]
        for zustand in VERKLEINERT:
            hoehen = scheitelhoehen(folge(ordner, zustand, richtung))
            if hoehen:
                werte[zustand] = statistics.median(hoehen)
        ergebnis[richtung] = werte
    return ergebnis


def radfiguren(privat: Path) -> list[Path]:
    """Ordner aller Figuren mit Radzuständen. Beispiel: held-0, heldin-0, juno."""
    return sorted(p for p in (privat / FIGUREN).iterdir() if (p / "zustaende" / "radfahren").is_dir())


def faktoren(messung: dict[str, dict[str, float]]) -> dict[str, dict[str, float]]:
    """Faktor je verkleinertem Zustand und Richtung: Ende Aufsteigen / Zustand, nur wenn der Zustand
    mehr als TOLERANZ_RAD größer ist (vergrößert wird nie, das gäbe unscharfe Pixel).
    Beispiel: Held radfahren east 34/42 → 0,81; Heldin radfahren east 34/34 → kein Faktor."""
    aus: dict[str, dict[str, float]] = {}
    for zustand in VERKLEINERT:
        for richtung, w in messung.items():
            if "aufLetzt" in w and w.get(zustand) and w["aufLetzt"] / w[zustand] < 1 - TOLERANZ_RAD:
                aus.setdefault(zustand, {})[richtung] = round(w["aufLetzt"] / w[zustand], STELLEN)
    return aus


def befunde(
    name: str, messung: dict[str, dict[str, float]], gesetzt: dict[str, dict[str, float]]
) -> list[str]:
    """Größensprünge nach Anwendung der gesetzten Faktoren (Dauertest: leere Liste). Stehen gegen
    erstes Aufsteigebild nur von der Seite (SEITEN): von vorn und hinten steht das Rad vor den Füßen."""
    aus: list[str] = []
    for richtung, w in messung.items():
        if (
            richtung in SEITEN
            and (name, richtung) not in GEPRUEFT
            and "stehen" in w
            and "aufErst" in w
            and abs(w["aufErst"] / w["stehen"] - 1) > TOLERANZ_STEHEN
        ):
            aus.append(f"{name} {richtung}: Aufsteigen beginnt {w['aufErst']} statt {w['stehen']} hoch")
        for zustand in VERKLEINERT:
            if zustand not in w or "aufLetzt" not in w:
                continue
            hoehe = w[zustand] * gesetzt.get(zustand, {}).get(richtung, 1)
            if abs(hoehe / w["aufLetzt"] - 1) > TOLERANZ_RAD:
                aus.append(
                    f"{name} {richtung}: {zustand} {hoehe:.1f} statt {w['aufLetzt']} (Ende Aufsteigen)"
                )
    return aus


def gesetzte_faktoren(tabelle: Path = TABELLE) -> dict[str, dict[str, dict[str, float]]]:
    """Feld `rad` aus figurhoehen.json (fehlt: leer)."""
    return json.loads(tabelle.read_text(encoding="utf-8")).get("rad", {})


def schreibe(neu: dict[str, dict[str, dict[str, float]]], tabelle: Path = TABELLE) -> None:
    """Setzt das Feld `rad` in figurhoehen.json (übrige Felder bleiben)."""
    daten = json.loads(tabelle.read_text(encoding="utf-8"))
    daten["rad"] = {k: neu[k] for k in sorted(neu) if neu[k]}
    tabelle.write_text(json.dumps(daten, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    teiler = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teiler.add_argument("privat", type=Path)
    teiler.add_argument("--schreiben", action="store_true")
    args = teiler.parse_args()
    neu: dict[str, dict[str, dict[str, float]]] = {}
    alle: list[str] = []
    gesetzt = gesetzte_faktoren()
    for ordner in radfiguren(args.privat):
        messung = messe_figur(ordner)
        for richtung, w in messung.items():
            print(ordner.name, richtung, " ".join(f"{k}={v:g}" for k, v in w.items()))
        neu[ordner.name] = faktoren(messung)
        print(ordner.name, "Faktoren", neu[ordner.name] or "keine")
        alle += befunde(
            ordner.name, messung, neu[ordner.name] if args.schreiben else gesetzt.get(ordner.name, {})
        )
    if args.schreiben:
        schreibe(neu)
    print("\n".join(alle) or "0 Befunde")


if __name__ == "__main__":
    main()
