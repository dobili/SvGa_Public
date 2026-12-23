"""Ereignisfolge: Wechselt die Karte unter den Füßen des Helden, lässt der Text Zeit, wo er sie verlangt?

Warum: Befund des Autors (8.12.2026 abends): Nach dem Sieg gegen Slick im Riverton-Pavillon wechselte
sofort die Kartenfassung (Umbau zum neuen Pavillon), der Text sagte „wir fahren noch einmal hin“, und
der Held stand noch im Pavillon. Grundsätze des Autors: Zwischen einem Ereignis und dem, was es
auslöst, vergeht Zeit, wenn die Geschichte es verlangt. Eine Karte, die sich dadurch ändert, wechselt
nicht, solange der Held auf ihr steht.

Vorgehen:
- Schalter: Variablen, die etwas auf einer Karte umschalten. Aus orte.json die Bedingungen der
  Kartenfassungen (``zustaende``) und der Figuren (``wenn``, auf den Karten, auf denen die Figur
  steht), aus den Szenen die Bedingungen der Möbel (``wenn``).
- Jeder Dialog wird von seinen Einstiegen aus (sichtbarkeit_karte.py: Figur, Auslöser, Eingang; je
  Karte) über den Ink-Fluss abgegangen (inkfluss.py, ohne Variablenwerte).
- **unter_den_fuessen:** Eine Zeile setzt (``~ x = …``) einen Schalter der Karte, auf der der Dialog
  spielt, und von ihr aus erreicht der Dialog keinen Zeitsprung oder Ortswechsel mehr (``#uhr``,
  ``#szenenbild``, ``reise(…)``): Die Fassung wechselt, während der Held dasteht.
- **zeit_fehlt:** Nach dem Setzen eines Schalters erzählt eine Zeile Abstand („fahrt noch einmal hin“,
  „ein paar Tage später“, „inzwischen“, „umgebaut“, „neu eröffnet“ …; ABSTAND), ohne dass dazwischen
  ein Zeitsprung oder Ortswechsel steht.
- **zu_frueh:** Eine Zeile kündigt etwas für später an („morgen“, „nächste Woche“, „in ein paar Tagen“;
  SPAETER) und setzt in derselben oder der nächsten Zeile einen Schalter dieser Karte, ohne Sprung.

- **bild_nach_ansprechen:** Das Gespräch einer Figur beginnt mit einem Szenenbild: Sie hat den Helden
  schon angesprochen, dann erst vergeht die Zeit davor (ereignisfolge_bild.py, Clubraum 23.12.2026).

Jeder Fund ist behoben oder steht mit Grund in ``ereignisfolge_geprueft.GEPRUEFT``. Der Dauertest
(pipeline/tests/test_abenteuer_ereignisfolge.py) hält die offenen Funde unter einer Obergrenze, die nur
sinken darf. Regel: MENSCHLICHES_AUGE G6, G15, X3.

Aufruf: ``python -m pipeline.abenteuer.ereignisfolge [--bericht DATEI]``.
Abhängigkeiten: figurenort.py, inkfluss.py, sichtbarkeit_karte.py, textgegenstand_muster.AKT.
"""

import json
import re
import sys
from collections import deque
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.ereignisfolge_bild import bilder_am_anfang
from pipeline.abenteuer.ereignisfolge_geprueft import GEPRUEFT
from pipeline.abenteuer.figurenort import DATEN, _fluss, lade_orte
from pipeline.abenteuer.inkfluss import erreichbar
from pipeline.abenteuer.sichtbarkeit_karte import lade_karten
from pipeline.abenteuer.textgegenstand_muster import AKT

BEZEICHNER = re.compile(r"\b([a-z]\w*)\b")
SCHLUESSELWORTE = {"und", "oder", "nicht", "true", "false", "wahr", "falsch"}
ZUWEISUNG = re.compile(r"^\s*~\s*(\w+)\s*(?:=|\+=|-=|\+\+)")
SPRUNG = re.compile(r"#uhr\b|#szenenbild\b|\breise\(")
# Was die Karte deckt oder wechselt: Szenenbild über der Karte, Reise auf eine andere Karte.
DECKT = re.compile(r"#szenenbild\b|\breise\(")
ABSTAND = re.compile(
    r"\b(?:noch einmal hin|wieder hin|ein paar Tage später|Tage später|Wochen später|eine Woche später|"
    r"inzwischen|umgebaut|neu eröffnet|als (?:ihr|wir|du) zurück\w*|bei (?:eurer|deiner) Rückkehr|"
    r"seitdem|mittlerweile)\b",
    re.I,
)
SPAETER = re.compile(
    r"\b(?:morgen|übermorgen|nächste Woche|in ein paar Tagen|in einer Woche|bald|später)\b", re.I
)


