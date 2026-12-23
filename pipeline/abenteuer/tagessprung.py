"""Tagessprünge brauchen ein Bild: Vergeht eine Nacht oder mehr, zeigt es ein Szenenbild.

Warum: Wunsch des Autors, bestätigt im Probelauf Akt 2 (23.12.2026): „Am Montag, nach der Schule, fahrt
ihr noch einmal hin“ stellte die Uhr von Sonntag auf Montag, auf der Karte änderte sich nur das Licht.
Vergehende Zeit soll mit einem illustrierten Bild kurz erzählt werden.

Was sie tut: Ein Tagessprung ist eine Erzählzeile, deren ``#uhr`` auf einen späteren Tag stellt
(``ZIEL+N``) oder auf den Morgen (``#uhr:morgen``: die Nacht ist vergangen). Er ist in Ordnung, wenn
die Zeile selbst unter einem Szenenbild steht, ein Großbild trägt (``#bild``) oder ein Bild gerade
beendet (``#szenenbild:aus``). Sonst Befund. Geprüfte Stellen mit Grund in ``GEPRUEFT``; was auf ein
bestelltes Bild wartet, steht in ``WARTET`` (Obergrenze im Test, nur kürzer).

Aufruf: ``python -m pipeline.abenteuer.tagessprung [--alle]``; letzte Zeile „N Befunde“.
Dauertest: pipeline/tests/test_abenteuer_tagessprung.py. Abhängigkeiten: szenenbild.py.
"""

import re
import sys
from pathlib import Path
from typing import NamedTuple

from pipeline.abenteuer.szenenbild import zeilennummern

DIALOGE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "dialoge" / "de"
SPRUNG = re.compile(r"#uhr:(?:\w+\+\d+|morgen)\b")
BILD = re.compile(r"#bild:(?!aus\b)\w+|#szenenbild:aus\b")
KNOTEN = re.compile(r"^\s*={2,}\s*(\w+)")

# Datei.Knoten → Grund, warum hier kein Bild nötig ist.
GEPRUEFT: dict[str, str] = {
    "cedar-creek-aussen.team_kommt": "Die Nacht im Lesesaal ist erzählt; die Marke gilt nur alten Ständen.",
    "port-delacroix-aussen.abschied_mama": "Der Zug fährt sichtbar ein (#fahrzeug).",
    "desert-springs-aussen.bahnhof_ende": "Der zweite Morgen hatte sein Bild schon (canyon_tage).",
    "maple-falls-dachboden.erste_nacht": "Die Nacht spielt der Held selbst im Haus.",
    "maple-falls-wohnzimmer.morgen_mama": "Das Zubettgehen spielt der Held selbst.",
}
# Datei.Knoten → bestelltes Bild (S3, 23.12.2026).
WARTET: dict[str, str] = {
    "crossroads-aussen.viehgatter_offen": "brueckeLagerGatter",
    "desert-springs-aussen.ankunft_zu_fuss": "brueckeMotelMorgen",
    "ghost-town-saloon.victor_aufstellen": "brueckeGhostMorgen",
    "hochebene.diplomtag_aufgebaut": "brueckeSchulhofNacht",
    "ironwood-kantine.feier": "brueckeKantineMorgen",
    "maple-falls-aussen.lily_samstag": "brueckeKreideSamstag",
    "port-delacroix-turnhalle.odile_bretter": "brueckeNotzeltNacht",
    "summit-city-huette.victor_krise": "brueckeHuetteMorgen",
    "summit-city-huette.ward_laurie": "brueckeHuetteMorgen",
    "weg-crossroads-pinewood.greta_warten": "brueckeGretaHolz",
    "weg-silicon-delacroix.bug_fahrt": "brueckeFaehreMorgen",
    "weg-silicon-delacroix.rueckfahrt": "brueckeFaehreMorgen",
}


class Sprung(NamedTuple):
    """Ein Tagessprung ohne Bild: Datei, Knoten, Zeilennummer, Text."""

    datei: str
    knoten: str
    zeile: int
    text: str

    @property
    def schluessel(self) -> str:
        """Kennung für GEPRUEFT und WARTET: „Datei.Knoten“."""
        return f"{self.datei}.{self.knoten}"


def spruenge(datei: str, quelle: str) -> list[Sprung]:
    """Tagessprünge ohne Bild in einer Ink-Datei.

    Beispiel: „Am Montag … #uhr:15+1“ → ein Sprung; mit „#szenenbild:zugRegen“ → keiner.
    """
    unter, knoten, gefunden = zeilennummern(quelle), "", []
    for nummer, zeile in enumerate(quelle.splitlines(), 1):
        if kopf := KNOTEN.match(zeile):
            knoten = kopf.group(1)
        code = zeile.split("//", 1)[0]
        if SPRUNG.search(code) and nummer not in unter and not BILD.search(code):
            gefunden.append(Sprung(datei, knoten, nummer, code.split("#")[0].strip()))
    return gefunden


def alle() -> list[Sprung]:
    """Alle Tagessprünge ohne Bild in den deutschen Dialogen."""
    return [s for p in sorted(DIALOGE.glob("*.ink")) for s in spruenge(p.stem, p.read_text(encoding="utf-8"))]


def befunde(gefunden: list[Sprung] | None = None) -> list[Sprung]:
    """Sprünge ohne Bild, ohne Grund und ohne Bestellung."""
    gefunden = alle() if gefunden is None else gefunden
    return [s for s in gefunden if s.schluessel not in GEPRUEFT and s.schluessel not in WARTET]


def main(argumente: list[str]) -> int:
    """Druckt die Befunde (mit ``--alle`` auch Geprüftes und Wartendes)."""
    gefunden = alle()
    offen = befunde(gefunden)
    for s in gefunden if "--alle" in argumente else offen:
        grund = GEPRUEFT.get(s.schluessel) or WARTET.get(s.schluessel, "")
        print(f"{s.datei}.ink:{s.zeile} {s.knoten}: {s.text[:90]}{f' [{grund}]' if grund else ''}")
    print(f"{len(offen)} Befunde")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
