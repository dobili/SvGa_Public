"""Befehl: Sitz- und Bodenbilder über fehlende Rumpfzeilen niedriger machen, der Kopf bleibt gleich groß.

Warum (Befund des Autors, 25.12.2026, Kapitän am Kanal, Lily am Straßenrand): PixelLab zeichnet
Sitzende so hoch wie Stehende. Bis zum 25.12. verkleinerte die App deshalb das ganze Bild; am Boden
schrumpfte der Kopf auf drei Viertel. Nun fallen einzelne Zeilen des Rumpfs weg: Am Boden ist die
Figur höchstens ``BODEN_ANTEIL`` so hoch wie im Stand, auf dem Stuhl nicht höher, und jedes Pixel
bleibt scharf. Der Befund vom 18.12. (Juno überragt am Boden den stehenden Helden) bleibt behoben.

Verfahren: Unterhalb des Kopfs (ab ``KOPF_ANTEIL`` der Standhöhe) wird die Zeile entfernt, deren
Nachbarn einander am ähnlichsten sind, in allen vier Richtungen gleich viele; der Teil darüber
rückt nach unten, die Füße bleiben. Ein zweiter Lauf ändert nichts mehr.

Ablauf (im Hauptordner): python -m pipeline.abenteuer.sitzrumpf PRIVAT [--trocken]
Danach: python -m pipeline.abenteuer.zustandshoehen PRIVAT und kopfgroesse.
Abhängigkeiten: Pillow und numpy (nur hier und in kopfgroesse), pixellabhoehen.py.
"""

import argparse
from pathlib import Path

from pipeline.abenteuer import pixellabtabelle as T
from pipeline.abenteuer.pixellabhoehen import FIGUREN, sichtbare_hoehe
from pipeline.abenteuer.zustandshoehen import ANTEILE, MINDESTENS_ZEILEN

KOPF_ANTEIL = 0.6  # Kopf und Hals reichen bei unseren Figuren bis gut zur Hälfte der Standhöhe
FUSS_FREI = 2  # die untersten Zeilen (Umriss der Beine) bleiben
RICHTUNGEN = ("south", "west", "north", "east")


def zeilen_zu_viel(standhoehe: int, zustandshoehe: int, anteil: float) -> int:
    """Wie viele Rumpfzeilen weg müssen. Beispiel: Juno 31 stehend, 32 am Boden, 0,9 → 4;
    eine Zeile mehr ist Zeichenrauschen und bleibt (MINDESTENS_ZEILEN)."""
    zu_viel = zustandshoehe - round(anteil * standhoehe)
    return zu_viel if zu_viel >= MINDESTENS_ZEILEN else 0


def ohne_zeilen(bild, anzahl: int, kopfzeilen: int):
    """Bild (Pillow) ohne ``anzahl`` Rumpfzeilen; die Füße bleiben auf ihrer Zeile."""
    import numpy as np
    from PIL import Image

    feld = np.asarray(bild.convert("RGBA")).astype(int)
    for _ in range(anzahl):
        zeilen = np.where((feld[:, :, 3] > 0).any(axis=1))[0]
        ab, bis = zeilen[0] + kopfzeilen, zeilen[-1] - FUSS_FREI
        kosten = [(int(np.abs(feld[y] - feld[y - 1]).sum()), y) for y in range(ab, bis)]
        _, weg = min(kosten)
        leer = np.zeros((1, *feld.shape[1:]), dtype=int)
        feld = np.concatenate([leer, feld[:weg], feld[weg + 1 :]])
    return Image.fromarray(feld.astype("uint8"), "RGBA")


def bearbeite(ordner: Path, trocken: bool) -> dict[str, int]:
    """Alle Zustände einer Figur; Ergebnis: Zustand → entfernte Zeilen."""
    from PIL import Image

    sued = ordner / "rotations" / "south.png"
    if not sued.exists():
        return {}
    hut = T.HUTZEILEN.get(ordner.name, 0)
    stand = sichtbare_hoehe(sued) - hut
    ergebnis = {}
    for zustand, anteil in ANTEILE.items():
        bilder = [ordner / "zustaende" / zustand / "rotations" / f"{r}.png" for r in RICHTUNGEN]
        if not bilder[0].exists():
            continue
        anzahl = zeilen_zu_viel(stand, sichtbare_hoehe(bilder[0]) - hut, anteil)
        if not anzahl:
            continue
        ergebnis[zustand] = anzahl
        for pfad in (p for p in bilder if p.exists() and not trocken):
            ohne_zeilen(Image.open(pfad), anzahl, round(KOPF_ANTEIL * stand) + hut).save(pfad)
    return ergebnis


def main() -> None:
    """Alle Figuren des privaten Pakets."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("privat", type=Path, help="privates Repository (schach-abenteuer-inhalte)")
    parser.add_argument("--trocken", action="store_true", help="nur melden, nichts schreiben")
    args = parser.parse_args()
    for ordner in sorted(p for p in (args.privat / FIGUREN).iterdir() if p.is_dir()):
        entfernt = bearbeite(ordner, args.trocken)
        if entfernt:
            print(f"{ordner.name:22} {entfernt}")


if __name__ == "__main__":
    main()
