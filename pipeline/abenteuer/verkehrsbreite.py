"""Fahrzeugbreite gegen Spurbreite (Befund des Autors 12.12.2026 abends: „Zu breite Autos und Busse
für die Spur“, Bus auf der Wüstenstraße über der Randlinie im Sand).

Rechnet wie die App (app/src/abenteuer/oberwelt/fahrzeugpassung.ts): Spurbreite ist die halbe
Straßenbreite der schmalsten gemessenen Fahrbahn der Szene (kartenfahrbahn.py), die Breite eines
Bogens von oben die deckenden Pixel im Rahmen 0 (Richtung N). Die App erhöht die Dichte eines Bogens,
bis er mit RAND Pixeln Luft in die Spur passt; Züge bleiben (das Gleis gibt die Lage vor).

Befund „zu_breit“: Ein Fahrzeug passt auch so nicht (Spur schmaler als RAND, Bogen ohne Breite).
Hinweis „verkleinert“ (``--hinweise``): Die App muss den Bogen beim Laden verkleinern; schöner sind
Bögen, die von sich aus passen (S3), weil die App dabei Bildpunkte weglässt.
Nur mit ``SVGA_PRIVAT`` (Bögen im privaten Paket); ohne Paket keine Befunde.

Aufruf: ``python -m pipeline.abenteuer.verkehrsbreite [--hinweise]``
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path

from pipeline.abenteuer.kartenfahrbahn import fahrbahnen

WURZEL = Path(__file__).resolve().parents[2]
SZENEN = WURZEL / "inhalte" / "abenteuer" / "szenen"
RAND = 2  # wie fahrzeugpassung.ts
# Vorgabebilder je Art, wie VORGABEBILDER in app/src/abenteuer/oberwelt/fahrzeugbogen.ts
VORGABE = {
    "auto": ["pkw_blue", "pkw_green", "pkw_green_2", "pkw_grey", "pkw_orange", "pkw_red"],
    "bus": [f"bus_{i}" for i in range(1, 7)],
    "fernbus": ["fernbus"],
}
SICHTBAR_AB = 40  # Deckkraft wie sitzumriss.ts


def spurbreite(szene: dict) -> float | None:
    """Halbe Breite der schmalsten gemessenen Fahrbahn in Spielpixeln, oder None ohne Fahrbahn."""
    breiten = [
        (f["unten"] - f["oben"]) if f["a"] == "w" else (f["rechts"] - f["links"])
        for f in fahrbahnen(szene, szene.get("raster", []))
    ]
    gueltig = [b / 2 for b in breiten if b > 0]
    return min(gueltig) if gueltig else None


def boegen(ordner: Path) -> dict[str, tuple[float, float]]:
    """Name → (Breite von oben in Bildpunkten, Dichte) aller Straßenbögen (ohne Züge)."""
    from PIL import Image

    erg = {}
    for angabe in sorted(ordner.glob("*/*.json")):
        daten = json.loads(angabe.read_text(encoding="utf-8"))
        if daten.get("gleismitte"):
            continue
        zelle = daten["zelle"]
        with Image.open(angabe.with_suffix(".png")) as bild:
            alpha = bild.convert("RGBA").crop((0, 0, zelle, zelle)).getchannel("A")
            rahmen = alpha.point(lambda a: 255 if a >= SICHTBAR_AB else 0).getbbox()
        erg[angabe.stem] = ((rahmen[2] - rahmen[0]) if rahmen else 0.0, float(daten.get("dichte", 1)))
    return erg


def angezeigte_breite(breite: float, dichte: float, spur: float) -> float:
    """Breite, mit der die App den Bogen zeichnet (fahrzeugpassung.ts, passendeDichte)."""
    platz = spur - RAND
    if platz <= 0 or breite <= 0:
        return breite / dichte
    return breite / max(dichte, breite / platz)


def pruefe_szene(szene: dict, name: str, bogenmasse: dict) -> tuple[list[str], list[str]]:
    """Befunde und Hinweise der Routen einer Szene."""
    befunde, hinweise = [], []
    spur = spurbreite(szene)
    for route in szene.get("verkehr", []):
        if route.get("art") == "zug" or spur is None:
            continue
        teile = [
            t for b in route.get("bilder") or VORGABE.get(route.get("art", "auto"), []) for t in b.split("+")
        ]
        for teil in teile:
            if teil not in bogenmasse:
                continue
            breite, dichte = bogenmasse[teil]
            gezeigt = angezeigte_breite(breite, dichte, spur)
            ort = f"{name} {route.get('name', '?')} {teil}"
            if breite <= 0 or gezeigt > spur - RAND + 1e-6:
                befunde.append(f"{ort}: zu_breit, {gezeigt:.1f} px in einer Spur von {spur:.0f} px")
            elif breite / dichte > spur - RAND:
                hinweise.append(
                    f"{ort}: verkleinert von {breite / dichte:.0f} auf {gezeigt:.1f} px (Spur {spur:.0f})"
                )
    return befunde, hinweise


def alle(ordner: Path = SZENEN) -> tuple[list[str], list[str]]:
    """Befunde und Hinweise aller Szenen mit Verkehr; ohne SVGA_PRIVAT leer."""
    wurzel = os.environ.get("SVGA_PRIVAT")
    fahrzeuge = Path(wurzel) / "spiel" / "fahrzeuge" if wurzel else None
    if fahrzeuge is None or not fahrzeuge.is_dir():
        return [], []
    masse = boegen(fahrzeuge)
    befunde, hinweise = [], []
    for datei in sorted(ordner.glob("*.json")):
        szene = json.loads(datei.read_text(encoding="utf-8"))
        if szene.get("verkehr"):
            b, h = pruefe_szene(szene, datei.stem, masse)
            befunde += b
            hinweise += h
    return befunde, hinweise


def main(argumente: list[str]) -> int:
    """Druckt Befunde (und mit --hinweise die Verkleinerungen); Rückgabe 1 bei Befunden."""
    befunde, hinweise = alle()
    print("\n".join(befunde) or "0 Befunde")
    if "--hinweise" in argumente:
        print("\n".join(sorted(set(hinweise))) or "keine Verkleinerung")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
