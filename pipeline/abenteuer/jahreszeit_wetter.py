"""Wetterwörter der Dialoge gegen das Kartenwetter (P6 Akt 2, 8.12.2026).

Warum: Im Spieltest schneite es in Riverton dicht, der Text sprach zweimal von Regen („Bildschirme,
die im Regen leuchten“, Nova „setzt sich in den Regen“); in Ironwood „beginnt es zu schneien“, im
Bild nichts. Seit das Wetter vom Stand der Geschichte abhängt (jahreszeit.py, ``jahreszeit_zustaende``
und Teilchen „regen“ in orte.json), braucht jede Zeile, die Regen oder Schnee erzählt, an einem Ort
mit wechselndem Wetter eine Fassung je Wetter. Die App gibt Ink dazu die Variable ``wetter``
(„schnee“, „regen“ oder leer; oberwelt/kartenjahreszeit.ts): ``{wetter == "schnee": …|…}``.

Regel: Für jeden Ort, dessen Außenkarten im Lauf der Geschichte verschiedenes Wetter zeigen, wird
jede Zeile seiner Ink-Dateien (Dateiname beginnt mit dem Ort, etwa ``riverton-pavillon.ink``) mit
einem Wetterwort geprüft. Sie passt, wenn sie
- selbst nach ``wetter`` fragt oder in einem Zweig steht, dessen Bedingung nach ``wetter`` fragt,
- das Wetter mit ``#teilchen:schnee`` oder ``#teilchen:regen`` selbst zeigt, oder
- in ``GEPRUEFT`` steht, mit dem Grund, warum sie nur bei einem Wetter läuft.

Seit dem Probelauf Akt 2 (23.12.2026) gilt außerdem: Kein Text erzählt Schnee, wo die Karte nie
verschneit ist. Ambrose sah an der Raststätte „Schnee auf der Düne“, im Bild lag Sand. Dafür liest
die Prüfung auch die Blickpunkte (ambrose-blick.ink), jeden Knoten gegen seine eigene Karte.
Aufruf: ``python -m pipeline.abenteuer.jahreszeit_wetter``. Dauertest in test_abenteuer_jahreszeit.py.
"""

import re
import sys
from pathlib import Path

from pipeline.abenteuer.blickpunkte import lade_blickpunkte
from pipeline.abenteuer.jahreszeit import (
    karteneintraege,
    lade_orte,
    lade_szenen,
    zeitpunkte,
)

