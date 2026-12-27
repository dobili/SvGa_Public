"""Dauertests zu den Befunden des Autors vom 27.12.2026.

Fahrzeuge sperren bis unter ihr Dach (fahrzeugsperre.py), Zäune enden nicht offen (zaunende.py),
Kreide liegt auf der Tafel (tafelflaeche.py), Pflanzen wachsen nicht aus dem Pflaster (untergrund.py,
dessen Dauertest in test_abenteuer_querschnitt.py läuft). Je Prüfung auch der alte Fehler als Probe.
"""

from pipeline.abenteuer import fahrzeugsperre, tafelflaeche, tierbild, untergrund, zaunende
from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.objektgruppen_rand import randbefunde, reihe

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
    szene = {
        "karte": "k", "datei": "karten/k.json", "art": "innen", "boden": "dielen", "raster": ["......"] * 6,
        "objekte": [
            {"moebel": "mf2Tafel", "feld": [1, 1], "id": "tafel", "an_wand": True},
            {"moebel": "cr8Kreidespringer", "feld": [0, 0], "auf": "tafel", "versatz": [8, 12]},
        ],
    }  # fmt: skip
    befunde = tafelflaeche.pruefe_szene(szene, lade_moebel(), lade_rahmen())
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


def test_keine_tierbilder_als_kartenobjekt():
    assert tierbild.pruefe() == []
    assert tierbild.tiername("tier12PferdGrast") and not tierbild.tiername("sb5Fischerboot")


def test_auflagen_am_tischrand():
    # Variantentisch der Raststätte Crossroads vor dem 27.12.2026: Brett, Drache, Aufsteller.
    stuecke = [(236, 93, 256, 118), (256, 93, 272, 118), (272, 93, 304, 118), (304, 93, 308, 118)]
    kanten = reihe(stuecke[1], stuecke)
    assert kanten == (236, 308)
    platte = (94, 103)
    brett = randbefunde("cr12Reisebrett", {"art": "deko"}, (233, 96, 241, 102), kanten, platte)
    drache = randbefunde("cr12Glasdrache", {"art": "deko"}, (242, 87, 257, 105), kanten, platte)
    schild = randbefunde("rq12AufstellerSchild", {"art": "schild"}, (309, 96, 316, 104), kanten, platte)
    assert [[a for a, _ in b] for b in (brett, drache, schild)] == [["rand"], ["gross"], ["rand"]]


def test_ausnahmen_haben_einen_grund():
    listen = (fahrzeugsperre.GEPRUEFT, zaunende.GEPRUEFT, zaunende.OFFEN, untergrund.OFFEN)
    assert all(len(grund) > 20 for liste in listen for grund in liste.values())
