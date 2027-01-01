"""Ambroses Sätze am Brett: Verbotsliste und Form (Wunsch des Autors, 27.12.2026: Persönlichkeit, nie Tipps).

Rolle im Gesamtbild: prüft jeden Satz, den Ambrose während, vor oder nach einer Partie sagt. Grundlage: die
Schlüssel `tisch.ambrose.<auslöser>.akt<n>.<m>` und `tisch.ambrose.erinnerung.<art>.<fall>.<m>` in
inhalte/abenteuer/texte/de.json und en.json. Solange sie dort fehlen, prüft das Werkzeug den Entwurf
docs/spiel/auftraege/ambrose_am_brett_27-12.json (gleiche Schlüssel, je Sprache).
Regeln und Begründung: docs/spiel/auftraege/ambrose_am_brett_27-12.md.

Aufruf: python -m pipeline.abenteuer.ambrosesaetze
"""

from __future__ import annotations

import json
import re
import sys
from collections import Counter
from collections.abc import Mapping
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[2]
TEXTE = WURZEL / "inhalte" / "abenteuer" / "texte"
ENTWURF = WURZEL / "docs" / "spiel" / "auftraege" / "ambrose_am_brett_27-12.json"

#: Eine Zeile über dem Brett auf dem Handy.
HOECHSTLAENGE = 60
#: Der Name der Eröffnung kommt dazu, deshalb weniger Platz.
HOECHSTLAENGE_MIT_NAMEN = 42
PLATZHALTER = "{eroeffnung}. "

AM_BRETT = re.compile(r"^tisch\.ambrose\.(\w+)\.akt[1-4]\.\d+$")
ERINNERUNG = re.compile(r"^tisch\.ambrose\.erinnerung\.\w+\.(vorher|wieder|ausgeblieben)\.\d+$")

#: So viele Sätze braucht ein Auslöser je Akt, damit er sich nicht gleich wiederholt (wie tischtexte.test.ts).
SAETZE_JE_AKT = 6

#: Nirgends erlaubt: Feld, Tipp, Vorwurf, Urteil über die Stellung, „später“ (Story-Bibel, Abschnitt 1),
#: Wörter mit Geschlecht für Spieler oder Rivale.
VERBOTEN = {
    "de": re.compile(
        r"\b[a-h][1-8]\b|\bpass auf\b|"
        r"\bdenk an\b|\bmatt\b|\bhängt\b|\bdrohung\b|"
        r"\bschau (auf|nach|noch|genau)\b|\bzähl\b|\bprüf|\bdu hättest\b|"
        r"\bdu stehst\b|\bdie stellung\b|\bspäter\b|\bheld(in)?\b|\bjunge\b|\bmädchen\b|\bvictor(ia)?\b|"
        r"\bdein(e)? gegner",
        re.IGNORECASE,
    ),
    "en": re.compile(
        r"\b[a-h][1-8]\b|\bwatch out\b|\blook at\b|\bcount (the|your)\b|\byou should\b|\byou could have\b|"
        r"\byour position\b|\bthe position\b|\blater\b|\bhero(ine)?\b|\bboy\b|\bgirl\b|\bvictor(ia)?\b",
        re.IGNORECASE,
    ),
}
#: Bei diesen Auslösern verriete schon die Figur, worum es geht.
OHNE_FIGUR = frozenset(
    "starkerZug patzer materialgewinn hinten vorne siegInSicht zeitnot mittelspiel endspiel".split()
)
FIGUR = {
    "de": re.compile(r"\b(Dame|Turm|Läufer|Springer|Bauer|Pferd)", re.IGNORECASE),
    "en": re.compile(r"\b(queen|rook|bishop|knight|pawn)", re.IGNORECASE),
}


def saetze(texte: Mapping[str, str]) -> dict[str, str]:
    """Nur Ambroses neue Sätze. Beispiel: „tisch.ambrose.rochade.akt1.1“ ja, „tisch.frech.rochade.1“ nein."""
    return {k: v for k, v in texte.items() if AM_BRETT.match(k) or ERINNERUNG.match(k)}


def lade() -> dict[str, dict[str, str]]:
    """Die Sätze je Sprache aus den Spieltexten, sonst aus dem Entwurf."""
    aus = {s: saetze(json.loads((TEXTE / f"{s}.json").read_text("utf-8"))) for s in VERBOTEN}
    if any(aus.values()):
        return aus
    entwurf = json.loads(ENTWURF.read_text("utf-8"))
    return {s: saetze(entwurf[s]) for s in VERBOTEN}


def pruefe_satz(sprache: str, schluessel: str, satz: str) -> list[str]:
    """Befunde eines Satzes. Beispiel: „Pass auf den Springer auf.“ bei patzer → verboten und figur."""
    befunde = []
    grenze = HOECHSTLAENGE_MIT_NAMEN if PLATZHALTER in satz else HOECHSTLAENGE
    if len(satz.replace(PLATZHALTER, "")) > grenze:
        befunde.append("zu_lang")
    if VERBOTEN[sprache].search(satz):
        befunde.append("verboten")
    treffer = AM_BRETT.match(schluessel)
    if treffer and treffer[1] in OHNE_FIGUR and FIGUR[sprache].search(satz):
        befunde.append("figur")
    return befunde


def luecken(texte: Mapping[str, str]) -> list[str]:
    """Auslöser am Brett mit zu wenigen Sätzen in einem Akt. Beispiel: „opfer.akt3: 3 von 6“."""
    anzahl = Counter(k.rsplit(".", 1)[0] for k in texte if AM_BRETT.match(k))
    ausloeser = sorted({gruppe.rsplit(".", 1)[0] for gruppe in anzahl})
    gruppen = [f"{a}.akt{akt}" for a in ausloeser for akt in range(1, 5)]
    return [f"{g}: {anzahl[g]} von {SAETZE_JE_AKT}" for g in gruppen if anzahl[g] < SAETZE_JE_AKT]


def befunde(texte: Mapping[str, Mapping[str, str]]) -> list[str]:
    """Alle Befunde: je Satz, doppelte Sätze einer Sprache, Schlüssel ohne Übersetzung."""
    aus = []
    for sprache, zeilen in texte.items():
        haeufig = Counter(zeilen.values())
        for schluessel, satz in zeilen.items():
            arten = pruefe_satz(sprache, schluessel, satz) + (["doppelt"] if haeufig[satz] > 1 else [])
            aus += [f"{art}: {sprache} {schluessel}: {satz}" for art in arten]
    fehlt = set(texte["de"]) ^ set(texte["en"])
    return aus + [f"ohne_uebersetzung: {k}" for k in sorted(fehlt)]


def main() -> int:
    texte = lade()
    funde = befunde(texte)
    funde += [f"zu_wenig: {sprache} {g}" for sprache, zeilen in texte.items() for g in luecken(zeilen)]
    print("\n".join(funde))
    print(f"{len(texte['de'])} Sätze je Sprache, {len(funde)} Befunde")
    return 1 if funde else 0


if __name__ == "__main__":
    sys.exit(main())
