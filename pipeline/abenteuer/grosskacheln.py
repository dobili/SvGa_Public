"""Großkacheln: Karten in Handy-Ausschnitte schneiden, damit Claude jede Stelle in Spielgröße ansieht.

Warum: Die Funde des Autors vom 6.12.2026 (schmaler Bach über dem Wasserfall, Brett auf der Lehne,
fehlende Klippenecke, offene Zaunecken, figurengroßes Finkenschild, Wasser vor der Hüttentür,
verpixelter Schaukelstuhl) sah man in der Vorschau der ganzen Karte nicht, wohl aber im Spiel auf dem
Handy. Darum schneidet dieses Werkzeug jede Karte in Ausschnitte, wie die Kamera sie im Hochformat
zeigt (390 × 844 Bildschirmpixel bei ZOOM 3, also 130 × 281 Kartenpixel, sichtbarkeit_kamera.py und
app/src/abenteuer/oberwelt/kamera.ts), mit Hintergrund, Möbeln und Figuren wie die Vorschau von
kartenbild.py. Je Kachel schreibt es eine JSON-Liste (Karte, Ausschnitt, sichtbare Objekte mit
Katalogname, Art, Bild und Beschreibung, Figuren), damit die Durchsicht in zwei Schritten geht:
erst beschreiben, was zu sehen ist, dann prüfen, was nicht stimmt (Ablauf: docs/spiel/GROSSKACHELN.md).

Eingaben: ``--ort KENNUNG`` (alle Szenen des Orts, ohne varianten/) oder ``--karte DATEI`` (Szene,
mehrfach), ``--ziel ORDNER`` (nur lokal, etwa buch/arbeit/grosskacheln/), ``--doppelt`` (dazu jede
Kachel in doppelter Größe, 780 × 1688), ``--privat`` (Standard: SVGA_PRIVAT).
Ausgabe: je Szene ein Ordner mit ``k01.png`` … und ``k01.json`` …, dazu ``uebersicht.json`` (je Szene
Kacheln, bei Zuständen die Grundkarte und die Kacheln, die von ihr abweichen: ``abweichend``).
Die Bilder enthalten Paketbilder: nie ins öffentliche Repository.
Beispiel: ``python -m pipeline.abenteuer.grosskacheln --ort mapleFalls --ziel buch/arbeit/grosskacheln``
→ Park (44 × 32 Felder = 704 × 512 Pixel): 6 × 2 = 12 Kacheln.
Sonderfälle: Eine Karte, die schmaler oder niedriger als der Ausschnitt ist, ergibt eine Kachel mit
schwarzem Rand (wie das Spiel sie mittig zeigt). Kacheln überlappen, damit die letzte am Rand endet.
"""

from __future__ import annotations

import argparse
import json
import math
import os
from pathlib import Path
from typing import TYPE_CHECKING

if TYPE_CHECKING:  # Pillow nur zum Zeichnen; die Tests der Ausschnitte laufen in CI ohne Pillow
    from PIL import Image

from pipeline.abenteuer.kartenbau import INHALTE, K, platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.sichtbarkeit_kamera import FORMATE, ZOOM
from pipeline.abenteuer.zustaende import bildname

