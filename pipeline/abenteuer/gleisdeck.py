"""Gleise auf Brücken: Kein flaches Bild deckt ein Gleisstück (Befund des Autors, 21.12.2026, Foto 5).

Warum: Auf der Gleisbrücke in Cedar Creek sah man über dem Fluss nur Holzbohlen, keine Schienen.
Die Gleisstücke (``cc4Gleis``) lagen da, aber die Planken der Brücke (``cc5Planke``) waren ebenso
flach (Zeichentiefe 1) und standen später in der Liste; bei gleicher Tiefe zeichnet die App in der
Reihenfolge der Karte, die Planken deckten die Schienen. Behoben mit ``ebene: 1`` an den
Gleisstücken auf der Brücke (Tiefe 2: über den Planken, unter dem Helden).

Geprüft wird je Szene jedes Gleisstück (Katalogname mit „Gleis“) gegen alle flachen Bilder ohne
Kollision, die nicht selbst Gleis sind: Deckt eines mindestens ``DECKT_AB`` der deckenden Fläche des
Gleisstücks und hat es dieselbe Zeichentiefe und einen späteren Platz in der Liste oder eine größere
flache Tiefe (höchstens ``FLACH_BIS``), liegt es über den Schienen. Aufrechte Bilder über dem Gleis
(Türstock, Lampe im Stollen) zählen nicht.
Aufruf: ``python -m pipeline.abenteuer.gleisdeck``; Dauertest „0 Befunde“
(pipeline/tests/test_abenteuer_gleisdeck.py).
"""

import argparse
import json
from pathlib import Path

from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.heldtiefe import app_tiefe
from pipeline.abenteuer.kartenbau import platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.objektgruppen import _schnitt, deckend, flaeche

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
DECKT_AB = 0.5
# Bis zu dieser Tiefe gilt ein Bild als flach (Bodentiefe 1 plus Ebenen aus dem Editor).
FLACH_BIS = 8
KACHEL = 16


def _deckt(gleis: tuple[int, dict], anderes: tuple[int, dict], katalog: dict, rahmen: dict) -> bool:
    """Liegt das flache Bild ``anderes`` über dem Gleisstück? Beide mit ihrem Platz in der Liste."""
    (i, a), (j, b) = gleis, anderes
    if "Gleis" in b["name"] or katalog[b["name"]].get("kollision"):
        return False
    ta, tb = app_tiefe(a, katalog[a["name"]]), app_tiefe(b, katalog[b["name"]])
    darueber = tb == ta and j > i or ta < tb <= FLACH_BIS
    if not darueber:
        return False
    eigen = deckend(a, katalog, rahmen)
    gedeckt = flaeche(_schnitt(eigen, deckend(b, katalog, rahmen)))
    return flaeche(eigen) > 0 and gedeckt >= DECKT_AB * flaeche(eigen)


def pruefe_szene(name: str, szene: dict, katalog: dict, rahmen: dict) -> list[str]:
    """Befunde einer Szene als Text: Gleisstück, Feld, deckendes Bild."""
    gesetzt, _ = platziere(szene, katalog)
    befunde = []
    for i, a in enumerate(gesetzt):
        if "Gleis" not in a["name"]:
            continue
        for j, b in enumerate(gesetzt):
            if j != i and _deckt((i, a), (j, b), katalog, rahmen):
                feld = (int(a["x"] // KACHEL), int(a["y"] // KACHEL))
                befunde.append(f"{name}: {a['name']} auf {feld} liegt unter {b['name']}")
    return befunde


def pruefe() -> list[str]:
    """Alle Szenen mit Gleisen."""
    katalog, rahmen = lade_moebel(), lade_rahmen()
    befunde = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if any("Gleis" in o["moebel"] for o in szene.get("objekte", [])):
            befunde += pruefe_szene(pfad.stem, szene, katalog, rahmen)
    return befunde


def main() -> int:
    argparse.ArgumentParser(description=__doc__.splitlines()[0]).parse_args()
    befunde = pruefe()
    print("\n".join(befunde + [f"{len(befunde)} Befunde"]))
    return 1 if befunde else 0


if __name__ == "__main__":
    raise SystemExit(main())
