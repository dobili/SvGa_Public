"""Tests für pipeline/abenteuer/heldtiefe.py: Die Z-Prüfung rechnet die Tiefe des Helden und der
Bildteile genau wie die App (teilbereiche.ts, heldtiefe.ts; KARTENREGELN 10.95, Phase 2B/2C).

Die festen Fälle stehen in app/src/abenteuer/oberwelt/heldtiefe.faelle.json; derselbe Satz läuft in
der App (heldtiefe.faelle.test.ts). Beide Seiten müssen dieselben Bildteile und dieselbe Tiefe des
Helden ergeben: Veranda vor der Wand und hinter dem Geländer (pd7Villa2, Musikhaus), Tribüne mit
Reihen, Vordach über Zapfsäulen, Wasserturm (aus den Bauteilen abgeleitet, bauteilregeln.py),
Tankstelle des Katalogs (ds6TankstelleGross) und ein Bodenbereich.
Neu schreiben (nur nach einer gewollten Änderung der Regel, dann die App-Tests laufen lassen):
``HELDTIEFE_FAELLE_SCHREIBEN=1 python -m pytest pipeline/tests/test_abenteuer_heldtiefe.py``.
"""

import json
import os
from pathlib import Path

from pipeline.abenteuer.bauteilausgabe import katalogfelder
from pipeline.abenteuer.bauteilregeln import ableiten
from pipeline.abenteuer.heldtiefe import bildteile, heldbild, heldtiefe, tiefenmoebel
from pipeline.abenteuer.kollisionfein import K
from pipeline.tests.test_abenteuer_bauteiltypen import TANKSTELLE, TRIBUENE, WASSERTURM

FAELLE = Path(__file__).parents[2] / "app/src/abenteuer/oberwelt/heldtiefe.faelle.json"
# Felder einer Katalogangabe, die für Sperre und Tiefe zählen (der Rest bleibt aus den Fällen).
FELDER = ("breite", "hoehe", "kollision", "art", "maske", "maske_fein", "sortierlinie", "ebene")
TEILFELDER = ("teilbereiche", "boden_bereiche")


def _stueck(fall: dict) -> dict:
    """Ein gesetztes Stück wie kartenbau.platziere (ungeformt, Tiefe der Karte = Vorgabe)."""
    a = fall["angabe"]
    stueck = {
        "name": fall["name"],
        "x": fall["x"],
        "y": fall["y"],
        "breite": a["breite"],
        "hoehe": a["hoehe"],
    }
    stueck["tiefe"] = fall["y"] + a["hoehe"] - K // 2
    stueck["kollision"] = bool(a.get("kollision"))
    return stueck | {k: a[k] for k in ("maske", "maske_fein") if k in a}


def _rechne(fall: dict) -> dict:
    """Bildteile und Tiefe des Helden an jedem Punkt nach der Pipeline."""
    stueck = _stueck(fall)
    teile = [{"rechteck": list(t.rechteck), "tiefe": t.tiefe} for t in bildteile(stueck, fall["angabe"])]
    moebel = tiefenmoebel(stueck, fall["angabe"])
    punkte = []
    for p in fall["punkte"]:
        tiefe, widerspruch = heldtiefe(p["x"], p["y"], heldbild(p["x"], p["y"]), moebel)
        punkte.append({**p, "tiefe": round(tiefe, 6), "widerspruch": widerspruch})
    return {"teile": teile, "punkte": punkte}


def _abgeleitet(teile: list, breite: int, hoehe: int) -> dict:
    """Katalogangabe aus einer Bauteilliste (wie bauteilregeln --schreiben)."""
    felder = katalogfelder(ableiten(teile), breite, hoehe, "Testfall")
    felder.pop("maske_fein_von_hand")
    return {"breite": breite, "hoehe": hoehe, "kollision": True, "art": "gebaeude", **felder}


def _katalog(name: str) -> dict:
    """Die zählenden Felder eines Katalogeintrags (fest in den Fällen, damit sie stabil bleiben)."""
    from pipeline.abenteuer.moebelliste import lade_moebel

    a = lade_moebel()[name]
    return {k: a[k] for k in FELDER + TEILFELDER if k in a}


def _punkte(*xy: tuple[int, int, str]) -> list[dict]:
    return [{"x": x, "y": y, "was": was} for x, y, was in xy]


