"""Tunnelportale ohne Übergang sperren ihre Öffnung (Befund des Autors, 21.12.2026, Foto 4).

Warum: Am Durchlass im Bahndamm (weg-cedar-riverton-bahndamm, ``wc5Durchlass``) sperrte nur die
obere Hälfte der Öffnung; man konnte auf das Schwarze gehen und fahren. Der Tunnel ist nicht
betretbar, darum sperrt auch die Öffnung. Wo ein Übergang im Portal liegt (Stollen der Goldmine,
Stollen im Steinbruch), bleibt sie offen.

Geprüft wird je Szene jedes Portal (``PORTALE`` aus tunnelportal.py und ``DURCHLAESSE``): Liegt kein
Übergangsauslöser (orte.json ``art: uebergang``) auf den Feldern des Bildes oder direkt darunter,
müssen in der feinen Maske (am Objekt, sonst im Katalog) alle Zellen ab Zellreihe ``FREI_OBEN``
gesperrt sein; die obersten Reihen (Gras auf dem Damm, Fels darüber) regelt das Gelände.
Aufruf: ``python -m pipeline.abenteuer.tunnelsperre``; Dauertest „0 Befunde“
(pipeline/tests/test_abenteuer_tunnelsperre.py).
"""

import argparse
import json
from pathlib import Path

from pipeline.abenteuer.kartenbau import platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.tunnelportal import PORTALE

WURZEL = Path(__file__).resolve().parents[2]
SZENEN = WURZEL / "inhalte" / "abenteuer" / "szenen"
ORTE = WURZEL / "inhalte" / "abenteuer" / "orte.json"
# Durchlässe und Stollenmünder, die nicht in PORTALE stehen (Empfehlung des Verifizierers 21.12.2026:
# eine spätere Platzierung ohne Übergang soll auffallen). Die Wandkacheln bkWandFelsStollen* haben keine
# Öffnung und gehören nicht dazu.
DURCHLAESSE = {"wc5Durchlass", "st20StollenmundGrau", "st5Stollenmund", "cc4Portal"}
FREI_OBEN = 2
KACHEL = 16


def uebergaenge() -> set[str]:
    """Namen aller Übergangsauslöser (orte.json)."""
    orte = json.loads(ORTE.read_text(encoding="utf-8"))["orte"]
    return {a["name"] for ort in orte for a in ort.get("ausloeser", []) if a.get("art") == "uebergang"}


def _maske(objekt: dict, angabe: dict) -> list[str]:
    return objekt.get("maske_fein") or angabe.get("maske_fein") or []


def pruefe_szene(name: str, szene: dict, katalog: dict, offen: set[str]) -> list[str]:
    """Befunde einer Szene: Portal ohne Übergang mit offener Zelle in der Öffnung."""
    portale = PORTALE.keys() | DURCHLAESSE
    gesetzt, _ = platziere(szene, katalog)
    objekte = szene.get("objekte", [])
    if len(gesetzt) != len(objekte):
        raise ValueError(f"{name}: platziere liefert {len(gesetzt)} Stücke für {len(objekte)} Objekte")
    befunde = []
    for stueck, objekt in zip(gesetzt, objekte, strict=True):
        if stueck["name"] not in portale:
            continue
        x0, y0 = int(stueck["x"] // KACHEL), int(stueck["y"] // KACHEL)
        x1 = int((stueck["x"] + stueck["breite"] - 1) // KACHEL)
        y1 = int((stueck["y"] + stueck["hoehe"] - 1) // KACHEL)
        im_portal = [
            a["name"]
            for a in szene.get("ausloeser", [])
            if a["name"] in offen and x0 <= a["feld"][0] <= x1 and y0 <= a["feld"][1] <= y1 + 1
        ]
        maske = _maske(objekt, katalog[stueck["name"]])
        if not im_portal and (not maske or any("." in z for z in maske[FREI_OBEN:])):
            befunde.append(f"{name}: {stueck['name']} auf {(x0, y0)} ohne Übergang, Öffnung nicht gesperrt")
    return befunde


def pruefe() -> list[str]:
    katalog, offen = lade_moebel(), uebergaenge()
    befunde = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        befunde += pruefe_szene(pfad.stem, szene, katalog, offen)
    return befunde


def main() -> int:
    argparse.ArgumentParser(description=__doc__.splitlines()[0]).parse_args()
    befunde = pruefe()
    print("\n".join(befunde + [f"{len(befunde)} Befunde"]))
    return 1 if befunde else 0


if __name__ == "__main__":
    raise SystemExit(main())
