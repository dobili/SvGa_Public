"""Zeitereignisse an logischen Stellen: statische Prüfung der Zeitbrücken, Eingänge und Übergänge.

Warum: Befund des Autors (20.12.2026 abends, Fotos juno-telefon-1/2): Die Zeitbrücke B3 (Sams
Einladung zum Angeln, zeitbruecken.json „samAngeln“) lief auf der Landstraße. Juno sprach und hielt
ihr Telefon hin, stand aber nicht im Bild und war nicht mit {held} unterwegs. Eine Zeitbrücke ohne
``karte`` oder ``orte`` läuft an der Stelle des Helden, auf jeder Karte, sobald ``wenn`` gilt
(app/src/abenteuer/regeln/zeitbruecken.ts). Was dabei jemand Anwesendes sagen muss, braucht deshalb
eine Karte oder Orte, auf denen diese Person steht. Die Lage im Spiel selbst prüft die Simulation
(zeitereignis-lauf.cjs: jeder Sprecher steht in diesem Moment auf der geltenden Fassung oder ist
Begleiter); diese Prüfung fängt, was die Simulation auf ihrem Weg nicht trifft.

Befunde:
1. **ortlos:** Eine Zeitbrücke ohne ``karte`` und ohne ``orte`` hat im Dialog (alle Zeilen, die Ink
   vom Knoten aus erreicht, außer unter einem Szenenbild oder mit #erinnerung) einen Sprecher außer
   Erzähler, Held und Ambrose. Ausgenommen ist ein Anruf: Die erste Erzählzeile sagt „Dein Telefon“
   oder „Dein Handy“ (wer spricht, ist am Telefon).
2. **zuhause:** Eine Erzählzeile eines Ereignisdialogs (Zeitbrücke, Eingang, Übergang) ohne
   Szenenbild nennt das Zuhause als Ort des Geschehens („zu Hause“, „im Wohnzimmer“, „in der
   Küche“), die Karte, auf der er läuft, ist es aber nicht (bei ``nachher`` die Zielkarte, bei einer
   Zeitbrücke ohne Karte jede Karte).
Ausnahmen nur mit Grund in GEPRUEFT. Dauertest: pipeline/tests/test_abenteuer_zeitereignis.py.

Aufruf: ``python -m pipeline.abenteuer.zeitereignis`` (letzte Zeile „N Befunde“, Rückgabe 1 bei
Befunden). Abhängigkeiten: inkfluss.py, sichtbarkeit.py (Zeilen und Tags), zeitbruecken.py.
"""

from __future__ import annotations

import json
import re
import sys
from collections import deque
from pathlib import Path

from pipeline.abenteuer.inkfluss import lies, weiter
from pipeline.abenteuer.sichtbarkeit import _tags, _zeile_lesen
from pipeline.abenteuer.zeitbruecken import lade

INHALTE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
OHNE_PLATZ = {"erzaehler", "held", "ambrose"}
ANRUF = re.compile(r"\bDein (Telefon|Handy)\b")
ZUHAUSE = re.compile(r"\b(zu Hause|daheim|im Wohnzimmer|in der Küche|in deinem Zimmer)\b", re.I)
ZUHAUSE_KARTEN = {"mapleFalls.wohnzimmer", "mapleFalls.zimmer", "mapleFalls.kueche"}

# Schlüssel „Prüfung|Datei.Knoten|Karte“ → Grund.
GEPRUEFT: dict[str, str] = {
    "zuhause|maple-falls-wohnzimmer.diner_abend|mapleFalls.diner": (
        "„Hector ruft es in die Küche“: die Küche des Diners, nicht das Zuhause."
    ),
}


def zeilen(dialog: str) -> list[tuple[str, str, bool]]:
    """Erreichbare Zeilen eines Knotens als (Sprecher, Text, unter Szenenbild).

    Beispiel: „maple-falls-aussen.angeln_einladung“ → [("erzaehler", "Juno hält dir …", False), …].
    Sonderfall: Knoten fehlt → leere Liste (zeitbruecken.py meldet ihn).
    """
    datei, _, knoten = dialog.partition(".")
    pfad = INHALTE / "dialoge" / "de" / f"{datei}.ink"
    if not pfad.exists():
        return []
    fluss = lies(pfad.read_text(encoding="utf-8"))
    start = fluss.namen.get((knoten,))
    if start is None:
        return []
    ergebnis, gesehen = [], set()
    schlange = deque([(start, False)])
    while schlange:
        index, bild = schlange.popleft()
        if (index, bild) in gesehen:
            continue
        gesehen.add((index, bild))
        gelesen = _zeile_lesen(fluss.zeilen[index])
        if gelesen is not None:
            text, marken = gelesen
            tags = dict(_tags(marken))
            if "szenenbild" in tags:
                bild = tags["szenenbild"] != "aus"
            if "erinnerung" not in tags and text.strip():
                ergebnis.append((tags.get("sprecher", "erzaehler"), text.strip(), bild))
        schlange.extend((n, bild) for n in weiter(fluss, index))
    return ergebnis


