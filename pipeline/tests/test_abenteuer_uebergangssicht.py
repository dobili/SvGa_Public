"""Dauertest „Übergänge sichtbar“ (pipeline/abenteuer/uebergangssicht.py, Befund 14 des Autors).

Warum: Übergänge auf einer Haustür statt der Gangway, unmarkierte Stellen auf dem Deck und Ränder
ohne Weg ließen den Autor suchen (10.12.2026). Die Zahl der offenen Befunde darf nur sinken (Ziel 0);
die übrigen Tests prüfen die Regeln an kleinen Beispielen.
"""

from pipeline.abenteuer.uebergangssicht import (
    GEPRUEFT,
    alle_befunde,
    befunde,
    erzaehlzeilen,
    falsche_richtung,
    pruefe_feld,
)

# Stand 10.12.2026: 12 offen, alle in Akt 3 und 4; S2 hat sie behoben (Zurückweg Delacroix in
# GEPRUEFT). Nur senken.
OBERGRENZE = 0


def test_offene_befunde_werden_nicht_mehr():
    offen = befunde()
    assert len(offen) <= OBERGRENZE, "\n".join(str(b) for b in offen)


def test_gepruefte_gibt_es_noch():
    schluessel = {b.schluessel for b in alle_befunde()}
    assert [k for k in GEPRUEFT if k not in schluessel] == []


def _szene(raster: list[str], boeden: dict | None = None, **mehr) -> dict:
    return {"art": "aussen", "boden": "gras", "boeden": boeden or {}, "raster": raster, **mehr}


def test_randuebergang_braucht_einen_weg():
    gras = _szene(["....", "....", "...."])
    weg = _szene(["....", "ppp.", "...."], {"p": "pflaster"})
    assert pruefe_feld(gras, gras["raster"], (0, 1), [], {}, {})[0] == "rand"
    assert pruefe_feld(weg, weg["raster"], (0, 1), [], {}, {}) is None


def test_innenuebergang_braucht_ein_ziel():
    szene = _szene(["......", "......", "......", "......", "......"])
    tuer = [("haustuer", {"art": "tuer"}, {(2, 1)})]
    assert pruefe_feld(szene, szene["raster"], (2, 2), [], {}, {})[0] == "ohne_ziel"
    assert pruefe_feld(szene, szene["raster"], (2, 2), tuer, {}, {}) is None


def test_auf_dem_schiff_kein_uebergang_und_zum_schiff_eine_gangway():
    deck = _szene(["....", "....", "...."], ufer="rumpf")
    assert pruefe_feld(deck, deck["raster"], (1, 1), [], {"dialog": "x.y"}, {})[0] == "fahrzeug"
    hafen = _szene(["......", "......", "......", "......", "......"])
    haus = [("haus", {"art": "gebaeude"}, {(2, 1)})]
    eintrag = {"ziel": {"karte": "weg.faehre"}}
    szenen = {"weg.faehre": deck}
    assert pruefe_feld(hafen, hafen["raster"], (2, 2), haus, eintrag, szenen)[0] == "falsches_ziel"


def test_bahnsteig_oder_boot_allein_reicht_nicht():
    """Wunsch des Autors 12.12.2026 (Foto Bahnsteig Desert Springs): Fahrplan, Haltestelle oder
    Gangway machen die Abfahrt erkennbar, ein Stationsschild oder Zug allein nicht."""
    szene = _szene(["......", "......", "......", "......", "......"])
    zug = [("pd18Wuestenzug", {"art": "fahrzeug"}, {(2, 1)})]
    fahrplan = zug + [("cc4Fahrplan", {"art": "schild"}, {(3, 1)})]
    assert pruefe_feld(szene, szene["raster"], (2, 2), zug, {}, {})[0] == "verkehrsmittel"
    assert pruefe_feld(szene, szene["raster"], (2, 2), fahrplan, {}, {}) is None


def test_himmelsrichtung_im_text_passt_zum_rand():
    """Warum: „Die Straße führt nach Norden zum See“ stand am rechten Rand von Ghost Town (24.12.2026)."""
    norden, osten = ["Die Straße führt nach Norden zum See."], ["Die Straße führt nach Osten zum See."]
    assert falsche_richtung(norden, (55, 21), 56, 40) == "Norden"
    assert falsche_richtung(osten, (55, 21), 56, 40) is None
    assert falsche_richtung(norden, (30, 20), 56, 40) is None
    # In Ghost Town nennt Mama den Weg zurück („nach Westen“); nur die Zeile des Erzählers zählt.
    assert all("Westen" not in z for z in erzaehlzeilen("ghost-town-aussen.weg_capital"))
    assert len(erzaehlzeilen("crossroads-aussen.weg_pinewood")) == 1
