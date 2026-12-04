"""Tests des Generators der Praxisfallen (pipeline/trainer/falle_praxis.py, Q3-2).

Ohne Engine: Kandidatensuche im Zugbaum, Buchstellungen des Fallenkabinetts, Kennung, Eintragen.
Mit Engine (übersprungen ohne ``cd app && npm ci``): ein bekannter Köder wird als Falle erkannt,
ein gewöhnliches Zurückschlagen nicht. Dazu die eingecheckten Praxisfallen gegen die Schwellen.
"""

import chess
import pytest

from pipeline.trainer import falle_praxis as fp
from pipeline.trainer.daten import TRAINERORDNER, lies_json
from pipeline.trainer.engine import Engine, engine_vorhanden
from pipeline.trainer.praxisbaum import Bandzaehlung, Stelle

# 1. e4 c5: Sizilianisch, Weiß antwortet meist still (Nf3), ohne Schlag.
SIZILIANISCH = ("e4", "c5")


def _stelle(zugfolge, band, summe, zuege):
    return Stelle(tuple(zugfolge), {band: Bandzaehlung(summe, dict(zuege))})


def test_haeufiger_schlag_wird_kandidat():
    # 1. e4 d5: 76 % der 1000er nehmen mit exd5 → Kandidat mit Band 1000.
    stelle = _stelle(("e4", "d5"), 1000, 1000, {"exd5": 760, "e5": 200})
    (k,) = fp.kandidaten([stelle])
    assert k.band == 1000
    assert k.anteil == pytest.approx(0.76)
    assert k.angebot.vorher.move_stack == [chess.Move.from_uci("e2e4")]
    assert k.angebot.brett.san(k.angebot.schlag) == "exd5"


def test_seltene_schlaege_stille_zuege_und_duenne_baender_fallen_weg():
    selten = _stelle(("e4", "d5"), 1000, 1000, {"exd5": 150, "e5": 800})
    still = _stelle(SIZILIANISCH, 1000, 1000, {"Nf3": 900})
    duenn = _stelle(("e4", "d5"), 1000, fp.MINDEST_ANTWORTEN - 1, {"exd5": 150})
    assert fp.kandidaten([selten, still, duenn]) == []


def test_zugumstellung_nur_einmal():
    a = _stelle(("Nf3", "d5", "e4"), 1000, 500, {"dxe4": 400})
    b = _stelle(("e4", "d5", "Nf3"), 1200, 500, {"dxe4": 400})
    assert len(fp.kandidaten([a, b])) == 1


def test_schach_nach_dem_koeder_faellt_weg():
    # 1. e4 f5 2. Qh5+: Schwarz steht im Schach und muss antworten.
    schach = _stelle(("e4", "f5", "Qh5+"), 1000, 1000, {"g6": 900})
    assert fp.kandidaten([schach]) == []


def test_fallenkabinett_kennt_die_klammerfalle():
    kabinett = fp.fallenkabinett()
    brett = chess.Board()
    for san in ("d4", "d5", "c4", "dxc4", "e3", "b5", "a4"):
        brett.push_san(san)
    assert kabinett.stellungen[fp.stellungsschluessel(brett)] == "4.1"


def test_gleiche_falle_mit_anderem_koeder_ist_im_buch():
    # 1. e4 e5 2. f4 d6 3. fxe5?? Qh4+: die Falle aus Abb. 4.38 (dort 2... Bc5).
    brett = chess.Board()
    for san in ("e4", "e5", "f4", "d6"):
        brett.push_san(san)
    aufgabe = {"fen": brett.fen(), "fortsetzung": ["fxe5", "Qh4+", "Ke2"]}
    kabinett = fp.fallenkabinett()
    assert fp.buchabbildung(aufgabe, kabinett) == "4.38"
    aufgabe["fortsetzung"] = ["fxe5", "dxe5"]
    assert fp.buchabbildung(aufgabe, kabinett) is None


def test_kennung_ohne_schachzeichen():
    stelle = _stelle(("e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6"), 1000, 1000, {"Qxf7#": 900})
    brett = stelle.brett()
    k = fp.Kandidat(
        stelle, fp.Angebot(brett, chess.Move.null(), brett, brett.parse_san("Qxf7#")), 1000, 0.5, 1000
    )
    assert fp.kennung(k) == "falle-p-e4-e5-Bc4-Nc6-Qh5-Nf6-Qxf7"


def test_eintragen_ersetzt_nur_die_praxisfallen():
    daten = {
        "aufgaben": [
            {"id": "a", "herkunft": {"quelle": "buch"}},
            {"id": "alt", "herkunft": {"quelle": "praxis"}},
        ],
        "quellen": [{"kennung": "buch"}, {"kennung": "praxis"}],
        "massstab": {},
    }
    neu = {"id": "neu", "herkunft": {"quelle": "praxis"}}
    ergebnis = fp.eintragen(daten, [neu])
    assert [a["id"] for a in ergebnis["aufgaben"]] == ["a", "neu"]
    assert [q["kennung"] for q in ergebnis["quellen"]] == ["buch", "praxis"]
    assert ergebnis["quellen"][1]["lizenz"] == "CC0 1.0"
    assert ergebnis["massstab"]["praxis"]["haeufigAb"] == fp.HAEUFIG_AB


def test_eingecheckte_praxisfallen_halten_die_schwellen():
    daten = lies_json(TRAINERORDNER / "falle.json")
    praxis = [a for a in daten["aufgaben"] if a["herkunft"]["quelle"] == "praxis"]
    assert praxis, "keine Praxisfallen in falle.json"
    for a in praxis:
        h = a["herkunft"]
        assert a["antwort"] == "falle", a["id"]
        assert a["verlustBeimNehmen"] >= fp.FALLE_VERLUST_AB, a["id"]
        assert h["koederVerlust"] >= fp.KOEDER_VERLUST_AB, a["id"]
        assert h["anteil"] >= fp.HAEUFIG_AB and h["antworten"] >= fp.MINDEST_ANTWORTEN, a["id"]
        assert fp.BAND_VON <= h["band"] < fp.BAND_BIS, a["id"]
        brett = chess.Board()
        for san in h["zugfolge"].split():
            brett.push_san(san)
        assert brett.fen() == a["fen"] and brett.fullmove_number <= fp.HOECHSTENS_ZUG, a["id"]
    schluessel = [(fp.stellungsschluessel(chess.Board(a["fen"])), a["angebot"]) for a in daten["aufgaben"]]
    assert len(schluessel) == len(set(schluessel)), "doppelte Aufgabe"


@pytest.mark.skipif(not engine_vorhanden(), reason="Engine fehlt (cd app && npm ci)")
def test_engine_erkennt_falle_und_laesst_zurueckschlagen_durch():
    daten = lies_json(TRAINERORDNER / "falle.json")
    beispiel = next(a for a in daten["aufgaben"] if a["herkunft"]["quelle"] == "praxis")
    zugfolge = beispiel["herkunft"]["zugfolge"].split()
    falle = _stelle(zugfolge, 1000, 1000, {beispiel["angebot"]: 900})
    # 1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4: Zurückschlagen ist keine Falle.
    normal = _stelle(("e4", "e5", "Nf3", "Nc6", "d4"), 1000, 1000, {"exd4": 900})
    with Engine() as engine:
        (k,) = fp.kandidaten([falle])
        assert fp.beurteile(engine, k) is not None
        (k,) = fp.kandidaten([normal])
        assert fp.beurteile(engine, k) is None
