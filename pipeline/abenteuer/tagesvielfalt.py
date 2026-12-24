"""Tagesvielfalt: Jede benannte Figur hat einen Tag, der zur Rolle passt (Dauertest).

Warum: Auftrag des Autors vom 16.12.2026: „Jede Figur hat einen logischen Tagesablauf und steht
nicht einfach dumm herum.“ Die Prüfung tagesablauf.py stellt sicher, dass ein Ablauf das Spiel
nicht stört (Wand, Doppelbelegung, Questfigur); diese Prüfung zählt, ob er überhaupt etwas tut.

Geprüft je Person (Bild der Figur, wie tagesablauf_grundlagen.personennamen):

1. ``ohne_ablauf``: Die Person hat keinen Eintrag in inhalte/abenteuer/tagesablaeufe.json.
2. ``stationen``: Weniger als ``MIN_STATIONEN`` verschiedene Plätze (Karte und Feld) über den Tag.
3. ``karten``: Alle Plätze auf einer Karte, obwohl der Heimatort mehr als eine Karte hat.

Ausgenommen sind Personen, die der Geschichte folgen (``folgt_geschichte``), Geister, Personen nur
aus Erinnerungen (eigene Zeit, kein Tag) und Einträge mit ``vielfalt_ausnahme`` (Grund als Text,
etwa „Leuchtturmwärter, Turm ist die einzige Karte, auf der er gebraucht wird“). Ein Dienst allein ist
kein Grund: Auch ein Wärter oder Wachposten hat Pausen (Hauptchat, 16.12.2026). Figuren mit einem
Statistenbild (``figuren/statist.X.png``, seit 24.12.2026) sind namenlose Leute einer einzelnen Szene
(die Mitspieler der Turniere) und haben keinen Tag.

Aufruf: ``python -m pipeline.abenteuer.tagesvielfalt [--staffel N] [--alle]`` (Befunde je Ort,
mit --alle auch die Personen ohne Befund). Dauertest: pipeline/tests/test_abenteuer_tagesvielfalt.py
mit einer Obergrenze je Staffel, die nur sinkt (Staffel 1: Akt 1 und 2, S1; Staffel 2: Akt 3 und 4,
S2).
"""

import argparse
import json
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.kartenbau import INHALTE
from pipeline.abenteuer.tagesablauf_grundlagen import EIGENE_ZEIT, personennamen

MIN_STATIONEN = 3  # verschiedene Plätze je Tag (Hauptchat, 16.12.2026)
STATISTENBILD = "statist."  # namenlose Leute einer Szene, keine benannte Person
MIN_KARTEN = 2  # Karten je Tag, wo der Ort mehr als eine hat


@dataclass(frozen=True)
class Befund:
    """Eine Person, deren Tag zu wenig tut."""

    person: str
    ort: str
    staffel: int
    art: str  # ohne_ablauf, stationen, karten
    text: str


def lade_orte() -> list[dict]:
    """Die Orte aus inhalte/abenteuer/orte.json."""
    return json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]


def lade_ablaeufe() -> dict[str, dict]:
    """Die Abläufe aus inhalte/abenteuer/tagesablaeufe.json."""
    return json.loads((INHALTE / "tagesablaeufe.json").read_text(encoding="utf-8"))["figuren"]


def heimat(orte: list[dict], ablaeufe: dict[str, dict]) -> dict[str, tuple[str, bool]]:
    """Person → (Heimatort, Geist). Heimat ist der Ort des Ablaufs, sonst der erste Ort mit einer
    Figur der Person. Beispiel: mutterAussen und mutterDiner gehören zur Person „mutter“ in Maple
    Falls."""
    name_von = personennamen(orte, set(ablaeufe))
    ergebnis: dict[str, tuple[str, bool]] = {}
    for ort in orte:
        for f in ort["figuren"]:
            if Path(f["sprite"]).name.startswith(STATISTENBILD):
                continue
            person = name_von[Path(f["sprite"]).stem]
            alt_ort, alt_geist = ergebnis.get(person, (ort["kennung"], False))
            ergebnis[person] = (alt_ort, alt_geist or bool(f.get("geist")))
    for person, (ort, geist) in list(ergebnis.items()):
        eigener = ablaeufe.get(person, {}).get("ort")
        ergebnis[person] = (eigener or ort, geist)
    return ergebnis


def stationen(eintrag: dict) -> tuple[set[tuple[str, tuple[int, ...]]], set[str]]:
    """Plätze (Karte, Feld) und Karten eines Ablaufs, ohne unsichtbare Blöcke (Schlaf, zuhause)."""
    plaetze = {(b["karte"], tuple(b.get("feld", []))) for b in eintrag.get("bloecke", []) if b.get("karte")}
    return plaetze, {k for k, _ in plaetze}


def ausgenommen(person: str, ort: str, geist: bool, eintrag: dict | None) -> bool:
    """Folgt der Geschichte, Geist, Erinnerung oder Ausnahme mit Grund."""
    if geist or ort.startswith(EIGENE_ZEIT):
        return True
    return bool(eintrag and (eintrag.get("folgt_geschichte") or eintrag.get("vielfalt_ausnahme")))


def pruefe(orte: list[dict] | None = None, ablaeufe: dict[str, dict] | None = None) -> list[Befund]:
    """Alle Personen aller Orte: Befunde nach den drei Regeln oben, in der Reihenfolge der Orte."""
    orte = orte if orte is not None else lade_orte()
    ablaeufe = ablaeufe if ablaeufe is not None else lade_ablaeufe()
    ortsdaten = {o["kennung"]: o for o in orte}
    befunde = []
    for person, (ort, geist) in heimat(orte, ablaeufe).items():
        eintrag = ablaeufe.get(person)
        if ausgenommen(person, ort, geist, eintrag) or ort not in ortsdaten:
            continue
        staffel = int(ortsdaten[ort].get("staffel", 0))
        if eintrag is None:
            befunde.append(Befund(person, ort, staffel, "ohne_ablauf", "kein Tagesablauf"))
            continue
        plaetze, karten = stationen(eintrag)
        if len(plaetze) < MIN_STATIONEN:
            befunde.append(Befund(person, ort, staffel, "stationen", f"{len(plaetze)} Plätze"))
        elif len(ortsdaten[ort]["karten"]) > 1 and len(karten) < MIN_KARTEN:
            befunde.append(Befund(person, ort, staffel, "karten", f"nur {sorted(karten)[0]}"))
    return befunde


def zaehle_je_staffel(befunde: list[Befund]) -> dict[int, int]:
    """Staffel → Anzahl Befunde (für die Obergrenzen des Dauertests)."""
    zahl: dict[int, int] = {}
    for b in befunde:
        zahl[b.staffel] = zahl.get(b.staffel, 0) + 1
    return zahl


def main() -> int:
    """Befunde je Ort ausgeben; Rückgabe 1 bei Befund."""
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("--staffel", type=int, help="nur diese Staffel (1: Akt 1 und 2, 2: Akt 3 und 4)")
    befunde = [b for b in pruefe() if teile.parse_args().staffel in (None, b.staffel)]
    ort = None
    for b in befunde:
        if b.ort != ort:
            ort = b.ort
            print(f"## {ort}")
        print(f"  {b.person}: {b.art} ({b.text})")
    print(f"{len(befunde)} Befunde, je Staffel {zaehle_je_staffel(befunde)}")
    return 1 if befunde else 0


if __name__ == "__main__":
    raise SystemExit(main())
