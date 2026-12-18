"""Momentstellung: Momente frei gespielter Partien behaupten keine bestimmte Stellung.

Warum: Befund B7 des Autors (18.12.2026): In Partien, die der Spieler frei spielt, erzählt ein
Moment („Seine Springer decken einander, jagen deinen Turm fort …“) eine Lage, die auf dem Brett
gar nicht steht. Ein Moment kommt nach Zugnummer (``zug``, ``abZug``) oder nach Uhr (``uhrUnter``);
die Stellung zu diesem Zeitpunkt hängt von den Zügen des Spielers ab. Nur Momente mit ``merkmal``
(die App prüft die Lage, etwa ``gabelGegeben``) oder ``zugerraten`` dürfen vom Brett erzählen.

Regel: Je Moment ohne ``merkmal`` und ohne ``zugerraten`` werden die gesagten Zeilen gelesen
(Text aus ``texte/de.json`` oder der Ink-Knoten aus ``dialoge/de``, ohne Kommentare, Tags und
Wahltexte). Befund, wenn eine Zeile ein Feld nennt (e4, h7) oder eine Figur mit einer Lage oder
Handlung verbindet („ein Bauer steht vor ihrem König“, „ihre Figuren rücken zurück“). Sätze über
die Spielweise („Sie spielt, wie man über Eis geht“) sind frei. Abhilfe: Text stellungsneutral,
Bedingung mit ``merkmal`` oder ``vorspiel`` (die App spielt eine feste Linie beider Seiten, seit
18.12.2026): Ein Moment, dessen ``zug`` oder ``abZug`` höchstens die Zahl der vorgespielten Züge des
Helden ist, steht auf einer bekannten Stellung und ist frei. Ausnahmen in ``GEPRUEFT``
(Schlüssel „kennung#index“) mit Grund.

Aufruf: ``python -m pipeline.abenteuer.momentstellung [--alle]`` (Rückgabe 1 bei offenen Befunden).
Dauertest: ``pipeline/tests/test_abenteuer_momentstellung.py`` (Obergrenze je Staffel, nur sinken).
"""

import argparse
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

INHALTE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"

FIGUR = r"(?:Bauer|Bauern|Springer|Läufer|Turm|Türme|Dame|König|Figur|Figuren|Pferden?)"
LAGE = (
    r"(?:steht|stehen|deckt|decken|rückt|rücken|jagt|jagen|hängt|hängen|zieht|ziehen|geht|gehen|"
    r"nimmt|schlägt|greift|droht|drohen|fällt|fallen|liegt|liegen)"
)
FELD = re.compile(r"(?<![\w-])[a-h][1-8](?![\w-])")
FIGUR_LAGE = re.compile(rf"\b{FIGUR}\b[^.!?]{{0,60}}\b{LAGE}\b|\b{LAGE}\b[^.!?]{{0,40}}\b{FIGUR}\b")

GEPRUEFT: dict[str, str] = {
    "mapleFalls.victor#1": "Spielweise im Bild (festgeschraubt, wie eine Wand), keine Lage auf dem Brett",
}


@dataclass(frozen=True)
class Befund:
    """Ein Moment, dessen gesagte Zeile eine Stellung voraussetzt."""

    kennung: str
    index: int
    wenn: str
    zeile: str
    staffel: int

    @property
    def schluessel(self) -> str:
        return f"{self.kennung}#{self.index}"

    def __str__(self) -> str:
        return f"{self.schluessel} {self.wenn}: „{self.zeile}“"


def staffeln() -> dict[str, int]:
    """Ort → Staffel (1: Akt 1 und 2, 2: Akt 3 und 4) aus orte.json."""
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]
    return {o["kennung"]: int(o.get("staffel", 0)) for o in orte}


