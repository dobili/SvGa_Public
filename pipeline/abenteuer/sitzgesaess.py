"""Befehl: Gesäß und Kinn je Sitzbild messen (Teil der Stationsprüfung, Befund des Autors 2.1.2027).

Warum: „Bei den anderen dreien sitzen alle ein Stück zu niedrig, also nicht mittig auf dem Stuhl.“ Die
Prüfung sah von der Seite und von hinten nur auf die Sohlen. Entscheidend ist, wo das Gesäß liegt. Die App
misst es am geladenen Bild (app/src/abenteuer/oberwelt/sitzgesaess.ts); dieselbe Messung steht hier, für
die Vorschau und für die Dauerprüfung ohne privates Paket (Werte in sitzgesaess.json).

Werte je Figurenbild: {"links": n, "rechts": n, "hoehe": h}: Zeilen zwischen Sohle und Gesäß von der
Seite, sichtbare Höhe des Rückenbilds (daraus das Kinn, KINNANTEIL). Von hinten gilt ABSTAND_VORGABE.

Aufruf (nach neuen Sitzbildern): python -m pipeline.abenteuer.sitzgesaess --messen PRIVAT
Der Dauertest test_abenteuer_sitzgesaess.py vergleicht die Datei mit den Bildern (mit SVGA_PRIVAT).
Abhängigkeiten: Pillow nur beim Messen.
"""

import argparse
import json
import sys
from pathlib import Path

DATEI = Path(__file__).resolve().parent / "sitzgesaess.json"
# Wie sitzgesaess.ts: Deckkraft, üblicher Abstand des Gesäßes über der Sohle, Vorgabe (Figurenpixel).
DECKT_AB = 40
KLEINSTER_ABSTAND, GROESSTER_ABSTAND, ABSTAND_VORGABE = 3, 8, 4
# Halbe Hüftbreite in Figurenpixeln, wie HALBE_KOERPERTIEFE in figurensitz.ts.
HALBE_KOERPERTIEFE = 4
# Kinn über der Sohle als Anteil der sichtbaren Höhe im Rückenbild (an Erik, Owen, Ward abgelesen).
KINNANTEIL = 0.47
BILDER = {"links": "west", "rechts": "east"}


def _maske(bild):
    """Deckende Pixel als Bild mit 0 und 255."""
    return bild.convert("RGBA").getchannel("A").point(lambda a: 255 if a >= DECKT_AB else 0)


def abstand(bild, richtung: str, skala: float = 1) -> float | None:
    """Zeilen zwischen Sohle und Gesäß (in Pixeln des Bilds), None bei leerem Bild.

    Von der Seite vom Rücken bis zur ersten Spalte, die auf der Sohle steht, der kleinste Abstand im
    üblichen Bereich; sonst ABSTAND_VORGABE. ``skala``: Maßstab eines verkleinerten Bilds (Vorschau).
    Beispiel: Mutter, Blick rechts → 5.
    """
    maske = _maske(bild)
    rand = maske.getbbox()
    if rand is None:
        return None
    if richtung not in BILDER:
        return ABSTAND_VORGABE * skala
    x0, y0, x1, y1 = rand
    pixel = maske.load()
    passend = []
    for x in range(x0, x1) if richtung == "rechts" else range(x1 - 1, x0 - 1, -1):
        frei = next((y1 - 1 - y for y in range(y1 - 1, y0 - 1, -1) if pixel[x, y]), y1 - y0)
        if frei == 0:
            break
        if KLEINSTER_ABSTAND * skala <= frei <= GROESSTER_ABSTAND * skala:
            passend.append(frei)
    return min(passend, default=ABSTAND_VORGABE * skala)


def miss(privat: Path) -> dict[str, dict[str, int]]:
    """Misst alle Sitzbilder unter spiel/figuren-neu/*/zustaende/sitzstuhl."""
    from PIL import Image

    werte = {}
    for ordner in sorted((privat / "spiel" / "figuren-neu").glob("*/zustaende/sitzstuhl/rotations")):
        eintrag = {}
        for richtung, datei in BILDER.items():
            if (ordner / f"{datei}.png").exists():
                eintrag[richtung] = abstand(Image.open(ordner / f"{datei}.png"), richtung)
        if (ordner / "north.png").exists():
            _, oben, _, unten = _maske(Image.open(ordner / "north.png")).getbbox()
            eintrag["hoehe"] = unten - oben
        werte[ordner.parents[2].name] = eintrag
    return werte


def lade() -> dict[str, dict[str, int]]:
    """Gemessene Werte je Figurenbild. Beispiel: „mutter“ → {"links": 5, "rechts": 5, "hoehe": 28}."""
    return json.loads(DATEI.read_text(encoding="utf-8"))


def schreibe(werte: dict) -> None:
    """Eine Zeile je Figur, damit Änderungen lesbar bleiben."""
    zeilen = [f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in werte.items()]
    DATEI.write_text("{\n" + ",\n".join(zeilen) + "\n}\n", encoding="utf-8")


def main(argv: list[str] | None = None) -> int:
    """Misst mit --messen neu und nennt die Zahl der Figuren."""
    parser = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    parser.add_argument("--messen", type=Path, metavar="PRIVAT")
    args = parser.parse_args(argv)
    if args.messen:
        schreibe(miss(args.messen))
    print(f"{len(lade())} Sitzbilder gemessen")
    return 0


if __name__ == "__main__":
    sys.exit(main())
