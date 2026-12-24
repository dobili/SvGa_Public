"""Tests der Plan-Prüfung im Strukturerkenner (Nebenchat, 30.10.2026).

Warum: Der Autor meldete Pläne, die nicht zur Stellung passten (Abb. 5.28: „Kette“, obwohl d4
und e5 laut Buch in Spannung stehen). Ketten zählen nur noch blockiert und ohne Spannung,
Doppelbauern nur, wenn einer ungedeckt ist; reine Bauernstellungen und Stellungen im Schach
werden keine Aufgabe.
"""

import json

import chess

from pipeline.trainer.daten import TRAINERORDNER
from pipeline.trainer.mattsuche import setzt_matt
from pipeline.trainer.struktur import (
    NICHT_ALS_AUFGABE,
    PLAN_BESITZER,
    PLAN_GEGNER,
    auch_passend,
    doppelbauer_angreifbar,
    in_spannung,
    kette_blockiert,
    merkmale,
    strukturen,
    taugt_als_aufgabe,
)
from pipeline.trainer.struktur_ausschluss import OHNE_PLANFRAGE, VORSATZ, ohne_planfrage

SPANISCH_5_28 = "r4rk1/2qbbppp/2np1n2/1p2p3/p2PP3/4BN1P/PPBN1PP1/R2QR1K1 w - - 2 17"
KETTE_VERKEILT = "4k3/8/3p4/3Pp3/4P3/5P2/8/4K3 w - - 0 1"


def test_spannung_in_abb_5_28():
    assert in_spannung(chess.Board(SPANISCH_5_28))
    assert "5.28" in NICHT_ALS_AUFGABE


def test_verkeilte_kette_ist_blockiert():
    brett = chess.Board(KETTE_VERKEILT)
    assert not in_spannung(brett)
    kette = merkmale(brett, chess.WHITE).ketten[0]
    assert kette_blockiert(brett, kette, chess.WHITE)
    assert ("kette", chess.WHITE) in strukturen(brett)
    assert auch_passend(brett, "w", "fluegelDerKette") == []


def test_gedeckte_doppelbauern_sind_kein_ziel():
    gedeckt = chess.Board("4k3/8/8/8/8/5P2/5PP1/4K3 w - - 0 1")  # f2/f3, g2 deckt f3
    m = merkmale(gedeckt, chess.WHITE)
    assert m.doppelte
    assert not doppelbauer_angreifbar(gedeckt, m, chess.WHITE)
    ungedeckt = chess.Board("4k3/8/8/8/2P5/2P5/8/4K3 w - - 0 1")  # c3/c4 wie Abb. 5.16
    assert doppelbauer_angreifbar(ungedeckt, merkmale(ungedeckt, chess.WHITE), chess.WHITE)


def test_reine_bauernstellung_und_schach_taugen_nicht():
    assert not taugt_als_aufgabe(chess.Board("4k3/pp6/8/8/8/8/PP6/4K3 w - - 0 1"))
    assert not taugt_als_aufgabe(chess.Board("6k1/8/8/8/8/8/5PPP/4r1K1 w - - 0 1"))
    assert taugt_als_aufgabe(chess.Board(SPANISCH_5_28))


CARLSBAD_5_32 = "6k1/pp3ppp/2p5/3p4/3P4/4P3/PP3PPP/6K1 w - - 0 1"
ITALIENISCH_2_24 = "r1bqk2r/pppp1ppp/2n2n2/2b5/2BPP3/5N2/PP3PPP/RNBQK2R b KQkq - 0 6"
HAENGENDE_5_21 = "r2q1rk1/pb1nbpp1/1p3n1p/2pp4/3P3B/2NBPN2/PP3PPP/2RQ1RK1 w - - 0 12"
MATT_HOECHSTENS = 2


def test_minderheitsangriff_gehoert_der_seite_mit_der_minderheit():
    """Prüfrunde 24.12.2026: In Abb. 2.24 sollte Schwarz (die Mehrheit) „Minderheitsangriff“ antworten."""
    assert PLAN_BESITZER["minderheitsangriff"] == "minderheitsangriff"
    assert "minderheitsangriff" not in PLAN_GEGNER
    assert ("minderheitsangriff", chess.WHITE) in strukturen(chess.Board(CARLSBAD_5_32))
    # Ohne festes d-Bauernpaar (d4 gegen d7) oder mit c5 neben d5 gibt es das Ziel c6 nicht.
    for fen in (ITALIENISCH_2_24, HAENGENDE_5_21):
        assert not [s for s in strukturen(chess.Board(fen)) if s[0] == "minderheitsangriff"], fen


def _aufgaben() -> list[dict]:
    return json.loads((TRAINERORDNER / "struktur.json").read_text(encoding="utf-8"))["aufgaben"]


def test_ausschlussliste_gilt_fuer_alle_quellen():
    """Abbildungen (11.19) und Stellungen aus Zugfolgen (k11-a16-15w) stehen nicht in den Daten."""
    assert ohne_planfrage("struktur-b-11.19") and ohne_planfrage("k11-a16-15w")
    assert not ohne_planfrage("struktur-b-5.16")
    kennungen = {a["id"] for a in _aufgaben()}
    assert not {VORSATZ + k for k in OHNE_PLANFRAGE} & kennungen
    for alt in ("struktur-b-2.24", "struktur-b-2.26", "struktur-b-k11-a42-k-10b"):
        assert alt not in kennungen
    assert all(grund.endswith(".") for grund in OHNE_PLANFRAGE.values())


def test_mattsuche_findet_matt_in_zwei():
    """Abb. 11.19 (ausgeschlossen): Weiß setzt in zwei Zügen matt; die Grundstellung nicht."""
    assert setzt_matt(chess.Board("rn3r2/pbppq1p1/1p2pN2/8/3P2NP/3B1kP1/PPP2P2/R3K2R w KQ - 1 16"), 2)
    assert not setzt_matt(chess.Board(), MATT_HOECHSTENS)


def test_keine_strukturaufgabe_mit_matt_in_zwei():
    """Dauertest (Prüfrunde F3): Wer in höchstens zwei Zügen matt setzt, sucht keinen Plan."""
    mit_matt = [a["id"] for a in _aufgaben() if setzt_matt(chess.Board(a["fen"]), MATT_HOECHSTENS)]
    assert mit_matt == []
