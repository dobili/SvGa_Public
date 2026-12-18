"""Bilder benannter Figuren, die nie ein Statist tragen darf (Befund B10 des Autors, 18.12.2026).

Warum: Auf einer Stadtkreuzung folgte die Mutter dem Helden, und daneben stand eine Passantin mit
genau ihrem Bild. Die Statistenwahl (``statistenrollen.json``) hatte „mutter“ als Bild für den
Alltag, und neben ihr acht weitere Figurenbilder (Kapitän, Schaffner, Kellner …), die im Spiel als
eigene Figuren mit Porträt sprechen. Eine benannte Figur gibt es nur einmal.

Was als benannte Figur zählt: jeder Name aus einer Liste ``figuren`` einer Szene (auch in Fassungen,
samt eigenem ``bild``), jeder Begleiter aus ``orte.json`` und jede Figur mit Tagesablauf. Ihr Bild ist
``figuren/<name>.png``; trägt sie ein ``bild``, zählt auch das.

Rolle im Gesamtbild: ``statistenrolle.py`` meldet damit Regelbilder und von Hand gesetzte Bilder
von Statisten, die einer benannten Figur gehören (Dauertest „0 Befunde“).
"""

import json
from pathlib import Path

from pipeline.abenteuer.kartenbau import INHALTE

SZENEN = INHALTE / "szenen"
ORTE = INHALTE / "orte.json"
TAGESABLAEUFE = INHALTE / "tagesablaeufe.json"


def _figuren_der_szene(knoten: object, namen: set[str]) -> None:
    """Sammelt Namen und eigene Bilder aus allen Listen ``figuren`` (auch in Fassungen)."""
    if isinstance(knoten, dict):
        for schluessel, wert in knoten.items():
            if schluessel == "figuren" and isinstance(wert, list):
                for figur in wert:
                    if isinstance(figur, dict) and figur.get("name"):
                        namen.add(figur["name"])
                        if figur.get("bild"):
                            namen.add(figur["bild"])
            _figuren_der_szene(wert, namen)
    elif isinstance(knoten, list):
        for wert in knoten:
            _figuren_der_szene(wert, namen)


def _begleiter(knoten: object, namen: set[str]) -> None:
    """Sammelt die Namen aller Begleiter aus ``orte.json``."""
    if isinstance(knoten, dict):
        for schluessel, wert in knoten.items():
            if schluessel == "begleiter" and isinstance(wert, list):
                namen.update(b["name"] for b in wert if isinstance(b, dict) and b.get("name"))
            _begleiter(wert, namen)
    elif isinstance(knoten, list):
        for wert in knoten:
            _begleiter(wert, namen)


def bilder_benannter_figuren(szenen: Path = SZENEN) -> set[str]:
    """Alle Bildnamen benannter Figuren.

    Beispiel: „mutter“ (Begleiterin, Figur in drei Szenen), „kapitaen“ (Figur mit Tagesablauf).
    Sonderfall: Statisten (Liste ``belebung``) zählen nicht, auch wenn sie einen Namen tragen.
    """
    namen: set[str] = set()
    for pfad in sorted(szenen.glob("*.json")):
        _figuren_der_szene(json.loads(pfad.read_text(encoding="utf-8")), namen)
    _begleiter(json.loads(ORTE.read_text(encoding="utf-8")), namen)
    namen.update(json.loads(TAGESABLAEUFE.read_text(encoding="utf-8"))["figuren"])
    return namen
