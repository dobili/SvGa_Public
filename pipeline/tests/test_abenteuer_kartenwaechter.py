"""Prüft den Kartenwächter (pipeline/abenteuer/kartenwaechter.py) an kleinen Karten.

Warum: Er schützt gute Karten vor ungeplanten Änderungen; übersieht er Größe, Sperre oder Tiefe,
fällt es erst dem Autor beim Spielen auf.
"""

import copy

from pipeline.abenteuer.kartenwaechter import (
    ist_gewollt,
    vergleiche_eintraege,
    vergleiche_karte,
    zu_weit,
)


def karte() -> dict:
    """Kleine Karte mit zwei gleichnamigen Lampen und einer Kachelebene."""
    lampe = {"name": "lampe", "type": "moebel", "x": 80, "y": 80, "width": 16, "height": 48}
    lampe["properties"] = [
        {"name": "tiefe", "value": 120},
        {"name": "maske", "value": "./#"},
    ]
    zweite = copy.deepcopy(lampe) | {"id": 2, "x": 200}
    return {
        "width": 2,
        "height": 1,
        "layers": [
            {"name": "boden", "data": [1, 2]},
            {"name": "moebel", "objects": [lampe | {"id": 1}, zweite]},
        ],
    }


def arten(neu: dict) -> list[tuple[str, str]]:
    """Teil und Art aller Abweichungen gegen die Ausgangskarte."""
    return [(a.teil, a.art) for a in vergleiche_karte("k", karte(), neu)]


def test_gleiche_karte_und_neue_nummern_ohne_befund() -> None:
    """Eine andere laufende Nummer oder Reihenfolge ist keine Änderung."""
    neu = karte()
    neu["layers"][1]["objects"].reverse()
    neu["layers"][1]["objects"][0]["id"] = 9
    assert arten(neu) == []


def test_groesse_lage_sperre_und_tiefe_werden_gemeldet() -> None:
    """Jede der vier Arten, die früher gute Karten verschlechtert haben."""
    neu = karte()
    o = neu["layers"][1]["objects"][1]
    o["width"], o["x"] = 24, 204
    o["properties"] = [{"name": "tiefe", "value": 121}, {"name": "maske", "value": "#/#"}]
    assert sorted(arten(neu)) == [
        ("lampe", "groesse"),
        ("lampe", "lage"),
        ("lampe", "sperre"),
        ("lampe", "tiefe"),
    ]


def test_entfernt_neu_und_kacheln() -> None:
    """Fehlende und getauschte Teile sowie geänderte Kacheln fallen auf."""
    neu = karte()
    neu["layers"][0]["data"] = [1, 3]
    neu["layers"][1]["objects"][0]["name"] = "lampeGross"
    erwartet = [("ebene:boden", "kacheln"), ("lampe", "entfernt"), ("lampeGross", "neu")]
    assert sorted(arten(neu)) == sorted(erwartet)


def test_gewollt_gilt_nur_fuer_die_genannte_art() -> None:
    """Eine erlaubte Sperre erlaubt keine neue Größe, und ohne Grund gilt nichts."""
    neu = karte()
    neu["layers"][1]["objects"][0]["width"] = 24
    a = vergleiche_karte("k", karte(), neu)[0]
    regel = {"karte": "k", "teil": "lampe", "arten": ["sperre"], "grund": "Füße"}
    assert not ist_gewollt(a, [regel])
    assert ist_gewollt(a, [regel | {"arten": ["groesse"]}])
    assert not ist_gewollt(a, [regel | {"arten": ["groesse"], "grund": ""}])


def test_platzhalter_fuer_alles_gilt_nicht() -> None:
    """Zwei weite Einträge der Liste 0.4.31 winkten jedes neue Möbel und jeden Hintergrund durch."""
    assert zu_weit("*") and zu_weit("spiel/grafik/karten/*")
    assert not zu_weit("spiel/figuren-neu/pip/*") and not zu_weit("*kreide*")
    neu = karte()
    neu["layers"][1]["objects"][0]["width"] = 24
    a = vergleiche_karte("k", karte(), neu)[0]
    assert not ist_gewollt(a, [{"karte": "k", "teil": "*", "arten": ["groesse"], "grund": "alles"}])


def test_katalogsperre_und_groesse_nennen_die_karten() -> None:
    """Die feine Sperre steht nur im Katalog (Probe 22.12.2026: in der Karte blieb sie unsichtbar)."""
    alt = {"lampe": {"maske_fein": ["####"], "breite": 16}}
    neu = {"lampe": {"maske_fein": ["...."], "breite": 24}}
    aus = vergleiche_eintraege("katalog", alt, neu, {"lampe": "(in 3 Karten: a, b, c)"})
    assert [(a.art, a.text) for a in aus] == [
        ("groesse", "breite (in 3 Karten: a, b, c)"),
        ("sperre", "maske_fein (in 3 Karten: a, b, c)"),
    ]
