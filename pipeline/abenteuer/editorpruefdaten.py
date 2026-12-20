"""Prüfdaten für Prüfampel und Regler „Zeit und Stand“ des Karteneditors (Stufe 2, 20.12.2026).

Warum: Die Ampel (werkzeuge/karteneditor/js/pruefampel.js) rechnet Proportionen und Fußmatten auf
der bearbeiteten Karte nach. Die Regeln dahinter (Band je Art, Ausnahmen, gemessene Bildhöhen und
sichtbare Ränder) bleiben in der Pipeline; dieses Modul gibt sie je Katalogeintrag als Zahlen mit,
damit Editor und Dauertest nicht auseinanderlaufen (proportionen.py, fussmatte.py).

Ausgabe von ``pruefdaten()``: ``{"masse": {Kennung: [links, oben, rechts, unten]}, "proportionen":
{Kennung: {"art", "band": [von, bis], "hoehe", "massstab"}}}``; nur prüfbare Einträge (mit Band, mit
gemessener Höhe, ohne Ausnahme). Beispiel: Schulstuhl von vorn → band [0.7, 1.0], hoehe 22.
"""

import json

from pipeline.abenteuer import fussmatte, proportionen
from pipeline.abenteuer.kartenbau import INHALTE


def proportionsdaten(katalog: dict, hoehen: dict[str, int]) -> dict[str, dict]:
    """Band, Bildhöhe und Katalogmaßstab je prüfbarem Eintrag (Regel wie proportionen.pruefe)."""
    daten = {}
    for kennung, angabe in sorted(katalog.items()):
        if kennung in proportionen.AUSNAHMEN or kennung not in hoehen:
            continue
        band = proportionen.band_fuer({**angabe, "kennung": kennung})
        if band is None:
            continue
        daten[kennung] = {
            "art": angabe.get("art"),
            "band": list(band),
            "hoehe": hoehen[kennung],
            "massstab": float(angabe.get("massstab", 1)),
        }
    return daten


def pruefdaten() -> dict:
    """Prüfdaten für das Editorpaket (Proportionen und Ränder für die Fußmatten)."""
    return {
        "masse": fussmatte.lade_masse(),
        "proportionen": proportionsdaten(proportionen.lade_katalog(), proportionen.lade_hoehen()),
    }


def zustandsfassungen(orte: list[dict], szenen: list[tuple[str, dict]]) -> dict[str, dict[str, str]]:
    """Je Szenendatei der Grundkarte: Variable → Szenendatei der Fassung (orte.json, ``zustaende``).

    Warum: Der Regler „Zeit und Stand“ (zeitstand.js) zeigt, welche Fassung einer Karte bei den
    gewählten Variablen gilt. Beispiel: ``maple-falls-dachboden.json`` → {"ersterAbendGesehen":
    "maple-falls-dachboden-ohne-brett.json"}.
    """
    nach_karte = {sz.get("datei"): name for name, sz in szenen}
    ergebnis = {}
    for ort in orte:
        for karte in ort["karten"]:
            grund = nach_karte.get(karte.get("datei"))
            fassungen = {v: nach_karte[d] for v, d in karte.get("zustaende", {}).items() if d in nach_karte}
            if grund and fassungen:
                ergebnis[grund] = fassungen
    return ergebnis


def zeitdaten(orte: list[dict], szenen: list[tuple[str, dict]]) -> dict:
    """Tagesabläufe aller Personen und die Zustandsfassungen (Regler „Zeit und Stand“)."""
    ablaeufe = json.loads((INHALTE / "tagesablaeufe.json").read_text(encoding="utf-8"))["figuren"]
    return {"tagesablaeufe": ablaeufe, "zustaende": zustandsfassungen(orte, szenen)}
