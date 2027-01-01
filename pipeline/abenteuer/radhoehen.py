"""Befehl: Figuren auf dem Rad messen und im Maßstab des stehenden Helden halten, nach dem Kopf.

Warum: Befund des Autors, 20.12.2026 (Fotos rad-held-1/2): „Die Fahranimation hat eine andere
Größe als die Aufsteiganimation … beim Aufsteigen wächst er sichtbar.“ Die erste Abhilfe glich die
Gesamthöhe an und stauchte Fahren und Stehen auf dem Rad. Dabei schrumpfte der Kopf des Helden beim
Aufsteigen von 21 auf 16 Pixel (Befund 23.12.2026): PixelLab hatte ihn auf dem Rad mit längerem
Körper und größerem Rad gezeichnet. Seitdem sind diese Bilder aus dem letzten Aufsteigebild neu
gezeichnet (privat werkzeuge/rad_2312.py, rad_einbau_2312.py), und der Maßstab folgt dem Kopf: Auf
dem Rad darf die Figur höher sitzen, als sie steht, ihr Kopf bleibt gleich breit. Heldin und Juno
waren im richtigen Maßstab gezeichnet; das Stauchen nach der Höhe hatte sie verkleinert.

Gemessen wird die Kopfbreite: das Mittel der KOPF_BREIT breitesten Zeilen unter den obersten
KOPF_ZEILEN Zeilen der Figur (deckende Pixel). Eine einzelne Zeile taugt nicht, weil eine wehende
Haarsträhne sie um 2 Pixel ändert. Alle Bilder stehen im selben Maßstab (App: Rahmen ab 32 Pixel
Breite im PixelLab-Maßstab, dazu derselbe Höhenfaktor der Figur für Geh- und Radbogen, radbild.ts
uebernimmHoehenfaktor).

Regeln (Auftrag 23.12.2026, Maßstab: der stehende Held, figuren-neu/<figur>/rotations):
- Fahren, Stehen auf dem Rad und Ende des Aufsteigens haben die Kopfbreite des Stehenden, gerundet
  höchstens KOPF_ABWEICHUNG Pixel daneben, je Figur und Richtung.
- Zwischen Ende des Aufsteigens und Fahren gilt dasselbe (kein Sprung im Übergang).
- Das erste Aufsteigebild (die Figur steht neben dem Rad) ist von der Seite höchstens um
  TOLERANZ_STEHEN höher oder niedriger als das Standbild zu Fuß.
- Auf dem Rad ist der Scheitel höchstens SITZHOEHE mal so hoch wie im Stand (Befund 7 des Autors,
  1.1.2027: Der blaue Radfahrer hatte den richtigen Kopf, aber einen Körper von 45 statt 36 Pixeln).
- Ist der Kopf auf dem Rad zu breit, bekommt der Zustand in dieser Richtung einen Faktor in
  figurhoehen.json (Feld `rad`: Figur → Zustand → Richtung → Faktor, nur verkleinern); der
  Paketbau verkleinert die Bilder damit um den Fußpunkt (figurrad.mjs, radmassstab.mjs). Zurzeit
  braucht keine Figur einen Faktor.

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
KOPF_ZEILEN = 14  # Haar und Gesicht vom Scheitel bis unter die Augen (Held: Kopf 17 Zeilen hoch)
KOPF_BREIT = 6
KOPF_ABWEICHUNG = 1  # ganze Pixel
# Held fahrend 1,19, Heldin 1,3 (von vorn liegt das Vorderrad unter ihr), Radfahrer bis 1.1.2027 1,52.
# In den Schrägen steht das Rad diagonal im Bild und reicht tiefer; dort sagt die Höhe nichts.
SITZHOEHE = 1.32
GERADE = ("east", "north", "west", "south")
STELLEN = 3
# Geprüfte Kopfbreiten, bei denen der Schädel gleich breit ist (Figur, Richtung) → Grund.
KOPF_GEPRUEFT = {
    ("heldin-0", "south-east"): "Pferdeschwanz steht auf dem Rad neben dem Kopf, im Stand dahinter",
    ("heldin-0", "north-west"): "Pferdeschwanz steht auf dem Rad neben dem Kopf, im Stand dahinter",
    ("juno", "south"): "Pferdeschwanz steht im Stand neben dem Kopf, auf dem Rad dahinter",
}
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


def kopfbreite(pfad: Path) -> float:
    """Mittlere Breite der KOPF_BREIT breitesten Kopfzeilen. Beispiel: Held stehend, Osten 19,7."""
    from PIL import Image

    deckung = Image.open(pfad).convert("RGBA").getchannel("A")
    rahmen = deckung.getbbox()
    if rahmen is None:
        return 0.0
    breiten = []
    for y in range(rahmen[1], min(rahmen[1] + KOPF_ZEILEN, deckung.height)):
        breiten.append(sum(deckung.getpixel((x, y)) > 0 for x in range(deckung.width)))
    return statistics.mean(sorted(breiten)[-KOPF_BREIT:])


def messe_figur(ordner: Path) -> dict[str, dict[str, float]]:
    """Je Richtung: Scheitelhöhen stehen und aufErst, Kopfbreiten kopfStehen, kopfAuf (letztes Bild
    einer eigenen Aufsteigefolge), kopf_radstehen und kopf_radfahren (Median der Bilder)."""
    ergebnis: dict[str, dict[str, float]] = {}
    for richtung in RICHTUNGEN:
        stehend = ordner / "rotations" / f"{richtung}.png"
        # Statisten haben nur vier Standbilder: ihre Schrägen zeigt die App nicht.
        if not stehend.exists():
            continue
        stand = _zeilen(stehend)
        auf = scheitelhoehen(folge(ordner, "radaufsteigen", richtung))
        werte: dict[str, float] = {}
        if stand:
            werte["stehen"] = stand[1] - stand[0] + 1
            werte["kopfStehen"] = kopfbreite(stehend)
        if auf:
            werte["aufErst"] = auf[0]
        eigene = sorted((ordner / "zustaende/radaufsteigen/animations" / richtung).glob("*.png"))
        if eigene:
            werte["kopfAuf"] = kopfbreite(eigene[-1])
        for zustand in VERKLEINERT:
            bilder = folge(ordner, zustand, richtung)
            if bilder:
                werte[f"kopf_{zustand}"] = statistics.median(kopfbreite(b) for b in bilder)
                werte[f"hoch_{zustand}"] = max(scheitelhoehen(bilder), default=0)
        ergebnis[richtung] = werte
    return ergebnis


def radfiguren(privat: Path) -> list[Path]:
    """Ordner aller Figuren mit Radzuständen. Beispiel: held-0, heldin-0, juno."""
    return sorted(p for p in (privat / FIGUREN).iterdir() if (p / "zustaende" / "radfahren").is_dir())


def _weicht_ab(breite: float, vorbild: float) -> bool:
    """Mehr als KOPF_ABWEICHUNG ganze Pixel daneben."""
    return round(abs(breite - vorbild)) > KOPF_ABWEICHUNG


def faktoren(name: str, messung: dict[str, dict[str, float]]) -> dict[str, dict[str, float]]:
    """Faktor je Zustand und Richtung: Kopf im Stand / Kopf auf dem Rad, nur wenn er auf dem Rad zu
    breit ist (vergrößert wird nie, das gäbe unscharfe Pixel).
    Beispiel: Kopf 20 im Stand, 25 fahrend → 0,8; Held seit 23.12.2026: keiner."""
    aus: dict[str, dict[str, float]] = {}
    for zustand in VERKLEINERT:
        for richtung, w in messung.items():
            stand, rad = w.get("kopfStehen"), w.get(f"kopf_{zustand}")
            if not stand or not rad or (name, richtung) in KOPF_GEPRUEFT:
                continue
            if rad > stand and _weicht_ab(rad, stand):
                aus.setdefault(zustand, {})[richtung] = round(stand / rad, STELLEN)
    return aus


def _kopfbefunde(name: str, richtung: str, w: dict[str, float], gesetzt: dict) -> list[str]:
    """Köpfe einer Richtung gegen den Stand und gegen das Ende des Aufsteigens."""
    breiten = {"Aufsteigen": w["kopfAuf"]} if "kopfAuf" in w else {}
    for zustand in VERKLEINERT:
        if f"kopf_{zustand}" in w:
            breiten[zustand] = w[f"kopf_{zustand}"] * gesetzt.get(zustand, {}).get(richtung, 1)
    aus = []
    for vorbild, wort in ((w.get("kopfStehen"), "Stand"), (w.get("kopfAuf"), "Ende Aufsteigen")):
        for zustand, breite in breiten.items():
            if vorbild and _weicht_ab(breite, vorbild):
                aus.append(f"{name} {richtung}: Kopf {zustand} {breite:.1f} statt {vorbild:.1f} ({wort})")
    return aus


def befunde(
    name: str, messung: dict[str, dict[str, float]], gesetzt: dict[str, dict[str, float]]
) -> list[str]:
    """Kopfsprünge nach Anwendung der gesetzten Faktoren (Dauertest: leere Liste). Stehen gegen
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
            hoch = w.get(f"hoch_{zustand}", 0) * gesetzt.get(zustand, {}).get(richtung, 1)
            if richtung in GERADE and "stehen" in w and hoch > SITZHOEHE * w["stehen"]:
                aus.append(f"{name} {richtung}: {zustand} {hoch:.0f} hoch, im Stand nur {w['stehen']}")
        if (name, richtung) not in KOPF_GEPRUEFT:
            aus += _kopfbefunde(name, richtung, w, gesetzt)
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
            print(ordner.name, richtung, " ".join(f"{k}={v:.3g}" for k, v in w.items()))
        neu[ordner.name] = faktoren(ordner.name, messung)
        print(ordner.name, "Faktoren", neu[ordner.name] or "keine")
        alle += befunde(
            ordner.name, messung, neu[ordner.name] if args.schreiben else gesetzt.get(ordner.name, {})
        )
    if args.schreiben:
        schreibe(neu)
    print("\n".join(alle) or "0 Befunde")


if __name__ == "__main__":
    main()
