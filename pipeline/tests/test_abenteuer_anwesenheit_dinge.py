"""Dauertest zu anwesenheit_dinge.py: Szenen an Dingen nennen die Person, die zeitweise fehlt (23.12.2026)."""

from pipeline.abenteuer.anwesenheit_dinge import fehlt_zeitweise, funde, offene
from pipeline.abenteuer.anwesenheit_dinge_geprueft import GEPRUEFT


def test_kein_offener_fund():
    assert [f.schluessel for f in offene()] == []


def test_geprueft_nennt_nur_echte_funde():
    assert set(GEPRUEFT) <= {f.schluessel for f in funde()}


def test_wer_zeitweise_fehlt():
    tag = {"bloecke": [{"von": 7, "bis": 19, "karte": "x.aussen"}, {"von": 19, "bis": 7}]}
    immer = {"bloecke": [{"von": 0, "bis": 0, "karte": "x.aussen"}]}
    wach, ruht = {}, {"nachtszenen": False}
    assert fehlt_zeitweise({}, wach, "x.aussen", tag)
    assert not fehlt_zeitweise({}, ruht, "x.aussen", immer)
    # `wenn` hält bei Tag und, wo die Geschichte nicht ruht, auch nachts.
    assert not fehlt_zeitweise({"wenn": "a"}, wach, "x.aussen", tag)
    assert fehlt_zeitweise({"wenn": "a"}, ruht, "x.aussen", tag)
    assert not fehlt_zeitweise({"wenn": "a", "nachtszene": True}, ruht, "x.aussen", tag)
