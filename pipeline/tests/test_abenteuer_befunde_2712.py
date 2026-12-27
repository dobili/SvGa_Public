"""Dauertests zu den Befunden des Autors vom 27.12.2026.

Fahrzeuge sperren bis unter ihr Dach (fahrzeugsperre.py), Zäune enden nicht offen (zaunende.py),
Kreide liegt auf der Tafel (tafelflaeche.py), Pflanzen wachsen nicht aus dem Pflaster (untergrund.py,
dessen Dauertest in test_abenteuer_querschnitt.py läuft). Je Prüfung auch der alte Fehler als Probe.
"""

from pipeline.abenteuer import fahrzeugsperre, tafelflaeche, untergrund, zaunende
from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.moebelliste import lade_moebel

ALTE_LKW_SPERRE = ["." * 44] * 14 + ["#" * 27 + "." * 4 + "#" * 12 + "."] * 2 + ["." * 44] * 4


def test_fahrzeuge_sperren_bis_unter_das_dach():
    assert fahrzeugsperre.pruefe() == []


def test_der_alte_sattelzug_faellt_auf():
    lkw = {**lade_moebel()["wsrLkw"], "maske_fein": ALTE_LKW_SPERRE}
    assert fahrzeugsperre.pruefe({"wsrLkw": lkw}, {}, {"wsrLkw"}) == [
        "wsrLkw: 56 px hinter dem Dach frei (höchstens 20)"
    ]


def test_luecke_im_aufbau_faellt_auf():
    maske = ["....", "####", "....", "####", ".##."]
    assert fahrzeugsperre.luecke({"maske_fein": maske}, (0, 0, 16, 20)) == 2


def test_zaeune_enden_nicht_offen():
    assert zaunende.pruefe() == []


def test_offener_weidezaun_faellt_auf():
    szene = {
        "karte": "k", "datei": "karten/k.json", "art": "aussen", "boden": "erde",
        "raster": ["######"] + ["......"] * 6 + ["######"],
        "objekte": [{"moebel": "wds21Weidezaun", "feld": [2, 3]}],
    }  # fmt: skip
    katalog = lade_moebel()
    assert zaunende.pruefe_szene("k", szene, katalog) == [
        "wds21Weidezaun auf (2, 3) endet oben offen",
        "wds21Weidezaun auf (2, 3) endet unten offen",
    ]
    szene["objekte"] += [{"moebel": "wds21Weidezaun", "feld": [2, y]} for y in (1, 5)]
    assert zaunende.pruefe_szene("k", szene, katalog) == []


def test_kreide_liegt_auf_der_tafel():
    assert tafelflaeche.pruefe() == []


def test_kreidespringer_auf_dem_rahmen_faellt_auf():
    tafel = {"moebel": "mf2Tafel", "feld": [4, 1], "id": "tafel"}
    springer = {"moebel": "cr8Kreidespringer", "auf": "tafel", "versatz": [8, 12]}
    befunde = tafelflaeche.pruefe_szene({"objekte": [tafel, springer]}, lade_moebel(), lade_rahmen())
    assert len(befunde) == 1 and "ragt über" in befunde[0]


def test_blumen_auf_dem_pflaster_fallen_auf():
    szene = {
        "karte": "k", "datei": "karten/k.json", "art": "aussen", "boden": "gras",
        "boeden": {"p": "pflaster"}, "raster": ["..pp.."] * 6,
        "objekte": [{"moebel": "wg4Wildblumen", "feld": [3, 2]}],
    }  # fmt: skip
    katalog, rahmen = lade_moebel(), lade_rahmen()
    assert len(untergrund.pflanzen_auf_pflaster("k", szene, katalog, rahmen)) == 1
    szene["objekte"][0]["feld"] = [4, 2]
    assert untergrund.pflanzen_auf_pflaster("k", szene, katalog, rahmen) == []


def test_ausnahmen_haben_einen_grund():
    listen = (fahrzeugsperre.GEPRUEFT, zaunende.GEPRUEFT, zaunende.OFFEN, untergrund.OFFEN)
    assert all(len(grund) > 20 for liste in listen for grund in liste.values())
