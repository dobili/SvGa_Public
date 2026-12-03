"""Aufrechte Gegenstände sperren ihren Fuß: Kein Fahrrad, keine Bank, kein Schild ist durchlaufbar.

Warum (Wunsch des Autors, 3.12.2026): „Z-Ebene und Kollision der Einzelassets noch einmal prüfen? So
kann man derzeit noch durch das Fahrrad auf der Straße durchlaufen.“ ``katalogeinstellung.py`` prüft
nur neue Katalogeinträge; der Altbestand (``katalog_korrekturen/altbestand.json``) und die
Übersteuerungen in den Szenen (``kollision`` am Eintrag, Freigaben des Kollisionspinsels, eigene
Masken) blieben ungeprüft. Diese Prüfung schaut auf die fertige Karte, wie die App sie sperrt.

Regel: Ein Bild der Arten ``AUFRECHT`` (Fahrzeuge, Fahrräder, Tonnen, Bänke, Tische, Schilder,
Laternen, Kisten, Fässer, Automaten, Schränke …), das mit ``feld`` am Boden steht (nicht ``auf``,
``an_wand``, ``vorn``), muss im unteren Teil seiner deckenden Pixel (deckrahmen.py: die untere
Hälfte, höchstens ``FUSS`` Pixel, über die ganze Breite) mindestens eine gesperrte Zelle haben,
sonst läuft der Held durch es hindurch. Ein freier unterster Streifen (Tischbeine, Räder, vor denen
der Held steht) und ein Durchgang zwischen zwei gesperrten Pfosten (Ortsschild über dem Weg) sind
gewollt und zählen nicht. Ausgenommen sind Bilder mit ``begehbar_grund`` im Katalog (Klapphocker zum
Sitzen, Autos unter der Glasbrücke) oder in der Bodenebene; eine Stelle, die so gewollt ist, steht mit
Grund in ``GEPRUEFT``.

Aufruf: ``python -m pipeline.abenteuer.aufrecht [--alle]``. Dauertest mit Obergrenze, die nur sinkt
(pipeline/tests/test_abenteuer_aufrecht.py).
"""

import argparse
import json
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.deckrahmen import rahmen_von
from pipeline.abenteuer.kartenbau import platziere, raster
from pipeline.abenteuer.kollisionfein import sperrzellen, zellen_im_rechteck
from pipeline.abenteuer.moebelliste import lade_moebel

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
# Arten, die aufrecht im Weg stehen (Katalogfeld ``art``).
AUFRECHT = {
    "fahrzeug", "fahrrad", "mulleimer", "bank", "tisch", "schreibtisch", "schild", "laterne",
    "strassenmoebel", "kiste", "behaelter", "automat", "briefkasten", "karren", "mast", "saeule",
    "absperrung", "haltestelle", "kiosk", "trog", "denkmal", "brunnen", "stehlampe", "signal",
    "schrank", "regal", "buecherregal", "vitrine", "theke", "tresen", "kommode", "sofa", "sessel",
    "herd", "kuehlschrank", "waschmaschine", "spind", "ofen", "kamin", "tafel", "pinnwand",
}  # fmt: skip
FUSS = 16  # höchstens so viele Pixel über der Unterkante der deckenden Pixel zählen als Fuß
# (Szenenanfang, Möbel) → Grund. Nur mit Grund und nach Ansicht am Bild (Regel 7a).
GEPRUEFT: dict[tuple[str, str], str] = {}


@dataclass
class Befund:
    """Ein aufrechter Gegenstand, durch den der Held läuft."""

    szene: str
    moebel: str
    feld: object
    grund: str

    def zeile(self) -> str:
        return f"{self.szene}: {self.moebel} {self.feld} durchlaufbar ({self.grund})"


