"""Befehl: Höhenfaktor der Sitz- und Bodenbilder je Figur (Befund B14 des Autors, 18.12.2026).

Warum: Im Finale saß Juno am Boden und überragte im Sitzen den stehenden Helden. PixelLab zeichnet
die Zustände (zustaende/sitzboden, zustaende/sitzstuhl) auf derselben Leinwand wie das Standbild und
füllt sie wieder ganz aus: Junos Bodenbild ist 32 Zeilen hoch, ihr Standbild 31. Bei den
chibi-artigen Figuren (großer Kopf, kurze Beine) ist eine Sitzende zwar nicht viel kleiner, am
Boden aber deutlich: Beine und Hüfte liegen. Die App zeichnet deshalb jedes Zustandsbild mit
einem eigenen Faktor (figurhoehen.json, Feld ``zustaende``, gelesen in oberwelt/zustandshoehe.ts),
der Fuß bleibt dabei auf seinem Punkt.

Regel: am Boden höchstens ``BODEN_ANTEIL`` der Standhöhe, auf dem Stuhl höchstens die Standhöhe
(``STUHL_ANTEIL``); vergrößert wird nie. Gemessen werden die Südbilder ohne Bodenschatten
(pixellabhoehen.sichtbare_hoehe), Pappkronen zählen wie dort nicht. Statisten-Kopien
(statist-NN) bekommen den Faktor ihres Ordners wie jede Figur.

Ablauf (im Hauptordner): python -m pipeline.abenteuer.zustandshoehen PRIVAT
Dauertest (pipeline/tests/test_abenteuer_zustandshoehen.py): Werte in figurhoehen.json im
erlaubten Bereich; mit SVGA_PRIVAT stimmen sie mit der Messung überein.
Abhängigkeiten: Pillow (nur mit Paket), pixellabhoehen.py, pixellabtabelle.py.
"""

import argparse
import json
from pathlib import Path

from pipeline.abenteuer import pixellabtabelle as T
from pipeline.abenteuer.pixellabhoehen import FIGUREN, TABELLE, sichtbare_hoehe

# Am Boden (Schneidersitz, Knie angezogen) höchstens drei Viertel der Standhöhe.
BODEN_ANTEIL = 0.75
# Auf dem Stuhl nie höher als im Stand.
STUHL_ANTEIL = 1.0
ANTEILE = {"sitzboden": BODEN_ANTEIL, "sitzstuhl": STUHL_ANTEIL}
# Unterschiede unter 2 % bleiben ohne Faktor (wie pixellabhoehen.SCHWELLE).
SCHWELLE = 0.02
# Eine Zeile mehr ist Zeichenrauschen von PixelLab (meist 32 statt 31): erst ab zwei Zeilen über
# dem erlaubten Maß ein Faktor, sonst verrückten sich gut 120 Sitzbilder um ein halbes Pixel.
MINDESTENS_ZEILEN = 2
STELLEN = 3


def zustandsfaktor(standhoehe: int, zustandshoehe: int, anteil: float) -> float | None:
    """Faktor, der das Zustandsbild auf höchstens ``anteil`` der Standhöhe bringt; None ohne Änderung.

    Beispiel: Juno 31 stehend, 32 am Boden, Anteil 0,75 → 0,727;
    Mutter auf dem Stuhl 31 zu 32 → None (nur eine Zeile).
    """
    if standhoehe <= 0 or zustandshoehe <= 0:
        return None
    if zustandshoehe - anteil * standhoehe < MINDESTENS_ZEILEN:
        return None
    faktor = min(1.0, anteil * standhoehe / zustandshoehe)
    return None if 1 - faktor < SCHWELLE else round(faktor, STELLEN)


def messe(privat: Path) -> dict[str, dict[str, float]]:
    """Je Figur mit Zustandsbildern: Zustand → Faktor (nur wo er von 1 abweicht)."""
    ergebnis: dict[str, dict[str, float]] = {}
    for ordner in sorted(p for p in (privat / FIGUREN).iterdir() if p.is_dir()):
        sued = ordner / "rotations" / "south.png"
        if not sued.exists():
            continue
        hut = T.HUTZEILEN.get(ordner.name, 0)
        stand = sichtbare_hoehe(sued) - hut
        faktoren = {}
        for zustand, anteil in ANTEILE.items():
            bild = ordner / "zustaende" / zustand / "rotations" / "south.png"
            if bild.exists():
                faktor = zustandsfaktor(stand, sichtbare_hoehe(bild) - hut, anteil)
                if faktor is not None:
                    faktoren[zustand] = faktor
        if faktoren:
            ergebnis[ordner.name] = faktoren
    return ergebnis


def main() -> None:
    """Misst, druckt und schreibt das Feld ``zustaende`` in figurhoehen.json (Rest bleibt)."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("privat", type=Path, help="privates Repository (schach-abenteuer-inhalte)")
    args = parser.parse_args()
    zustaende = messe(args.privat)
    for name, faktoren in zustaende.items():
        print(f"{name:22} {faktoren}")
    daten = json.loads(TABELLE.read_text(encoding="utf-8"))
    daten["zustaende"] = zustaende
    TABELLE.write_text(json.dumps(daten, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(zustaende)} Figuren mit Zustandsfaktor → {TABELLE}")


if __name__ == "__main__":
    main()
