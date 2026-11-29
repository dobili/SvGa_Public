"""Rücklauf der Zeichentiefe aus dem Karteneditor (Editor 2.0, Wunsch des Autors, 29.11.2026).

Warum: Im Editor stellt der Autor Sortierlinie, Teilbereiche und Bodenebene eines Bildes ein, für den
Katalogeintrag (alle Karten) oder nur für ein Objekt einer Karte. Die Felder eines Objekts kommen mit
der Szene zurück (objekttiefe.py; hier nur die Berichtszeilen). Die Änderungen am Katalog trägt die
Änderungsdatei unter ``katalog``: ``{Möbel: {"vorher": {…}, "nachher": {"sortierlinie", "ebene",
"teilbereiche"}}}`` (``null`` heißt ohne). Dieses Modul schreibt sie in die Möbeldateien
(``inhalte/abenteuer/moebel/<ort>.json``, nur diese Felder, ``katalogfeld.setze``) und setzt
``tiefe_von_hand`` mit Datum, damit die Ableitungen (bauteilausgabe.schreibe,
konturkollision.schreibe_katalog) die Hand des Autors nicht überschreiben.

Sicherheit: Weicht der Katalog inzwischen vom ``vorher`` ab, bleibt der Eintrag unberührt (Konflikt).
"""

import json
from pathlib import Path

from pipeline.abenteuer.katalogfeld import HANDTIEFE, HANDTIEFE_FELDER, setze
from pipeline.abenteuer.moebelliste import ORDNER, moebeldateien
from pipeline.abenteuer.objekttiefe import FELDER as OBJEKTFELDER


def _text(wert: object) -> str:
    return "ohne" if wert is None else json.dumps(wert, ensure_ascii=False)


def ruecklauf(daten: dict, ordner: Path = ORDNER) -> tuple[list[str], list[str]]:
    """Schreibt die Katalogtiefe der Änderungsdatei; gibt (Berichtszeilen, Konflikte) zurück.

    Beispiel: {"katalog": {"pd6Musikhaus": {"vorher": {"sortierlinie": 128, …}, "nachher":
    {"sortierlinie": 150, …}}}} → ["Katalog pd6Musikhaus: sortierlinie 128 → 150"].
    """
    aenderungen = daten.get("katalog") or {}
    zeilen: list[str] = []
    konflikte: list[str] = []
    datum = str(daten.get("zeitstempel", ""))[:10]
    for datei in moebeldateien(ordner):
        text = neu = datei.read_text(encoding="utf-8")
        eintraege = json.loads(text)["moebel"]
        for name in sorted(set(aenderungen) & set(eintraege)):
            vorher, nachher = aenderungen[name]["vorher"], aenderungen[name]["nachher"]
            jetzt = {f: eintraege[name].get(f) for f in HANDTIEFE_FELDER}
            if any(jetzt[f] != vorher.get(f) for f in HANDTIEFE_FELDER):
                konflikte.append(f"Katalog {name}: inzwischen geändert, Tiefe nicht geschrieben")
                continue
            geaendert = [f for f in HANDTIEFE_FELDER if nachher.get(f) != vorher.get(f)]
            for f in HANDTIEFE_FELDER:
                neu = setze(neu, name, f, nachher.get(f))
            neu = setze(neu, name, HANDTIEFE, f"Karteneditor {datum}: Tiefe vom Autor eingestellt")
            teile = [f"{f} {_text(vorher.get(f))} → {_text(nachher.get(f))}" for f in geaendert]
            zeilen.append(f"Katalog {name} ({datei.name}): " + ("; ".join(teile) or "unverändert"))
        if neu != text:
            json.loads(neu)  # bricht ab, statt eine kaputte Datei zu schreiben
            datei.write_text(neu, encoding="utf-8")
    bekannt = {n for d in moebeldateien(ordner) for n in json.loads(d.read_text(encoding="utf-8"))["moebel"]}
    konflikte += [f"Katalog {n}: Möbel nicht gefunden" for n in sorted(set(aenderungen) - bekannt)]
    return zeilen, konflikte


def tiefenzeilen(vorher: dict, nachher: dict, ort: str) -> list[str]:
    """Berichtszeilen zur Tiefe einer Stelle (Felder aus objekttiefe.py) eines Objekts.

    Beispiel: sortierlinie neu 150 → ["Tiefe hier: pd6Musikhaus (4, 6) sortierlinie ohne → 150"].
    """
    geaendert = [f for f in OBJEKTFELDER if vorher.get(f) != nachher.get(f)]
    if not geaendert:
        return []
    teile = [f"{f} {_text(vorher.get(f))} → {_text(nachher.get(f))}" for f in geaendert]
    return [f"Tiefe hier: {nachher.get('moebel')} {ort} " + "; ".join(teile)]
