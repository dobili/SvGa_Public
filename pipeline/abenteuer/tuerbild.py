"""Türbild: Steht über jedem Türauslöser einer Außenkarte eine Tür und kein Fenster?

Befund des Autors (8.12.2026, Foto vom Spiel): Am Bahnhof von Riverton führte der Auslöser
`bahnhofTuer` durch ein großes Sprossenfenster mit grüner Brüstung in die Halle; eine Tür war nicht zu
sehen. Behoben im Bild (werkzeuge/bahnhof_tuer_0812.py, privat). Diese Prüfung sucht weitere Stellen.

Wie: Für jeden Auslöser, der in orte.json als Übergang in einen Innenraum führt, misst sie im
Vorschaubild der Karte (kartenbild.vorschau, mit Möbeln) über den Auslöserfeldern
- den Glasanteil der drei Kacheln darüber (bläulich und hell: Fenster, Glastür, Oberlicht) und
- die Brüstung: Abstand vom untersten Glas bis zur Oberkante des Auslösers in Pixeln.
Ein Fenster hat viel Glas und eine hohe Brüstung (Bahnhof vorher: 0,31 und 28 px); eine Glastür reicht
bis zum Boden (Brüstung bis 18 px). Weil Oberlichter über Holztüren und Stufen vor Türen dieselben Zahlen
geben können, ist ein Treffer nur ein Verdacht: Claude schaut ihn am Bild an und trägt echte Türen mit
Grund in GEPRUEFT ein. Dauertest „0 ungeprüfte Verdachtsfälle“ (mit privatem Paket, SVGA_PRIVAT,
etwa 15 Sekunden; pipeline/tests/test_abenteuer_tuerbild.py).

Aufruf: python -m pipeline.abenteuer.tuerbild [--privat PRIVAT] [--szene NAME …] [--alle]
"""

import argparse
import json
import os
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[2]
SZENEN = WURZEL / "inhalte/abenteuer/szenen"
# Glas: blauer Kanal deutlich über dem roten und hell (Scheiben, Spiegelungen).
BLAU_UEBER_ROT, BLAU_MINDESTENS, HELL_MINDESTENS = 25, 120, 120
# Gemessen über so vielen Kacheln über dem Auslöser; eine Zeile zählt als Glas ab diesem Anteil.
KACHELN_DARUEBER, GLASZEILE = 3, 0.3
# Verdacht: so viel Glas und so hohe Brüstung (Bahnhof vorher 0,31 und 28 px, Glastüren bis 18 px).
GLAS_VERDACHT, BRUESTUNG_VERDACHT = 0.25, 22

# (Szene ohne Fassungszusatz oder ganze Szene, Auslöser) → Grund. Von Claude am Bild geprüft.
GEPRUEFT: dict[tuple[str, str], str] = {
    ("capital-arena-aussen", "halleTuer"): "Glasfront mit Doppeltüren bis zum Vorplatz, Oberlicht darüber",
    (
        "capital-arena-aussen-danach",
        "halleTuer",
    ): "Glasfront mit Doppeltüren bis zum Vorplatz, Oberlicht darüber",
    ("weg-desert-summit-diner", "dinerTuer"): "Diner-Tür mit Glasfeldern, zwei Stufen davor",
    ("weg-desert-summit-diner-neon", "dinerTuer"): "wie weg-desert-summit-diner",
    ("silicon-bay-altstadt", "plattenladenTuer"): "grüne Holztür mit Glasfeld oben, Schaufenster daneben",
    ("crossroads-aussen", "raststaetteTuer"): "Diner-Tür mit Glasfeldern, Stufen davor",
    ("crossroads-aussen-gatter-offen", "raststaetteTuer"): "wie crossroads-aussen",
}


def ist_glas(rgb: tuple[int, int, int]) -> bool:
    """Bläulich und hell, wie Fensterglas. Beispiel: (150, 186, 206) → True; Ziegel (150, 70, 50) → False."""
    r, g, b = rgb[:3]
    return b > r + BLAU_UEBER_ROT and b > BLAU_MINDESTENS and (r + g + b) / 3 > HELL_MINDESTENS


