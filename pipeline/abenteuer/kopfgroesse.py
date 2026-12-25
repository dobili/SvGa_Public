"""Kopfgröße der Sitz-, Boden- und Schlafbilder gegen das Standbild (Befund des Autors, 25.12.2026).

Warum: Der Kapitän am Kanal und Lily am Straßenrand saßen mit einem viel kleineren Kopf da als im
Stand. Ursache: zustandshoehen.py verkleinerte das ganze Bodenbild auf drei Viertel der Standhöhe,
obwohl PixelLab den Kopf in allen Zuständen gleich groß zeichnet. Regel seitdem: Der Kopf behält
seine Größe; niedriger wird eine Sitzende nur, weil Zeilen am Rumpf fehlen (sitzrumpf.py).

Messung: Der Kopf des Standbilds (obere Hälfte der Figur) wird in Schritten von 2,5 Prozent
skaliert und auf dem Zustandsbild gesucht; der Maßstab mit der besten Deckung mal dem Faktor aus
figurhoehen.json (Feld ``zustaende``) ist die Kopfgröße im Spiel. Schlafbilder zeigen den Kopf
gedreht und von oben; sie hat Claude am 25.12.2026 am vergrößerten Bild geprüft (Köpfe gleich groß).

Ablauf (im Hauptordner): python -m pipeline.abenteuer.kopfgroesse PRIVAT [--liste DATEI.md]
Dauertest mit SVGA_PRIVAT: „0 Befunde“ (pipeline/tests/test_abenteuer_kopfgroesse.py).
Abhängigkeiten: Pillow und numpy (nur mit Paket), pixellabhoehen.py.
"""

import argparse
import json
from pathlib import Path

from pipeline.abenteuer.pixellabhoehen import FIGUREN, TABELLE

ZUSTAENDE = ("sitzboden", "sitzstuhl")
RICHTUNGEN = ("south", "west", "north", "east")
KOPF_ANTEIL = 0.5  # obere Hälfte des Standbilds: Kopf mit Haar oder Mütze
MASSSTAEBE = tuple(round(0.7 + 0.025 * i, 3) for i in range(25))  # 0,7 bis 1,3
SPIELRAUM = 0.05  # erlaubte Abweichung der Kopfgröße
VERSCHIEBUNG = 5  # Pixel, um die der Kopf im Zustandsbild anders sitzen darf
# Bilder, an denen der Vergleich nicht trägt, mit Grund (von Claude am vergrößerten Bild geprüft).
RUCKSACK = "sitzt neben dem Rucksack, den das Standbild über dem Kopf zeigt; Kopf gleich groß"
GEPRUEFT: dict[tuple[str, str], str] = {
    ("okafor", "sitzstuhl"): "andere Kleidung und Haltung; Faktor 1,125 von Hand (zustandshoehen.VON_HAND)",
    ("held-0", "sitzstuhl"): "Profil mit anderer Haarlinie; Südbild deckt sich genau, Kopf gleich groß",
    ("statist.wanderer", "sitzstuhl"): RUCKSACK,
    **{(f"statist-{i}", "sitzstuhl"): RUCKSACK for i in (20, 26, 32, 35, 39)},
}


def _feld(pfad: Path):
    """Bild als Feld (Höhe, Breite, 4), deckend oder leer."""
    import numpy as np
    from PIL import Image

    feld = np.asarray(Image.open(pfad).convert("RGBA")).astype(float)
    feld[feld[:, :, 3] < 128] = 0
    return feld


def _kopf(stand):
    """Ausschnitt des Kopfs aus dem Standbild: Zeilen von der Oberkante bis zur Hälfte der Figur."""
    import numpy as np

    zeilen = np.where(stand[:, :, 3].any(axis=1))[0]
    spalten = np.where(stand[:, :, 3].any(axis=0))[0]
    oben, unten = zeilen[0], zeilen[-1] + 1
    return stand[oben : oben + round((unten - oben) * KOPF_ANTEIL), spalten[0] : spalten[-1] + 1]


def _abstand(kopf, bild, massstab: float) -> float:
    """Kleinster mittlerer Farbabstand des skalierten Kopfs über alle Lagen nahe der Oberkante."""
    import numpy as np
    from PIL import Image

    h, b = (max(1, round(n * massstab)) for n in kopf.shape[:2])
    klein_bild = Image.fromarray(kopf.astype("uint8")).resize((b, h), Image.Resampling.BOX)
    klein = np.asarray(klein_bild).astype(float)
    zeilen = np.where(bild[:, :, 3].any(axis=1))[0]
    rand = np.pad(bild, ((h, h), (b, b), (0, 0)))
    maske = klein[:, :, 3] > 128
    bestes = float("inf")
    for oben in range(zeilen[0] - 2, zeilen[0] + VERSCHIEBUNG):
        for links in range(-VERSCHIEBUNG, bild.shape[1] - b + VERSCHIEBUNG + 1):
            teil = rand[oben + h : oben + 2 * h, links + b : links + 2 * b]
            wert = np.abs(teil - klein)[maske].mean()
            bestes = min(bestes, float(wert))
    return bestes


