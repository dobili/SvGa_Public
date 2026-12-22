"""Einsteigen, aussteigen, abfahren: Zeigt das Bild das Fahrzeug, und steigen die richtigen Leute ein?

Zweck: Prüft jede Dialogzeile, die Ein- oder Aussteigen, Ankunft oder Abfahrt erzählt, und jede Zeile mit
``#fahrzeug:ROUTE>abfahrt``.
Warum (Foto des Autors, 22.12.2026, Cedar Creek): „Ihr steigt ein. Mr. Kettering schließt die Tür hinter
euch.“ stand über einer leeren Haltestelle, und laut Tag stiegen nur {held} und der Fahrer ein, obwohl Juno
mitfährt.
Befunde:
- ``kein_fahrzeug``: Die Zeile erzählt eine Fahrt, aber kein Fahrzeug steht oder kommt (``#fahrzeug`` in
  dieser Zeile oder ein noch stehendes aus dem Knoten), und kein Szenenbild liegt darüber.
- ``steht_nicht``: ``>abfahrt``, ohne dass das Fahrzeug irgendwo in der Datei ankommt oder laut Szene steht
  (``steht`` an der Route).
- ``fehlt_in_liste``: Wer laut Satz einsteigt („Du“, „Juno und du“, „Mama setzt sich ans Steuer“), fehlt in
  der Personenliste; „Ihr“ braucht außer ``held`` eine weitere Person, der Fahrer zählt nicht.
Ob die Begleitung des Moments vollständig einsteigt, prüft begleitluecke-lauf.cjs (Befund „einsteigen“) am
Spielverlauf; dass das Fahrzeug stehen bleibt, solange die Zeile steht, prüft die App (fahrzeugregie).
Eingaben: inhalte/abenteuer/dialoge/de/*.ink, szenen/*.json. Ausgabe: Befunde je Zeile.
Aufruf: python -m pipeline.abenteuer.einsteigen
Dauertest: pipeline/tests/test_abenteuer_einsteigen.py, „0 Befunde“; Ausnahmen mit Grund in GEPRUEFT.
"""

import json
import re
import sys
from collections.abc import Iterable
from dataclasses import dataclass
from pathlib import Path

DATEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"

# Schlüssel „Datei:Anfang der Zeile“ → Grund.
GEPRUEFT: dict[str, str] = {
    "weg-silicon-delacroix:Die Fähre legt ab.": "Die Karte ist das Deck der Fähre; {held} steht darauf.",
    "maple-falls-clubraum:Ein schwarzer Wagen hält vor der Schule. Ein Mann steigt aus": (
        "Blick aus dem Fenster des Clubraums; draußen ist von innen nicht zu sehen."
    ),
}

KNOTEN = re.compile(r"^={2,}\s*(?:function\s+)?(\w+)")
TAG = re.compile(r"#(\w+):([^#]*)")
# „ein“ oder „aus“ am Satzteilende: „steigt ein Feuerwerk auf“ ist kein Einsteigen.
FAHRT = re.compile(
    r"\b(steigst|steigt|steigen) (?:\w+ ){0,3}(ein|aus)(?=[.,;:!]|$)|\b(Fähre|Belle) legt ab\b"
)
EINSTIEG = re.compile(r"\b(steigst|steigt|steigen) (?:\w+ ){0,3}ein(?=[.,;:!]|$)|setzt sich ans Steuer")
NAMEN = {"Juno": "juno", "Mama": "mutter", "Sam": "sam", "Mr. Kettering": "kettering"}


@dataclass(frozen=True)
class Befund:
    """Ein Befund: Art, Datei, Zeilennummer und Text."""

    art: str
    datei: str
    nummer: int
    text: str


def tags(zeile: str) -> dict[str, str]:
    """Die Tags einer Ink-Zeile. Beispiel: „Hallo. #szenenbild:aus“ → {"szenenbild": "aus"}."""
    return {m[1]: m[2].strip() for m in TAG.finditer(zeile)}


