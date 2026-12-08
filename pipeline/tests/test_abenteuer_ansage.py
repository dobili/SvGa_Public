"""Dauertest Ansage gegen Spiel (pipeline/abenteuer/ansage.py, Spieltest Akt 1 und 2, 8.12.2026):
Jede Ansage eines Gegners über sein Spiel ist gemessen (inhalte/abenteuer/ansagen.json, Messlauf
app/src/abenteuer/ansagen.messung.ts) oder mit Grund als passend eingetragen."""

import json

from pipeline.abenteuer import ansage
from pipeline.abenteuer.ansage_geprueft import GEPRUEFT

MERKMALE = {
    "dameFrueh",
    "schach",
    "abtausch",
    "damentauschSelbst",
    "dameVerloren",
    "koenigFrueh",
    "rochade",
    "gabel",
    "linie",
}


def test_keine_befunde():
    assert ansage.befunde() == []


def test_jeder_grund_trifft_noch_eine_zeile():
    zeilen = ansage.ansagezeilen()
    alt = [k for k in GEPRUEFT if not any(d == k[0] and t.startswith(k[1]) for d, _, t in zeilen)]
    assert alt == []


def test_ansagen_nennen_bekannte_gegner_und_merkmale():
    gegner = json.loads((ansage.WURZEL / "inhalte" / "abenteuer" / "gegner.json").read_text("utf-8"))
    kennungen = {g["kennung"] for g in gegner["gegner"]}
    for a in json.loads(ansage.ANSAGEN.read_text("utf-8"))["ansagen"]:
        assert a["gegner"] in kennungen, a
        assert a["merkmal"] in MERKMALE, a
        assert ("mindestens" in a) or ("hoechstens" in a), a
        assert a["grund"] and a["grund"] != "probe", a


def test_erkennt_ungedeckte_ansage(tmp_path):
    (tmp_path / "herausforderer-x.ink").write_text(
        "=== bot_tom_erst ===\nIch tausche immer alles ab. #sprecher:botTom\n", encoding="utf-8"
    )
    leer = tmp_path / "ansagen.json"
    leer.write_text('{"schemaVersion": 1, "ansagen": []}', encoding="utf-8")
    assert len(ansage.befunde(tmp_path, leer)) == 1
