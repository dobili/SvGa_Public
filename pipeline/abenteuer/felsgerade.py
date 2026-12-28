"""Befehl: Laufen Felswände zu lange gerade? (Befund des Autors 2.12.2026, Zedernpfad)

Warum: Der Autor: „Lange Felswände laufen fast immer gerade von links nach rechts über die Karte;
die nächste ist leicht nach hinten versetzt und läuft wieder gerade. Natürliche Felswände laufen
nicht die ganze Zeit gerade: mal schräg nach hinten, mal nach vorne, mit Vor- und Rücksprüngen.“
Die ältere Prüfung ``klippenband`` („gerade“ ab 20 Feldern in genau einer Reihe) ließ Wände durch,
die alle paar Felder um eine Reihe hin und her springen: Für das Auge bleiben sie gerade.

Gemessen wird je Band gewachsenen Felses (``klippenrolle.baender``, nur sichtbare Stapel wie in
``klippenband``): die längste Folge benachbarter Spalten, in der der Wandfuß höchstens eine Reihe
Spielraum hat (größte minus kleinste Reihe ≤ 1). Eine Wand, die schräg läuft oder vor- und
zurückspringt, verlässt diesen Spielraum nach wenigen Spalten. Ziel sind höchstens ``ZIEL``
Spalten; ``OBERGRENZEN`` hält die Szenen fest, die (mit Grund) noch darüber liegen. Die Werte
dürfen nur sinken (Dauertest).

Gebaute Höhen (Deich, Bahndamm, Stützmauer) dürfen gerade sein und zählen nicht.

Ablauf (im Hauptordner): python -m pipeline.abenteuer.felsgerade [--alle]
"""

import argparse
import json

from pipeline.abenteuer.kartenbau import INHALTE, raster
from pipeline.abenteuer.klippe import klippenart
from pipeline.abenteuer.klippenband import sichtbar
from pipeline.abenteuer.klippenrolle import HOEHE_STANDARD, Stapel, baender

# Längste gerade Strecke einer Felswand in Feldern (Auftrag: „nicht länger als etwa 6 bis 8“).
ZIEL = 8
# Spielraum des Wandfußes in Reihen, der noch als gerade gilt.
SPIELRAUM = 1
# Szene → längste gerade Strecke, die (noch) erlaubt ist, mit Grund. Nur senken, Ziel: leer.
# Stand nach dem Umlegen mit ``felsumlegen`` (2.12.2026); wo die Wand blieb, hält sie etwas fest.
OBERGRENZEN: dict[str, int] = {
    # Nordkante am Kartenrand, direkt darunter das Bahngleis: Die Wand hat keinen Platz zum Wandern.
    "desert-springs-aussen": 60,
    "desert-springs-aussen-meisterschaft": 60,
    # Nordkante hinter Hütte, Barbier und Stollen (Möbel und Goldminen-Auslöser am Fuß).
    "ghost-town-aussen": 15,
    "ghost-town-aussen-mine-offen": 15,
    # Nordrand über dem Pfad zwischen den Felstürmen (Weg direkt am Fuß, oben der Kartenrand).
    "hochebene-felsentuerme": 16,
    # Wasserfallwand im Stadtpark: Fuß im Bach, Wasserfall und Steg gebunden; nur das Felsbild neu.
    "maple-falls-park": 16,
    "maple-falls-park-steg-neu": 16,
    # Grubenwand: Rampe zur Sohle, Feldbahn und die Laufwege der Arbeiter lassen wenig Spiel.
    "steinbruch-grube": 13,
    # Kanten um die Sternwarte: Auslöser (Aussicht, Teleskop) und Laufwege direkt an der Kante.
    "sternwarte-felsnase": 25,
    # Gipfelwand hinter den Häusern am Plateau (Häuser und Wege decken den Fuß).
    "summit-city-aussen": 10,
    "summit-city-aussen-nach-fest": 10,
    # Gleisende mit Prellböcken am Fuß der Ostwand (Bahnhof im Canyon).
    "weg-delacroix-desert-canyonpfad": 14,
    # Bahneinschnitt: Die Wände tragen das Gleis (gerade wie gebaut), nur die Zähne sind geglättet.
    "weg-delacroix-desert-felsbogen": 26,
    # Wand an der Bergstraße: Die Straße läuft direkt an Fuß und Kante entlang.
    "weg-desert-summit-bergstrasse": 33,
    # Nordkante hinter der Neonreklame (an die Wand gebunden), Aussicht und Testteam am Felsriegel.
    "weg-desert-summit-diner": 28,
    "weg-desert-summit-diner-neon": 28,
    # Rand der Senke am Ostende (Rastplatz und Pfad lassen eine Spalte weniger Spiel).
    "weg-maple-cedar-zedernpfad": 9,
    # Canyonwand über dem Fluss: oben der Sandsaum, unten ein Uferstreifen; Seilhaken gebunden.
    # 61 statt 52 seit dem Kartenblick (2.12.2026): neuer Wald und Kakteengruppen am Fuß (vorher 74).
    "weg-pinewood-ghost-canyonrand": 59,
}


