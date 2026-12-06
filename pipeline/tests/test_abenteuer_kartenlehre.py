"""Tests für pipeline/abenteuer/kartenlehre.py: Jede Kartensorte hat Ambroses Lehre mit Brett, die
Texte stehen in beiden Sprachen (Wunsch des Autors, 6.12.2026)."""

import copy

from pipeline.abenteuer import kartenlehre as kl


def _grundlagen() -> tuple[list[dict], list[str], dict, dict]:
    lehren = copy.deepcopy(kl.lade(kl.LEHRE)["lehren"])
    karten = [k["kennung"] for k in kl.lade(kl.KARTEN)["karten"]]
    beispiele = {b["kennung"]: b for b in kl.lade(kl.BEISPIELE)["beispiele"]}
    texte = {
        "spiel": {s: kl.lade(p) for s, p in kl.SPIELTEXTE.items()},
        "app": {s: kl.lade(p) for s, p in kl.APPTEXTE.items()},
    }
    return lehren, karten, beispiele, texte


def test_dauertest_jede_karte_hat_ihre_lehre():
    assert kl.alle_befunde() == []


def test_fehlende_lehre_und_unbekannte_karte_fallen_auf():
    lehren, karten, beispiele, texte = _grundlagen()
    lehren = [e for e in lehren if e["karte"] != "waage"]
    lehren.append({"karte": "gibtsnicht", "seiten": [{"text": "kartenlehre.weiter", "brett": "karteWaage"}]})
    befunde = kl.befunde(lehren, karten, beispiele, texte)
    assert "waage: keine Lehre" in befunde
    assert "gibtsnicht: unbekannte Karte" in befunde


def test_fehlender_text_brett_und_werkzeug_fallen_auf():
    lehren, karten, beispiele, texte = _grundlagen()
    lehre = next(e for e in lehren if e["karte"] == "waage")
    lehre["seiten"] = [{"text": "kartenlehre.fehlt", "brett": "gibtsnicht", "werkzeug": True}]
    befunde = kl.befunde(lehren, karten, beispiele, texte)
    assert any("kartenlehre.fehlt fehlt" in b for b in befunde)
    assert any("Brett gibtsnicht" in b for b in befunde)
    assert any("ohne Werkzeug an der Lehre" in b for b in befunde)
