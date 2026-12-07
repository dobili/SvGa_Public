"""Schachbegriffe in den Spieltexten richtig verwendet (Spieltest P3, S7).

Regel: MENSCHLICHES_AUGE S7 („Begriffe uneinheitlich: ‚Bishop‘, ‚Laeufer‘, Notation englisch“).

Warum: Wer das Buch kennt, stolpert, wenn eine Figur im Spiel „Bishop“ oder „Qh5“ sagt, den Läufer
„geradeaus“ ziehen lässt oder die Dame mit 8 Punkten bewertet. Dieses Werkzeug prüft die Dialoge
(``inhalte/abenteuer/dialoge/de/*.ink``, ohne Tags, Code und Kommentare) und die Spieltexte
(``inhalte/abenteuer/texte/de.json``) gegen das Glossar des Buches
(``app/public/daten/de/a1/glossar.json``) und ``docs/ENGLISCH_BEGRIFFE.md``. Muster wie
``brettbeispiel.py``; Rechtschreibung und Anrede prüft ``sprache.py``.

Regeln (je Fund Ort und Ausschnitt):

- ``englisch``: englischer Figuren- oder Fachbegriff im deutschen Text (Bishop, Knight, Checkmate …).
- ``notation``: Zug mit englischem Figurenbuchstaben (N, B, Q, R: ``Nf3``, ``Qxh7``) statt S, L, D, T.
- ``synonym``: Wort, das das Buch nicht verwendet (Bischof, Remise, Schach matt …); Soll steht dabei.
- ``kleinschreibung``: Fachwort des Glossars kleingeschrieben (Hauptwort, ``fesselung``).
- ``bewegung``: Satz, in dem eine Figur anders zieht als im Buch (Läufer geradeaus, Turm schräg).
  Sätze mit Verneinung oder Vergleich und die Märchenfiguren (Falke, Bison, Drache) zählen nicht.
- ``wert``: Figur mit falscher Punktzahl (Buch: Bauer 1, Springer 3, Läufer 3, Turm 5, Dame 9).
- ``feld``: Feldname, den es nicht gibt (e9, a0, i4) nach „Feld“, „auf“, „nach“, „von“.

Ausnahmen: ``GEPRUEFT`` ((Regel, Datei:Zeile) → Grund); Dauertest
``pipeline/tests/test_abenteuer_schachbegriffe.py`` verlangt 0 offene Funde.

Aufruf (Hauptordner): ``python -m pipeline.abenteuer.schachbegriffe [--bericht DATEI]``;
Rückgabe 1 bei Funden.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.brettbeispiel import ALLGEMEIN, GLOSSAR, MEHRDEUTIG

HAUPT = Path(__file__).resolve().parents[2]
DIALOGE = HAUPT / "inhalte" / "abenteuer" / "dialoge" / "de"
TEXTE = HAUPT / "inhalte" / "abenteuer" / "texte" / "de.json"

ENGLISCH = re.compile(r"\b(Bishop|Knights?|Rooks?|Queens?|Pawns?|Checkmate|Stalemate|Castling|Skewer)\b")
NOTATION = re.compile(r"\b[NBQR][a-h]?x?[a-h][1-8][+#]?(?![\wäöüß])")
# Wort → Soll. Das Buch sagt Läufer, Dame, Remis, Matt (Glossar, ENGLISCH_BEGRIFFE.md).
SYNONYME = {
    r"\bBischöfe?\b|\bBischof\b": "Läufer",
    r"\bRemise\b": "Remis",
    r"\bSchach matt\b": "Matt oder Schachmatt (zusammengeschrieben)",
    r"\bELO\b": "Elo",
    r"\bRössel\b|\bRosselsprung\b": "Springer",
}
# Glossarwörter, die klein geschrieben als Alltagswort vorkommen (hängen lassen, scharfe Kante).
KLEIN_AUSNAHMEN = {"hängen", "scharf", "einstellen", "kontrollieren", "blockade", "zeit", "deckung"}
# Wie sich eine Figur laut Buch nicht bewegt (Kapitel 1): Figur → Muster der falschen Aussage.
BEWEGUNG = {
    "Springer": r"diagonal|geradeaus|\bgerade\b",
    "Läufer": r"geradeaus|\bgerade\b|L-förmig|springt",
    "Turm": r"diagonal|schräg|L-förmig|springt",
    "Dame": r"L-förmig|springt",
    "König": r"beliebig weit|mehrere Felder",
}
VERNEINUNG = re.compile(
    r"nicht|kein|\bnie\b|niemals|weder|statt|anders|wie ein|wie eine|wie der|Falke|Bison|Drache|Märchen"
)
WERTE = {"Bauer": 1, "Springer": 3, "Läufer": 3, "Turm": 5, "Dame": 9}
WERT = re.compile(
    r"\b(Bauer|Springer|Läufer|Turm|Dame)\b[^.!?]{0,40}?\b(\d+)\s*(?:Punkte|Bauern|Bauerneinheiten)"
)
FELD = re.compile(r"\b(?:Feld|auf|nach|von|zu)\s+([a-h][09]|[i-l][1-8])\b")
# Ausnahmen mit Grund: (Regel, "Datei:Zeile") → Warum.
GEPRUEFT: dict[tuple[str, str], str] = {
    ("kleinschreibung", "de.json:statist.desertSprings.aussen.rentnerin"): (
        "„schachmatt heißt: Der König ist hilflos“ ist das Eigenschaftswort, kein Hauptwort."
    ),
}


@dataclass(frozen=True)
class Fund:
    regel: str
    stelle: str
    ausschnitt: str

    def __str__(self) -> str:
        return f"[{self.regel}] {self.stelle}: {self.ausschnitt}"


def textzeilen() -> list[tuple[str, str]]:
    """Alle Spieltexte als (Stelle, Text): Dialogzeilen ohne Tags, Code und Kommentare, JSON-Werte."""
    zeilen = []
    for datei in sorted(DIALOGE.glob("*.ink")):
        for nummer, zeile in enumerate(datei.read_text(encoding="utf-8").splitlines(), 1):
            if zeile.lstrip().startswith(("~", "VAR", "//", "->", "=", "INCLUDE")):
                continue
            zeilen.append((f"{datei.name}:{nummer}", re.sub(r"#\S+", "", zeile).strip()))
    for schluessel, wert in json.loads(TEXTE.read_text(encoding="utf-8")).items():
        if isinstance(wert, str):
            zeilen.append((f"de.json:{schluessel}", wert))
    return zeilen


def kleine_fachwoerter() -> dict[str, str]:
    """Kleingeschriebene Form → Glossarwort, für einfache Hauptwörter ohne Alltagsbedeutung."""
    woerter = {}
    for eintrag in json.loads(GLOSSAR.read_text(encoding="utf-8"))["eintraege"]:
        kurz = re.sub(r"\s*\(.*\)", "", eintrag["begriff"])
        if kurz in ALLGEMEIN or kurz in MEHRDEUTIG or not re.fullmatch(r"[A-ZÄÖÜ][a-zäöüß]{5,}", kurz):
            continue
        if kurz.lower() not in KLEIN_AUSNAHMEN:
            woerter[kurz.lower()] = kurz
    return woerter


def pruefe_zeile(stelle: str, text: str, klein: dict[str, str]) -> list[Fund]:
    """Alle Regeln auf eine Zeile. Beispiel: „Qh5 greift an“ → [notation]."""
    funde = []
    for m in ENGLISCH.finditer(text):
        funde.append(Fund("englisch", stelle, m.group(0)))
    for m in NOTATION.finditer(text):
        funde.append(Fund("notation", stelle, f"{m.group(0)} (Buchstaben S, L, D, T)"))
    for muster, soll in SYNONYME.items():
        for m in re.finditer(muster, text):
            funde.append(Fund("synonym", stelle, f"{m.group(0)} → {soll}"))
    for wort in re.findall(r"\b[a-zäöüß]{6,}\b", text):
        if wort in klein:
            funde.append(Fund("kleinschreibung", stelle, f"{wort} → {klein[wort]}"))
    # Teilsätze: „Der Springer springt weg, der Läufer gibt Schach“ gehört nicht zusammen.
    for teil in re.split(r"[.!?;:,]\s+|\s+und\s+|\s+aber\s+", text):
        if VERNEINUNG.search(teil):
            continue
        for figur, falsch in BEWEGUNG.items():
            if re.search(rf"\b{figur}\b", teil) and re.search(falsch, teil):
                funde.append(Fund("bewegung", stelle, teil[:100]))
    for m in WERT.finditer(text):
        if int(m.group(2)) != WERTE[m.group(1)]:
            funde.append(Fund("wert", stelle, f"{m.group(0)} (Buch: {WERTE[m.group(1)]})"))
    for m in FELD.finditer(text):
        funde.append(Fund("feld", stelle, m.group(1)))
    return funde


def alle_funde() -> list[Fund]:
    """Alle Funde ohne ``GEPRUEFT``."""
    klein = kleine_fachwoerter()
    funde = [f for stelle, text in textzeilen() for f in pruefe_zeile(stelle, text, klein)]
    return [f for f in funde if (f.regel, f.stelle) not in GEPRUEFT]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--bericht", type=Path, help="Funde als Textdatei (nur lokal ablegen)")
    args = parser.parse_args()
    funde = alle_funde()
    zeilen = [str(f) for f in funde]
    print("\n".join(zeilen) or "0 Funde")
    if args.bericht:
        args.bericht.parent.mkdir(parents=True, exist_ok=True)
        args.bericht.write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    return 1 if funde else 0


if __name__ == "__main__":
    sys.exit(main())