DIALOGE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "dialoge" / "de"
WETTERWORT = re.compile(
    r"\b(Regen|regnet|regnen|geregnet|Nieselregen|Schnee\w*|schneit|schneien|geschneit|Flocken)\b"
)
# Sommerwörter (Spieltest 8.12.2026 abends, Akt 2 Bündel A: „Über dem Wasser stehen Libellen“ im
# Schneetreiben am Kanalweg): an Orten, die im Lauf der Geschichte verschneit sind, brauchen auch sie
# eine Fassung je Wetter.
# Seit 23.12.2026 auch belaubte Bäume (S3: Winterbäume sind kahl).
SOMMERWORT = re.compile(
    r"\b(Libelle\w*|Grille\w*|blüh\w*|Blüte\w*|bade\w*|Laub|belaubt\w*|Blätterdach|"
    r"[Gg]rüne[nr]? (?:Kronen?|Bäume?n?|Blätter))\b"
)
# Schnee auf einer Karte, die nie verschneit ist (milder Winter im Süden, Probelauf Akt 2).
SCHNEEWORT = re.compile(r"\b(Schnee(?!schuh)\w*|schneit|schneien|geschneit|verschneit\w*|Flocken)\b")
BLICK = "ambrose-blick.ink"
KNOTEN = re.compile(r"^={2,}\s*(\w+)")
ZWEIG = re.compile(r"^(\s*)-\s*(.*):\s*$")
# (Datei, Anfang der Zeile) → Grund, warum die Zeile nur bei einem Wetter läuft.
GEPRUEFT = {
    ("silicon-bay-aussen.ink", "In Silicon Bay ist es nicht kalt"): "sagt, dass kein Schnee liegt",
    ("ambrose-blick.ink", "Sand. In Ironwood lag noch Schnee"): "vergleicht mit Ironwood",
    ("ambrose-blick.ink", "Bei uns im Süden fiel einmal"): "Ambroses Kindheit",
    ("ambrose-blick.ink", "* [Hast du nie einen Schneemann"): "Frage zu Ambroses Kindheit",
    # Summit City hat seit dem 17.12.2026 Schnee nach dem Abschied im Winter (saison, orte.json).
    (
        "summit-city-aussen.ink",
        "Es ist Juli, und auf den Gipfeln",
    ): "Ankunft in Akt 4 im Juli, vor dem Abschied",
    ("summit-city-huette.ink", "Am nächsten Morgen liegt Schnee"): "Woche bei Ward (Akt 4), erzählte Zeit",
    ("summit-city-huette.ink", "Ein paar Tage später steigt ihr"): "Woche bei Ward (Akt 4), erzählte Zeit",
    (
        "summit-city-huette.ink",
        "Am Abend stellt Ward die Schneeschuhe",
    ): "Woche bei Ward (Akt 4), erzählte Zeit",
    ("riverton-aussen.ink", "Der Feldweg neben den Gleisen"): "erste Ankunft (Akt 2, vor dem Schnee)",
    ("riverton-aussen.ink", "Riverton riecht nach Regen"): "erste Ankunft (ankunftRivertonGesehen)",
    ("riverton-aussen.ink", "Zwei Nadeln haben wir schon"): "erste Ankunft (ankunftRivertonGesehen)",
    ("riverton-aussen.ink", "{~Fährt es gut?"): "Zweig vor der Nadel in Ironwood, vor dem Schnee",
    ("riverton-pavillon.ink", "Der Regen trommelt"): "gleich nach dem Clubkampf (Akt 2, vor dem Schnee)",
    ("riverton-pavillon.ink", "{~Regen trommelt"): "vor dem Clubkampf (Akt 2, vor dem Schnee)",
    ("riverton-pavillon.ink", "Am Sonntag regnet es"): "Clubkampf am Sonntag (Akt 2, vor dem Schnee)",
    ("riverton-pavillon.ink", "Ihr lauft durch den Regen"): "nach dem Clubkampf (Akt 2, vor dem Schnee)",
    ("riverton-wohnwagen.ink", "Der Regen wird leiser"): "derselbe Abend (Akt 2, vor dem Schnee)",
    ("riverton-pavillon.ink", "Sie klatschen. Es klingt wie"): "nach dem Clubkampf (Akt 2, vor dem Schnee)",
    (
        "ironwood-aussen.ink",
        "Du stehst an der Haltestelle an der Schnellstraße",
    ): "Abfahrt nach Silicon Bay (Akt 3, Ironwood im Schnee)",
    (
        "ironwood-aussen.ink",
        "Der Bus fährt los",
    ): "Abfahrt (Akt 3): aus dem Schnee nach Süden",
}


def ortsname(kennung: str) -> str:
    """Ort in Kleinbuchstaben mit Bindestrichen wie die Dateinamen: wegRivertonIronwood →
    weg-riverton-ironwood."""
    return re.sub(r"[A-Z]", lambda m: "-" + m.group(0).lower(), kennung)


def wetter_je_karte() -> dict[str, set[str]]:
    """Außenkarte → Wetter über alle Stände (schnee, regen, trocken)."""
    orte, szenen = lade_orte(), lade_szenen()
    eintraege = karteneintraege(orte)
    ergebnis: dict[str, set[str]] = {}
    for kennung, eintrag in eintraege.items():
        if eintrag.get("innen"):
            continue
        for _, _, zeit in zeitpunkte(eintrag, szenen):
            wetter = "schnee" if zeit == "winter" else eintrag.get("teilchen") == "regen" and "regen"
            ergebnis.setdefault(kennung, set()).add(wetter or "trocken")
    return ergebnis