def ink_zeilen(dialog: str) -> list[str]:
    """Gesagte Zeilen eines Ink-Knotens „datei.knoten“ (ohne Kommentare, Tags, Wahlen, Logik)."""
    datei, knoten = dialog.split(".", 1)
    text = (INHALTE / "dialoge" / "de" / f"{datei}.ink").read_text(encoding="utf-8")
    teil = re.search(rf"^=== {re.escape(knoten)} ===\n(.*?)(?=^=== |\Z)", text, re.S | re.M)
    if not teil:
        raise ValueError(f"Knoten fehlt: {dialog}")
    zeilen = []
    for roh in teil.group(1).splitlines():
        zeile = re.sub(r"#\S+", "", roh).strip()
        if not zeile or zeile.startswith(("//", "~", "->", "*", "+", "VAR")):
            continue
        zeile = re.sub(r"^-+\s*", "", zeile)
        zeilen.append(zeile)
    return zeilen


def moment_zeilen(moment: dict, texte: dict) -> list[str]:
    """Gesagte Zeilen eines Moments, aus dem Text oder dem Dialog."""
    if "text" in moment:
        return [texte.get(moment["text"], "")]
    return ink_zeilen(moment["dialog"]) if "dialog" in moment else []


def stellungszeile(zeilen: list[str]) -> str | None:
    """Erste Zeile, die ein Feld nennt oder eine Figur mit Lage oder Handlung verbindet."""
    for zeile in zeilen:
        if FELD.search(zeile) or FIGUR_LAGE.search(zeile):
            return zeile
    return None


def vorgespielte_heldenzuege(begegnung: dict) -> int:
    """Zahl der Züge des Helden in ``vorspiel.linie`` (0 ohne Vorspiel oder bei Farbe „zufall“).

    Warum: Die App zählt die vorgespielten Züge für ``zug`` und ``abZug`` mit (S4, 18.12.2026). Am Zug
    ist zuerst die Seite der Startstellung (FEN, sonst Weiß). Beispiel: Fernpartie Ghost Town, Held
    Weiß, Weiß am Zug, Linie mit 9 Halbzügen → 5."""
    linie = begegnung.get("vorspiel", {}).get("linie", [])
    farbe = begegnung.get("farbe")
    if not linie or farbe not in ("white", "black"):
        return 0
    fen = begegnung.get("startstellung", {}).get("fen", "")
    weiss_beginnt = not fen or fen.split()[1] == "w"
    held_beginnt = weiss_beginnt == (farbe == "white")
    return (len(linie) + (1 if held_beginnt else 0)) // 2


def im_vorspiel(wenn: dict, heldenzuege: int) -> bool:
    """Steht der Moment auf einer vorgespielten Stellung (Zugbedingung, keine Uhr)?"""
    nummer = wenn.get("zug", wenn.get("abZug"))
    return nummer is not None and "uhrUnter" not in wenn and nummer <= heldenzuege


def alle_befunde() -> list[Befund]:
    """Alle Befunde ohne Filter nach GEPRUEFT."""
    begegnungen = json.loads((INHALTE / "begegnungen.json").read_text(encoding="utf-8"))["begegnungen"]
    texte = json.loads((INHALTE / "texte" / "de.json").read_text(encoding="utf-8"))
    staffel = staffeln()
    liste = []
    for begegnung in begegnungen:
        heldenzuege = vorgespielte_heldenzuege(begegnung)
        for index, moment in enumerate(begegnung.get("momente", [])):
            wenn = moment.get("wenn", {})
            if "merkmal" in wenn or moment.get("zugerraten") or im_vorspiel(wenn, heldenzuege):
                continue
            zeile = stellungszeile(moment_zeilen(moment, texte))
            if zeile:
                kennung = begegnung["kennung"]
                ort = staffel.get(kennung.split(".")[0], 0)
                liste.append(Befund(kennung, index, json.dumps(wenn), zeile[:120], ort))
    return liste


def befunde() -> list[Befund]:
    """Offene Befunde (nicht in GEPRUEFT)."""
    return [b for b in alle_befunde() if b.schluessel not in GEPRUEFT]


def main() -> int:
    """Befunde ausgeben; mit ``--alle`` auch die geprüften."""
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("--alle", action="store_true")
    args = teile.parse_args()
    alle = alle_befunde()
    offen = [b for b in alle if b.schluessel not in GEPRUEFT]
    for b in alle if args.alle else offen:
        marke = "geprueft" if b.schluessel in GEPRUEFT else "offen   "
        print(f"S{b.staffel} {marke} {b}")
    print(f"{len(offen)} offen, {len(alle) - len(offen)} geprüft")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main())
