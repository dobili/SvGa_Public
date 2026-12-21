"""Halb verdeckte Bodenbilder auf Stegen, Brücken und Bühnen (Befund des Autors, 21.12.2026, Fotos 1/2).

Warum: Auf dem Steg am Kanalweg (weg-riverton-ironwood-1) war von der Seilrolle ``ld5Seil`` nur ein
Bogen zu sehen. Sie ist ein flaches Bild (ohne Kollision, Zeichentiefe 1 wie die Bohlen) und lag
mit dem größten Teil unter dem vorderen Geländer des Stegs, einem Teilbereich mit eigener
Sortierlinie (teilbereiche.ts); das Geländer deckte sie bis auf den oberen Rand. Der Autor sah „ein
halbes Seil“ und wusste nicht, zu welchem Bild es gehört.

Geprüft wird je Szene jedes flache Bild ohne Kollision (höchstens BREITE_HOECHSTENS breit, ohne
Bodenstücke ``OHNE_ARTEN``) gegen die Bildteile der begehbaren Bauten (Arten ``ART_BAUTEN``): Liegt
ein Teil mit größerer Zeichentiefe (heldtiefe.bildteile, wie die App) über mindestens ``DECKT_AB``
und höchstens ``DECKT_BIS`` der deckenden Fläche des Bildes (deckrahmen), ist das Bild halb
verdeckt. Ganz verdeckte Bilder (Teile unter einem Bau, Absicht) zählen nicht.
Behebung: ``versatz`` auf die freie Fläche (Bohlen zwischen den Geländern) oder ein anderes Feld;
gewollte Stellen mit Grund in ``GEPRUEFT``.
Aufruf: ``python -m pipeline.abenteuer.teilverdeckt``; Dauertest „0 Befunde“
(pipeline/tests/test_abenteuer_teilverdeckt.py).
"""

import argparse
import json
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.heldtiefe import app_tiefe, bildteile, in_welt
from pipeline.abenteuer.kartenbau import platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.objektgruppen import _schnitt, deckend, flaeche

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
ART_BAUTEN = {"bruecke", "steg", "anleger", "treppe", "tribuene", "buehne"}
# Bodenstücke (Dielen unter der Treppe, Kaimauer unter der Gangway) liegen mit Absicht darunter.
OHNE_ARTEN = {"boden_teil"}
BREITE_HOECHSTENS = 48
DECKT_AB = 0.25
DECKT_BIS = 0.9
KACHEL = 16
# (Szene, Bild, Feld) → Grund für gewollte halbe Verdeckung.
GEPRUEFT: dict[tuple[str, str, tuple[int, int]], str] = {}


@dataclass(frozen=True)
class Befund:
    szene: str
    bild: str
    feld: tuple[int, int]
    bau: str
    anteil: float

    def text(self) -> str:
        return (
            f"{self.szene}: {self.bild} auf {self.feld} zu {self.anteil:.0%} unter einem Teil von {self.bau}"
        )


def _anteil_unter(bild: dict, bau: dict, katalog: dict, rahmen: dict) -> float:
    """Größter Anteil der deckenden Fläche von ``bild``, den ein Teil von ``bau`` mit größerer Tiefe deckt."""
    eigen = deckend(bild, katalog, rahmen)
    ganz = flaeche(eigen)
    tiefe = app_tiefe(bild, katalog[bild["name"]])
    anteile = [
        flaeche(_schnitt(eigen, in_welt(bau, teil))) / ganz
        for teil in bildteile(bau, katalog[bau["name"]])
        if not teil.boden and teil.tiefe > tiefe
    ]
    return max(anteile, default=0.0) if ganz > 0 else 0.0


def pruefe_szene(name: str, szene: dict, katalog: dict, rahmen: dict) -> list[Befund]:
    """Halb verdeckte flache Bilder einer Szene."""
    gesetzt, _ = platziere(szene, katalog)
    bauten = [s for s in gesetzt if katalog[s["name"]].get("art") in ART_BAUTEN]
    befunde = []
    for bild in gesetzt:
        angabe = katalog[bild["name"]]
        if angabe.get("kollision") or angabe.get("art") in OHNE_ARTEN or bild["breite"] > BREITE_HOECHSTENS:
            continue
        feld = (int(bild["x"] // KACHEL), int(bild["y"] // KACHEL))
        for bau in bauten:
            anteil = 0.0 if bau is bild else _anteil_unter(bild, bau, katalog, rahmen)
            if DECKT_AB <= anteil < DECKT_BIS and (name, bild["name"], feld) not in GEPRUEFT:
                befunde.append(Befund(name, bild["name"], feld, bau["name"], anteil))
    return befunde


def pruefe() -> list[Befund]:
    """Alle Szenen (ohne Varianten-Unterordner, die nicht ins Spiel kommen)."""
    katalog, rahmen = lade_moebel(), lade_rahmen()
    befunde = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if szene.get("objekte"):
            befunde += pruefe_szene(pfad.stem, szene, katalog, rahmen)
    return befunde


def main() -> int:
    argparse.ArgumentParser(description=__doc__.splitlines()[0]).parse_args()
    befunde = pruefe()
    for b in befunde:
        print(b.text())
    print(f"{len(befunde)} Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    raise SystemExit(main())
