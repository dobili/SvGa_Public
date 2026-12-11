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

# Stand 11.12.2026 abends: 5 offen, alle auf der Strecke Cedar Creek → Zedernwald → Bahndamm (Gleis
# endet am Ostrand von Cedar Creek vor dem Wald, Bahndamm-Gleis kommt vom Nordrand ohne Karte).
# Durchziehen braucht einen Umbau des Zedernwalds (Fenwicks Bank am Trittsteinpfad liegt auf der
# Trasse) und des Bahndamms; Ironwood → Steinbruch durchgezogen, Weltränder und Tunnel in GEPRUEFT.
OBERGRENZE = 5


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
    mit = {"a.ost": ({(0, 1), (1, 1)}, set(), set())}
    ohne = {"a.ost": (set(), set(), set())}
    assert _fortsetzung(2, [naht], aussen, mit) is None
    assert "kein Gleis" in _fortsetzung(2, [naht], aussen, ohne)
    assert "neben" in _fortsetzung(9, [naht], aussen, mit)
    assert "keine Nachbarkarte" in _fortsetzung(2, [], aussen, mit)


def test_waagrechtes_gleis_am_nordrand_fuehrt_nicht_nach_norden():
    """Steinbruch: Das Gleis in Reihe 0 und 1 läuft am Nordrand entlang, nicht hinaus."""
    from pipeline.abenteuer.gleisnaht import gleisfelder

    szene = {"raster": ["....", "....", "....", "...."], "objekte": []}
    katalog = {"cc4Gleis": {"breite": 16, "hoehe": 32, "art": "gleis", "quelle": "gleis.png"}}
    szene["objekte"] = [{"moebel": "cc4Gleis", "feld": [x, 0]} for x in range(4)]
    alle, waagrecht, senkrecht = gleisfelder(szene, katalog)
    assert randspuren(senkrecht, szene, "nord") == set()
    assert randspuren(waagrecht, szene, "west") == {0, 1}