def fehlende(text: str, liste: Iterable[str]) -> list[str]:
    """Wer laut Text einsteigt und nicht in der Liste steht.

    Beispiel: „Ihr steigt ein. Mr. Kettering schließt die Tür hinter euch.“ mit held, kettering →
    ["begleitung"], denn der Fahrer ist nicht das „Ihr“.
    """
    drin = set(liste)
    saetze = re.split(r"(?<!Mr)(?<!Mrs)\.\s+", text)
    satz = next((s for s in saetze if EINSTIEG.search(s)), None)
    if satz is None:
        return []
    # Nur Namen, die selbst einsteigen: „Juno und du steigt ein, Mama winkt“ → Juno, nicht Mama.
    teil = satz.split(", Mama winkt")[0]
    soll = {k for name, k in NAMEN.items() if name in teil}
    if re.search(r"\b(Du|du|Ihr)\b", teil):
        soll.add("held")
    fehlt = sorted(soll - drin)
    andere = " ".join(s for s in saetze if s is not satz)
    fahrer = {k for name, k in NAMEN.items() if name in andere}
    if teil.startswith("Ihr") and not drin - {"held"} - fahrer:
        fehlt.append("begleitung")
    return fehlt


def erzaehlt_fahrt(text: str, t: dict[str, str]) -> bool:
    """Erzählt die Zeile (nicht eine Figur) ein Ein- oder Aussteigen oder Ablegen?"""
    return t.get("sprecher", "erzaehler") == "erzaehler" and bool(FAHRT.search(text))


def stehende_routen(daten: Path = DATEN) -> set[str]:
    """Routen, deren Fahrzeug in einer Szene von sich aus am Halt steht (Feld ``steht``)."""
    namen = set()
    for datei in (daten / "szenen").glob("*.json"):
        for route in json.loads(datei.read_text(encoding="utf-8")).get("verkehr") or []:
            if route.get("steht"):
                namen.add(route["name"])
    return namen


def pruefe(datei: str, zeilen: list[str], stehend: set[str]) -> list[Befund]:
    """Die Befunde einer Ink-Datei, Knoten für Knoten in der Reihenfolge der Zeilen."""
    befunde: list[Befund] = []
    angekommen: set[str] = set()
    ankuenfte = {m[1] for z in zeilen for m in re.finditer(r"#fahrzeug:(\w+)>ankunft", z)}
    bild = False
    for nummer, roh in enumerate(zeilen, 1):
        zeile = roh.strip()
        if KNOTEN.match(zeile):
            angekommen, bild = set(), False
        if not zeile or zeile.startswith(("//", "VAR", "~", "=")):
            continue
        text, t = zeile.split(" #")[0].strip(), tags(zeile)
        if "szenenbild" in t:
            bild = t["szenenbild"] != "aus"
        route, _, was = t.get("fahrzeug", "").partition(">")
        if was.startswith("ankunft"):
            angekommen.add(route)
        if was.startswith("abfahrt"):
            if route not in ankuenfte | stehend:
                befunde.append(Befund("steht_nicht", datei, nummer, text))
            liste = [n.strip() for n in was.partition(":")[2].split(",") if n.strip()]
            befunde += [Befund(f"fehlt_in_liste {w}", datei, nummer, text) for w in fehlende(text, liste)]
        elif (
            t.get("sprecher", "erzaehler") == "erzaehler" and FAHRT.search(text) and not (bild or angekommen)
        ):
            befunde.append(Befund("kein_fahrzeug", datei, nummer, text))
    return befunde


def alle(daten: Path = DATEN) -> list[Befund]:
    """Befunde aller deutschen Dialoge, auch die geprüften."""
    stehend = stehende_routen(daten)
    return [
        b
        for pfad in sorted((daten / "dialoge" / "de").glob("*.ink"))
        for b in pruefe(pfad.stem, pfad.read_text(encoding="utf-8").splitlines(), stehend)
    ]


def _ausnahme(b: Befund) -> str | None:
    return next((k for k in GEPRUEFT if f"{b.datei}:{b.text}".startswith(k)), None)


def befunde(daten: Path = DATEN) -> list[Befund]:
    """Befunde ohne die geprüften Ausnahmen."""
    return [b for b in alle(daten) if _ausnahme(b) is None]


def veraltete(daten: Path = DATEN) -> list[str]:
    """Ausnahmen, zu denen es keinen Befund mehr gibt."""
    benutzt = {_ausnahme(b) for b in alle(daten)}
    return [k for k in GEPRUEFT if k not in benutzt]


def main() -> int:
    """Gibt die Befunde aus; Rückgabewert 1, wenn es welche gibt."""
    liste = befunde()
    for b in liste:
        print(f"{b.art} {b.datei}.ink:{b.nummer} „{b.text[:110]}“")
    print(f"{len(liste)} Befunde")
    return 1 if liste else 0


if __name__ == "__main__":
    sys.exit(main())
