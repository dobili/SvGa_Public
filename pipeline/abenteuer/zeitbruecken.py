"""Prüfung der Zeitbrücken: Ereignisse nach etwa einer Minute freiem Spiel.

Warum: Auftrag des Hauptchats und von S1 (9.12.2026, docs/spiel/auftraege/zeitbruecken_09-12.md).
Wo die Geschichte Tage braucht, erzählt eine Bildfolge die Zeit; das Ereignis (Big Joes Anruf, Mama
am Bahnhof) startet die App erst nach freier Spielzeit (app/src/abenteuer/regeln/zeitbruecken.ts).
Die Einträge in ``inhalte/abenteuer/zeitbruecken.json`` und ihre Dialoge schreiben verschiedene
Hände; diese Prüfung hält sie zusammen.

Ein Eintrag: ``{"kennung": "joeRuftAn", "wenn": "studientageGesehen und nicht joeAngerufen",
"dialog": "ironwood-aussen.joe_ruft_an", "sekunden": 60, "klang": "pfiff" | null,
"karte": "<optional>", "orte": ["<optional>"]}``; die Datei ist ``{"beschreibung": …, "eintraege": [...]}``.

Befunde:
1. Form: Kennung (einmalig), ``wenn`` in der Sprache der Bedingungen (bedingung.py), Dialog
   „datei.knoten“, Sekunden über 0, Klang Text oder null, Karte Text.
2. Der Dialog existiert: ``dialoge/de/<datei>.ink`` hat den Knoten ``=== knoten ===``.
3. Der Dialog beendet die Brücke: ``wenn`` nennt eine Variable mit „nicht X“, und die Ink-Datei
   setzt X (``~ X = true`` oder eine Zahl). Sonst käme das Ereignis jede Minute wieder.
4. Die Karte (falls angegeben) steht in orte.json, ebenso jeder Ort aus ``orte``.
5. Der Klang (falls angegeben und das private Paket da ist, SVGA_PRIVAT) liegt in spiel/klang.
6. Jede angekündigte Brücke hat einen Eintrag (Befund des Autors, Spieltest 0.3.195, 11.12.2026: B5
   und B6 standen nur im Kommentar, Morgenzug und Hupe kamen nie). Ein Kommentarblock in Ink, der
   ``zeitbruecken.json`` nennt, kündigt die Brücken an, deren Kürzel er trägt (B5, B6 …); jedes
   Kürzel braucht einen Eintrag mit diesem Feld ``bruecke``.
7. Der Held steht am Schauplatz (Probelauf Akt 3, 23.12.2026): Das Ereignis beginnt, wo er gerade ist.
   Steigt jemand aus einem Fahrzeug (``#fahrzeug:R>ankunft>aus:X``) oder kommt eine Figur zu ihm
   (``#gehe:X>held``, außer Begleitern), stellt der Dialog ihn vorher oder in derselben Zeile hin
   (``#stelle:held>…`` oder ``reise(…)``). Mama lief sonst vom Morgenzug quer durch Desert Springs.

Aufruf: ``python -m pipeline.abenteuer.zeitbruecken`` (druckt die Befunde, letzte Zeile „N
Befunde“; Rückgabe 1 bei Befunden). Dauertest: pipeline/tests/test_abenteuer_zeitbruecken.py.
"""

from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

from pipeline.abenteuer.bedingung import variablen

WURZEL = Path(__file__).resolve().parents[2]
INHALTE = WURZEL / "inhalte" / "abenteuer"
DATEI = INHALTE / "zeitbruecken.json"
DIALOGE = INHALTE / "dialoge" / "de"

# Wer dem Helden folgt, ist ohnehin neben ihm (gefolge.ts).
BEGLEITER = {"juno"}
KOMMT = re.compile(r"#gehe:(\w+)>held|#fahrzeug:\w+>ankunft>aus:([\w,]+)(?![\w,]|>zu:)")
AM_SCHAUPLATZ = re.compile(r"#stelle:held>|\breise\(")


