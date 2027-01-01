"""Tests für pipeline/abenteuer/objektgruppen.py und aufrecht.py (Wunsch des Autors, 3.12.2026):
Auflagen stehen auf der Platte ihrer Unterlage und liegen in der Tiefe unter Figuren davor;
aufrechte Gegenstände sperren ihren Fuß. Kleine Kunstdaten für die Regeln, dazu die Dauertests mit
Obergrenzen, die nur sinken dürfen (Ziel 0). Ohne private Bilder (gespeicherte Zahlen)."""

from pipeline.abenteuer import aufrecht, objektgruppen
from pipeline.abenteuer.objektgruppen import Paar, fussbefunde
from pipeline.abenteuer.objektgruppen_beheben import setze_versatz
from pipeline.abenteuer.objektgruppen_spuele import ohne_auf

# Befundart → höchstens so viele (Stand 3.12.2026). Vorher: 64 „vorn“ (Auflage deckte den Kopf einer
# Figur vor der Unterlage), 47 „haengt“, 3 „schwebt“, 2 „verdeckt“, 2 „platte“. Die Spülen im
# Whitlock-Haus stehen seit 3.12.2026 als eigener Spülenschrank da. Spieltest 9.12.2026 (Sammlung Nr. 1):
# 6 Spülen „zu_hoch“ (Becken ragte an die Wand), die Spüle der Raststätte frei gesetzt („ohne_auf“,
# „verdeckt“); alle behoben, Ziel 0.
OBERGRENZE = {
    "vorn": 0,
    "haengt": 0,
    "schwebt": 0,
    "verdeckt": 0,
    "platte": 0,
    "zu_hoch": 0,
    "ohne_auf": 0,
    "daneben": 0,
}
# Aufrecht und durchlaufbar: vorher 7 (Kartons im Whitlock-Haus frei gepinselt, rotes Fahrrad);
# das Fahrrad mf12FahrradSteht sperrt seit 3.12.2026 seinen Fuß (neues Bild mit maske_fein).
OBERGRENZE_AUFRECHT = 0

THEKE = {"breite": 48, "hoehe": 32, "art": "theke", "kollision": True}
KASSE = {"breite": 16, "hoehe": 16, "art": "geraet", "kollision": False}


def _paar(fuss_y: int) -> Paar:
    unterlage = {"name": "theke", "x": 0, "y": 100, "breite": 48, "hoehe": 32, "tiefe": 124}
    auflage = {"name": "kasse", "x": 16, "y": fuss_y - 16, "breite": 16, "hoehe": 16, "tiefe": 125}
    return Paar("probe", auflage, unterlage, None, False, 0)


def test_kasse_auf_der_platte_ist_in_ordnung():
    katalog = {"theke": THEKE, "kasse": KASSE}
    assert fussbefunde(_paar(110), katalog, {}, {"theke": (2, 12)}) == []


def test_kasse_ueber_der_front_haengt():
    katalog = {"theke": THEKE, "kasse": KASSE}
    befunde = fussbefunde(_paar(119), katalog, {}, {"theke": (2, 12)})
    assert [art for art, _ in befunde] == ["haengt"]


SPUELE = {"breite": 32, "hoehe": 16, "art": "geraet", "kollision": True}


def test_spuele_gehoert_an_die_vorderkante():
    katalog = {"theke": THEKE, "mf5Spuele": SPUELE}
    paar = _paar(110)
    paar.auflage["name"] = "mf5Spuele"
    assert [a for a, _ in fussbefunde(paar, katalog, {}, {"theke": (2, 12)})] == ["zu_hoch"]
    paar.auflage["y"] = 112 - 16
    assert fussbefunde(paar, katalog, {}, {"theke": (2, 12)}) == []


def test_frei_auf_dem_tresen_braucht_auf():
    tresen = {"art": "tresen"}
    assert [a for a, _ in ohne_auf("mf5Kasse", {"art": "geraet"}, tresen)] == ["ohne_auf"]
    assert [a for a, _ in ohne_auf("mf5Spuele", SPUELE, {"art": "tisch"})] == ["ohne_auf"]
    assert ohne_auf("mf14Kaffeetasse", {"art": "behaelter"}, {"art": "tisch"}) == []


def test_unbekannte_platte_ist_ein_befund():
    katalog = {"theke": THEKE, "kasse": KASSE}
    assert [a for a, _ in fussbefunde(_paar(110), katalog, {}, {})] == ["platte"]


def test_versatz_wird_nur_an_der_stelle_gesetzt():
    text = (
        '{\n  "objekte": [\n    {\n      "moebel": "k",\n      "auf": "t"\n    },\n'
        '    { "moebel": "k", "auf": "t", "versatz": [1, 2] }\n  ]\n}\n'
    )
    objekte = [
        {"moebel": "k", "auf": "t", "versatz": [0, -9]},
        {"moebel": "k", "auf": "t", "versatz": [1, -7]},
    ]
    neu = setze_versatz(setze_versatz(text, objekte, 0), objekte, 1)
    assert '"auf": "t",\n      "versatz": [0, -9]' in neu
    assert '"versatz": [1, -7] }' in neu


def test_objektgruppen_obergrenzen():
    zahlen = objektgruppen.zaehle(objektgruppen.pruefe())
    zu_viel = {art: n for art, n in zahlen.items() if n > OBERGRENZE.get(art, 0)}
    assert zu_viel == {}, "\n".join(b.zeile() for b in objektgruppen.pruefe())


def test_aufrechte_gegenstaende_sperren_ihren_fuss():
    befunde = aufrecht.pruefe()
    assert len(befunde) <= OBERGRENZE_AUFRECHT, "\n".join(b.zeile() for b in befunde)


def test_auflage_neben_der_unterlage():
    """B25 (18.12.2026): Teddy neben der verkleinerten Losbude, Pokal auf ihr."""
    from pipeline.abenteuer.objektgruppen_spuele import daneben

    assert [a for a, _ in daneben((57, 310, 72, 325), (67, 304, 109, 352))] == ["daneben"]
    assert daneben((94, 310, 105, 326), (67, 304, 109, 352)) == []


def test_tisch_sperrt_auf_seiner_ganzen_breite():
    """Befund 28 des Autors, 1.1.2027: In der Hütte sperrte nur die Mitte des Schachtischs."""
    stueck = {"x": 0, "y": 0, "breite": 48, "hoehe": 32}
    angabe, rahmen = {"breite": 48, "hoehe": 32}, (12, 0, 36, 26)
    mitte = {(x, y) for x in (4, 5, 6) for y in (4, 5)}
    ganz = {(x, y) for x in range(3, 9) for y in range(6)}
    assert aufrecht.tischbreite(stueck, angabe, rahmen, mitte) < aufrecht.TISCHBREITE
    assert aufrecht.tischbreite(stueck, angabe, rahmen, ganz) == 1
    assert aufrecht.ist_tisch("mf2Schachtisch", {}) and not aufrecht.ist_tisch("n4Fischerboot", {})
