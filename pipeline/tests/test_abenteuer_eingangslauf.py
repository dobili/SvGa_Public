"""Dauertest zu eingangslauf.py: Eingänge der Quests beginnen beim Hineingehen (Hotel, 25.12.2026)."""

from pipeline.abenteuer import eingangslauf as e

QUEST = [
    {
        "kennung": "stadt.nacht",
        "schritte": [
            {"ereignis": {"art": "dialog", "knoten": "silicon-bay-aussen.hotel_nacht"}},
            {
                "ereignis": {"art": "dialog", "knoten": "x.y"},
                "ziel": {"karte": "siliconBay.aussen", "objekt": "bank"},
            },
        ],
    }
]


def test_bestand_ohne_befund():
    assert e.befunde() == []


def test_ausnahmen_sind_noch_noetig():
    assert e.veraltet() == []


def test_erreicht_den_knoten_hinter_der_umleitung():
    knoten, _ = e.erreichte("silicon-bay-aussen.hotel")
    assert "silicon-bay-aussen.hotel_nacht" in knoten


def test_findet_ausloeser_ueber_umleitung_und_ziel():
    alle = {
        "siliconBay.aussen:hotel": {"dialog": "silicon-bay-aussen.hotel"},
        "siliconBay.aussen:bank": {"dialog": "silicon-bay-aussen.gibt_es_nicht"},
    }
    assert e.questausloeser(alle, QUEST) == {
        "siliconBay.aussen:hotel": ["stadt.nacht Schritt 1"],
        "siliconBay.aussen:bank": ["stadt.nacht Schritt 2"],
    }


def _szene(eigenschaften: dict | None) -> dict:
    eintrag = {"name": "tor", "feld": [1, 1]} | ({"eigenschaften": eigenschaften} if eigenschaften else {})
    return {"karte": "ort.karte", "art": "aussen", "raster": ["###", "...", "..."], "ausloeser": [eintrag]}


def _arten(eigenschaften: dict | None, eintrag: dict) -> list[str]:
    felder = e.pruefe_felder("probe", _szene(eigenschaften), {"ort.karte:tor": eintrag}, {})
    return [art for _, art, _ in felder]


def test_schwelle_und_bedingung_gehoeren_zusammen():
    assert _arten({"hinein": "oben"}, {"hinein": "x"}) == []
    assert _arten(None, {"hinein": "x"}) == ["ohne_feld"]
    assert _arten({"hinein": "oben"}, {}) == ["ohne_feld"]


def test_freies_feld_hinter_der_schwelle_ist_kein_eingang():
    assert _arten({"hinein": "unten"}, {"hinein": "x"}) == ["kein_eingang"]


def test_breites_moebel_braucht_ausloeser_ueber_die_ganze_vorderseite():
    """Werkbank über sechs Felder: ein Auslöser links lässt das rechte Ende aus, einer mehr nicht."""
    bank = [("bank", {"kollision": True, "art": "tisch"}, {(x, 3) for x in range(1, 7)})]
    links = {"ausloeser": [{"name": "bank", "feld": [1, 3]}]}
    beide = {"ausloeser": [{"name": "bank", "feld": [2, 3]}, {"name": "bank", "feld": [5, 3]}]}
    assert e.ferne_felder(links, "bank", bank, set()) == [(4, 4), (5, 4), (6, 4)]
    assert e.ferne_felder(beide, "bank", bank, set()) == []
