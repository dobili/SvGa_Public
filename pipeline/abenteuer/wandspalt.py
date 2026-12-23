"""Spalt hinter aufrechten Möbeln an der Wand (Befunde des Autors 13.12. und 18.12.2026).

Warum: Aufrechte Möbel (Regale, Schränke, Vitrinen, Automaten) sperren nur ihren Fuß; der obere Bildteil
ist die senkrechte Vorderseite, hinter der man gehen kann (Befund B17 vom 18.12.2026: man kam nicht hinter
die freistehenden Regale im Antiquariat). Steht ein solches Möbel aber vor einer Wand, darf zwischen Möbel
und Wand kein Spalt bleiben, in den der Held hineinläuft (Befund vom 13.12.2026, Foto 2: Juno hinter dem
Regal der Hütte in Summit City). Grundsatz des Autors: was begehbar aussieht, ist begehbar; was massiv
ist, sperrt den Fuß.
Regel: Liegt über der Sperre eines aufrechten Möbels im Bild ein offener Streifen (mindestens eine Zelle
hoch, ``BREITE`` Zellen breit), über dem bis ``RAND`` Pixel über der Bildoberkante eine Wand (Raster oder
Szenensperre, ohne Möbel) sperrt, ist das ein Befund, ob der Streifen vom Start erreichbar ist oder nicht
(bis zum 23.12.2026 ließ die App den Fußkörper bei stockenden Bildern durch Streifen von 8 px).
Abhilfe: Maske des Möbels bis zur Wand am Objekt in der Szene (``maske_fein`` mit ``maske_fein_grund``),
im Katalog, oder das Möbel an die Wand rücken. Echte Ausnahmen mit Grund in ``GEPRUEFT``.
Eingaben: Szenen, Katalog. Ausgabe: Befunde (Szene, Möbel, Feld, offene Zellspalten, Beispiel);
bekannte stehen in ``OFFEN``, im Spiel abgelaufene enge in ``GEMESSEN``.
Aufruf: ``python -m pipeline.abenteuer.wandspalt [SZENE …]``
"""

import json
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.durchlass import gesperrte_zellen
from pipeline.abenteuer.kartenbau import INHALTE, platziere
from pipeline.abenteuer.kollisionfein import ZP, stueckzellen
from pipeline.abenteuer.moebelliste import lade_moebel

AUFRECHT = ("regal", "buecherregal", "schrank", "vitrine", "automat", "kuehlschrank")
RAND = 3 * ZP  # so weit über der Bildoberkante zählt eine Wand noch als „dahinter“
BREITE = 3  # Zellspalten: der Fußkörper ist 12 px breit
GEPRUEFT: dict[tuple[str, str], str] = {
    ("summit-city-huette", "cc4RegalC"): "niedriges Regal, obere 12 px des Bilds durchsichtig: "
    "dort steht der Held sichtbar auf dem Boden, nicht im Regal; "
    "Maske am Objekt seit Teil 6 (Verifizierer, 13.12.2026)",
    ("ironwood-museum", "iw9VitrineLeer"): "über der Vitrine ist ein Gang mit Figuren, keine Wand "
    "(am Bild geprüft 23.12.2026)",
}

# Spalte unter ``ENG`` Pixeln Höhe, im Spiel einzeln abgelaufen (23.12.2026): Seit der Behebung in
# app/src/abenteuer/oberwelt/heldlauf.ts kommt der Held dort nicht hinein (koerpertiefe.ts verlangt 12 px).
# Clubraum: Fassungen „pokal“ und „bildschirm“ abgelaufen, die Grundfassung hat dieselben Maße. Regal (2, 2)
# und Kommode der Siedlungshütte liegen in Nischen ohne Zugang. Wird ein Spalt höher, ist er wieder
# ein Befund.
ENG = 12
GEMESSEN: frozenset[tuple[str, str, tuple[int, int]]] = frozenset(
    {
        ("capital-arena-feuerwache", "mf5Kuehlschrank", (7, 2)),
        ("erinnerung-siedlung-huette", "mf4Kommode", (7, 2)),
        ("maple-falls-clubraum", "mfc8RegalNiedrig", (2, 2)),
        ("maple-falls-clubraum", "mfc8RegalNiedrig", (7, 2)),
        ("maple-falls-clubraum", "mfc8RegalNiedrig", (17, 2)),
        ("maple-falls-clubraum-bildschirm", "mfc8RegalNiedrig", (2, 2)),
        ("maple-falls-clubraum-bildschirm", "mfc8RegalNiedrig", (7, 2)),
        ("maple-falls-clubraum-bildschirm", "mfc8RegalNiedrig", (17, 2)),
        ("maple-falls-clubraum-pokal", "mfc8RegalNiedrig", (2, 2)),
        ("maple-falls-clubraum-pokal", "mfc8RegalNiedrig", (7, 2)),
        ("maple-falls-clubraum-pokal", "mfc8RegalNiedrig", (17, 2)),
        ("port-delacroix-musikhaus-neu", "pd6Notenregal", (14, 2)),
        ("port-delacroix-musikhaus-offen", "pd6Notenregal", (14, 2)),
        ("silicon-bay-angelladen", "mf5Kuehlschrank", (1, 2)),
        ("silicon-bay-plattenladen", "sb12Plattenkiste", (1, 2)),
        ("silicon-bay-plattenladen", "sb9Plattenregal", (8, 1)),
        ("silicon-bay-plattenladen", "sb9Plattenregal", (11, 1)),
    }
)

