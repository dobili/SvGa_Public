"""Gleiches Ding, gleiches Maß in jeder Fassung einer Karte (Frage des Autors, 2.1.2027).

Warum: Viele Karten haben mehrere Fassungen (``zustaende`` in orte.json), jede mit eigener Szene. Wer
ein Haus oder einen Stand verkleinert, muss es in jeder Fassung tun; sonst springt es beim Wechsel der
Fassung. ``tuerobergrenze.py`` prüft zwar jede Fassung, sieht aber nur Türen, und ein vergessener
Maßstab innerhalb der Grenze fiel nicht auf.

Regel: Steht dasselbe Möbel (Katalogname) in zwei Fassungen höchstens NAH Pixel voneinander, hat es dort
dieselbe Breite und Höhe (Befund ``mass``); ein Gebäude steht dort auf den Pixel gleich (``lage``).
Gewollte Unterschiede stehen mit Grund in GEPRUEFT („Karte:Möbel“).

Aufruf: ``python -m pipeline.abenteuer.fassungsmass [--liste]`` (``--liste``: alle Karten mit Fassungen);
Dauertest „0 Befunde“ (pipeline/tests/test_abenteuer_fassungsmass.py).
"""

import json
import sys
from pathlib import Path

from pipeline.abenteuer.kartenbau import platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.tuergroesse import GEBAEUDE, INHALTE

NAH = 48  # Pixel zwischen den Fußpunkten: weiter weg ist es ein anderes Stück derselben Sorte
GLEICH = 0.01
GEPRUEFT: dict[str, str] = {}


def karten() -> dict[str, list[str]]:
    """``{Kennung: [Grundfassung, Fassung …]}`` als Dateinamen ohne Endung, nur Karten mit Fassungen."""
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))
    ergebnis: dict[str, list[str]] = {}

    def gehe(knoten) -> None:
        if isinstance(knoten, dict):
            if "kennung" in knoten and isinstance(knoten.get("zustaende"), dict):
                dateien = [knoten["datei"], *knoten["zustaende"].values()]
                ergebnis[knoten["kennung"]] = list(dict.fromkeys(Path(d).stem for d in dateien))
            knoten = list(knoten.values())
        if isinstance(knoten, list):
            for teil in knoten:
                gehe(teil)

    gehe(orte)
    return ergebnis


def _fuss(stueck: dict) -> tuple[float, float]:
    return stueck["x"] + stueck["breite"] / 2, stueck["y"] + stueck["hoehe"]


def _abstand(a: dict, b: dict) -> float:
    (ax, ay), (bx, by) = _fuss(a), _fuss(b)
    return max(abs(ax - bx), abs(ay - by))


def _mass(stueck: dict) -> tuple[float, float]:
    return round(stueck["breite"], 1), round(stueck["hoehe"], 1)


def paare(grund: list[dict], fassung: list[dict]) -> list[tuple[dict, dict]]:
    """Ordnet jedem Stück der Fassung höchstens ein Stück der Grundfassung zu, eins zu eins: erst am
    selben Fußpunkt, dann gleiches Maß, dann das nächste. Was übrig bleibt, ist ein zusätzliches Stück
    (der Listentisch neben dem Schachtisch in Riverton) und wird nicht verglichen."""
    moeglich = [
        (_abstand(g, f) > GLEICH, _mass(g) != _mass(f), _abstand(g, f), i, k)
        for i, g in enumerate(grund)
        for k, f in enumerate(fassung)
        if g["name"] == f["name"] and _abstand(g, f) <= NAH
    ]
    grundfrei, fassungfrei, ergebnis = set(range(len(grund))), set(range(len(fassung))), []
    for *_, i, k in sorted(moeglich):
        if i in grundfrei and k in fassungfrei:
            grundfrei.remove(i)
            fassungfrei.remove(k)
            ergebnis.append((grund[i], fassung[k]))
    return ergebnis


def vergleiche(grund: list[dict], fassung: list[dict], katalog: dict) -> list[str]:
    """Unterschiede im Maß (alle Möbel) und in der Lage (Gebäude) zwischen zwei Fassungen.

    Beispiel: Kapelle 80 breit in der Grundfassung, 68 in der Fassung → ``mass``."""
    befunde = []
    for g, f in paare(grund, fassung):
        if g.get("zuschnitt") != f.get("zuschnitt"):
            continue  # halbes Zaunstück neben dem offenen Tor: ein anderes Stück, kein anderer Maßstab
        if _mass(g) != _mass(f):
            befunde.append(f"mass: {f['name']} {_mass(g)} gegen {_mass(f)}")
        elif katalog[f["name"]].get("art") in GEBAEUDE and _abstand(g, f) > GLEICH:
            befunde.append(f"lage: {f['name']} um {_abstand(g, f):.0f} Pixel verschoben")
    return befunde


def pruefe() -> list[str]:
    """Befunde aller Karten: jede Fassung gegen die Grundfassung."""
    katalog = lade_moebel()
    befunde = []
    for kennung, namen in karten().items():
        stuecke = [
            platziere(json.loads((INHALTE / "szenen" / f"{n}.json").read_text(encoding="utf-8")), katalog)[0]
            for n in namen
        ]
        for name, fassung in zip(namen[1:], stuecke[1:], strict=True):
            for text in vergleiche(stuecke[0], fassung, katalog):
                if f"{kennung}:{text.split()[1]}" not in GEPRUEFT:
                    befunde.append(f"{kennung} ({name}): {text}")
    return befunde


def main() -> int:
    if "--liste" in sys.argv:
        for kennung, namen in karten().items():
            print(f"{kennung}: {', '.join(namen)}")
    befunde = pruefe()
    print("\n".join([*befunde, f"{len(befunde)} Befunde"]))
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