def merkmale(bild, felder: list[tuple[int, int]], k: int) -> tuple[float, int | None]:
    """Glasanteil über den Auslöserfeldern und Brüstung (Pixel vom untersten Glas bis zum Auslöser).

    Eingaben: RGB-Bild der Karte, Auslöserfelder (gleiche Zeile), Kachelgröße im Bild.
    Beispiel: Fenster mit 12 px Brüstung und 16 px Stufe über dem Auslöser → (0,3, 28).
    Sonderfall: kein Glas in den vier Kacheln darüber → Brüstung None.
    """
    px, oben = bild.load(), felder[0][1] * k
    spalten = [xx for x, _ in felder for xx in range(x * k, (x + 1) * k) if 0 <= xx < bild.width]
    if not spalten:
        return 0.0, None
    zeilen = [y for y in range(max(0, oben - KACHELN_DARUEBER * k), min(oben, bild.height))]
    glas = sum(1 for y in zeilen for x in spalten if ist_glas(px[x, y]))
    anteil = glas / max(1, len(zeilen) * len(spalten))
    for y in range(min(oben, bild.height) - 1, max(-1, oben - (KACHELN_DARUEBER + 1) * k), -1):
        if sum(1 for x in spalten if ist_glas(px[x, y])) / len(spalten) > GLASZEILE:
            return anteil, oben - 1 - y
    return anteil, None


def tuerausloeser() -> tuple[dict[str, set[str]], set[str]]:
    """Namen der Auslöser, die in einen Innenraum führen, und die Kennungen der Außenkarten."""
    orte = json.loads((WURZEL / "inhalte/abenteuer/orte.json").read_text(encoding="utf-8"))["orte"]
    innen = {k["kennung"] for o in orte for k in o["karten"] if k.get("innen")}
    aussen = {k["kennung"] for o in orte for k in o["karten"] if not k.get("innen")}
    namen: dict[str, set[str]] = {}
    for ort in orte:
        for a in ort["ausloeser"]:
            ziel = a.get("ziel", {}).get("karte")
            if a.get("art") == "uebergang" and ziel in innen:
                namen.setdefault(a["name"], set()).add(ziel)
    return namen, aussen


def pruefe_szene(pfad: Path, privat: Path, namen: dict, aussen: set) -> list[tuple[str, str, float, int]]:
    """Verdachtsfälle einer Szene: (Szene, Auslöser, Glasanteil, Brüstung)."""
    from pipeline.abenteuer.kartenbau import lade
    from pipeline.abenteuer.kartenbild import hintergrund, vorschau

    szene = lade(pfad)
    if szene.get("karte") not in aussen:
        return []
    gruppen: dict[str, list[tuple[int, int]]] = {}
    for a in szene["ausloeser"]:
        if a["name"] in namen:
            gruppen.setdefault(a["name"], []).append(tuple(a["feld"]))
    if not gruppen:
        return []
    bild = vorschau(szene, privat, hintergrund(szene, privat)).convert("RGB")
    k = bild.width // len(szene["raster"][0])
    funde = []
    for name, felder in gruppen.items():
        anteil, bruestung = merkmale(bild, felder, k)
        if bruestung is not None and anteil >= GLAS_VERDACHT and bruestung >= BRUESTUNG_VERDACHT:
            funde.append((pfad.stem, name, anteil, bruestung))
    return funde


def befunde(privat: Path, nur: list[str] | None = None, alle: bool = False) -> list[str]:
    """Ungeprüfte Verdachtsfälle (mit ``alle`` auch die geprüften) als Textzeilen."""
    namen, aussen = tuerausloeser()
    zeilen = []
    for pfad in sorted(SZENEN.glob("*.json")):
        if nur and pfad.stem not in nur:
            continue
        for szene, name, anteil, bruestung in pruefe_szene(pfad, privat, namen, aussen):
            grund = GEPRUEFT.get((szene, name))
            if grund is None or alle:
                zusatz = f" (geprüft: {grund})" if grund else ""
                zeilen.append(f"{szene} {name}: Glas {anteil:.2f}, Brüstung {bruestung} px{zusatz}")
    return zeilen


def main(argv: list[str] | None = None) -> int:
    teil = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    teil.add_argument("--privat", default=os.environ.get("SVGA_PRIVAT", ""))
    teil.add_argument("--szene", nargs="*")
    teil.add_argument("--alle", action="store_true", help="auch geprüfte Fälle zeigen")
    args = teil.parse_args(argv)
    zeilen = befunde(Path(args.privat), args.szene, args.alle)
    print("\n".join(zeilen) or "0 Verdachtsfälle")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
