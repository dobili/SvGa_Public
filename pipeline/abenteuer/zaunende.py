"""Zaunenden: Ein Zaun hört nie offen im Gelände auf und sitzt am Pfosten seines Tors.

Warum (Befund des Autors, 27.12.2026, Viehgatter an der Bergstraße): Der Weidezaun endete vier Felder
vor der Felswand und ein Feld vor dem Kartenrand; der Held ging einfach außen herum. Der Torpfosten
stand sieben Pixel neben der Zaunlinie. ``zusammenhang.pruefe_zaeune`` prüft nur Lücken in
waagrechten Reihen, senkrechte Zäune und offene Enden sah niemand.

Regel (Außenkarten): An jedem Ende eines Zaunstücks (senkrecht oben und unten, waagrecht links und
rechts) schließt etwas an: der Kartenrand, eine gesperrte Kachel (Fels, Wald, Wasser), ein anderes
Zaunstück, Tor oder ein Möbel mit Kollision (Haus, Mauer, Baum), höchstens ``NAH`` Pixel entfernt.
Endstücke (``ENDSTUECK`` in zusammenhang.py: Ende, Ecke, Pfosten, Tor …) dürfen waagrecht frei enden.
Torflügel mit eigenem Pfosten (``PFOSTEN``) stehen auf der Linie des Zauns, höchstens ``VERSATZ``
Pixel daneben. Gewollte offene Enden (alte Weide, Zierzaun) stehen mit Grund in ``GEPRUEFT``.

Aufruf: ``python -m pipeline.abenteuer.zaunende``. Dauertest „0 Befunde“.
"""

import json
import re
import sys
from pathlib import Path

from pipeline.abenteuer.kartenbau import WAND, WASSER, K, platziere, raster
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.zusammenhang import ENDSTUECK

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
SENKRECHT = re.compile(r"Seite(?!ntuer)|Senkrecht|M[LR]$|Middle(Left|Right)|Weidezaun")
ECKE = re.compile(r"[OU][LR]$")  # Eckstücke der LimeZu-Zäune (…ZaunOL, …ZaunUR) tragen einen Pfosten
KEIN_ZAUN = re.compile(r"Planke|Absperrbock|Anbindebalken|Mauer|Gel|Reling|gelaender|Tor|Gatter")
NAH = 4  # so viele Pixel dürfen zwischen Ende und Anschluss liegen
VERSATZ = 2
# Torflügel → Pfosten im Bild (links, rechts) in Pixeln.
PFOSTEN = {"cr7GatterFluegelAuf": (10, 22)}
# (Szenenanfang, Möbel, Feld) → Grund.
_HOF = "Zaun am Rand des Hofplatzes: beginnt mit dem Pflaster, dazwischen die Einfahrt (Reihen 22, 23)"
GEPRUEFT: dict[tuple[str, str, tuple[int, int]], str] = {
    ("weg-riverton-ironwood-1", "wr14ZaunSenkrecht", (15, 17)): _HOF,
    ("weg-riverton-ironwood-1", "wr14ZaunSenkrecht", (15, 21)): _HOF,
    ("weg-riverton-ironwood-1", "wr14ZaunSenkrecht", (15, 24)): _HOF,
    ("weg-riverton-ironwood-1", "wr14ZaunSenkrecht", (9, 116)): "Eingang des Gartens am Erdweg (8, 117)",
}
# Noch offen (Vorschlag an den Hauptchat, 27.12.2026); die Liste wird nur kürzer.
_FREI = "Tor quer über der Straße ohne Zaun links und rechts, der Held geht außen herum"
_BAU = "Bauzaun am Deich endet frei in der Wiese"
OFFEN: dict[tuple[str, str, tuple[int, int]], str] = {
    ("crossroads-aussen", "cr7ViehgatterQuer", (58, 22)): _FREI,
    ("crossroads-aussen-gatter-offen", "cr7GatterFluegelAuf", (58, 22)): _FREI,
    ("crossroads-aussen-gatter-offen", "cr7GatterFluegelAuf", (58, 25)): _FREI,
    ("weg-silicon-delacroix-deich", "sd6Bauzaun", (184, 20)): _BAU,
    ("weg-silicon-delacroix-deich", "sd6Bauzaun", (214, 20)): _BAU,
}

Rechteck = tuple[float, float, float, float]


