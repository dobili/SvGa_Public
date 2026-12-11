"""Dauertest „Gleisnähte“ (pipeline/abenteuer/gleisnaht.py, Befund des Autors 11.12.2026).

Warum: Die Wüstenstrecke verband nichts: Gleise endeten am Kartenrand, ohne dass die Nachbarkarte
sie in derselben Reihe aufnahm. Die Zahl der offenen Befunde darf nur sinken (Ziel 0); die übrigen
Tests prüfen die Regel an kleinen Karten und die Wüstenstrecke selbst.
"""

from pipeline.abenteuer.gleisnaht import (
    GEPRUEFT,
    _fortsetzung,
    alle_befunde,
    befunde,
    randspuren,
)
from pipeline.abenteuer.weltpuzzle import Naht

# Stand 11.12.2026: 15 offen in anderen Orten (Cedar Creek, Ironwood, Port Delacroix, Riverton,
# Silicon Bay, Bahndamm), noch nicht durchgesehen; Wüstenstrecke 0.
OBERGRENZE = 15


def test_offene_befunde_werden_nicht_mehr():
    offen = befunde()
    assert len(offen) <= OBERGRENZE, "\n".join(str(b) for b in offen)


def test_gepruefte_gibt_es_noch():
    schluessel = {b.schluessel for b in alle_befunde()}
    assert [k for k in GEPRUEFT if k not in schluessel] == []


def test_wuestenstrecke_ohne_befund():
    """Desert Springs, Felsbogen und Canyonpfad: jede Spur am Rand trifft ihr Gegenstück."""
    orte = ("desertSprings.", "wegDelacroixDesert.")
    offen = [b for b in befunde() if b.karte.startswith(orte)]
    assert offen == [], "\n".join(str(b) for b in offen)


def test_randspuren_nur_mit_gleis_auch_daneben():
    szene = {"raster": ["....", "....", "....", "...."]}
    gleis = {(0, 1), (1, 1), (0, 2), (3, 3)}
    assert randspuren(gleis, szene, "west") == {1}
    assert randspuren(gleis, szene, "ost") == set()


def test_fortsetzung_auf_der_nachbarkarte():
    """Nachbar liegt 4 Kacheln rechts, 1 Reihe höher: Reihe 2 hier ist Reihe 1 dort."""
    nachbar = {"raster": ["....", "....", "....", "...."]}
    naht = Naht("a.west", "ost", "a.ost", "ost", (4, 1))
    aussen = {"a.ost": nachbar}
    mit = {"a.ost": ({(0, 1), (1, 1)}, set())}
    ohne = {"a.ost": (set(), set())}
    assert _fortsetzung(2, [naht], aussen, mit) is None
    assert "kein Gleis" in _fortsetzung(2, [naht], aussen, ohne)
    assert "neben" in _fortsetzung(9, [naht], aussen, mit)
    assert "keine Nachbarkarte" in _fortsetzung(2, [], aussen, mit)