def fusszellen(stueck: dict, angabe: dict, rahmen: tuple) -> set:
    """Zellen des Fußbereichs: untere Hälfte der deckenden Fläche (höchstens ``FUSS`` Pixel), ganze Breite.

    Beispiel: Fahrrad 32 × 32, deckend (2, 8, 30, 30) auf (64, 64) → Zellen aus x 66 bis 94, y 83 bis 94.
    """
    links, oben, rechts, unten = rahmen
    sx, sy = stueck["breite"] / angabe["breite"], stueck["hoehe"] / angabe["hoehe"]
    x0, x1 = stueck["x"] + links * sx, stueck["x"] + rechts * sx
    y0, y1 = stueck["y"] + oben * sy, stueck["y"] + unten * sy
    hoehe = max(1, round(min(FUSS, (y1 - y0) / 2)))
    return zellen_im_rechteck(round(x0), round(y1 - hoehe), max(1, round(x1 - x0)), hoehe)


def grund_ohne_sperre(eintrag: dict, angabe: dict, stueck: dict) -> str:
    """Warum das Stück nicht sperrt: Übersteuerung in der Szene, Katalog oder Freigabe."""
    if eintrag.get("kollision") is False:
        return "kollision: false in der Szene"
    if not angabe.get("kollision"):
        return "ohne Kollision im Katalog"
    if not stueck.get("kollision"):
        return "ohne Kollision an der Stelle"
    return "Sperre nicht am Fuß (Maske oder Freigabe)"


def zu_pruefen(eintrag: dict, angabe: dict | None) -> bool:
    """Steht ein aufrechtes Bild am Boden, ohne gewollte Begehbarkeit?"""
    if not angabe or angabe.get("art") not in AUFRECHT or "begehbar_grund" in angabe:
        return False
    if angabe.get("ebene") == "boden" or eintrag.get("ebene_boden"):
        return False
    return "feld" in eintrag and not any(eintrag.get(k) for k in ("auf", "an_wand", "vorn"))


def pruefe_szene(name: str, szene: dict, katalog: dict, rahmen: dict) -> list[Befund]:
    """Die Befunde einer Szene."""
    objekte = szene.get("objekte", [])
    if not any(zu_pruefen(e, katalog.get(e.get("moebel", ""))) for e in objekte):
        return []
    gesetzt, _ = platziere(szene, katalog)
    gesperrt = sperrzellen(raster(szene), gesetzt, szene)
    nach_id = {s["id"]: s for s in gesetzt}
    befunde = []
    for nummer, eintrag in enumerate(objekte):
        angabe = katalog.get(eintrag.get("moebel", ""))
        stueck = nach_id.get(eintrag.get("id", f"{eintrag.get('moebel')}@{nummer}"))
        if stueck is None or not zu_pruefen(eintrag, angabe):
            continue
        fuss = fusszellen(stueck, angabe, rahmen_von(stueck["name"], angabe, rahmen))
        geprueft = any(name.startswith(s) and stueck["name"] == m for s, m in GEPRUEFT)
        if not fuss & gesperrt and not geprueft:
            befunde.append(
                Befund(name, stueck["name"], eintrag["feld"], grund_ohne_sperre(eintrag, angabe, stueck))
            )
    return befunde


def pruefe() -> list[Befund]:
    """Alle Befunde über alle Grundszenen (ohne Varianten und Archiv)."""
    katalog, rahmen = lade_moebel(), lade_rahmen()
    befunde: list[Befund] = []
    for pfad in sorted(SZENEN.glob("*.json")):
        befunde += pruefe_szene(pfad.stem, json.loads(pfad.read_text(encoding="utf-8")), katalog, rahmen)
    return befunde


def main() -> int:
    """Befunde drucken (``--alle``: ohne Kürzung)."""
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("--alle", action="store_true", help="alle Befunde drucken")
    args = teile.parse_args()
    befunde = pruefe()
    for b in befunde if args.alle else befunde[:60]:
        print(b.zeile())
    print(f"{len(befunde)} Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