def lade(pfad: Path = DATEI) -> list[dict]:
    """Die Einträge der Datei; ohne Datei eine leere Liste."""
    if not pfad.exists():
        return []
    return list(json.loads(pfad.read_text(encoding="utf-8")).get("eintraege", []))


def kartenkennungen() -> set[str]:
    """Alle Karten aus orte.json (``orte[].karten[].kennung``)."""
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]
    return {k["kennung"] for o in orte for k in o.get("karten", [])}


def beendende(wenn: str) -> list[str]:
    """Variablen, die ``wenn`` mit „nicht X“ verneint. Beispiel: „a und nicht b“ → ["b"]."""
    return re.findall(r"\bnicht\s+([A-Za-z_]\w*)", wenn)


def _form(e: dict) -> list[str]:
    """Befunde zur Form eines Eintrags (Punkt 1)."""
    befunde = []
    if not isinstance(e.get("wenn"), str) or not e["wenn"].strip():
        befunde.append("ohne Bedingung „wenn“")
    else:
        try:
            variablen(e["wenn"])
        except ValueError as fehler:
            befunde.append(f"Bedingung unlesbar: {fehler}")
    if not isinstance(e.get("dialog"), str) or "." not in e["dialog"]:
        befunde.append("Dialog nicht in der Form „datei.knoten“")
    if not isinstance(e.get("sekunden"), (int, float)) or e["sekunden"] <= 0:
        befunde.append("Sekunden fehlen oder sind nicht über 0")
    if e.get("klang") is not None and not isinstance(e["klang"], str):
        befunde.append("Klang ist weder Text noch null")
    return befunde


def _klang_da(klang: str, privat: str | None) -> bool:
    """Liegt der Klang im privaten Paket (spiel/klang, auch in Unterordnern)? Ohne Paket: ja."""
    if not privat:
        return True
    ordner = Path(privat) / "spiel" / "klang"
    return any(ordner.rglob(f"{klang}.m4a"))


def _dialog(e: dict) -> list[str]:
    """Befunde zu Dialog und Ende (Punkte 2, 3 und 7)."""
    datei, _, knoten = e["dialog"].partition(".")
    ink = DIALOGE / f"{datei}.ink"
    if not ink.exists():
        return [f"Dialogdatei {datei}.ink fehlt"]
    text = ink.read_text(encoding="utf-8")
    if not re.search(rf"^==+\s*{re.escape(knoten)}\s*(=+)?\s*$", text, re.M):
        return [f"Knoten {knoten} fehlt in {datei}.ink"]
    gesetzt = [v for v in beendende(e["wenn"]) if re.search(rf"~\s*{v}\s*=\s*(true|\d)", text)]
    befunde = [] if gesetzt else [f"{datei}.ink setzt keine Variable, die „{e['wenn']}“ beendet"]
    kommt = ohne_schauplatz(zeilen_ab(text, knoten))
    if kommt:
        befunde.append(f"{', '.join(kommt)} kommt zum Helden, der irgendwo steht (#stelle:held fehlt)")
    return befunde


def zeilen_ab(text: str, knoten: str, gesehen: set[str] | None = None) -> list[str]:
    """Die Zeilen eines Knotens, an ``-> ziel`` (auch als Tunnel) mit den Zeilen des Ziels.
    Beispiel: „=== a ===\\n-> b ->\\nEnde“ mit „=== b ===\\nText“ → ["-> b ->", "Text", "Ende"]."""
    gesehen = set() if gesehen is None else gesehen
    if knoten in gesehen:
        return []
    gesehen.add(knoten)
    treffer = re.search(rf"^==+\s*{re.escape(knoten)}\b.*\n((?:(?!==).*\n?)*)", text, re.M)
    zeilen = []
    for zeile in treffer[1].splitlines() if treffer else []:
        if not zeile.strip() or zeile.strip().startswith("//"):
            continue
        zeilen.append(zeile)
        for ziel in re.findall(r"->\s*(\w+)", zeile):
            zeilen += zeilen_ab(text, ziel, gesehen)
    return zeilen


