"""Zeichentiefe an einer einzelnen Stelle der Karte (Karteneditor 2.0, Wunsch des Autors, 29.11.2026).

Warum: Sortierlinie, Teilbereiche und Bodenebene stehen im Katalog (KARTENREGELN 10.95,
konturkollision.py, bauteilregeln.py) und gelten für dasselbe Bild auf jeder Karte. Der Autor stellt
im Karteneditor die Tiefe wahlweise für den Katalogeintrag oder nur für ein Objekt auf einer Karte
ein. Für ein Objekt stehen drei optionale Felder am Szeneneintrag:

- ``sortierlinie``: Pixel ab der Oberkante des Katalogbilds (wie im Katalog).
- ``teilbereiche``: Liste wie im Katalog, ``[{"rechteck": [x0, y0, x1, y1], "sortierlinie": n}]``
  oder ``"ebene": "boden"`` statt der Linie; ``[]`` heißt an dieser Stelle ohne Teilbereiche.
- ``bodenebene``: ``true`` legt das Bild unter alle Figuren, ``false`` nimmt die Bodenebene des
  Katalogs zurück. (Name nicht ``ebene``: Das Feld ist schon die ganze Zahl „nach vorn/hinten“.)

Der Kartenbau legt sie über die Katalogangabe (``katalogsicht``), sodass Tiefe, Bodenebene und
Z-Prüfung (heldtiefe.py) sie sehen, und schreibt sie als Tiled-Eigenschaften (``eigenschaften``) an
das Möbelobjekt. Die App liest sie in ``app/src/abenteuer/oberwelt/objekttiefe.ts``.
Beispiel: ``{"moebel": "pd6Musikhaus", "feld": [4, 6], "sortierlinie": 150}`` → Eigenschaft
``sortierlinie`` 150, die App zeichnet das Haus mit der Tiefe y + 150.
"""

import json

FELDER = ("sortierlinie", "teilbereiche", "bodenebene")
BODEN = "boden"
ECKEN = 4


def tiefenfelder(eintrag: dict) -> dict:
    """Die gesetzten Tiefenfelder eines Szeneneintrags. Beispiel: ``{"feld": [1, 2]}`` → ``{}``."""
    return {k: eintrag[k] for k in FELDER if k in eintrag}


def katalogsicht(angabe: dict, eintrag: dict) -> dict:
    """Die Katalogangabe mit der Tiefe der Stelle darüber (wie ``mitObjekttiefe`` in der App).

    Beispiel: Steg mit ``ebene: "boden"`` und ``bodenebene: false`` → ohne ``ebene``.
    """
    felder = tiefenfelder(eintrag)
    if not felder or not angabe:
        return angabe
    neu = dict(angabe)
    for k in ("sortierlinie", "teilbereiche"):
        if k in felder:
            neu[k] = felder[k]
    if felder.get("bodenebene") is True:
        neu["ebene"] = BODEN
    elif felder.get("bodenebene") is False:
        neu.pop("ebene", None)
    return neu


def eigenschaften(stueck: dict) -> list[dict]:
    """Tiled-Eigenschaften der Tiefe eines gesetzten Stücks (``objekttiefe`` aus ``platziere``).

    Beispiel: ``{"objekttiefe": {"sortierlinie": 150}}`` → ``[{"name": "sortierlinie", "type": "int",
    "value": 150}]``; Teilbereiche als JSON-Text (Tiled kennt keine Listen).
    """
    felder = stueck.get("objekttiefe") or {}
    eig = []
    if "sortierlinie" in felder:
        eig.append({"name": "sortierlinie", "type": "int", "value": int(felder["sortierlinie"])})
    if "teilbereiche" in felder:
        text = json.dumps(felder["teilbereiche"], separators=(",", ":"), ensure_ascii=False)
        eig.append({"name": "teilbereiche", "type": "string", "value": text})
    if "bodenebene" in felder:
        eig.append({"name": "bodenebene", "type": "bool", "value": bool(felder["bodenebene"])})
    return eig


def _rechteck_gut(r: object, breite: int, hoehe: int) -> bool:
    if not isinstance(r, list) or len(r) != ECKEN or not all(isinstance(z, int) for z in r):
        return False
    x0, y0, x1, y1 = r
    return 0 <= x0 < x1 <= breite and 0 <= y0 < y1 <= hoehe


def befunde(eintrag: dict, angabe: dict | None) -> list[str]:
    """Prüft die Tiefenfelder eines Eintrags gegen das Katalogbild (ungeformte Pixel).

    Befunde: Linie keine ganze Zahl oder außerhalb des Bildes (0 bis Höhe + 16), Rechteck außerhalb
    oder leer, Teilbereich mit Linie und Bodenebene zugleich, ``bodenebene`` kein Wahrheitswert.
    Beispiel: ``{"moebel": "x", "sortierlinie": "hoch"}`` → ["x: sortierlinie „hoch“ ist keine ganze Zahl"].
    """
    felder = tiefenfelder(eintrag)
    if not felder or not angabe:
        return []
    name, aus = eintrag.get("moebel", "?"), []
    breite, hoehe = angabe["breite"], angabe["hoehe"]
    linie = felder.get("sortierlinie")
    if "sortierlinie" in felder and (not isinstance(linie, int) or not 0 <= linie <= hoehe + 16):
        aus.append(f"{name}: sortierlinie „{linie}“ ist keine ganze Zahl von 0 bis {hoehe + 16}")
    if "bodenebene" in felder and not isinstance(felder["bodenebene"], bool):
        aus.append(f"{name}: bodenebene muss true oder false sein")
    bereiche = felder.get("teilbereiche", [])
    for b in bereiche if isinstance(bereiche, list) else [None]:
        if not isinstance(b, dict) or not _rechteck_gut(b.get("rechteck"), breite, hoehe):
            aus.append(f"{name}: Teilbereich {b} liegt nicht im Bild {breite} × {hoehe}")
        elif "sortierlinie" in b and b.get("ebene") == BODEN:
            aus.append(f"{name}: Teilbereich {b['rechteck']} hat Linie und Bodenebene zugleich")
    return aus
