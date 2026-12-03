"""Tests für die Fußstreifen der Figuren (``fussstreifen.py``, ``figurensperre.fusszellen``).

Warum (Befund des Autors, 30.11.2026 abends, Gehweg in Maple Falls): Figuren, Statisten und Tiere
sperren in der App nur noch ihren Fußstreifen von 12 × 4 Pixeln, vor einer Sperre (Kachel darüber
nicht frei) ihre ganze Kachel. Die Tests halten fest, dass der Held dadurch hinter Figuren
vorbeigeht, aber an kein neues Ziel kommt, und dass die Wegsperren S15 bis S17 nicht an
Figurenkörpern hängen, sondern an Übergängen mit ``wenn`` (docs/spiel/32_Wegsperren.md).

Aufruf: ``python -m pytest pipeline/tests/test_abenteuer_fussstreifen.py``
"""

import json

from pipeline.abenteuer.figurensperre import fusszellen, in_der_enge
from pipeline.abenteuer.fussstreifen import bericht, pruefe, pruefe_szene
from pipeline.abenteuer.kartenbau import INHALTE
from pipeline.abenteuer.kollisionfein import kachelzellen, sperrzellen

# Szenen mit leeren Nischen hinter einer Figur. Stand 30.11.2026: 43; seit 3.12.2026 keine mehr
# (Türen, Theken, Tische, Fahrzeugseiten mit ``sperren`` geschlossen, sichtbarer Boden durch
# Rücken von Figur oder Möbel offen). Eine neue Nische ansehen: Sieht sie begehbar aus, Figur oder
# Möbel rücken (keine tote Ecke), sonst mit ``sperren`` schließen.
NISCHEN_HOECHSTENS = 0

# Zwei Räume, dazwischen eine Lücke von einer Kachel Höhe in Reihe 2 (Spalte 4). Oben Reihe 1 frei.
LUECKE = [
    "#########",
    "#...#...#",
    "#.......#",
    "#########",
]
# Dieselben Räume mit offener Reihe 1 über der Lücke: Über der Figur ist Platz.
OFFEN = [
    "#########",
    "#.......#",
    "#.......#",
    "#########",
]


def _szene(zeilen: list[str], figuren: list[dict], ausloeser: list[dict] | None = None) -> dict:
    start = {"name": "start", "feld": [1, 2]}
    return {
        "karte": "test.raum",
        "raster": zeilen,
        "objekte": [],
        "ausloeser": [start, *(ausloeser or [])],
        "figuren": figuren,
    }


def test_keine_karte_oeffnet_ein_ziel_hinter_einer_figur():
    """Alle Szenen: kein Auslöser, keine Figur, kein Statist mit Satz wird erst hinter einer Figur nah."""
    gefunden = pruefe()
    assert [b.szene for b in gefunden if b.ziele] == []
    assert len(gefunden) <= NISCHEN_HOECHSTENS, "\n".join(bericht(gefunden))


def test_figur_in_der_enge_sperrt_ihre_ganze_kachel():
    """Wächter in der Lücke, darüber und darunter Wand: Der Held schlüpft nicht hinter ihm durch."""
    tafel = {"name": "tafel", "feld": [6, 2], "auf_moebel": True}
    szene = _szene(LUECKE, [{"name": "waechter", "feld": [4, 2]}], [tafel])
    assert pruefe_szene(szene, {}, set()) is None


def test_hinter_einer_figur_mit_platz_geht_der_held_vorbei():
    """Über dem Wächter ist frei: Er sperrt nur seinen Fußstreifen, der Held geht hinter ihm durch."""
    szene = _szene(OFFEN, [{"name": "waechter", "feld": [4, 2]}])
    zellen = fusszellen(szene, [], {}, set())
    assert zellen == {(16, 11), (17, 11), (18, 11), (19, 11)}
    # In ganzen Kacheln war die offene Reihe schon vorher da: nichts Neues.
    assert pruefe_szene(szene, {}, set()) is None


def test_neues_ziel_hinter_einer_figur_ist_ein_befund():
    """Ein Raum, den nur die Lücke unter dem Wächter verbindet, mit Platz über ihm: Befund."""
    zeilen = [
        "#########",
        "####.####",
        "#.......#",
        "#########",
    ]
    tafel = {"name": "tafel", "feld": [7, 2], "auf_moebel": True}
    szene = _szene(zeilen, [{"name": "waechter", "feld": [4, 2]}], [tafel])
    befund = pruefe_szene(szene, {}, set(), "test-raum")
    # Über ihm ist nur eine Kachel frei: Die Körpertiefe reicht, der Held tritt hinter ihn.
    assert befund is not None and befund.ziele == ("tafel",)
    assert "BEFUND, Ziele tafel" in bericht([befund])[0]


def test_gehweg_vor_dem_zaun_nur_fussstreifen():
    """Befund des Autors: Statist auf dem Gehweg, darüber Zaun, darunter Straße → nur Fußstreifen."""
    zeilen = ["#####", ".....", ".....", "#####"]
    szene = _szene(zeilen, [{"name": "statist", "feld": [2, 1]}])
    zaun = sperrzellen(zeilen, [], szene)
    assert not in_der_enge((2, 1), zaun, (5, 4))
    assert fusszellen(szene, [], {}, zaun) == {(8, 7), (9, 7), (10, 7), (11, 7)}
    # Eine Reihe tiefer steht er über der Wand: Sperre darüber nicht, aber kein Weg unten herum.
    assert in_der_enge((2, 2), zaun | kachelzellen((2, 1)), (5, 4))


def _uebergang(name: str) -> tuple[str, dict]:
    for ort in json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]:
        for a in ort.get("ausloeser", []):
            if a["name"] == name:
                return a.get("karte", ""), a
    raise AssertionError(name)


def test_wegsperren_haengen_am_uebergang_nicht_an_der_truppe():
    """S15 bis S17: Die Sperre ist der Übergang mit ``wenn`` und Dialog; die Truppe steht daneben.

    Warum: Seit Figuren nur ihren Fußstreifen sperren, darf keine Sperre an ihrem Körper hängen. Der
    Übergang schließt, solange ``wenn`` falsch ist, und spielt den Dialog der Truppe, egal wo sie steht.
    """
    sperren = {
        "weiterBahndamm": ("weg-cedar-riverton-zedernwald", "testteamWaldDurch"),
        "weiterGlasbruecke": ("weg-ironwood-silicon-raststaette", "testteamBrueckeDurch"),
        "weiterBergstrasse": ("weg-desert-summit-diner", "testteamGitterDurch"),
    }
    for name, (datei, variable) in sperren.items():
        _, eintrag = _uebergang(name)
        assert eintrag["art"] == "uebergang" and variable in eintrag["wenn"] and eintrag.get("dialog")
        szene = json.loads((INHALTE / "szenen" / f"{datei}.json").read_text(encoding="utf-8"))
        felder = {tuple(a["feld"]) for a in szene["ausloeser"] if a["name"] == name}
        truppe = {tuple(f["feld"]) for f in szene["figuren"] if f["name"].startswith("testteam")}
        assert felder and len(truppe) == 3 and not felder & truppe, name
