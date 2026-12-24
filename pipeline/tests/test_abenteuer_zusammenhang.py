"""Tests der Prüfung auf Zusammenhang draußen (zusammenhang.py, KARTENREGELN 10.32 bis 10.35)."""

from pipeline.abenteuer.zusammenhang import pruefe_breiten, pruefe_enden, pruefe_zaeune
from pipeline.abenteuer.zusammenhang_enden import pruefe_gleise

BOEDEN = {"s": "asphalt", "e": "erde"}


def _szene(raster: list[str]) -> dict:
    return {"art": "aussen", "boeden": BOEDEN, "raster": raster}


def test_strasse_zwei_kacheln_ist_zu_schmal():
    raster = ["..........", "ssssssssss", "ssssssssss", ".........."]
    assert any("zu schmal" in b for b in pruefe_breiten(_szene(raster), raster))
    raster = ["..........", "ssssssssss", "ssssssssss", "ssssssssss", ".........."]
    assert pruefe_breiten(_szene(raster), raster) == []


def test_strasse_wird_ploetzlich_doppelt_so_breit():
    # Straße drei breit, dann sieben breit (ein Wendehammer ohne Übergang).
    raster = [
        "................",
        "........sssssss.",
        "........sssssss.",
        "sssssssssssssss.",
        "sssssssssssssss.",
        "sssssssssssssss.",
        "........sssssss.",
        "........sssssss.",
        "................",
    ]
    assert any("sprunghaft" in b for b in pruefe_breiten(_szene(raster), raster))


def test_abzweig_ist_kein_breitenwechsel():
    raster = [
        "...ee.....",
        "...ee.....",
        "...ee.....",
        "eeeeeeeeee",
        "eeeeeeeeee",
        "..........",
    ]
    assert pruefe_breiten(_szene(raster), raster) == []


def test_bach_endet_mitten_in_der_karte():
    raster = ["..~~......", "..~~......", "..~~......", "..........", ".........."]
    befunde = pruefe_enden(_szene(raster), raster, [], {})
    assert any("Bach endet" in b for b in befunde)
    raster = ["..~~......", "..~~......", "..~~......", "..~~......", "..~~......"]
    assert pruefe_enden(_szene(raster), raster, [], {}) == []


def test_weg_ohne_ziel_wird_gemeldet():
    raster = ["..........", "..........", "...eeee...", "...eeee...", "..........", ".........."]
    assert any("nirgendwohin" in b for b in pruefe_enden(_szene(raster), raster, [], {}))
    szene = _szene(raster) | {"ausloeser": [{"name": "tor", "feld": [7, 2]}]}
    assert pruefe_enden(szene, raster, [], {}) == []


def _zaun(name: str, x: int, y: int = 32) -> dict:
    return {"name": name, "x": x, "y": y, "breite": 16, "hoehe": 16}


def test_zaunluecke_braucht_endpfosten():
    moebel = {n: {"art": "zaun"} for n in ("zaunMitte", "zaunEckeRechts", "zaunEckeLinks")}
    offen = [_zaun("zaunMitte", 0), _zaun("zaunMitte", 16), _zaun("zaunMitte", 64)]
    assert any("Zaunlücke" in b for b in pruefe_zaeune(offen, moebel))
    tor = [_zaun("zaunMitte", 0), _zaun("zaunEckeRechts", 16), _zaun("zaunEckeLinks", 64)]
    assert pruefe_zaeune(tor, moebel) == []


def test_versetztes_zaunteil():
    moebel = {"zaunMitte": {"art": "zaun"}}
    gesetzt = [_zaun("zaunMitte", 0), _zaun("zaunMitte", 16, 36)]
    assert any("versetzt" in b for b in pruefe_zaeune(gesetzt, moebel))


def test_engstelle_an_einer_stufe():
    from pipeline.abenteuer.zusammenhang import engstellen

    # Weg zwei breit, eine Reihe versetzt: nur ein Feld Überlappung.
    eng = {(0, 1), (0, 2), (1, 1), (1, 2), (2, 2), (2, 3), (3, 2), (3, 3)}
    assert engstellen(eng, 2) == [(1, 1)]
    # Versatz mit voller Überlappung (drei Felder hoch an der Stufe): keine Engstelle.
    gut = {(0, 1), (0, 2), (1, 1), (1, 2), (1, 3), (2, 2), (2, 3), (3, 2), (3, 3)}
    assert engstellen(gut, 2) == []


def test_mittellinie_zaehlt_zur_fahrbahn():
    """Runde 9: Eine Straße mit Mittellinie (asphaltMitte) ist nicht drei schmale Streifen."""
    from pipeline.abenteuer.zusammenhang import pruefe_breiten

    zeilen = ["." * 20, "s" * 20, "m" * 20, "s" * 20, "." * 20]
    szene = {"boeden": {"s": "asphalt", "m": "asphaltMitte"}}
    assert pruefe_breiten(szene, zeilen) == []
    ohne = {"boeden": {"s": "asphalt", "m": "pflaster"}}
    assert any("zu schmal" in b for b in pruefe_breiten(ohne, zeilen))


def test_schraegstueck_zaehlt_als_stufe():
    """Schrägstück (Landstraße, 15.11.2026): Unter ihm trägt das Raster nur zwei Reihen; die
    Breitenprüfung sieht die frühere Stufe, drei Reihen breit."""
    from pipeline.abenteuer.zusammenhang import mit_schraegstuecken

    zeilen = [
        "..........",
        "ssss......",
        "sssssssss.",
        "sssssssss.",
        ".......ss.",
        "..........",
    ]
    szene = {"art": "aussen", "boeden": BOEDEN, "objekte": [{"moebel": "schraeg", "feld": [4, 1]}]}
    katalog = {"schraeg": {"schraeg": "unten"}}
    assert any("zu schmal" in b for b in pruefe_breiten(szene, zeilen))
    gestuft = mit_schraegstuecken(szene, zeilen, katalog)
    assert gestuft[1][4:7] == "ss." and gestuft[4][4:7] == "..s"
    assert pruefe_breiten(szene, gestuft) == []


def test_gleis_endet_am_tiefen_ende_einer_rampe():
    """Silicon Bay (24.12.2026): Das Gleis fährt im Westen unter die Straße; ohne Rampe endet es frei."""
    gleis = {"quelle": "g.png", "art": "gleis", "breite": 16, "hoehe": 32, "kollision": False}
    rampe = {"quelle": "r.png", "art": "gleis", "breite": 64, "hoehe": 64, "kollision": True}
    bock = {"quelle": "p.png", "art": "gleis", "breite": 16, "hoehe": 48, "kollision": True}
    katalog = {"schiene": gleis, "sb24Rampe": rampe, "Prellbock": bock}
    schienen = [{"moebel": "schiene", "feld": [x, 4]} for x in range(8, 14)]
    ende = [{"moebel": "Prellbock", "feld": [14, 3]}]
    szene = {**_szene(["." * 20] * 10), "boden": "e"}
    ohne = pruefe_gleise({**szene, "objekte": schienen + ende}, katalog)
    mit = pruefe_gleise(
        {**szene, "objekte": [{"moebel": "sb24Rampe", "feld": [4, 3]}, *schienen, *ende]}, katalog
    )
    assert len(ohne) == 1 and mit == []
    # Am offenen Kopf im Osten muss weiter ein Gleis anschließen.
    allein = pruefe_gleise({**szene, "objekte": [{"moebel": "sb24Rampe", "feld": [4, 3]}]}, katalog)
    assert len(allein) == 1
