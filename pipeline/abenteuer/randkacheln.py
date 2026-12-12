"""Randkacheln an Übergängen: Passt jede Kachel zu ihren Nachbarn? (Befunde des Autors 9.12.2026, Nr. 25)

Warum: Der Autor fand an Übergängen fehlende oder falsche Kacheln: eine fehlende Uferecke am Flussstück,
einen Weg, der eine Kachel in den Felsfuß ragt, eine Graskachel an der Ecke des Bahndamms und einen
Damm, der oben nicht bis an den Kartenrand durchgezogen ist. uferart, treppenrand und zusammenhang
lesen das Raster und kennen nur ihre Muster; die Fehler entstehen aber erst beim Zeichnen (Klippen,
Damm, Ufer an Klippenfüßen, Randergänzung am Kartenrand) und standen deshalb in keiner Prüfung.
Regel: Gemessen wird am gezeichneten Hintergrund (``kartenbild.zeichne``, ohne Möbel). An jeder
Kachelgrenze zweier Felder ist eine Naht „hart“, wenn die Farbe über die Grenze auf mindestens
``ANTEIL`` der 16 Pixel um mehr als ``SPRUNG`` springt und auf beiden Seiten zwei Pixel lang gleich
bleibt: eine gerade Kante genau auf dem Kachelraster. Gezeichnete Übergänge (Ufer, Saum, Felskante)
sind unregelmäßig oder liegen innerhalb der Kachel. Befund ist eine harte Naht
- zwischen zwei Füllkacheln verschiedener Naturböden („fuellung“),
- zwischen einer Naturboden-Füllkachel und einer gezeichneten Fläche ohne Bodenangabe (Wand, Damm,
  Klippe, Hecke) oder zwischen zwei solchen Flächen („flaeche“),
- an der eine Wasserkachel bis an die Grenze blau ist, obwohl daneben kein Wasser liegt („ufer“: die
  Uferecke fehlt).
Gebaute Beläge (``bodenflaeche.FUGENBELAG``: Stege, Straßen, Pflaster) haben gerade Kanten von Natur
und zählen nicht, ebenso Randkacheln eines Bodens (Erde mit geradem Wegrand), außer beim Wasser.
Eingaben: Außenszenen, privates Bildpaket (``SVGA_PRIVAT``). Ausgabe: Befunde mit Feld, Richtung
(„|“ Grenze rechts, „_“ Grenze unten) und Art; gewollte Stellen mit Grund in ``GEPRUEFT``, gewollte
Bodenpaare in ``ERLAUBT``, bekannte echte Fehler mit Ursache in ``OFFEN`` (die Liste darf nur kürzer
werden).
Aufruf: ``python -m pipeline.abenteuer.randkacheln [--privat PRIVAT] [SZENE …]``. Dauertest je Außenkarte
„0 neue Befunde, kein veralteter Eintrag in OFFEN“ (pipeline/tests/test_abenteuer_randkacheln.py, nur
mit Bildpaket).
"""

import argparse
import json
import os
import sys
from dataclasses import dataclass
from pathlib import Path

import numpy as np

from pipeline.abenteuer.bodenflaeche import FUGENBELAG
from pipeline.abenteuer.bodenvariation import innenkachel
from pipeline.abenteuer.kartenbau import INHALTE, K, lade
from pipeline.abenteuer.kartenbild import zeichne