# Spalte, die noch zu beheben sind; die Liste darf nur kürzer werden (Maske am Objekt bis zur Wand oder
# Möbel an die Wand rücken).
OFFEN: frozenset[tuple[str, str, tuple[int, int]]] = frozenset()


@dataclass(frozen=True)
class Befund:
    """Ein Möbel mit Spalt zur Wand: Szene, Name, Feld, offene Zellspalten, Beispiel und Spalthöhe (Pixel)."""

    szene: str
    moebel: str
    feld: tuple[int, int]
    punkte: int
    beispiel: tuple[int, int]
    hoehe: int


def _oberkanten(stueck: dict) -> dict[int, int]:
    """Je Zellspalte die oberste gesperrte Zellreihe des Möbels."""
    oben: dict[int, int] = {}
    for spalte, reihe in stueckzellen(stueck):
        oben[spalte] = min(oben.get(spalte, reihe), reihe)
    return oben


def _wandzellen(szene: dict, moebel: dict) -> set[tuple[int, int]]:
    """Gesperrte Zellen ohne Möbel: Wände des Rasters und Sperren der Szene."""
    ohne = dict(szene, objekte=[o for o in szene.get("objekte", []) if "moebel" not in o])
    return set(gesperrte_zellen(ohne, moebel)[0])


def _spaltpunkte(stueck: dict, gesperrt: set, wand: set) -> list[tuple[int, int]]:
    """Offene Zellen direkt über der Sperre des Möbels, über denen im Bild (bis ``RAND`` darüber) eine Wand
    sperrt, in Läufen von mindestens Körperbreite (``BREITE`` Zellspalten); als Pixelpunkte."""
    oben, bildoben = _oberkanten(stueck), int(stueck["y"]) // ZP
    offen = []
    for spalte in sorted(oben):
        reihe = oben[spalte] - 1
        if reihe < bildoben or (spalte, reihe) in gesperrt:
            continue
        if any((spalte, r) in wand for r in range(bildoben - RAND // ZP, reihe)):
            offen.append(spalte)
    laeufe, lauf = [], []
    for spalte in offen:
        lauf = lauf + [spalte] if lauf and spalte == lauf[-1] + 1 else [spalte]
        if len(lauf) == BREITE:
            laeufe += lauf
        elif len(lauf) > BREITE:
            laeufe.append(spalte)
    return [(c * ZP, (oben[c] - 1) * ZP) for c in laeufe]


def _spalthoehe(punkte: list[tuple[int, int]], wand: set) -> int:
    """Größte Höhe (Pixel) des offenen Streifens zwischen Sperre und Wand über den Spaltpunkten."""
    hoechste = 0
    for x, y in punkte:
        spalte, reihe = x // ZP, y // ZP
        hoch = 0
        while reihe - hoch >= 0 and (spalte, reihe - hoch) not in wand:
            hoch += 1
        hoechste = max(hoechste, hoch * ZP)
    return hoechste


def eng_gemessen(befund: Befund) -> bool:
    """Ob der Spalt im Spiel abgelaufen wurde und noch unter ``ENG`` Pixeln hoch ist."""
    return (befund.szene, befund.moebel, befund.feld) in GEMESSEN and befund.hoehe < ENG


def pruefe_szene(name: str, szene: dict, moebel: dict) -> list[Befund]:
    """Alle Befunde einer Innenszene (Außenszenen haben keine Wände hinter Möbeln)."""
    if szene.get("art") != "innen" or "raster" not in szene:
        return []
    gesetzt, _ = platziere(szene, moebel)
    gesperrt, wand = set(gesperrte_zellen(szene, moebel)[0]), _wandzellen(szene, moebel)
    befunde = []
    for stueck in gesetzt:
        angabe = moebel.get(stueck["name"], {})
        if angabe.get("art") not in AUFRECHT or not stueck.get("kollision") or stueck.get("vorn"):
            continue
        if (name, stueck["name"]) in GEPRUEFT:
            continue
        punkte = _spaltpunkte(stueck, gesperrt, wand)
        if punkte:
            feld = (int(stueck["x"]) // 16, int(stueck["y"]) // 16)
            hoehe = _spalthoehe(punkte, wand)
            befunde.append(Befund(name, stueck["name"], feld, len(punkte), punkte[0], hoehe))
    return befunde


def pruefe(namen: list[str] | None = None) -> list[Befund]:
    """Befunde aller Szenen (oder der genannten), Varianten ausgenommen."""
    moebel, ordner = lade_moebel(), INHALTE / "szenen"
    pfade = [ordner / f"{n}.json" for n in namen] if namen else sorted(ordner.glob("*.json"))
    befunde = []
    for pfad in pfade:
        befunde += pruefe_szene(pfad.stem, json.loads(Path(pfad).read_text(encoding="utf-8")), moebel)
    return befunde


def main() -> int:
    """Kommandozeile: Befunde ausgeben (bekannte aus ``OFFEN`` markiert), Rückgabe 1 bei neuen."""
    befunde = pruefe(sys.argv[1:] or None)
    rest = [b for b in befunde if not eng_gemessen(b)]
    neu = [b for b in rest if (b.szene, b.moebel, b.feld) not in OFFEN]
    for b in befunde:
        marke = " (eng, gemessen)" if b not in rest else "" if b in neu else " (bekannt, OFFEN)"
        print(f"{b.szene}: {b.moebel} auf {b.feld}: {b.punkte} Zellen im Spalt, {b.hoehe} px hoch{marke}")
    print(f"{len(neu)} neue Befunde, {len(rest) - len(neu)} bekannte, {len(befunde) - len(rest)} eng")
    return 1 if neu else 0


if __name__ == "__main__":
    sys.exit(main())
