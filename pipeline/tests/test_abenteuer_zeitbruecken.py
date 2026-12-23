"""Tests für die Prüfung der Zeitbrücken (``pipeline/abenteuer/zeitbruecken.py``).

Warum: Ein Ereignis nach freiem Spiel (Auftrag 9.12.2026) braucht einen Dialog, den es gibt, und
eine Variable, die der Dialog setzt; sonst bliebe es aus oder käme jede Minute wieder. Einträge
und Dialoge schreiben verschiedene Hände (S1, S2), die App liest sie in regeln/zeitbruecken.ts.

Aufruf: ``python -m pytest pipeline/tests/test_abenteuer_zeitbruecken.py``
"""

from pipeline.abenteuer.zeitbruecken import (
    beendende,
    fehlende_eintraege,
    lade,
    ohne_schauplatz,
    pruefe,
    zeilen_ab,
)

# Ein echter Knoten des Repositorys: ironwood-aussen.ankunft_zu_fuss setzt ankunftIronwoodGesehen.
PROBE = {
    "kennung": "probe",
    "wenn": "verbotGesehen und nicht ankunftIronwoodGesehen",
    "dialog": "ironwood-aussen.ankunft_zu_fuss",
    "sekunden": 60,
    "klang": None,
}


def _pruefe(**aenderung) -> list[str]:
    return pruefe([{**PROBE, **aenderung}], privat="")


def test_dauertest_null_befunde():
    """Die Datei des Repositorys: Jede Brücke hat ihren Dialog und ein Ende."""
    assert pruefe() == []


def test_probeeintrag_ist_in_ordnung():
    assert _pruefe() == []


def test_beendende_variablen():
    assert beendende("a und nicht b oder nicht c") == ["b", "c"]


def test_fehlender_knoten_und_fehlende_datei():
    assert _pruefe(dialog="ironwood-aussen.gibt_es_nicht") == [
        "probe: Knoten gibt_es_nicht fehlt in ironwood-aussen.ink"
    ]
    assert _pruefe(dialog="gibt-es-nicht.knoten") == ["probe: Dialogdatei gibt-es-nicht.ink fehlt"]


def test_ohne_ende_kaeme_es_immer_wieder():
    befunde = _pruefe(wenn="verbotGesehen und nicht nieGesetzt")
    assert befunde and "setzt keine Variable" in befunde[0]


def test_form_karte_und_doppelte_kennung():
    assert _pruefe(sekunden=0) == ["probe: Sekunden fehlen oder sind nicht über 0"]
    assert _pruefe(karte="nirgends.aussen") == ["probe: Karte nirgends.aussen steht nicht in orte.json"]
    assert pruefe([PROBE, PROBE], privat="") == ["probe: Kennung doppelt"]


def test_jede_angekuendigte_bruecke_hat_einen_eintrag():
    """Befund des Autors (Spieltest 0.3.195, 11.12.2026): B5 und B6 standen nur im Kommentar."""
    assert fehlende_eintraege() == []


def test_fehlende_bruecken_werden_gemeldet():
    ohne = [e for e in lade() if e.get("bruecke") not in ("B5", "B6")]
    befunde = fehlende_eintraege(ohne)
    assert [b.split(":")[0] for b in befunde] == ["B5", "B6"]


def test_wer_kommt_findet_den_helden_am_schauplatz():
    """Probelauf Akt 3 (23.12.2026): Mama lief vom Morgenzug quer durch die Stadt."""
    zug = "Mama kommt. #fahrzeug:morgenzug>ankunft>aus:mamaZug"
    assert ohne_schauplatz([zug]) == ["mamaZug"]
    assert ohne_schauplatz([zug + " #stelle:held>30,9"]) == []
    assert ohne_schauplatz(["Mira kommt. #gehe:mira>held"]) == ["mira"]
    assert ohne_schauplatz(["Juno kommt. #gehe:juno>held"]) == []


def test_zeilen_folgen_dem_tunnel():
    assert zeilen_ab("=== a ===\n-> b ->\nEnde\n=== b ===\nText\n", "a") == ["-> b ->", "Text", "Ende"]