def endflaechen(s: dict) -> dict[str, Rechteck]:
    """Streifen vor den Enden eines Stücks (x0, y0, x1, y1), je Richtung.

    Beispiel: Weidezaun auf (544, 2016), 16 × 32 → unten: (544, 2048, 560, 2052).
    """
    x0, y0, x1, y1 = s["x"], s["y"], s["x"] + s["breite"], s["y"] + s["hoehe"]
    if SENKRECHT.search(s["name"]):
        return {"oben": (x0, y0 - NAH, x1, y0), "unten": (x0, y1, x1, y1 + NAH)}
    if ENDSTUECK.search(s["name"]) or ECKE.search(s["name"]):
        return {}
    return {"links": (x0 - NAH, y0, x0, y1), "rechts": (x1, y0, x1 + NAH, y1)}


def beruehrt(f: Rechteck, s: dict) -> bool:
    """Überlappt der Streifen das Bildrechteck eines Stücks?"""
    return f[0] < s["x"] + s["breite"] and f[2] > s["x"] and f[1] < s["y"] + s["hoehe"] and f[3] > s["y"]


def gesperrt(f: Rechteck, zeilen: list[str]) -> bool:
    """Liegt der Streifen außerhalb der Karte oder auf Fels, Wald oder Wasser?"""
    x, y = int((f[0] + f[2]) / 2 // K), int((f[1] + f[3]) / 2 // K)
    return not (0 <= y < len(zeilen) and 0 <= x < len(zeilen[y])) or zeilen[y][x] in (WAND, WASSER)


def pruefe_szene(name: str, szene: dict, katalog: dict) -> list[str]:
    """Offene Zaunenden und versetzte Torpfosten einer Außenkarte."""
    if szene.get("art") != "aussen":
        return []
    zeilen, befunde = raster(szene), []
    gesetzt, _ = platziere(szene, katalog)
    zaun = [s for s in gesetzt if katalog[s["name"]].get("art") == "zaun"]
    fest = [s for s in gesetzt if s.get("kollision") or s in zaun]
    for s in zaun:
        feld = (s["x"] // K, s["y"] // K)
        if any(name.startswith(a) and s["name"] == m and feld == f for a, m, f in (*GEPRUEFT, *OFFEN)):
            continue
        if s["name"] in PFOSTEN:
            befunde += torpfosten(s, zaun)
        if KEIN_ZAUN.search(s["name"]) or ist_ecke(s, zaun):
            continue
        for richtung, streifen in endflaechen(s).items():
            if not gesperrt(streifen, zeilen) and not any(beruehrt(streifen, t) for t in fest if t is not s):
                befunde.append(f"{s['name']} auf {feld} endet {richtung} offen")
    return befunde


def torpfosten(tor: dict, zaun: list[dict]) -> list[str]:
    """Steht der Pfosten eines Torflügels auf der Linie des senkrechten Zauns daneben?"""
    links, rechts = PFOSTEN[tor["name"]]
    mitte = tor["x"] + (links + rechts) / 2
    nahe = [z for z in zaun if SENKRECHT.search(z["name"]) and beruehrt(rand(tor), z)]
    weit = [abs(z["x"] + z["breite"] / 2 - mitte) for z in nahe]
    if nahe and min(weit) <= VERSATZ:
        return []
    feld = (tor["x"] // K, tor["y"] // K)
    return [f"{tor['name']} auf {feld} steht neben der Zaunlinie ({min(weit, default=None)} px)"]


def ist_ecke(s: dict, zaun: list[dict]) -> bool:
    """Schließt am Stück selbst ein quer laufendes Zaunstück an? Dann ist sein Ende eine Ecke.

    Beispiel: letzte Latte ccZaun (15, 146) über wr14ZaunSenkrecht (15, 147) → True.
    """
    laengs = bool(SENKRECHT.search(s["name"]))
    return any(
        bool(SENKRECHT.search(t["name"])) != laengs and beruehrt(rand(s), t) for t in zaun if t is not s
    )


def rand(s: dict) -> Rechteck:
    """Das Bildrechteck, ringsum um ``NAH`` erweitert."""
    return s["x"] - NAH, s["y"] - NAH, s["x"] + s["breite"] + NAH, s["y"] + s["hoehe"] + NAH


def pruefe() -> list[str]:
    """Alle Befunde, je Zeile „Szene: Befund“."""
    katalog, befunde = lade_moebel(), []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        befunde += [f"{pfad.stem}: {b}" for b in pruefe_szene(pfad.stem, szene, katalog)]
    return befunde


def main() -> int:
    """Befunde drucken."""
    befunde = pruefe()
    print("\n".join(befunde))
    print(f"{len(befunde)} Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
