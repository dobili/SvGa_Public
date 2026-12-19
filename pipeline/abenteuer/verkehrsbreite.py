"""Fahrzeugbreite gegen Spurbreite (Befund des Autors 12.12.2026 abends: „Zu breite Autos und Busse
für die Spur“, Bus auf der Wüstenstraße über der Randlinie im Sand).

Rechnet wie die App (app/src/abenteuer/oberwelt/fahrzeugpassung.ts): Spurbreite ist seit
19.12.2026 die halbe Straßenbreite der schmalsten gemessenen Fahrbahn, über die die Route fährt
(Stichproben alle halbe Felder; ohne Fahrbahn unter der Route die schmalste der Szene,
kartenfahrbahn.py), nie schmaler als eine normale Straße (24 px; Wunsch des Autors: auf der
Landstraße weichen Autos halb über das Gras aus), die Breite eines Bogens von oben die deckenden
Pixel im Rahmen 0 (Richtung N).
Die App zeichnet jeden Bogen so groß, wie er mit RAND Pixeln Luft in die Spur passt, höchstens in
echter Größe (Befund des Autors 19.12.2026: Fahrzeuge zu klein; Figur draußen gut 20 Kartenpixel
für 1,75 m);
Züge bleiben (das Gleis gibt die Lage vor).

Pkw, Pickup und Wohnmobil fahren in echter Größe, auch wenn sie über die Spur ragen (Wahl des Autors
19.12.2026); für sie gibt es keinen Befund „zu_breit“.

Befund „zu_breit“: Ein Fahrzeug passt auch so nicht (Spur schmaler als RAND, Bogen ohne Breite).
Hinweis (``--hinweise``): je Route und Bild die gezeichnete Länge gegen die echte; kleiner als echt
heißt: Die Spur ist der Engpass (Straße zu schmal für echte Größe).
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
KACHEL = 16
PIXEL_JE_METER = 30.5 * 2 / 3 / 1.75  # wie fahrzeugpassung.ts (Figur draußen mit 2/3 gezeichnet)
ECHTE_LAENGE = (("fernbus", 13), ("bus", 12), ("lastwagen", 9), ("wohnmobil", 7.5), ("pickup", 5.5))
PKW_METER = 4.5
# Fahren in echter Größe, auch über die Spur (Wahl des Autors 19.12.2026, wie spurfrei in fahrzeugpassung.ts).
SPURFREI = ("pkw", "pickup", "wohnmobil", "dots_auto")
STICHPROBE = 0.5
NORMALE_SPUR = 24  # wie fahrzeugpassung.ts: nie schmaler (Landstraße: halb über das Gras)


def spurbreite(szene: dict) -> float | None:
    """Halbe Breite der schmalsten gemessenen Fahrbahn in Spielpixeln, oder None ohne Fahrbahn."""
    breiten = [
        (f["unten"] - f["oben"]) if f["a"] == "w" else (f["rechts"] - f["links"])
        for f in fahrbahnen(szene, szene.get("raster", []))
    ]
    gueltig = [b / 2 for b in breiten if b > 0]
    return min(gueltig) if gueltig else None


def _breite(f: dict) -> float:
    return (f["unten"] - f["oben"]) if f["a"] == "w" else (f["rechts"] - f["links"])


def _fahrbahn_bei(liste: list[dict], x: float, y: float, waagrecht: bool, senkrecht: bool) -> dict | None:
    """Wie fahrbahnBei in fahrbahn.ts: Fahrbahn unter der Lage, passend zur Richtung."""
    mx, my = (x + 0.5) * KACHEL, (y + 0.5) * KACHEL
    for f in liste:
        entlang = x if f["a"] == "w" else y
        if entlang < f["von"] - 0.5 or entlang > f["bis"] + 0.5:
            continue
        if f["a"] == "w" and waagrecht and f["oben"] < my < f["unten"]:
            return f
        if f["a"] == "s" and senkrecht and f["links"] < mx < f["rechts"]:
            return f
    return None


def spur_der_route(szene: dict, route: dict) -> float | None:
    """Schmalste Spur unter der Route (gerade Stücke zwischen den Eckpunkten), sonst die der Szene."""
    liste = fahrbahnen(szene, szene.get("raster", []))
    punkte = [(float(p[0]), float(p[1])) for p in route.get("route", [])]
    breiten = []
    for (ax, ay), (bx, by) in zip(punkte, punkte[1:], strict=False):
        dx, dy = bx - ax, by - ay
        laenge = (dx * dx + dy * dy) ** 0.5
        if laenge == 0:
            continue
        waagrecht, senkrecht = (dx / laenge) ** 2 >= 0.9, (dy / laenge) ** 2 >= 0.9
        schritte = int(laenge / STICHPROBE)
        for i in range(schritte + 1):
            t = i * STICHPROBE / laenge
            f = _fahrbahn_bei(liste, ax + dx * t, ay + dy * t, waagrecht, senkrecht)
            if f and _breite(f) > 0:
                breiten.append(_breite(f) / 2)
    spur = min(breiten) if breiten else spurbreite(szene)
    return None if spur is None else max(spur, NORMALE_SPUR)


def echte_laenge(teil: str) -> float:
    """Echte Länge in Metern nach dem Bildnamen (wie fahrzeugpassung.ts)."""
    return next((m for anfang, m in ECHTE_LAENGE if teil.startswith(anfang)), PKW_METER)


def boegen(ordner: Path) -> dict[str, tuple[float, float, float]]:
    """Name → (Breite von oben, Dichte, Länge nach Osten; Bildpunkte) aller Straßenbögen (ohne Züge)."""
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
        lang = float(daten.get("laenge", {}).get("O") or daten.get("laenge", {}).get("N") or zelle)
        breite = float(rahmen[2] - rahmen[0]) if rahmen else 0.0
        erg[angabe.stem] = (breite, float(daten.get("dichte", 1)), lang)
    return erg


def gezeigte_dichte(breite: float, dichte: float, spur: float, lang: float = 0, teil: str = "") -> float:
    """Dichte, mit der die App den Bogen zeichnet (fahrzeugpassung.ts, passendeDichte)."""
    echt = lang / (echte_laenge(teil) * PIXEL_JE_METER) if lang else 0
    if teil.startswith(SPURFREI) and echt:
        return echt
    platz = spur - RAND
    if platz <= 0 or breite <= 0:
        return dichte
    return max(echt, breite / platz)


def angezeigte_breite(breite: float, dichte: float, spur: float, lang: float = 0, teil: str = "") -> float:
    """Breite, mit der die App den Bogen zeichnet."""
    return breite / gezeigte_dichte(breite, dichte, spur, lang, teil)


def pruefe_szene(szene: dict, name: str, bogenmasse: dict) -> tuple[list[str], list[str]]:
    """Befunde und Hinweise der Routen einer Szene (Spur je Route)."""
    befunde, hinweise = [], []
    for route in szene.get("verkehr", []):
        spur = None if route.get("art") == "zug" else spur_der_route(szene, route)
        if spur is None:
            continue
        teile = [
            t for b in route.get("bilder") or VORGABE.get(route.get("art", "auto"), []) for t in b.split("+")
        ]
        for teil in teile:
            if teil not in bogenmasse:
                continue
            breite, dichte, lang = bogenmasse[teil]
            gezeigt_dichte = gezeigte_dichte(breite, dichte, spur, lang, teil)
            gezeigt = breite / gezeigt_dichte
            ort = f"{name} {route.get('name', '?')} {teil}"
            if breite <= 0 or (gezeigt > spur - RAND + 1e-6 and not teil.startswith(SPURFREI)):
                befunde.append(f"{ort}: zu_breit, {gezeigt:.1f} px in einer Spur von {spur:.0f} px")
                continue
            echt = echte_laenge(teil) * PIXEL_JE_METER
            vorher = lang / max(dichte, breite / max((spurbreite(szene) or spur) - RAND, 1e-6))
            hinweise.append(
                f"{ort}: Spur {spur:.0f}, Länge {lang / gezeigt_dichte:.0f} px "
                f"(vorher {vorher:.0f}, echt {echt:.0f}, {lang / gezeigt_dichte / echt:.0%})"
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
