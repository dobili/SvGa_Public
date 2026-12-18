"""Dauertest „Randübergänge“ (pipeline/abenteuer/randuebergang.py, Befund B12 des Autors 18.12.2026).

Warum: Auf einer Stadtkarte führte eine Straße am Rand hinaus, die Nachbarkarte hatte dort auch
eine Straße, aber es gab keinen Übergang. Die Zahl der offenen Befunde je Staffel darf nur sinken
(Ziel 0); die übrigen Tests prüfen die Regel an kleinen Karten.
"""

from pipeline.abenteuer.randuebergang import GEPRUEFT, alle_befunde, befunde, bereiche, gleisbett, nachbarn
from pipeline.abenteuer.weltpuzzle import Naht

# Stand 18.12.2026: Staffel 1 (Akt 1 und 2) 0; Staffel 2: Capital Arena aussen ↔ Innenstadt
# (B12) und Glasbrücke ↔ Raststätte, je in beiden Richtungen, an S2 gemeldet.
OBERGRENZE = {1: 0, 2: 4}


def test_offene_befunde_je_staffel_werden_nicht_mehr():
    offen = befunde()
    for staffel, grenze in OBERGRENZE.items():
        hier = [b for b in offen if b.staffel == staffel]
        assert len(hier) <= grenze, "\n".join(str(b) for b in hier)


def test_gepruefte_gibt_es_noch():
    schluessel = {b.schluessel for b in alle_befunde()}
    assert [k for k in GEPRUEFT if k not in schluessel] == []


def _karte(zeilen: list[str]) -> dict:
    return {"raster": zeilen, "boeden": {"s": "asphalt", "k": "schotter"}, "boden": "gras"}


def test_bereich_nur_wo_beide_seiten_befestigt_sind():
    """Westkarte mit Straße am Ostrand auf Reihe 1 bis 2, Ostkarte eine Reihe tiefer gelegt."""
    west = _karte(["....", "...s", "...s", "...."])
    ost = _karte(["s...", "s...", "....", "...."])
    naht = Naht("a.west", "", "a.ost", "ost", (4, 1))
    aussen = {"a.west": west, "a.ost": ost}
    assert bereiche(naht, aussen) == [(1, 2)]
    assert bereiche(naht, aussen, {("a.west", "ost"): {1}}) == [(2, 2)]


def test_nachbarn_aus_der_lage_auch_ohne_uebergang():
    aussen = {"a": _karte(["...."] * 3), "b": _karte(["...."] * 3), "c": _karte(["...."] * 3)}
    insel = {"a": (0, 0), "b": (4, 1), "c": (0, 3)}
    paare = {(n.von, n.seite, n.nach) for n in nachbarn(aussen, insel)}
    assert ("a", "ost", "b") in paare and ("b", "west", "a") in paare
    assert ("a", "sued", "c") in paare and ("c", "nord", "a") in paare
    assert ("c", "ost", "b") in paare  # Reihe 3 berührt b (Reihe 1 bis 3)
    assert len(paare) == 6


def test_gleisbett_mit_schotter_daneben():
    """Bahndamm, Westrand: Gleis auf Reihe 1 und 2, Schotter auf Reihe 3 zählt mit, Reihe 5 nicht."""
    szene = _karte(["....", "k...", "k...", "k...", "....", "k..."])
    assert gleisbett(szene, {(0, 1), (0, 2)}, "west") == {1, 2, 3}
