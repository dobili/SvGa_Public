"""Verkehrsstau: Niemand steht auf einer Fahrspur oder geht auf ihr entlang.

Warum (Fund 24.12.2026, Campus Silicon Bay): Der Wachmann ging seine Runde auf der Uferstraße, und
Autos warteten dauerhaft hinter ihm. Fahrzeuge halten vor jeder Figur (verkehr.ts, wegFrei), und
Statisten bewegen sich nur in der Nähe des Helden: Wer auf der Spur steht oder ihr folgt, hält die
Straße an. Wer sie nur überquert, gibt sie gleich wieder frei und zählt nicht.

Befunde je Karte, Spur und Person:

- **steht**: Figur der Szene, Station eines Tagesablaufs oder fester Statist auf einem Spurfeld.
- **längs**: Laufweg eines Statisten, Tiers oder Roboters am Boden mit mindestens LAENGS Feldern
  hintereinander auf einer Spur (Fliegende zählen nicht).

Story-Routen (``story``) zählen nicht: Dort bestimmt der Dialog, wer Platz macht. Gemessen wird im
Spiel mit app/tests/durchlauf/verkehrszeuge.spec.ts. Ausnahmen mit Grund in GEPRUEFT.
Aufruf und Dauertest über verkehrsweg.py (``python -m pipeline.abenteuer.verkehrsweg``).
Abhängigkeiten: laufpunkte.py (Laufwege), figurenort.py (Karten und ihre Fassungen).
"""

import json
from pathlib import Path

from pipeline.abenteuer.figurenort import DATEN, lade_orte
from pipeline.abenteuer.laufpunkte import Feld, kacheln, laufweg

LAENGS = 4  # Felder hintereinander auf einer Spur; schräges Überqueren braucht höchstens drei

_NIA = (
    "Gewollt (Ergänzung des Autors 21.12.2026): Nia versperrt mit dem Board halb die Landstraße, die "
    "Autos warten; nach dem Gespräch rollt sie an den Rand (niaAmRand, tagesablaeufe.json, 84,14)"
)

# „karte:person:steht@x,y“ oder „karte:person:längs“ → Grund; gilt für alle Fassungen der Karte.
GEPRUEFT: dict[str, str] = {
    "wegMapleCedar.landstrasse:gegnerin:steht@82,15": _NIA,
    "wegMapleCedar.landstrasse:radfahrer:längs": (
        "Ein Radfahrer gehört auf die Straße, und er wartet neben der Spur (61,15). Gemessen "
        "24.12.2026 (verkehrszeuge.spec.ts, 120 s): vier von sechs Autos fuhren durch, längster Halt "
        "1,5 s. Dass er außer Sicht nicht auf der Spur stehen bleibt, regelt die App (verkehr.ts)"
    ),
}


def laengster_abschnitt(weg: list[Feld], spur: set[Feld]) -> int:
    """Meiste Felder hintereinander von ``weg`` auf ``spur``. Beispiel: Querung einer Spur → 1."""
    laengster = jetzt = 0
    for feld in weg:
        jetzt = jetzt + 1 if feld in spur else 0
        laengster = max(laengster, jetzt)
    return laengster


def stationen_je_szene(daten: Path = DATEN) -> dict[str, list[tuple[str, Feld]]]:
    """Szenenname → (Person, Feld) aller Stationen der Tagesabläufe, für jede Fassung der Karte."""
    figuren = json.loads((daten / "tagesablaeufe.json").read_text(encoding="utf-8"))["figuren"]
    je_karte: dict[str, set[tuple[str, Feld]]] = {}
    for person, ablauf in figuren.items():
        for block in ablauf.get("bloecke") or []:
            if block.get("karte") and block.get("feld"):
                je_karte.setdefault(block["karte"], set()).add((person, tuple(block["feld"])))
    aus: dict[str, list[tuple[str, Feld]]] = {}
    for ort in lade_orte(daten):
        for karte in ort["karten"]:
            for datei in {karte["datei"], *(karte.get("zustaende") or {}).values()}:
                aus[Path(datei).stem] = sorted(je_karte.get(karte["kennung"], ()))
    return aus


def staubefunde(name: str, szene: dict, spuren: dict[str, set[Feld]], stationen: list) -> list[str]:
    """Befunde einer Szene. ``spuren``: Spurname → Felder; ``stationen``: (Person, Feld).

    Beispiel: Ellis 16,36 → 40,36 auf der Uferstraße (Reihe 36) → „längs, 25 Felder“.
    """
    stehende = [(f["name"], tuple(f["feld"])) for f in szene.get("figuren", [])] + list(stationen)
    wege = []
    for b in szene.get("belebung", []):
        if b.get("eigenschaften", {}).get("verhalten") == "fliegen":
            continue
        if lauf := laufweg({**b, "typ": "statist"}):  # Tiere und Roboter gehen dieselben Wege
            wege.append((b["name"], kacheln(lauf)))
        elif b.get("typ") == "statist":
            stehende.append((b["name"], tuple(b["feld"])))
    aus = []
    karte = szene.get("karte", name)
    for spur, felder in spuren.items():
        for wer, feld in sorted(set(stehende)):
            if feld in felder and f"{karte}:{wer}:steht@{feld[0]},{feld[1]}" not in GEPRUEFT:
                aus.append(f"{name} {spur}: {wer} steht auf der Fahrspur bei {feld}")
        for wer, weg in wege:
            lang = laengster_abschnitt(weg, felder)
            if lang >= LAENGS and f"{karte}:{wer}:längs" not in GEPRUEFT:
                aus.append(f"{name} {spur}: {wer} geht {lang} Felder auf der Fahrspur entlang")
    return aus
