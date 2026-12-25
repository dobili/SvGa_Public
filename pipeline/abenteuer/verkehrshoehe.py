"""Fahrzeughöhe gegen Spurabstand (Befund an der Raststätte, 25.12.2026: Der Bus auf der vorderen Spur
verdeckte die Autos auf der hinteren).

Warum: Ein Stadtbus ist von der Seite 33 Pixel hoch, ein Fernbus 45. Die Spuren einer Straße liegen aber oft
nur 24 Pixel auseinander (die App rückt jedes Fahrzeug in die Mitte seiner Spur, fahrbahn.ts). Fährt der Bus
auf der vorderen (unteren) Spur, deckt sein Dach die Fahrzeuge dahinter zu. Busse fahren deshalb nur auf der
hinteren Spur, ohne Gegenspur.

Rechnung: Jede waagrechte Strecke einer Route und ihre Gegenspur (Feld ``gegen``, wie gegenspur in
app/src/abenteuer/oberwelt/verkehrsroute.ts) ist eine Spur mit einer Höhe y. Für je zwei Spuren, die sich in
x überschneiden, gilt: sichtbare Höhe des vorderen Busses minus Abstand der Spuren höchstens SPIELRAUM
Pixel. Auf einer gemeinsamen Fahrbahn ist der Abstand ihre halbe Breite, sonst die Felder dazwischen. Größe
der Fahrzeuge wie verkehrsbreite.py. Eine Route ohne Gegenspur zählt nicht gegen sich selbst (ein einzelner
Bus, der wendet). Nur Busse sind Befunde; Pkw, Pickup und Wohnmobil fahren in echter Größe (Wahl des Autors
19.12.2026). Ausnahmen mit Grund in GEPRUEFT. Nur mit ``SVGA_PRIVAT`` (Bögen im privaten Paket); ohne Paket
keine Befunde.

Aufruf: ``python -m pipeline.abenteuer.verkehrshoehe``
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path

from pipeline.abenteuer.kartenfahrbahn import fahrbahnen
from pipeline.abenteuer.verkehrsbreite import (
    KACHEL,
    SICHTBAR_AB,
    SZENEN,
    VORGABE,
    _breite,
    _fahrbahn_bei,
    boegen,
    gezeigte_dichte,
    spur_der_route,
)

BUSSE = ("bus", "fernbus")
# So viele Pixel darf ein Bus über die Räder des Fahrzeugs dahinter ragen.
SPIELRAUM = 4
SPALTE_OSTEN = 2  # Spalte „O“ im Fahrzeugbogen (N, NO, O, …)
# (Szene ohne Fassung, Route) → Grund
GEPRUEFT: dict[tuple[str, str], str] = {
    (
        "weg-ironwood-silicon-raststaette",
        "fernbus",
    ): "Ankunft aus Ironwood (orte.json, Auslöser start): Der Bus setzt erst 17 Felder vor dem Halt ein "
    "(einfahrt.ts), auf der Schnellstraße links der Schranke fährt er nie",
    (
        "weg-desert-summit-bergstrasse",
        "serpentineBus",
    ): "Serpentine: Jede Kehre tauscht vorn und hinten, der Bus liegt "
    "immer auf der Hälfte der Strecken vorn (9 Pixel)",
}

Spur = tuple[float, float, float, str]  # y, x von, x bis, Name der Route


def spuren(route: dict) -> list[Spur]:
    """Waagrechte Spuren einer Route samt Gegenspur.

    Beispiel: [[-4, 25], [75, 25]] mit gegen 2 → y 25 und y 23.
    Fährt die Route nach Westen, liegt die Gegenspur vorn (y + gegen).
    """
    punkte = [(float(p[0]), float(p[1])) for p in route.get("route", [])]
    gegen = route.get("gegen") or 0
    weite = 1 if gegen is True else float(gegen)
    erg: list[Spur] = []
    for (ax, ay), (bx, by) in zip(punkte, punkte[1:], strict=False):
        if ay != by or ax == bx:
            continue
        von, bis, name = min(ax, bx), max(ax, bx), route.get("name", "?")
        erg.append((ay, von, bis, name))
        if weite:
            erg.append((ay - weite if bx > ax else ay + weite, von, bis, name))
    return erg


def hoehen(ordner: Path) -> dict[str, float]:
    """Name → sichtbare Höhe des Bogens von der Seite (Bildpunkte, Fahrt nach Osten)."""
    from PIL import Image

    erg = {}
    for angabe in sorted(ordner.glob("*/*.json")):
        zelle = json.loads(angabe.read_text(encoding="utf-8"))["zelle"]
        with Image.open(angabe.with_suffix(".png")) as bild:
            links = SPALTE_OSTEN * zelle
            alpha = bild.convert("RGBA").crop((links, 0, links + zelle, zelle)).getchannel("A")
        rahmen = alpha.point(lambda a: 255 if a >= SICHTBAR_AB else 0).getbbox()
        erg[angabe.stem] = float(rahmen[3] - rahmen[1]) if rahmen else 0.0
    return erg


def hoehe_der_route(szene: dict, route: dict, masse: dict, hoch: dict[str, float]) -> float:
    """Höhe des höchsten Fahrzeugs der Route in Spielpixeln, so groß, wie die App es zeichnet."""
    spur = spur_der_route(szene, route)
    if spur is None or route.get("art") == "zug":
        return 0.0
    teile = route.get("bilder") or VORGABE.get(route.get("art", "auto"), [])
    werte = [
        hoch[t] / gezeigte_dichte(masse[t][0], masse[t][1], spur, masse[t][2], t)
        for t in teile
        if t in masse and t in hoch
    ]
    return max(werte, default=0.0)


def abstand(liste: list[dict], vorn: Spur, hinten: Spur) -> float:
    """Abstand zweier Spuren in Pixeln, wie die App sie zeichnet.

    Beispiel: y 25 und y 23 auf einer drei Felder breiten Straße → 24, nicht 32.
    """
    x = (max(vorn[1], hinten[1]) + min(vorn[2], hinten[2])) / 2
    a, b = (_fahrbahn_bei(liste, x, s[0], True, False) for s in (vorn, hinten))
    return _breite(a) / 2 if a and a is b else (vorn[0] - hinten[0]) * KACHEL


def pruefe_szene(szene: dict, name: str, hoehe) -> list[str]:
    """Befunde einer Szene; ``hoehe`` liefert zu einer Route die Höhe ihres höchsten Fahrzeugs."""
    routen = [r for r in szene.get("verkehr", []) if r.get("art") != "zug"]
    alle_spuren = [s for r in routen for s in spuren(r)]
    liste = fahrbahnen(szene, szene.get("raster", []))
    befunde = []
    for route in routen:
        if route.get("art") not in BUSSE or any(
            name.startswith(s) and route.get("name") == r for s, r in GEPRUEFT
        ):
            continue
        hoch = hoehe(route)
        for vorn in spuren(route):
            y, von, bis, _ = vorn
            allein = None if route.get("gegen") else route.get("name", "?")
            dahinter = [
                s for s in alle_spuren if s[3] != allein and s[0] < y and min(bis, s[2]) > max(von, s[1])
            ]
            if not dahinter:
                continue
            nah = max(dahinter)
            ueber = hoch - abstand(liste, vorn, nah)
            if ueber > SPIELRAUM:
                befunde.append(
                    f"{name} {route.get('name')}: y {y:g} deckt {nah[3]} (y {nah[0]:g}) {ueber:.0f} px zu"
                )
    return befunde


def alle(ordner: Path = SZENEN) -> list[str]:
    """Befunde aller Szenen mit Verkehr; ohne SVGA_PRIVAT leer."""
    wurzel = os.environ.get("SVGA_PRIVAT")
    fahrzeuge = Path(wurzel) / "spiel" / "fahrzeuge" if wurzel else None
    if fahrzeuge is None or not fahrzeuge.is_dir():
        return []
    masse, hoch = boegen(fahrzeuge), hoehen(fahrzeuge)
    befunde = []
    for datei in sorted(ordner.glob("*.json")):
        szene = json.loads(datei.read_text(encoding="utf-8"))
        if szene.get("verkehr"):
            befunde += pruefe_szene(szene, datei.stem, lambda r, s=szene: hoehe_der_route(s, r, masse, hoch))
    return befunde


def main() -> int:
    """Druckt die Befunde; Rückgabe 1 bei Befunden."""
    befunde = alle()
    print("\n".join(befunde + [f"{len(befunde)} Befunde"]))
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