@dataclass
class Fund:
    """Ein Fund: Prüfung, Variable, Fundstelle, Karte, Text."""

    pruefung: str
    variable: str
    datei: str
    zeile: int
    knoten: str
    karte: str
    text: str

    @property
    def schluessel(self) -> str:
        """Kennung für GEPRUEFT: „Prüfung:Variable:Datei.Knoten@Karte“."""
        return f"{self.pruefung}:{self.variable}:{self.datei}.{self.knoten}@{self.karte}"


def variablen(bedingung: str) -> set[str]:
    """Die Variablen einer Bedingung. Beispiel: „nadelIronwood >= 1 und nicht x“ → {nadelIronwood, x}."""
    return {v for v in BEZEICHNER.findall(bedingung) if v not in SCHLUESSELWORTE}


def _objektnamen(pfad: Path) -> set[str]:
    if not pfad.exists():
        return set()
    roh = json.loads(pfad.read_text(encoding="utf-8"))
    return {o.get("name", "") for e in roh.get("layers", []) for o in e.get("objects") or []}


RANG = {"fassung": 0, "moebel": 1, "figur": 2}


def schalter(daten: Path = DATEN) -> dict[str, dict[str, str]]:
    """Variable → {Karte: Art}, Art „fassung“, „moebel“ oder „figur“ (die stärkste zählt)."""
    ergebnis: dict[str, dict[str, str]] = {}

    def trage(bedingung: str, karte: str, art: str) -> None:
        for v in variablen(bedingung):
            bisher = ergebnis.setdefault(v, {}).get(karte)
            if bisher is None or RANG[art] < RANG[bisher]:
                ergebnis[v][karte] = art

    for ort in lade_orte(daten):
        namen_je_karte = {}
        for angabe in ort["karten"]:
            dateien = [angabe["datei"], *(angabe.get("zustaende") or {}).values()]
            namen_je_karte[angabe["kennung"]] = set().union(*(_objektnamen(daten / d) for d in dateien))
            spaet = set(angabe.get("fassung_beim_betreten") or [])
            for bedingung in angabe.get("zustaende") or {}:
                if bedingung in spaet:  # gilt erst beim nächsten Betreten (orte.json, 8.12.2026)
                    continue
                trage(bedingung, angabe["kennung"], "fassung")
            szene = daten / "szenen" / Path(angabe["datei"]).name
            if szene.exists():
                for eintrag in json.loads(szene.read_text(encoding="utf-8")).get("moebel", []):
                    if eintrag.get("wenn"):
                        trage(eintrag["wenn"], angabe["kennung"], "moebel")
        for figur in ort.get("figuren", []):
            name = figur["kennung"].split(".", 1)[1]
            for karte, namen in namen_je_karte.items():
                if figur.get("wenn") and name in namen:
                    trage(figur["wenn"], karte, "figur")
    return ergebnis


def _sichtbar_danach(fluss, index: int) -> bool:
    """Zeigt der Dialog nach Zeile ``index`` noch eine Zeile, bevor Szenenbild oder Reise die Karte decken?"""
    schlange, besucht = deque(sorted(fluss.nachfolger.get(index, ()))), set()
    while schlange:
        i = schlange.popleft()
        if i in besucht:
            continue
        besucht.add(i)
        text = fluss.zeilen[i].text
        if DECKT.search(text):
            continue
        if "#sprecher" in text and text.split("#")[0].strip():
            return True
        schlange.extend(sorted(fluss.nachfolger.get(i, ())))
    return False


