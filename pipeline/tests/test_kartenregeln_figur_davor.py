"""Ausnahme ``figur_davor`` der Kartenregel „überdeckt eine Figur“ (figurdeckung.geprueft_davor).

Warum: Am Geländer der Bergstation steht Victor sichtbar davor (22.12.2026). Die Regel bleibt für alle
Karten streng; nur diese Figur an diesem Möbel ist ausgenommen, und nur mit Grund.
"""

from pipeline.abenteuer.kartenbau import platziere
from pipeline.abenteuer.kartenregeln import pruefe_regeln

MOEBEL = {"zaun": {"breite": 16, "hoehe": 16, "kollision": True, "art": "zaun", "quelle": "z.png"}}
ZEILEN = ["......"] * 6


def befunde(ausnahme: dict | None, figur: tuple[int, int] = (2, 3)) -> list[str]:
    eintrag = {"moebel": "zaun", "feld": [2, 2], "versatz": [0, 4]}
    if ausnahme:
        eintrag["figur_davor"] = ausnahme
    szene = {"objekte": [eintrag], "figuren": [{"name": "victor", "feld": list(figur)}]}
    gesetzt, _ = platziere(szene, MOEBEL)
    return [b for b in pruefe_regeln(szene, ZEILEN, gesetzt, MOEBEL) if "überdeckt eine Figur" in b]


def test_ohne_ausnahme_bleibt_der_befund():
    assert befunde(None)


def test_ausnahme_gilt_nur_mit_grund_und_nur_fuer_dieses_feld():
    assert befunde({"feld": [2, 3], "hinweis": "steht davor"}) == []
    assert befunde({"feld": [2, 3], "hinweis": " "})
    assert befunde({"feld": [4, 3], "hinweis": "steht davor"})