SZENEN = INHALTE / "szenen"
SPRUNG = 40  # Farbsprung über die Grenze (größter Kanalunterschied 0 bis 255)
ANTEIL = 0.9  # so viele der 16 Pixelpaare müssen springen und daneben gleich bleiben
BLAU = 40  # Wasser: Blau mindestens so viel über Rot (und über Grün)
# so viel der Grenzlinie muss blau sein; am Ende einer Uferlinie reicht deren Rest 2 bis 3 px herein
BLAU_ANTEIL = 0.75
FLAECHE = "?"  # gezeichnet ohne Bodenangabe (Wand, Damm, Klippe, Hecke)
TIEFE = 2  # so viele Pixel neben der Grenze muss jede Seite gleich bleiben (mit 3 fielen echte Uferecken weg)
DUNKEL = 80  # mittlere Helligkeit, unter der eine Linie Umriss ist
# Bodenpaare mit gewollt geradem Übergang (am Bild geprüft 9.12.2026).
ERLAUBT = {
    frozenset({"strand", "wasser_watt"}): "Watt beginnt mit gezeichneter Wasserkante am Strand",
    frozenset({"schotter", "wasser_watt"}): "wie Strand: Kiesufer am Watt",
}
_DINER = "Seitenkante der Felswand, Umriss heller als DUNKEL, am Bild geprüft"
# Schlüssel „szene|x,y|richtung“ → Grund (am Bild geprüft 9.12.2026, gewollt).
GEPRUEFT: dict[str, str] = {
    "weg-cedar-riverton-bahndamm|64,9|_": "Tunnelportal deckt die Dammkante",
    "weg-cedar-riverton-bahndamm|65,9|_": "Tunnelportal deckt die Dammkante",
    "weg-ironwood-silicon-raststaette|70,14|_": "Schottersaum gezeichnet, nur ein Stück liegt gerade",
    "weg-delacroix-desert-felsbogen|59,15||": (
        "Ecke der Canyonwand: seit klippenhoehe 7 (Befund des Autors 12.12.2026, Wand bündig mit dem "
        "Tunnelportal) endet der Fuß der Seitenwand gerade am Sand"
    ),
    "weg-desert-summit-diner|16,26||": _DINER,
    "weg-desert-summit-diner|147,27||": _DINER,
    "weg-desert-summit-diner-neon|16,26||": _DINER,
    "weg-desert-summit-diner-neon|147,27||": _DINER,
    "weg-pinewood-ghost-canyonrand|47,29|_": "Sandkante leicht wellig gezeichnet",
    "weg-cedar-riverton-zedernwald|93,2|_": (
        "Gleisbett aus Schotter am Waldboden (Gleis Cedar Creek → Bahndamm, 11.12.2026); die Kante "
        "verdecken großteils die Zedern, am Bild geprüft"
    ),
    "weg-pinewood-ghost-canyonrand|93,29|_": "Sandkante leicht wellig gezeichnet",
}
_DAMMENDE = "einreihige Dammfläche ohne obere Kante am Ende des Damms"
_UFERECKE = "Klippenecke steht links im Wasser, ihr Grasfuß endet unten ohne Uferlinie (weichrand)"
_GLEISBETT = "Gleisbett wechselt am Kartenstück von Stein zu rotem Schotter"
_STREIFEN = "gerader Randstreifen (sandRotRand) neben dunklem Felsboden"
# Echte Fehler, die noch offen sind: Schlüssel → Ursache. Die Liste darf nur kürzer werden; der Dauertest
# schlägt bei jedem neuen Befund an und bei jedem Eintrag, der nicht mehr vorkommt.
OFFEN: dict[str, str] = {
    "maple-falls-park-steg-neu|15,3|_": _UFERECKE,
    "weg-cedar-riverton-bahndamm|117,9|_": _DAMMENDE,
    **{f"weg-delacroix-desert-canyonpfad|158,{y}||": _GLEISBETT for y in range(4, 8)},
    **{f"weg-pinewood-ghost-canyonrand|141,{y}||": _STREIFEN for y in range(23, 34)},
}


@dataclass(frozen=True)
class Befund:
    """Eine harte Naht an einer Kachelgrenze, die ein Übergang sein müsste."""

    szene: str
    feld: tuple[int, int]
    richtung: str
    art: str
    seiten: tuple[str, str]

    @property
    def schluessel(self) -> str:
        return f"{self.szene}|{self.feld[0]},{self.feld[1]}|{self.richtung}"

    def text(self) -> str:
        return (
            f"{self.szene}: {self.art} bei {self.feld} {self.richtung} ({self.seiten[0]} / {self.seiten[1]})"
        )


def seite(gezeichnet: dict, boeden: dict, feld: tuple[int, int]) -> str:
    """Boden der Kachel; mit „/rand“, wenn eine Randkachel liegt; FLAECHE ohne Bodenangabe."""
    eintrag = gezeichnet.get(feld)
    if not eintrag:
        return FLAECHE
    name, kachel = eintrag
    angabe = boeden.get(name)
    return name if angabe and innenkachel(angabe, kachel) else f"{name}/rand"


def hart(vorn: list[np.ndarray], hinten: list[np.ndarray]) -> bool:
    """Gerade Kante: Sprung über die Grenze (vorn[0] | hinten[0]), und auf jeder Seite bleiben die
    Linien bis TIEFE Pixel von der Grenze gleich (eine wellige Kante wie Strand am Watt tut das nicht)."""
    sprung = np.abs(vorn[0] - hinten[0]).max(1) > SPRUNG
    gleich = np.ones(len(sprung), dtype=bool)
    for seite_ in (vorn, hinten):
        for linie in seite_[1:]:
            gleich &= np.abs(linie - seite_[0]).max(1) < SPRUNG
    return bool(sprung.mean() >= ANTEIL and gleich.mean() >= ANTEIL)


def umriss(linie: np.ndarray) -> bool:
    """Liegt auf der Linie ein dunkler Umriss (Seitenkante einer Klippe, eines Damms)?"""
    return bool((linie.mean(1) < DUNKEL).mean() >= ANTEIL)


def blau(linie: np.ndarray) -> bool:
    """Ist die Pixellinie Wasser (Blau deutlich über Rot und über Grün)?"""
    r, g, b = linie[:, 0], linie[:, 1], linie[:, 2]
    return bool(((b - r > BLAU) & (b >= g)).mean() >= BLAU_ANTEIL)