def _pruefe_einstieg(
    fluss, start: int, datei: str, karte: str, schalt: dict[str, set[str]], funde: dict
) -> None:
    """Breitensuche über den Fluss; Stand je Pfad: gesetzte Schalter seit dem letzten Sprung."""

    def fund(pruefung: str, variable: str, zeile) -> None:
        f = Fund(pruefung, variable, datei, zeile.nummer, zeile.knoten, karte, zeile.text.strip()[:140])
        funde.setdefault(f.schluessel, f)

    schlange = deque([(start, frozenset(), "")])
    besucht = {start}
    while schlange:
        index, gesetzt, vorher = schlange.popleft()
        zeile = fluss.zeilen[index]
        text = zeile.text
        if SPRUNG.search(text):
            gesetzt = frozenset()
        treffer = ZUWEISUNG.match(text)
        if treffer and karte in schalt.get(treffer.group(1), {}):
            variable = treffer.group(1)
            art = schalt[variable][karte]
            if _sichtbar_danach(fluss, index):
                weiter_mit_sprung = any(
                    DECKT.search(fluss.zeilen[i].text) for i in erreichbar(fluss, index) if i != index
                )
                fund(
                    ("vor_dem_sprung" if weiter_mit_sprung else "unter_den_fuessen")
                    + ("" if art == "fassung" else "_" + art),
                    variable,
                    zeile,
                )
            if SPAETER.search(vorher):
                fund("zu_frueh", variable, zeile)
            gesetzt = gesetzt | {variable}
        elif gesetzt and "#sprecher" in text and ABSTAND.search(text.split("#")[0]):
            fund("zeit_fehlt", sorted(gesetzt)[0], zeile)
        inhalt = text.split("#")[0].strip()
        for weiter in sorted(fluss.nachfolger.get(index, ())):
            if weiter not in besucht:
                besucht.add(weiter)
                schlange.append((weiter, gesetzt, inhalt or vorher))


def funde(daten: Path = DATEN) -> list[Fund]:
    """Alle Funde, je Schlüssel einmal."""
    schalt = schalter(daten)
    _, einstiege = lade_karten(daten)
    gefunden: dict[str, Fund] = {}
    for einstieg in sorted(set(einstiege), key=lambda e: (e.karte, e.dialog, e.art, e.name)):
        datei, _, knoten = einstieg.dialog.partition(".")
        fluss = _fluss(daten, datei)
        start = fluss.namen.get((knoten,)) if fluss else None
        if start is not None:
            _pruefe_einstieg(fluss, start, datei, einstieg.karte, schalt, gefunden)
            if einstieg.art == "figur":
                for bild, index in bilder_am_anfang(fluss, start):
                    z = fluss.zeilen[index]
                    text = z.text.strip()[:140]
                    f = Fund("bild_nach_ansprechen", bild, datei, z.nummer, z.knoten, einstieg.karte, text)
                    gefunden.setdefault(f.schluessel, f)
    return sorted(gefunden.values(), key=lambda f: (f.datei, f.zeile, f.pruefung))


def offene(alle: list[Fund]) -> list[Fund]:
    """Funde ohne Grund in GEPRUEFT."""
    return [f for f in alle if f.schluessel not in GEPRUEFT]


def zeile_fuer(fund: Fund) -> str:
    """Eine Zeile der Liste."""
    ort = f"{fund.datei}.ink:{fund.zeile}"
    return f"{ort} {fund.pruefung} {fund.variable} auf {fund.karte} ({fund.knoten}): {fund.text[:90]}"


def bericht(alle: list[Fund]) -> str:
    """Markdown nach Akt und Datei (nur offene Funde)."""
    zeilen = [f"# Ereignisfolge\n\n{len(alle)} Funde, {len(offene(alle))} offen.\n"]
    for akt in (1, 2, 3, 4):
        auswahl = [f for f in offene(alle) if AKT.get(f.karte.split(".")[0], 4) == akt]
        zeilen.append(f"\n## Akt {akt} ({len(auswahl)})\n")
        zeilen += ["- " + zeile_fuer(f) for f in auswahl]
    return "\n".join(zeilen) + "\n"


def main(argumente: list[str] | None = None) -> int:
    """Druckt die offenen Funde und schreibt mit ``--bericht`` die Liste nach Akt."""
    argumente = sys.argv[1:] if argumente is None else argumente
    alle = funde()
    for fund in offene(alle):
        print(zeile_fuer(fund))
    if "--bericht" in argumente:
        ziel = Path(argumente[argumente.index("--bericht") + 1])
        ziel.parent.mkdir(parents=True, exist_ok=True)
        ziel.write_text(bericht(alle), encoding="utf-8")
    zahlen: dict[str, int] = {}
    for f in offene(alle):
        zahlen[f.pruefung] = zahlen.get(f.pruefung, 0) + 1
    print(f"{len(alle)} Funde, {len(offene(alle))} offen: {zahlen}")
    return 1 if offene(alle) else 0


if __name__ == "__main__":
    sys.exit(main())
