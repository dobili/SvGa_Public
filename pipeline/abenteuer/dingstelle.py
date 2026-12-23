"""Ansehen am richtigen Ding: Wo der Satz zu Kasse oder Klavier kommt, steht das Ding auch.

Warum: Befund von S3 (23.12.2026): Im renovierten Musikhaus drückte man am Schachtisch „eine Taste“, weil
der Auslöser aus der Fassung mit Klavier übrig war; in der Raststätte kam der Satz zur Kasse fünf Felder
neben ihr. ``anfassbares`` prüft nur die andere Richtung (Ding ohne Auslöser).

Vorgehen: Jeder Auslöser in jeder Fassung einer Karte, dessen Dialog in ``ansehen-dinge.ink`` steht (Art
im Knotennamen, etwa ``kasse``), braucht ein Möbel dieser Art (``ansehdinge.art_von``), dessen Bild
höchstens ein Feld neben dem Auslöserfeld liegt. So weit reicht das Ansehen in der App
(oberwelt/ausloeserebene.ts, dingInDerNaehe).

Bekannte Fehler stehen in ``OFFEN`` (gemeldet, nur kürzer). Dauertest:
pipeline/tests/test_abenteuer_dingstelle.py. Regel: MENSCHLICHES_AUGE G1, B6.
Aufruf: ``python -m pipeline.abenteuer.dingstelle``.
Abhängigkeiten: ansehdinge.py, kartenbau.py, moebelliste.py, orte.json, Szenen.
"""

import json
import sys

from pipeline.abenteuer.ansehdinge import DIALOG, ORTE, SZENEN, art_von
from pipeline.abenteuer.kartenbau import K, platziere
from pipeline.abenteuer.moebelliste import lade_moebel

_GRUND = "Gemeldet am 23.12.2026: Der Auslöser liegt nicht am Ding, S2 verlegt oder löscht ihn"
OFFEN: dict[str, str] = {
    "port-delacroix-musikhaus-neu dingKlavier2 3,9": _GRUND,
    "port-delacroix-musikhaus-neu dingKlavier3 3,10": _GRUND,
    "port-delacroix-musikhaus dingKlavier1 6,4": _GRUND,
    "port-delacroix-musikhaus dingKlavier8 6,3": _GRUND,
    "crossroads-raststaette dingKasse3 4,5": _GRUND,
    "ironwood-kantine dingKasse1 2,7": _GRUND,
    "ironwood-kantine-logo dingKasse1 2,7": _GRUND,
}


def dingausloeser(orte: list[dict]) -> dict[tuple[str, str], str]:
    """(Karte, Auslöser) → Art des Dings aus dem Dialog. Beispiel: „schachbrett_partie“ → „schachbrett“."""
    return {
        (a["karte"], a["name"]): a["dialog"].split(".")[1].split("_")[0]
        for ort in orte
        for a in ort.get("ausloeser", [])
        if str(a.get("dialog", "")).startswith(f"{DIALOG}.")
    }


def ding_in_der_naehe(art: str, feld: tuple[int, int], stuecke: list[dict]) -> bool:
    """Liegt das Bild eines Möbels dieser Art auf dem Feld oder einem der acht Nachbarfelder?"""
    links, oben = (feld[0] - 1) * K, (feld[1] - 1) * K
    rechts, unten = (feld[0] + 2) * K, (feld[1] + 2) * K
    return any(
        art_von(s["name"]) == art
        and s["x"] < rechts
        and s["x"] + s["breite"] > links
        and s["y"] < unten
        and s["y"] + s["hoehe"] > oben
        for s in stuecke
    )


def funde() -> list[str]:
    """„Szene Auslöser x,y“ je Ansehen-Auslöser ohne sein Ding, über alle Fassungen."""
    arten = dingausloeser(json.loads(ORTE.read_text(encoding="utf-8"))["orte"])
    katalog = lade_moebel()
    ergebnis = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        eigene = [a for a in szene.get("ausloeser", []) if (szene["karte"], a["name"]) in arten]
        if not eigene:
            continue
        stuecke = platziere(szene, katalog)[0]
        for a in eigene:
            feld = tuple(a["feld"])
            if not ding_in_der_naehe(arten[(szene["karte"], a["name"])], feld, stuecke):
                ergebnis.append(f"{pfad.stem} {a['name']} {feld[0]},{feld[1]}")
    return ergebnis


def main() -> int:
    """Druckt die neuen Funde und Einträge in OFFEN ohne Fund."""
    alle = funde()
    neu = [f for f in alle if f not in OFFEN]
    print("\n".join([*neu, *(f"behoben, Eintrag löschen: {k}" for k in OFFEN if k not in alle)]))
    print(f"{len(neu)} neue Funde, {len(OFFEN)} gemeldet und noch offen")
    return 1 if neu else 0


if __name__ == "__main__":
    sys.exit(main())