def art_der_naht(s1: str, s2: str, linie1: np.ndarray, linie2: np.ndarray) -> str | None:
    """Welche Regel die harte Naht verletzt, oder None (gebauter Belag, Randkachel, gewollt)."""
    boeden = {s.split("/")[0] for s in (s1, s2)}
    if boeden & FUGENBELAG:  # Steg, Kai, Straße: gerade Kanten, auch direkt am Wasser
        return None
    for eigen, fremd, linie, gegen in ((s1, s2, linie1, linie2), (s2, s1, linie2, linie1)):
        if eigen.startswith("wasser") and not fremd.startswith("wasser") and blau(linie) and not blau(gegen):
            return "ufer"
    if "/rand" in s1 + s2 or (s1 == s2 != FLAECHE) or frozenset({s1, s2}) in ERLAUBT:
        return None
    # Eine gezeichnete Fläche mit dunklem Umriss auf der Grenze hat ihre Seitenkante (Klippe, Damm).
    if any(s == FLAECHE and umriss(linie) for s, linie in ((s1, linie1), (s2, linie2))):
        return None
    return "flaeche" if FLAECHE in (s1, s2) else "fuellung"


def _linien(bild: np.ndarray, richtung: str, x: int, y: int) -> tuple[list, list]:
    """Pixellinien vor und hinter der Grenze rechts („|“) oder unter („_“) dem Feld, je TIEFE tief."""
    if richtung == "|":
        g = (x + 1) * K
        return [bild[y * K : (y + 1) * K, g - 1 - d] for d in range(TIEFE)], [
            bild[y * K : (y + 1) * K, g + d] for d in range(TIEFE)
        ]
    g = (y + 1) * K
    return [bild[g - 1 - d, x * K : (x + 1) * K] for d in range(TIEFE)], [
        bild[g + d, x * K : (x + 1) * K] for d in range(TIEFE)
    ]


def naehte(szene: str, bild: np.ndarray, gezeichnet: dict, boeden: dict) -> list[Befund]:
    """Alle Befunde einer gezeichneten Karte (Bild als Zahlenfeld H × B × 3)."""
    hoehe, breite = bild.shape[0] // K, bild.shape[1] // K
    befunde = []
    for y in range(hoehe):
        for x in range(breite):
            for richtung, (nx, ny) in (("|", (x + 1, y)), ("_", (x, y + 1))):
                if nx >= breite or ny >= hoehe:
                    continue
                vorn, hinten = _linien(bild, richtung, x, y)
                if not hart(vorn, hinten):
                    continue
                s1, s2 = seite(gezeichnet, boeden, (x, y)), seite(gezeichnet, boeden, (nx, ny))
                art = art_der_naht(s1, s2, vorn[0], hinten[0])
                if art:
                    befunde.append(Befund(szene, (x, y), richtung, art, (s1, s2)))
    return befunde


def pruefe_szene(name: str, privat: Path) -> list[Befund]:
    """Befunde einer Szene (Innenräume: keine), ohne die geprüften Stellen."""
    szene = lade(SZENEN / f"{name}.json")
    if szene.get("art") != "aussen":
        return []
    grund, _, gezeichnet = zeichne(szene, privat)
    boeden = json.loads((INHALTE / "materialien.json").read_text(encoding="utf-8"))["boeden"]
    bild = np.asarray(grund.convert("RGB")).astype(int)
    return [b for b in naehte(name, bild, gezeichnet, boeden) if b.schluessel not in GEPRUEFT]


def neue_und_veraltete(name: str, privat: Path) -> tuple[list[Befund], list[str]]:
    """Befunde, die nicht in OFFEN stehen, und Einträge aus OFFEN, die nicht mehr vorkommen."""
    befunde = pruefe_szene(name, privat)
    schluessel = {b.schluessel for b in befunde}
    veraltet = [k for k in OFFEN if k.startswith(f"{name}|") and k not in schluessel]
    return [b for b in befunde if b.schluessel not in OFFEN], veraltet


def aussenszenen() -> list[str]:
    """Namen aller Außenszenen."""
    return [
        p.stem
        for p in sorted(SZENEN.glob("*.json"))
        if json.loads(p.read_text(encoding="utf-8")).get("art") == "aussen"
    ]


def main() -> int:
    """Befunde drucken."""
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("szenen", nargs="*", help="Szenennamen (ohne Angabe alle Außenszenen)")
    teile.add_argument("--privat", default=os.environ.get("SVGA_PRIVAT"), help="privates Bildpaket")
    args = teile.parse_args()
    if not args.privat:
        print("Bildpaket fehlt (--privat oder SVGA_PRIVAT)")
        return 1
    gesamt = 0
    for name in args.szenen or aussenszenen():
        for b in pruefe_szene(name, Path(args.privat)):
            print(b.text() + (" (offen)" if b.schluessel in OFFEN else ""))
            gesamt += 1
    print(f"{gesamt} Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