# Ausschnitt in Kartenpixeln: Hochformat 390 × 844 Bildschirmpixel bei ZOOM 3 → 130 × 281.
AUSSCHNITT = (FORMATE["hoch"][0] // ZOOM, FORMATE["hoch"][1] // ZOOM)
# Figuren, Statisten und Tiere ragen über ihr Feld: Kopf etwa 2 Felder darüber.
FIGUR_HOEHE = 2 * K
SCHWARZ = (0, 0, 0, 255)


def lagen(laenge: int, fenster: int) -> list[int]:
    """Linke (obere) Kanten der Kacheln entlang einer Achse, gleichmäßig verteilt, die letzte am Rand.

    Beispiel: 704 Pixel breit, Fenster 130 → 6 Kacheln bei 0, 115, 230, 344, 459, 574.
    Sonderfall: Kürzer als das Fenster → eine Kachel bei 0.
    """
    if laenge <= fenster:
        return [0]
    anzahl = math.ceil(laenge / fenster)
    return [round(i * (laenge - fenster) / (anzahl - 1)) for i in range(anzahl)]


def beschreibungen() -> dict[str, str]:
    """Bildpfad → Beschreibung aus katalog_korrekturen/*.json (von Claude am Bild beschrieben)."""
    aus: dict[str, str] = {}
    for pfad in sorted((INHALTE / "katalog_korrekturen").glob("*.json")):
        daten = json.loads(pfad.read_text(encoding="utf-8"))
        if isinstance(daten, dict):
            for schluessel, wert in daten.items():
                if isinstance(wert, dict) and wert.get("beschreibung"):
                    aus.setdefault(schluessel, wert["beschreibung"])
    return aus


def _schneidet(rahmen: tuple[int, int, int, int], ausschnitt: tuple[int, int, int, int]) -> bool:
    """Ob zwei Rechtecke (x, y, Breite, Höhe) sich überdecken."""
    x, y, b, h = rahmen
    ax, ay, ab, ah = ausschnitt
    return x < ax + ab and ax < x + b and y < ay + ah and ay < y + h


def objekte_im_ausschnitt(gesetzt: list[dict], moebel: dict, texte: dict, ausschnitt: tuple) -> list[dict]:
    """Die Möbel und Bauteile, die im Ausschnitt (Kartenpixel) zu sehen sind, mit Katalogangaben.

    ``feld`` ist die Fußkachel (unterste Reihe des Bildes), ``rahmen`` das Bild in Kartenpixeln.
    """
    aus = []
    for s in gesetzt:
        rahmen = (s["x"], s["y"], s["breite"], s["hoehe"])
        if not _schneidet(rahmen, ausschnitt):
            continue
        angabe = moebel.get(s["name"], {})
        quelle = angabe.get("quelle", "")
        eintrag = {"name": s["name"], "art": angabe.get("art", ""), "quelle": quelle}
        eintrag |= {"feld": [s["x"] // K, (s["y"] + s["hoehe"] - 1) // K], "rahmen": list(rahmen)}
        if texte.get(quelle) or angabe.get("hinweis"):
            eintrag["beschreibung"] = texte.get(quelle) or angabe["hinweis"]
        aus.append(eintrag)
    return aus


def figuren_im_ausschnitt(szene: dict, ausschnitt: tuple) -> list[dict]:
    """Feste Figuren (``figuren``), Statisten und Tiere (``belebung``) im Ausschnitt."""
    aus = []
    for gruppe in ("figuren", "belebung"):
        for f in szene.get(gruppe, []):
            fx, fy = f["feld"]
            if _schneidet((fx * K, (fy + 1) * K - FIGUR_HOEHE, K, FIGUR_HOEHE), ausschnitt):
                eintrag = {"name": f.get("name", ""), "feld": [fx, fy], "art": f.get("typ", gruppe)}
                eintrag |= {k: f[k] for k in ("tun", "sitzt", "blick", "bedingung") if k in f}
                aus.append(eintrag)
    return aus


def vorschaubild(szene: dict, privat: Path, zoom: int) -> Image.Image:
    """Die Vorschau von kartenbild.zeichne (Hintergrund, Möbel, Figuren, Tönung) in ``zoom``-facher
    Größe; ZOOM 3 ist die Spielgröße auf dem Handy."""
    from pipeline.abenteuer import kartenbild  # braucht Pillow, erst beim Zeichnen laden

    alt = kartenbild.VORSCHAU_ZOOM
    kartenbild.VORSCHAU_ZOOM = zoom
    try:
        _, bild, _ = kartenbild.zeichne(szene, privat)
    finally:
        kartenbild.VORSCHAU_ZOOM = alt
    return bild.convert("RGBA")


def kachelbild(bild: Image.Image, ausschnitt: tuple, zoom: int) -> Image.Image:
    """Ein Ausschnitt (Kartenpixel) aus der vergrößerten Vorschau, schwarz aufgefüllt."""
    from PIL import Image

    x, y, b, h = ausschnitt
    kachel = Image.new("RGBA", (AUSSCHNITT[0] * zoom, AUSSCHNITT[1] * zoom), SCHWARZ)
    teil = bild.crop((x * zoom, y * zoom, (x + b) * zoom, (y + h) * zoom))
    kachel.alpha_composite(teil, ((kachel.width - teil.width) // 2, (kachel.height - teil.height) // 2))
    return kachel


def ausschnitte(breite: int, hoehe: int) -> list[tuple[int, int, int, int]]:
    """Alle Ausschnitte (x, y, Breite, Höhe) einer Karte, zeilenweise von oben links."""
    b, h = min(breite, AUSSCHNITT[0]), min(hoehe, AUSSCHNITT[1])
    return [(x, y, b, h) for y in lagen(hoehe, AUSSCHNITT[1]) for x in lagen(breite, AUSSCHNITT[0])]


def schneide_szene(pfad: Path, privat: Path, ziel: Path, doppelt: bool) -> dict:
    """Alle Kacheln einer Szene nach ``ziel/<Szenendatei>/``; gibt den Eintrag der Übersicht zurück."""
    szene = json.loads(pfad.read_text(encoding="utf-8"))
    szene.setdefault("datei", f"szenen/{pfad.name}")
    moebel, texte = lade_moebel(), beschreibungen()
    gesetzt, _ = platziere(szene, moebel)
    breite, hoehe = max(len(z) for z in szene["raster"]) * K, len(szene["raster"]) * K
    bilder = {ZOOM: vorschaubild(szene, privat, ZOOM)}
    if doppelt:
        bilder[2 * ZOOM] = vorschaubild(szene, privat, 2 * ZOOM)
    ordner = ziel / pfad.stem
    ordner.mkdir(parents=True, exist_ok=True)
    kacheln = []
    for nummer, ausschnitt in enumerate(ausschnitte(breite, hoehe), start=1):
        name = f"k{nummer:02d}"
        for zoom, bild in bilder.items():
            endung = "" if zoom == ZOOM else "_x2"
            kachelbild(bild, ausschnitt, zoom).convert("RGB").save(ordner / f"{name}{endung}.png")
        x, y, b, h = ausschnitt
        liste = {
            "karte": szene["karte"],
            "szene": pfad.name,
            "kachel": name,
            "ausschnitt_px": list(ausschnitt),
            "felder": [x // K, y // K, (x + b - 1) // K, (y + h - 1) // K],
            "objekte": objekte_im_ausschnitt(gesetzt, moebel, texte, ausschnitt),
            "figuren": figuren_im_ausschnitt(szene, ausschnitt),
        }
        schreibe_json(ordner / f"{name}.json", liste)
        kacheln.append(name)
    return {
        "szene": pfad.name,
        "karte": bildname(szene)[0],
        "groesse_felder": [breite // K, hoehe // K],
        "kacheln": len(kacheln),
    }


def grundkarten() -> dict[str, str]:
    """Kartenkennung → Dateiname der Grundkarte (orte.json), etwa „mapleFalls.park“ → maple-falls-park."""
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]
    return {k["kennung"]: Path(k["datei"]).stem for o in orte for k in o["karten"]}


def abweichende(ziel: Path, eintrag: dict, grund: str) -> list[str]:
    """Kacheln eines Zustands, die sich von derselben Kachel der Grundkarte unterscheiden.

    Warum: Zustände (Flohmarkt, ausgepackt, Brett weg) gleichen der Grundkarte bis auf wenige Stellen;
    die Durchsicht braucht nur die abweichenden Kacheln (Pilot Maple Falls: 20 von 32).
    Sonderfall: Ohne Kacheln der Grundkarte im Ziel zählen alle Kacheln als abweichend.
    """
    from PIL import Image, ImageChops

    ordner, vorbild = ziel / Path(eintrag["szene"]).stem, ziel / grund
    aus = []
    for bild in sorted(ordner.glob("k??.png")):
        gegen = vorbild / bild.name
        if not gegen.exists() or ImageChops.difference(Image.open(bild), Image.open(gegen)).getbbox():
            aus.append(bild.stem)
    return aus


def schreibe_json(pfad: Path, daten: dict | list) -> None:
    """JSON mit Umlauten, eingerückt (lokale Arbeitsdatei)."""
    pfad.write_text(json.dumps(daten, ensure_ascii=False, indent=1), encoding="utf-8")


def szenen_des_orts(ort: str) -> list[Path]:
    """Die Szenen eines Orts (Kartenkennung beginnt mit ``<ort>.``), ohne varianten/."""
    aus = []
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if szene.get("karte", "").split(".")[0] == ort:
            aus.append(pfad)
    return aus


def main(argv: list[str] | None = None) -> int:
    teiler = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teiler.add_argument("--ort")
    teiler.add_argument("--karte", action="append", default=[])
    teiler.add_argument("--ziel", required=True)
    teiler.add_argument("--doppelt", action="store_true")
    teiler.add_argument("--privat", default=os.environ.get("SVGA_PRIVAT", ""))
    args = teiler.parse_args(argv)
    if not args.privat:
        teiler.error("--privat oder SVGA_PRIVAT fehlt (Bilder liegen im privaten Paket)")
    pfade = [Path(k) if Path(k).exists() else INHALTE / "szenen" / k for k in args.karte]
    pfade += szenen_des_orts(args.ort) if args.ort else []
    ziel, uebersicht = Path(args.ziel), []
    for pfad in pfade:
        uebersicht.append(schneide_szene(pfad, Path(args.privat), ziel, args.doppelt))
        print(f"{pfad.name}: {uebersicht[-1]['kacheln']} Kacheln")
    grund = grundkarten()
    for eintrag, pfad in zip(uebersicht, pfade, strict=True):
        basis = grund.get(json.loads(pfad.read_text(encoding="utf-8")).get("karte", ""))
        if basis and basis != pfad.stem:
            eintrag["grundkarte"], eintrag["abweichend"] = basis, abweichende(ziel, eintrag, basis)
    ziel.mkdir(parents=True, exist_ok=True)
    schreibe_json(ziel / "uebersicht.json", uebersicht)
    print(f"{sum(e['kacheln'] for e in uebersicht)} Kacheln aus {len(uebersicht)} Szenen nach {ziel}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