def wetter_je_ort() -> dict[str, set[str]]:
    """Ort → Wetter aller seiner Außenkarten."""
    ergebnis: dict[str, set[str]] = {}
    for kennung, wetter in wetter_je_karte().items():
        ergebnis.setdefault(kennung.split(".")[0], set()).update(wetter)
    return ergebnis


def _schneezeilen(pfad: Path, wetter_von) -> list[str]:
    """Zeilen mit Schnee in Knoten, deren Karte nie verschneit ist (``wetter_von``: Knoten → Wetter)."""
    befunde, knoten = [], ""
    for nr, zeile in enumerate(pfad.read_text(encoding="utf-8").splitlines(), 1):
        if m := KNOTEN.match(zeile):
            knoten = m.group(1)
        text = zeile.split("//")[0].split("#")[0].strip()
        wetter = wetter_von(knoten)
        if not wetter or "schnee" in wetter or not SCHNEEWORT.search(text):
            continue
        if not any(pfad.name == d and text.startswith(a) for d, a in GEPRUEFT):
            befunde.append(f"{pfad.name}:{nr}: Schnee, wo nie Schnee liegt ({knoten}): {text[:80]}")
    return befunde


def schnee_im_sueden() -> list[str]:
    """Schnee im Text von Orten und Blickpunkten, deren Karten nie verschneit sind."""
    je_ort, je_karte = wetter_je_ort(), wetter_je_karte()
    dateien = sorted(DIALOGE.glob("*.ink"))
    befunde = []
    for ort, wetter in sorted(je_ort.items()):
        name = ortsname(ort)
        for pfad in dateien:
            if pfad.stem == name or pfad.stem.startswith(f"{name}-"):
                befunde += _schneezeilen(pfad, lambda _, w=wetter: w)
    karte_von = {p["knoten"]: p["karte"] for p in lade_blickpunkte()}
    return befunde + _schneezeilen(DIALOGE / BLICK, lambda k: je_karte.get(karte_von.get(k, "")))


def _zweigbedingung(zeilen: list[str], nr: int) -> str:
    """Bedingung des nächsten umschließenden Zweigs ``- Bedingung:`` (weniger eingerückt)."""
    einzug = len(zeilen[nr]) - len(zeilen[nr].lstrip())
    for zeile in reversed(zeilen[:nr]):
        if zeile.startswith("==="):
            return ""
        m = ZWEIG.match(zeile)
        if m and len(m.group(1)) < einzug:
            return m.group(2)
    return ""


def befunde_der_datei(pfad: Path, mit_sommer: bool = False) -> list[str]:
    """Wetterzeilen einer Ink-Datei ohne Fassung je Wetter; mit `mit_sommer` auch Sommerwörter."""
    zeilen = pfad.read_text(encoding="utf-8").splitlines()
    befunde = []
    for nr, zeile in enumerate(zeilen):
        text = zeile.strip()
        rein = text.split("#")[0]
        wort = WETTERWORT.search(rein) or (mit_sommer and SOMMERWORT.search(rein))
        if text.startswith("//") or not wort:
            continue
        if "wetter" in text or "#teilchen:" in text or "wetter" in _zweigbedingung(zeilen, nr):
            continue
        if any(pfad.name == d and text.startswith(a) for d, a in GEPRUEFT):
            continue
        befunde.append(f"{pfad.name}:{nr + 1}: Wetterwort ohne Fassung je Wetter: {text[:80]}")
    return befunde


def pruefe() -> list[str]:
    """Alle Befunde: Orte mit wechselndem Wetter, Schnee auf Karten ohne Schnee."""
    befunde = schnee_im_sueden()
    for ort, wetter in sorted(wetter_je_ort().items()):
        if len(wetter) < 2:
            continue
        name = ortsname(ort)
        for pfad in sorted(DIALOGE.glob("*.ink")):
            if pfad.stem == name or pfad.stem.startswith(f"{name}-"):
                befunde += befunde_der_datei(pfad, "schnee" in wetter)
    return befunde


def main() -> int:
    """Befunde drucken."""
    befunde = pruefe()
    for b in befunde:
        print(b)
    print(f"{len(befunde)} Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
