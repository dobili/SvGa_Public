"""Dauertest Fahrzeugklang (Befund des Autors, 23.12.2026, Bahndamm: ein Zug zu hören, aber keiner zu
sehen): Zu jedem Fahrzeuggeräusch und jeder erzählten Vorbeifahrt gibt es ein sichtbares Fahrzeug
oder einen Grund (pipeline/abenteuer/fahrzeugklang.py)."""

import json

from pipeline.abenteuer.fahrzeugklang import DIALOGE, OFFEN, alle_befunde, befunde_im_text, pruefe

VORHER = """=== gueterzug ===
~ gueterzugGesehen = true
Erst singt die Schiene. #sprecher:erzaehler #klang:gueterzug
Dann rattert ein Güterzug vorbei, vierzig Wagen. #sprecher:erzaehler
"""


def test_der_befund_des_autors_faellt_auf():
    assert [s for s, _ in befunde_im_text("x", VORHER)] == ["x|gueterzug", "x|vorbei"]


def test_fahrt_davor_oder_szenenbild_genuegt():
    assert befunde_im_text("x", VORHER.replace("#klang:", "#fahrzeug:gueterzug>vorbei #klang:")) == []
    assert befunde_im_text("x", "=== a ===\nDer Bus hupt. #klang:bus #szenenbild:busfahrt\n") == []
    assert len(befunde_im_text("x", "=== a ===\nDer Bus hupt. #klang:bus #szenenbild:aus\n")) == 1


def test_uebertragene_bedeutung_zaehlt_nicht():
    assert befunde_im_text("x", "=== a ===\n„Ein Zug, und es ist vorbei.“ #sprecher:erzaehler\n") == []


def test_alle_dialoge():
    assert pruefe(alle_befunde()) == ([], [])
    assert len(OFFEN) <= 1  # darf nur sinken


def test_zug_am_bahndamm_klingt_mit_der_route():
    szene = json.loads(
        (DIALOGE.parents[1] / "szenen" / "weg-cedar-riverton-bahndamm.json").read_text(encoding="utf-8")
    )
    assert {r["name"]: r.get("klang") for r in szene["verkehr"]} == {
        "gueterzug": "gueterzug",
        "zugImTakt": "gueterzug",
    }
