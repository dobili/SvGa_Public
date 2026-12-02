"""Tests für Teilbereiche flacher Bilder und den Befund „Geländer darunter“ (Befund 2.12.2026).

Brücken, Stege und Bühnen der Bodenebene haben vom Kartenbau die Tiefe 1. Sie zählt wie keine
Angabe (heldtiefe.tiefe_ist_vorgabe wie teilbereiche.ts tiefeIstVorgabe), damit das Südgeländer als
Teilbereich über dem Helden auf dem Deck liegt; gelaendertiefe.py findet Bilder, bei denen das nicht so
ist. Beispiel aus dem Katalog: Fußbrücke cc7Fussbruecke in Cedar Creek (112 × 36, Geländer 0–8 und
24–32).
"""

from pipeline.abenteuer.gelaendertiefe import gelaender_falsch
from pipeline.abenteuer.heldtiefe import bildteile, tiefe_ist_vorgabe
from pipeline.abenteuer.moebelliste import lade_moebel

X, Y = 816, 128


def _stueck(katalog: dict, tiefe: int = 1) -> dict:
    """Die Brücke, wie der Kartenbau sie setzt (flach: Tiefe 1)."""
    return {
        "name": "cc7Fussbruecke",
        "x": X,
        "y": Y,
        "breite": katalog["breite"],
        "hoehe": katalog["hoehe"],
        "tiefe": tiefe,
        "kollision": False,
        "maske_fein": katalog["maske_fein"],
    }


def test_flache_bruecke_teilt_sich_in_gelaender_und_deck():
    katalog = lade_moebel()["cc7Fussbruecke"]
    stueck = _stueck(katalog)
    assert tiefe_ist_vorgabe(stueck, katalog)
    tiefen = sorted(t.tiefe for t in bildteile(stueck, katalog))
    assert tiefen[0] == 1 and Y in tiefen and Y + 24 in tiefen


def test_ebene_aus_dem_editor_bleibt_ganz():
    katalog = lade_moebel()["cc7Fussbruecke"]
    stueck = _stueck(katalog, tiefe=3)
    assert not tiefe_ist_vorgabe(stueck, katalog)
    assert len(bildteile(stueck, katalog)) == 1


def test_gelaender_vor_dem_helden_mit_und_ohne_teilbereiche():
    katalog = lade_moebel()["cc7Fussbruecke"]
    stueck = _stueck(katalog)
    deck = [(X + 40, Y + 18)]  # Punkt auf dem Deck, Füße 26: das Südgeländer ragt darüber
    assert gelaender_falsch(stueck, katalog, deck, lambda x, y: y) == []
    ohne = {k: v for k, v in katalog.items() if k != "teilbereiche"}
    assert gelaender_falsch(stueck, ohne, deck, lambda x, y: y) == deck
    # Mitten auf dem Deck (Füße 16) liegt das Geländer weiter als eine halbe Kachel darunter.
    assert gelaender_falsch(stueck, ohne, [(X + 40, Y + 4)], lambda x, y: y) == []