def kopfmassstab(stand: Path, zustand: Path) -> tuple[float, float]:
    """Größe des Kopfs im Zustandsbild gegen das Standbild und die Güte der Deckung (klein ist gut).

    Beispiel: Kapitän am Boden → (1.0, …): Der Kopf ist im Bild gleich groß gezeichnet."""
    kopf, bild = _kopf(_feld(stand)), _feld(zustand)
    werte = [(_abstand(kopf, bild, m), abs(m - 1), m) for m in MASSSTAEBE]
    abstand, _, massstab = min(werte)
    return massstab, abstand


def messe(privat: Path) -> list[dict]:
    """Je Figur, Zustand und Richtung: Kopfmaßstab im Bild, Faktor der App, Größe im Spiel."""
    faktoren = json.loads(TABELLE.read_text(encoding="utf-8"))["zustaende"]
    ergebnis = []
    for ordner in sorted(p for p in (privat / FIGUREN).iterdir() if (p / "zustaende").is_dir()):
        for zustand in ZUSTAENDE:
            for richtung in RICHTUNGEN:
                bild = ordner / "zustaende" / zustand / "rotations" / f"{richtung}.png"
                stand = ordner / "rotations" / f"{richtung}.png"
                if not bild.exists() or not stand.exists():
                    continue
                massstab, abstand = kopfmassstab(stand, bild)
                faktor = faktoren.get(ordner.name, {}).get(zustand, 1.0)
                ergebnis.append(
                    {
                        "figur": ordner.name,
                        "zustand": zustand,
                        "richtung": richtung,
                        "bild": massstab,
                        "faktor": faktor,
                        "spiel": round(massstab * faktor, 3),
                        "abstand": round(abstand, 1),
                    }
                )
    return ergebnis


def befunde(messung: list[dict]) -> list[str]:
    """Figuren, deren Kopf im Spiel in mindestens zwei Richtungen um mehr als ``SPIELRAUM`` abweicht.

    Warum zwei: PixelLab zeichnet einen Zustand in allen Richtungen gleich groß; eine einzelne
    Abweichung ist ein Messfehler (Hinterkopf ohne Merkmale vor dunkler Jacke)."""
    gruppen: dict[tuple[str, str], list[float]] = {}
    for m in messung:
        if abs(m["spiel"] - 1) > SPIELRAUM and (m["figur"], m["zustand"]) not in GEPRUEFT:
            gruppen.setdefault((m["figur"], m["zustand"]), []).append(m["spiel"])
    return [f"{f} {z}: Kopf {w} statt 1" for (f, z), w in gruppen.items() if len(w) > 1]


def tabelle(messung: list[dict]) -> str:
    """Markdown-Tabelle: je Figur und Zustand die Kopfgröße im Spiel in allen Richtungen."""
    zeilen = ["| Figur | Zustand | Kopf im Bild (S, W, N, O) | Faktor | Bemerkung |", "|---|---|---|---|---|"]
    gruppen: dict[tuple[str, str], list[dict]] = {}
    for m in messung:
        gruppen.setdefault((m["figur"], m["zustand"]), []).append(m)
    for (figur, zustand), teile in gruppen.items():
        koepfe = ", ".join(str(t["bild"]).replace(".", ",") for t in teile)
        faktor = str(teile[0]["faktor"]).replace(".", ",")
        zeilen.append(f"| {figur} | {zustand} | {koepfe} | {faktor} | {GEPRUEFT.get((figur, zustand), '')} |")
    return "\n".join(zeilen) + "\n"


def main() -> None:
    """Misst und druckt die Befunde; ``--liste`` schreibt die Tabelle aller Bilder."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("privat", type=Path, help="privates Repository (schach-abenteuer-inhalte)")
    parser.add_argument("--liste", type=Path, help="Tabelle aller Bilder (Markdown)")
    args = parser.parse_args()
    messung = messe(args.privat)
    if args.liste:
        args.liste.write_text(tabelle(messung), encoding="utf-8")
    funde = befunde(messung)
    for fund in funde:
        print(fund)
    print(f"{len(funde)} Befunde, {len(messung)} Bilder gemessen")


if __name__ == "__main__":
    main()
