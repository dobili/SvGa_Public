"""Test für pipeline/abenteuer/zweitloesung.py (Spieltest P3, MENSCHLICHES_AUGE S2)."""

import json

import pytest

from pipeline.abenteuer import zweitloesung as zl
from pipeline.trainer.engine import Engine, engine_vorhanden

pytestmark = pytest.mark.skipif(not engine_vorhanden(), reason="Engine fehlt (cd app && npm ci)")


def test_zweite_loesung_wird_gefunden():
    # Zwei gleich gute Mattzüge: Dame a8 und Turm b8; die Lösung nennt nur einen.
    a = {"id": "probe", "fen": "6k1/5ppp/8/8/8/8/Q7/1R2K3 w - - 0 1", "loesung": "Qa8#", "akzeptiert": []}
    with Engine() as e:
        fund = zl.untersuche(e, a, 10)
    assert fund is not None and fund["art"] == "zweitloesung"


def test_akzeptierter_zweitzug_ist_kein_fund():
    a = {
        "id": "probe",
        "fen": "6k1/5ppp/8/8/8/8/Q7/1R2K3 w - - 0 1",
        "loesung": "Qa8#",
        "akzeptiert": ["Rb8#"],
    }
    with Engine() as e:
        fund = zl.untersuche(e, a, 10)
    assert fund is None or fund["zug"] != "Rb8#"


def test_dauertest_offene_funde_nur_sinkend():
    """Liest das lokale Ergebnis des letzten Laufs (buch/arbeit/spieltest, Tiefe 16: 0 Funde)."""
    if not zl.ZIEL.exists():
        pytest.skip("kein Lauf vorhanden (python -m pipeline.abenteuer.zweitloesung)")
    daten = json.loads(zl.ZIEL.read_text(encoding="utf-8"))
    assert len(zl.offene_funde(daten)) <= zl.OBERGRENZE_FUNDE
