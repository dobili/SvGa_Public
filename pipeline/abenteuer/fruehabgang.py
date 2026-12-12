"""Früher Abgang: Eine Variable lässt eine Figur verschwinden, und derselbe Knoten braucht sie danach noch.

Warum: Befund des Autors (12.12.2026 abends, Hütte in Summit City, Fotos befunde-1212b/5 und 6):
„Hier wieder Geschehnisse und Dialoge ohne die passenden Personen im Raum.“ ``victor_krise`` setzte
in der ersten Zeile ``victorKriseGesehen = true``. Genau diese Variable beendet ``wenn`` und
``auftritt.wartet`` der Figur ``summitCity.victorHuette``; die App ließ {rivale} daraufhin gleich
wieder hinausgehen (regeln/auftritt.ts), während der Text die ganze Partie erzählt. ereignisfolge.py
meldet den Wechsel zwar (``unter_den_fuessen_figur``), nimmt ihn aber als gewollten Auftritt hin
(GEPRUEFT ``_AUFTRITT``), weil sie nicht nachsieht, ob die Figur danach noch gebraucht wird.

Vorgehen: Für jede wartende Figur in orte.json (``auftritt.wartet``: unsichtbar in der Tür, bis ein
``#gehe`` sie hereinholt), deren ``wenn`` „nicht X“ enthält, wird in allen deutschen Dialogen jede
Zeile ``~ X = true`` gesucht. Holt eine spätere Zeile desselben Knotens die Figur erst herein
(``#gehe`` auf ein Feld oder zum Helden), ist das ein Fund **fruehabgang**: Die Bedingung ist dann
schon falsch. Sichtbare Figuren wechselt die App erst beim Neuaufbau der Karte, sie zählen nicht.
Beheben heißt: die Zuweisung
hinter den letzten Auftritt der Figur legen. Regel: MENSCHLICHES_AUGE G1, X1.

Aufruf: ``python -m pipeline.abenteuer.fruehabgang``. Dauertest: pipeline/tests/test_abenteuer_fruehabgang.py
(„0 offen“, Ausnahmen mit Grund in ``GEPRUEFT``).
Abhängigkeiten: Standardbibliothek.

Beispiel: victor_krise, „~ victorKriseGesehen = true“ vor „#gehe:victorHuette>6,7“ → Fund.
"""

import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[2]
DATEN = WURZEL / "inhalte" / "abenteuer"
KNOTEN = re.compile(r"^\s*===\s*(\w+)\s*===")
ZUWEISUNG = re.compile(r"^\s*~\s*(\w+)\s*=\s*true\b")
FELD = re.compile(r"^\d+,\d+$")

# „Datei.Knoten:Figur“ → Grund.
GEPRUEFT: dict[str, str] = {}


@dataclass(frozen=True)
class Fund:
    """Eine Zuweisung, nach der der Knoten die verschwindende Figur noch braucht."""

    datei: str
    knoten: str
    zeile: int
    variable: str
    figur: str
    spaeter: int

    @property
    def schluessel(self) -> str:
        """Kennung für ``GEPRUEFT``."""
        return f"{self.datei}.{self.knoten}:{self.figur}"


def verschwindende(daten: Path = DATEN) -> dict[str, list[tuple[str, str]]]:
    """Variable → [(Objektname der Figur, Person)], für Figuren mit „nicht Variable“ in ihrem wenn."""
    orte = json.loads((daten / "orte.json").read_text(encoding="utf-8"))["orte"]
    erg: dict[str, list[tuple[str, str]]] = {}
    for ort in orte:
        personen: dict[str, int] = {}
        for f in ort.get("figuren", []):
            personen[f["name"]] = personen.get(f["name"], 0) + 1
        for f in ort.get("figuren", []):
            name = f["kennung"].split(".", 1)[1]
            person = f["name"].split(".")[1] if personen[f["name"]] == 1 else ""
            # Nur wartende Figuren (auftritt.wartet): Sie stehen unsichtbar in der Tür, bis ein #gehe sie
            # hereinholt. Sichtbare Figuren wechselt die App erst beim Neuaufbau der Karte (auftritt.ts).
            if not (f.get("auftritt") or {}).get("wartet"):
                continue
            for var in set(re.findall(r"\bnicht\s+(\w+)", f.get("wenn", ""))):
                erg.setdefault(var, []).append((name, person))
    return erg


def _nennt(text: str, figur: str, person: str) -> bool:
    """Braucht die Zeile die Figur noch (ohne #gehe hinaus in einen Übergang)?"""
    for wert in re.findall(r"#gehe:(\S+)", text):
        for teil in wert.split(";"):
            wer, _, wohin = teil.partition(">")
            ziel = wohin.split(">")[0]
            if wer == figur and (FELD.match(ziel) or ziel == "held"):
                return True
    return False


def funde(daten: Path = DATEN) -> list[Fund]:
    """Alle frühen Abgänge in den deutschen Dialogen (GEPRUEFT eingeschlossen)."""
    karte = verschwindende(daten)
    liste = []
    for pfad in sorted((daten / "dialoge" / "de").glob("*.ink")):
        knoten, zeilen = "", pfad.read_text(encoding="utf-8").splitlines()
        for i, roh in enumerate(zeilen):
            if m := KNOTEN.match(roh):
                knoten = m.group(1)
                continue
            z = ZUWEISUNG.match(roh)
            if not z or z.group(1) not in karte:
                continue
            liste += _spaeter(pfad.stem, knoten, zeilen, i, z.group(1), karte[z.group(1)])
    return liste


def _spaeter(datei: str, knoten: str, zeilen: list[str], i: int, var: str, figuren) -> list[Fund]:
    """Funde zu einer Zuweisung: spätere Zeilen desselben Knotens, die eine der Figuren nennen."""
    erg = []
    for figur, person in figuren:
        for j in range(i + 1, len(zeilen)):
            if KNOTEN.match(zeilen[j]):
                break
            if not zeilen[j].lstrip().startswith("//") and _nennt(zeilen[j], figur, person):
                erg.append(Fund(datei, knoten, i + 1, var, figur, j + 1))
                break
    return erg


def offene(liste: list[Fund]) -> list[Fund]:
    """Funde ohne Eintrag in ``GEPRUEFT``."""
    return [f for f in liste if f.schluessel not in GEPRUEFT]


def main(argumente: list[str] | None = None) -> int:
    """Liste ausgeben; Rückgabe 1 bei offenen Funden."""
    del argumente
    liste = funde()
    offen = offene(liste)
    for f in liste:
        status = "offen  " if f in offen else "geprüft"
        print(f"{status}  {f.datei}.ink:{f.zeile} ~ {f.variable} → {f.figur} noch in Zeile {f.spaeter}")
    print(f"{len(liste)} Funde, {len(offen)} offen")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