def ist_anruf(liste: list[tuple[str, str, bool]]) -> bool:
    """Beginnt der Dialog mit „Dein Telefon …“? Beispiel: joe_ruft_an → True."""
    erste = next((t for wer, t, _ in liste if wer == "erzaehler"), "")
    return bool(ANRUF.search(erste))


def ereignisse() -> list[tuple[str, str, str | None]]:
    """(Art, Dialog, Karte) aller Ereignisse; Karte None heißt „jede Karte“."""
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]
    liste: list[tuple[str, str, str | None]] = []
    for e in lade():
        karte = e.get("karte") or (None if not e.get("orte") else "ort:" + ",".join(e["orte"]))
        liste.append(("zeitbruecke", e["dialog"], karte))
    for ort in orte:
        for k in ort.get("karten", []):
            eing = k.get("eingang")
            for e in eing if isinstance(eing, list) else [eing] if eing else []:
                if e.get("dialog"):
                    liste.append(("eingang", e["dialog"], k["kennung"]))
        for a in ort.get("ausloeser", []):
            if a.get("art") != "uebergang" or not a.get("dialog"):
                continue
            if a.get("nachher"):
                karten = [(a.get("ziel") or {}).get("karte")]
            else:
                ziel = (a.get("ziel") or {}).get("karte")
                karten = [a["karte"]] if a.get("karte") else _karten_mit(ort, a["name"], ziel)
            liste += [("uebergang", a["dialog"], k) for k in karten or [None]]
    return liste


def _karten_mit(ort: dict, name: str, ziel: str | None) -> list[str]:
    """Karten des Orts, in deren Szene (Grundfassung) ein Auslöser dieses Namens steht, ohne die
    Zielkarte (der Gegenauslöser dort trägt oft denselben Namen, etwa „haustuer“)."""
    ergebnis = []
    for k in ort.get("karten", []):
        if k["kennung"] == ziel:
            continue
        szene = INHALTE / "szenen" / Path(k.get("datei", "")).name
        if szene.exists() and any(
            x.get("name") == name for x in json.loads(szene.read_text(encoding="utf-8")).get("ausloeser", [])
        ):
            ergebnis.append(k["kennung"])
    return ergebnis


def befunde() -> list[str]:
    """Alle Befunde als „Prüfung|Dialog|Karte: Text“, ohne GEPRUEFT."""
    ergebnis = set()
    for art, dialog, karte in ereignisse():
        liste = zeilen(dialog)
        if art == "zeitbruecke" and karte is None and not ist_anruf(liste):
            for wer, text, bild in liste:
                if not bild and wer not in OHNE_PLATZ:
                    ergebnis.add((f"ortlos|{dialog}|jede Karte", f"{wer}: „{text[:70]}“"))
        for wer, text, bild in liste:
            zuhause = karte in ZUHAUSE_KARTEN or (karte or "").startswith("ort:")
            if wer == "erzaehler" and not bild and ZUHAUSE.search(text) and not zuhause:
                ergebnis.add((f"zuhause|{dialog}|{karte or 'jede Karte'}", f"„{text[:70]}“"))
    return sorted(f"{s}: {t}" for s, t in ergebnis if s not in GEPRUEFT)


def veraltete_ausnahmen() -> list[str]:
    """GEPRUEFT-Schlüssel, die keinen Befund mehr treffen."""
    getroffen = set()
    for _art, dialog, karte in ereignisse():
        for wer, text, bild in zeilen(dialog):
            if wer == "erzaehler" and not bild and ZUHAUSE.search(text):
                getroffen.add(f"zuhause|{dialog}|{karte or 'jede Karte'}")
    return sorted(set(GEPRUEFT) - getroffen)


def main() -> int:
    funde = befunde()
    for f in funde:
        print(f)
    print(f"{len(funde)} Befunde (Zeitereignisse an unlogischer Stelle)")
    return 1 if funde else 0


if __name__ == "__main__":
    sys.exit(main())