def ohne_schauplatz(zeilen: list[str]) -> list[str]:
    """Wer zum Helden kommt, bevor der Dialog ihn hingestellt hat (Punkt 7)."""
    for zeile in zeilen:
        if AM_SCHAUPLATZ.search(zeile):
            return []
        for wer, aus in KOMMT.findall(zeile):
            personen = {wer} if wer else set(aus.split(","))
            if "held" not in personen and personen - BEGLEITER:
                return sorted(personen - BEGLEITER)
    return []


def pruefe(eintraege: list[dict] | None = None, privat: str | None = None) -> list[str]:
    """Alle Befunde, je Zeile „kennung: Befund“. Ohne Eingaben die Datei des Repositorys."""
    eintraege = lade() if eintraege is None else eintraege
    privat = os.environ.get("SVGA_PRIVAT") if privat is None else privat
    karten, befunde, gesehen = kartenkennungen(), [], set()
    for e in eintraege:
        kennung = e.get("kennung") or "?"
        eigene = _form(e)
        if kennung in gesehen:
            eigene.append("Kennung doppelt")
        gesehen.add(kennung)
        if not eigene:
            eigene += _dialog(e)
        if e.get("karte") is not None and e["karte"] not in karten:
            eigene.append(f"Karte {e['karte']} steht nicht in orte.json")
        # Feld „orte“ (Befund des Autors 20.12.2026): Liste von Ortskennungen (vor dem Punkt).
        orte = e.get("orte")
        bekannte = {k.split(".")[0] for k in karten}
        if orte is not None and not (isinstance(orte, list) and all(o in bekannte for o in orte)):
            eigene.append(f"Orte {orte} stehen nicht alle in orte.json")
        if isinstance(e.get("klang"), str) and not _klang_da(e["klang"], privat):
            eigene.append(f"Klang {e['klang']} fehlt in spiel/klang")
        befunde += [f"{kennung}: {b}" for b in eigene]
    return befunde


def angekuendigte() -> dict[str, set[str]]:
    """Ink-Datei → Kürzel der Brücken („B5“), die ein Kommentarblock mit „zeitbruecken.json“ nennt."""
    ergebnis: dict[str, set[str]] = {}
    for ink in sorted(DIALOGE.glob("*.ink")):
        block: list[str] = []
        for zeile in ink.read_text(encoding="utf-8").splitlines() + [""]:
            if zeile.strip().startswith("//"):
                block.append(zeile)
                continue
            text = " ".join(block)
            if "zeitbruecken.json" in text:
                kuerzel = set(re.findall(r"\bB(\d+)\b", text))
                ergebnis.setdefault(ink.stem, set()).update(f"B{k}" for k in kuerzel)
            block = []
    return ergebnis


def fehlende_eintraege(eintraege: list[dict] | None = None) -> list[str]:
    """Befunde zu Punkt 6: angekündigte Brücken (Kürzel aus Ink) ohne Eintrag mit diesem ``bruecke``."""
    eintraege = lade() if eintraege is None else eintraege
    da = {e.get("bruecke") for e in eintraege}
    angekuendigt: dict[str, list[str]] = {}
    for datei, kuerzel in angekuendigte().items():
        for k in kuerzel:
            angekuendigt.setdefault(k, []).append(f"{datei}.ink")
    return [
        f"{k}: in {', '.join(sorted(dateien))} angekündigt, ohne Eintrag in zeitbruecken.json"
        for k, dateien in sorted(angekuendigt.items())
        if k not in da
    ]


def main() -> int:
    """Befehlszeile; Aufruf und Zweck im Dateikopf."""
    befunde = pruefe() + fehlende_eintraege()
    for b in befunde:
        print(f"Befund   {b}")
    print(f"{len(befunde)} Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