def laengste_gerade(band: tuple[Stapel, ...]) -> tuple[int, int]:
    """Längste gerade Strecke des Bands: (Länge in Spalten, erste Spalte).

    Beispiel: Fuß in den Reihen 12, 12, 11, 12, 11, 11, 15 → die ersten sechs Spalten (Spielraum 1).
    Sonderfall: Spalten mit zwei Stapeln zählen mit dem ersten; eine Lücke beendet die Strecke.
    """
    fuesse: dict[int, int] = {}
    for s in band:
        fuesse.setdefault(s.x, s.unten)
    bestes, anfang_bestes = 0, 0
    spalten = sorted(fuesse)
    anfang = 0
    for i, x in enumerate(spalten):
        if i and x != spalten[i - 1] + 1:
            anfang = i
        while (
            max(fuesse[spalten[j]] for j in range(anfang, i + 1))
            - min(fuesse[spalten[j]] for j in range(anfang, i + 1))
            > SPIELRAUM
        ):
            anfang += 1
        if i - anfang + 1 > bestes:
            bestes, anfang_bestes = i - anfang + 1, spalten[anfang]
    return bestes, anfang_bestes


def messung(szene: dict) -> tuple[int, str]:
    """Längste gerade Strecke aller Bänder einer Szene und wo sie liegt (0 ohne gewachsenen Fels)."""
    if szene.get("kante") != "klippe" or klippenart(szene) != "fels":
        return 0, ""
    zeilen = raster(szene)
    hoehe = int(szene.get("klippenhoehe", HOEHE_STANDARD))
    bestes, stelle = 0, ""
    for band in baender(tuple(zeilen), hoehe):
        laenge, x = laengste_gerade(sichtbar(szene, zeilen, band))
        if laenge > bestes:
            fuss = next(s.unten for s in band if s.x == x)
            bestes, stelle = laenge, f"Spalten {x}–{x + laenge - 1}, Fuß um Reihe {fuss}"
    return bestes, stelle


def alle_messungen(muster: str = "*.json") -> dict[str, tuple[int, str]]:
    """Messung je Szene mit gewachsenem Fels (Dateiname ohne Endung → Länge, Stelle)."""
    ergebnis = {}
    for pfad in sorted((INHALTE / "szenen").glob(muster)):
        laenge, stelle = messung(json.loads(pfad.read_text("utf-8")))
        if laenge:
            ergebnis[pfad.stem] = (laenge, stelle)
    return ergebnis


def befunde(muster: str = "*.json") -> list[str]:
    """Szenen über ihrer Grenze (``OBERGRENZEN`` oder ``ZIEL``); Dauertest: leer."""
    return [
        f"{name}: gerade über {laenge} Felder ({stelle}), erlaubt {OBERGRENZEN.get(name, ZIEL)}"
        for name, (laenge, stelle) in alle_messungen(muster).items()
        if laenge > OBERGRENZEN.get(name, ZIEL)
    ]


def zu_hohe_grenzen() -> list[str]:
    """Einträge in ``OBERGRENZEN``, die gesenkt werden können (die Szene ist gerader nicht mehr)."""
    messungen = alle_messungen()
    return [
        f"{name}: Grenze {grenze}, gemessen {messungen.get(name, (0, ''))[0]}"
        for name, grenze in OBERGRENZEN.items()
        if messungen.get(name, (0, ""))[0] < grenze
    ]


def main() -> None:
    """Druckt die Befunde; ``--alle`` zeigt die Messung jeder Szene. Aufruf im Dateikopf."""
    teiler = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teiler.add_argument("--alle", action="store_true", help="Messung jeder Szene zeigen")
    teiler.add_argument("--muster", default="*.json")
    a = teiler.parse_args()
    if a.alle:
        for name, (laenge, stelle) in alle_messungen(a.muster).items():
            print(f"  {name}: {laenge} ({stelle})")
    funde = befunde(a.muster)
    for f in funde:
        print(f"  {f}")
    print(f"{len(funde)} Befunde (Ziel: höchstens {ZIEL} Felder gerade)")


if __name__ == "__main__":
    main()
