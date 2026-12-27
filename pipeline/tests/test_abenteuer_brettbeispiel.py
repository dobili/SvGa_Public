"""Tests für pipeline/abenteuer/brettbeispiel.py und brettbeispiel_pruefung.py: Bestandsaufnahme der
Erklärstellen und schachliche Prüfung der Brettbeispiele (Wunsch des Autors, 22.11.2026)."""

import copy
import json

from pipeline.abenteuer import brettbeispiel as bb
from pipeline.abenteuer.brettbeispiel_pruefung import pruefe_beispiel


def _daten() -> dict:
    return json.loads(bb.BEISPIELE.read_text(encoding="utf-8"))


def _beispiel(kennung: str) -> dict:
    return copy.deepcopy(next(b for b in _daten()["beispiele"] if b["kennung"] == kennung))


def test_dauertest_jede_erklaerung_hat_brett_oder_grund():
    """Neue Erklärungen in Ink brauchen ein Beispiel (#brett) oder einen Grund in brettbeispiel_ohne.py."""
    assert bb.befunde(bb.fundstellen(), _daten()) == []


def test_alle_beispiele_stimmen_schachlich():
    assert [b for x in _daten()["beispiele"] for b in pruefe_beispiel(x)] == []


def test_gabel_die_nur_eine_figur_angreift_faellt_auf():
    b = _beispiel("springergabel")
    b["pruefung"][0]["ziele"] = ["f6", "h1"]
    assert any("h1" in x for x in pruefe_beispiel(b))


def test_falsche_fesselung_und_falscher_spiess_fallen_auf():
    b = _beispiel("fesselung")
    b["fen"] = "4k3/8/2n5/8/1B6/8/8/4K3 b - - 0 1"
    assert any("nicht gefesselt" in x for x in pruefe_beispiel(b))
    s = _beispiel("turmspiess")
    s["pruefung"][0]["hinten"] = "b1"
    assert any("Spieß" in x for x in pruefe_beispiel(s))


def test_illegale_stellung_und_falscher_pfeil_fallen_auf():
    b = _beispiel("opposition")
    b["fen"] = "8/8/4k3/4K3/8/8/4P3/8 b - - 0 1"
    assert any("legal" in x or "Opposition" in x for x in pruefe_beispiel(b))
    p = _beispiel("damengabel")
    p["bilder"][0]["pfeile"].append({"von": "g1", "nach": "g5", "farbe": "rot"})
    assert any("g1-g5" in x for x in pruefe_beispiel(p))


def test_quadrat_matt_und_zaehlen():
    q = _beispiel("quadrat")
    q["pruefung"][0]["faengt"] = True
    assert any("Quadrat" in x for x in pruefe_beispiel(q))
    m = _beispiel("anastasia")
    m["bilder"][1]["nach"] = 1
    assert any("Matt" in x for x in pruefe_beispiel(m))
    z = _beispiel("angreiferzaehlen")
    z["pruefung"][0]["angreifer"] = 2
    assert any("Zählen" in x for x in pruefe_beispiel(z))


def test_unbekannte_marke_und_offene_stelle_werden_gemeldet(tmp_path, monkeypatch):
    (tmp_path / "probe.ink").write_text(
        "=== lehrer ===\nDas nennt man Gabel. #sprecher:lehrer\nHier. #sprecher:lehrer #brett:gibtsnicht\n",
        encoding="utf-8",
    )
    monkeypatch.setattr(bb, "DIALOGE", tmp_path)
    funde = bb.fundstellen(tmp_path)
    liste = bb.befunde(funde, _daten())
    assert any("weder Brett noch Grund" in x for x in liste)
    assert any("gibtsnicht" in x for x in liste)


def test_kartenlehre_kandidaten_vorgabe_und_material_fallen_auf():
    """Neue Prüfarten der Kartenlehre (6.12.2026): Kandidatenpfeile, Vorgabe, Materialunterschied."""
    k = _beispiel("karteFluestern")
    k["pruefung"][0]["zuege"] = k["pruefung"][0]["zuege"][:-1]
    assert any("Kandidaten" in x for x in pruefe_beispiel(k))
    v = _beispiel("karteBauernvorgabe")
    v["pruefung"][0]["feld"] = "e2"
    assert any("Vorgabe" in x for x in pruefe_beispiel(v))
    m = _beispiel("karteWaage")
    m["pruefung"][0]["differenz"] = 0
    assert any("Material" in x for x in pruefe_beispiel(m))


def test_buchbeispiel_mit_anderer_stellung_faellt_auf():
    """Ein Beispiel mit `buch` zeigt die Stellung der Abbildung (Kartenlehre, 6.12.2026)."""
    daten = _daten()
    b = next(x for x in daten["beispiele"] if x["kennung"] == "karteWaage")
    b["fen"] = "4k3/8/8/8/8/8/8/4K3 w - - 0 1"
    assert any("karteWaage" in x for x in bb.buchbefunde(daten["beispiele"]))


def test_zielpunkte_muessen_erreichbar_sein():
    # Zielpunkte (ziele, 16.12.2026): jedes Feld ist ein legaler Zug einer Figur des Bildes,
    # gleich welcher Farbe (Grundstellung: Reihen 3 bis 6 für Bauern und Springer).
    import chess

    from pipeline.abenteuer.brettbeispiel_pruefung import ziel_befunde

    brett = chess.Board()
    assert ziel_befunde(brett, ["e4", "f3", "e5", "c6"]) == []
    assert ziel_befunde(brett, ["e2", "d8"]) == [
        "Zielpunkt e2 erreicht keine Figur",
        "Zielpunkt d8 erreicht keine Figur",
    ]


def test_drache_zieht_wie_dame_und_springt_wie_springer():
    """Der Drache (27.12.2026): Punkte auf den Damenzügen, Gold auf den Sprüngen."""
    assert pruefe_beispiel(_beispiel("drache")) == []
    ohne_sprung = _beispiel("drache")
    ohne_sprung["bilder"][0]["felder"].pop()
    assert any("Springersprünge" in x for x in pruefe_beispiel(ohne_sprung))
    kurz = _beispiel("drache")
    kurz["bilder"][0]["ziele"].remove("d8")
    assert any("Damenzüge" in x for x in pruefe_beispiel(kurz))