def _eingaben() -> list[dict]:
    """Die Eingaben der Fälle (Lage und Punkte von Hand, Angaben aus Katalog und Ableitung)."""
    return [
        {
            "name": "pd7Villa2",
            "x": 160,
            "y": 320,
            "angabe": _katalog("pd7Villa2"),
            "punkte": _punkte(
                (240, 496, "Veranda"), (240, 540, "davor"), (240, 330, "dahinter"), (188, 520, "Eingang")
            ),
        },
        {
            "name": "pd18MusikhausNeu",
            "x": 0,
            "y": 400,
            "angabe": _katalog("pd18MusikhausNeu"),
            "punkte": _punkte((104, 536, "vor der Tür"), (60, 570, "davor"), (104, 420, "dahinter")),
        },
        {
            "name": "tribuene",
            "x": 100,
            "y": 100,
            "angabe": _abgeleitet(TRIBUENE, 64, 48),
            "punkte": _punkte(
                *((130, 100 + d, f"Reihe {d}") for d in (20, 28, 36, 44)),
                (130, 156, "davor"),
                (130, 102, "dahinter"),
            ),
        },
        {
            "name": "tankstelleVordach",
            "x": 0,
            "y": 0,
            "angabe": _abgeleitet(TANKSTELLE, 184, 164),
            "punkte": _punkte(
                (130, 120, "unter dem Vordach"),
                (130, 172, "vor der Zapfinsel"),
                (40, 118, "vor dem Laden"),
                (100, 140, "neben der Säule"),
            ),
        },
        {
            "name": "wasserturm",
            "x": 32,
            "y": 32,
            "angabe": _abgeleitet(WASSERTURM, 80, 110),
            "punkte": _punkte((72, 128, "zwischen den Beinen"), (52, 146, "davor"), (72, 60, "dahinter")),
        },
        {
            "name": "ds6TankstelleGross",
            "x": 0,
            "y": 0,
            "angabe": _katalog("ds6TankstelleGross"),
            "punkte": _punkte(
                (136, 112, "unter dem Vordach"), (136, 160, "vor der Zapfinsel"), (40, 100, "am Laden")
            ),
        },
        {
            "name": "probeBoden",
            "x": 100,
            "y": 100,
            "angabe": {
                "breite": 32,
                "hoehe": 48,
                "kollision": True,
                "sortierlinie": 32,
                "maske_fein": ["########" if r < 8 else "........" for r in range(12)],
                "boden_bereiche": [[8, 16, 24, 40]],
            },
            "punkte": _punkte((116, 120, "im Bodenbereich"), (100, 150, "davor")),
        },
        {
            # Restbefund 2.12.2026: Auf den Stufen (Bodenbereich) deckt der vordere Handlauf, ein
            # Teilbereich mit eigener Linie, den Helden; der Bodenbereich hebt ihn nicht darüber.
            "name": "gt27SaloonTreppe",
            "x": 240,
            "y": 32,
            "angabe": _katalog("gt27SaloonTreppe"),
            "punkte": _punkte(
                (280, 60, "auf den Stufen"),
                (288, 76, "am vorderen Handlauf"),
                (280, 104, "davor"),
                (264, 44, "oben am hinteren Handlauf"),
            ),
        },
    ]


def test_faelle_wie_die_app():
    """Pipeline und App ergeben dieselben Bildteile und dieselbe Tiefe des Helden (fester Satz)."""
    if os.environ.get("HELDTIEFE_FAELLE_SCHREIBEN"):
        neu = [{**f, **_rechne(f)} for f in _eingaben()]
        FAELLE.write_text(json.dumps({"faelle": neu}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for fall in json.loads(FAELLE.read_text(encoding="utf-8"))["faelle"]:
        erwartet = {"teile": fall["teile"], "punkte": fall["punkte"]}
        assert _rechne(fall) == erwartet, fall["name"]


def _fall(name: str) -> dict:
    return next(f for f in json.loads(FAELLE.read_text(encoding="utf-8"))["faelle"] if f["name"] == name)


def _tiefe(name: str, was: str) -> float:
    return next(p["tiefe"] for p in _fall(name)["punkte"] if p["was"] == was)


def test_veranda_vor_der_wand_hinter_dem_gelaender():
    assert 320 + 162 < _tiefe("pd7Villa2", "Veranda") < 320 + 198
    assert _tiefe("pd18MusikhausNeu", "vor der Tür") > 400 + 128


def test_tribuene_je_reihe_vor_der_reihe_dahinter():
    teile = _fall("tribuene")["teile"]
    assert {123, 131, 138} <= {t["tiefe"] for t in teile}  # Reihen mit ihrer Oberkante
    assert _tiefe("tribuene", "dahinter") < 115


def test_vordach_ueber_dem_helden_darunter():
    teile = _fall("tankstelleVordach")["teile"]
    assert {"rechteck": [80, 2, 184, 126], "tiefe": 165} in teile
    assert _tiefe("tankstelleVordach", "unter dem Vordach") < 165


def test_bodenbereich_hebt_den_helden_ueber_das_bild():
    assert _tiefe("probeBoden", "im Bodenbereich") > 132


def test_vorderer_handlauf_deckt_den_helden_auf_den_stufen():
    """Restbefund 2.12.2026: Bodenbereich hebt nicht über Teilbereiche mit eigener Linie (Saloontreppe)."""
    handlauf = 32 + 64  # Linie des vorderen Handlaufs in Weltpixeln
    assert _tiefe("gt27SaloonTreppe", "am vorderen Handlauf") < handlauf
    assert _tiefe("gt27SaloonTreppe", "oben am hinteren Handlauf") > 32 + 12
