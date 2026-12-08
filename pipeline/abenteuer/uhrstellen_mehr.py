"""Uhrstellen, Teil 2: Glockenschläge, Zufallszeilen mit Tageszeit, Rücksprung der Uhr (zu uhrstellen.py).

Warum: Spieltest Akt 1 (7.12.2026, Bündel 3, etwa 26 Funde). Die Turmuhr schlug „viermal“ um
19 Uhr, Mama sagte morgens „Ich hab gleich Nachtschicht“, und nach der Sternennacht (``#uhr:nacht``)
stellte ``#uhr:abend`` mit „bis der Nachmittag vergeht“ die Uhr 21 Stunden weiter, weil die App die
Uhr nur vorwärts stellt (app/src/abenteuer/regeln/spieluhr.ts, uhrNachAngabe). uhrstellen.py fand
nur Erzählzeilen mit Tageszeit ohne ``#uhr``.

Drei Prüfungen, je Befund eine Zeile „Datei:Zeile: [art] Text“:

- **glocke**: Glockenschläge mit fester Zahl im Text („Viermal“, „Zwölf Schläge“, „schlägt die Uhr
  acht“) oder als Klang (``#klang:turmuhr4``). Abhilfe: ohne Zahl und ``#klang:turmuhr``.
- **zufall**: ``{~…}`` mit einer Tageszeit (ZUFALL_ZEIT), ohne ``tageszeit`` in derselben Zeile.
- **ruecksprung**: Im selben Knoten (in der Reihenfolge des Textes) folgt auf ein ``#uhr`` ein
  ``#uhr`` auf eine frühere Stunde, und die Zeile erzählt keinen neuen Tag (NEUER_TAG).

Ausnahmen mit Grund in GEPRUEFT ((Datei, Anfang des Textes) → Grund).
Abhängigkeiten: nur die Standardbibliothek; uhrstellen.befunde ruft weitere_befunde.
"""

import re
from pathlib import Path

# „einmal“ fehlt bewusst: zu häufig in anderem Sinn („einmal im Jahr“).
ZAHLWORT = r"(?:zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)"
GLOCKE_TEXT = re.compile(
    rf"\b(?:{ZAHLWORT}mal|{ZAHLWORT} ?Mal|{ZAHLWORT} Schläge|schlägt die Uhr {ZAHLWORT}\b)",
    re.IGNORECASE,
)
GLOCKE_KLANG = re.compile(r"#klang:turmuhr\d+")
UHRWORT = re.compile(r"\b(?:Uhr|Turmuhr|Kirchturm|Glocken?)\b")
SCHLAGWORT = re.compile(r"schlägt|schlug|Schläge|läutet")
ZUFALL_ZEIT = re.compile(
    r"gleich Nachtschicht|Guten (?:Morgen|Abend)|Gute Nacht|heute Abend|heute Morgen|heute früh"
    r"|vor dem Dunkelwerden|wird dunkel"
)
# Wendungen, die einen neuen Tag oder eine Nacht dazwischen erzählen (wie NEUER_TAG in
# uhrfolge-lauf.cjs).
NEUER_TAG = re.compile(
    r"\b(Am (nächsten |anderen )?Morgen|nächsten (Tag|Morgen)|Morgengrauen|Morgens|Nacht|Mitternacht"
    r"|schläfst|schlaft|eingeschlafen|aufgewacht|wachst|Tage? später|Wochen|geworden|Samstag|Sonntag"
    r"|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Oktober|November|Dezember|Januar|Frühschicht"
    r"|Um eins|Um halb zwei)\b"
)
# `#uhr:tag+9`: ein ausdrücklich späterer Tag (MIT_TAGEN in regeln/spieluhr.ts), nie ein Rücksprung.
UHR = re.compile(r"#uhr:(\w+)(\+\d{1,2})?")
KNOTEN = re.compile(r"^\s*===?\s*(?:function\s+)?(\w+)")
ZIELE = {"morgen": 7, "mittag": 12, "tag": 12, "abend": 19, "nacht": 22}

# (Datei, Anfang des Textes): Grund.
GEPRUEFT: dict[tuple[str, str], str] = {
    ("ghost-town-aussen.ink", "Drei Schläge mit dem Hammer."): "Hammerschläge, keine Uhr",
}


def _stunde(angabe: str) -> int | None:
    """Stunde zu ``#uhr:<angabe>``. Beispiel: „abend“ → 19, „22“ → 22, „bald“ → None."""
    if angabe.isdigit():
        return int(angabe)
    return ZIELE.get(angabe)


def _geprueft(datei: str, text: str) -> bool:
    return any(datei == d and text.lstrip("- ").startswith(a) for d, a in GEPRUEFT)


def _zeilenbefunde(datei: str, nummer: int, zeile: str) -> list[str]:
    """Prüfungen glocke und zufall für eine Zeile."""
    text = zeile.strip()
    if text.startswith("//") or _geprueft(datei, text):
        return []
    vorne = zeile.split("#")[0]
    funde = []
    glocke = GLOCKE_KLANG.search(zeile) or (
        GLOCKE_TEXT.search(vorne) and UHRWORT.search(vorne) and SCHLAGWORT.search(vorne)
    )
    if glocke:
        funde.append(f"{datei}:{nummer}: [glocke] {text[:100]}")
    if "{~" in zeile and ZUFALL_ZEIT.search(vorne) and "tageszeit" not in zeile:
        funde.append(f"{datei}:{nummer}: [zufall] {text[:100]}")
    return funde


def _ruecksprung(datei: str, zeilen: list[str]) -> list[str]:
    """Prüfung ruecksprung: frühere Stunde nach einem ``#uhr`` im selben Knoten."""
    funde = []
    vorige = None
    for nummer, zeile in enumerate(zeilen, 1):
        if KNOTEN.match(zeile):
            vorige = None
        treffer = UHR.search(zeile)
        stunde = _stunde(treffer.group(1)) if treffer and not zeile.strip().startswith("//") else None
        if stunde is None:
            continue
        if treffer.group(2):
            vorige = stunde
            continue
        text = zeile.strip()
        erzaehlt = NEUER_TAG.search(zeile.split("#")[0])
        if vorige is not None and stunde < vorige and not erzaehlt and not _geprueft(datei, text):
            funde.append(f"{datei}:{nummer}: [ruecksprung] {text[:100]}")
        vorige = stunde
    return funde


def weitere_befunde(ordner: Path) -> list[str]:
    """Alle Befunde der drei Prüfungen in den Ink-Dateien des Ordners."""
    ergebnis = []
    for datei in sorted(ordner.glob("*.ink")):
        zeilen = datei.read_text(encoding="utf-8").splitlines()
        for nummer, zeile in enumerate(zeilen, 1):
            ergebnis += _zeilenbefunde(datei.name, nummer, zeile)
        ergebnis += _ruecksprung(datei.name, zeilen)
    return ergebnis
