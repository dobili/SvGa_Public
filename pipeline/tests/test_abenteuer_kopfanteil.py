"""Dauertest Kopfanteil (Befund des Autors 10.12.2026, Nr. 44/45: Erwachsene mit zu großem Kopf).

Warum: Die Bot-Figuren kamen im Chibi-Stil (Kopf über die Hälfte der Figur), unser Stil ist der des Coachs
(Kopfanteil 0,45). Der Autor hat am 10.12.2026 entschieden, dass alle heutigen Figuren im Original bleiben.
Sie stehen mit ihrem gemessenen Wert in ``BESTAND``; jede andere Erwachsene oder alte Figur darf höchstens
``ZIEL_HOECHSTENS`` (0,52) haben. Der Bestand darf nur schrumpfen, kein Wert darf steigen.
Regel und Maß: docs/spiel/24_Figuren_und_Portraets.md, Abschnitt Größe (Kopfanteil).
Die Messung steht von Hand in kopfanteil_gemessen.py.
"""

import os
from pathlib import Path

import pytest

from pipeline.abenteuer import kopfanteil as K
from pipeline.abenteuer.kopfanteil_gemessen import GEMESSEN

# Erwachsene und Alte über 0,52, Stand 10.12.2026 (Original bleibt); nur streichen, nichts hinzufügen
BESTAND = {
    "bot-arjun": 0.552,
    "bot-defne": 0.586,
    "bot-fm-duarte": 0.556,
    "bot-im-becker": 0.536,
    "bot-johanna": 0.593,
    "bot-mara": 0.586,
    "bot-ole": 0.552,
    "bot-oma-erna": 0.586,
    "bot-pia": 0.552,
    "bot-simon": 0.536,
    "bot-tante-hilde": 0.552,
    "bot-wgm-tanaka": 0.586,
    "dot": 0.552,
    "edna": 0.552,
    "okoro": 0.536,
    "old-pete": 0.552,
    "statist.london-kutscher": 0.538,
    "statist.musik": 0.538,
    "tobias": 0.552,
}
OBERGRENZE_BESTAND = 19
PRIVAT = Path(os.environ.get("SVGA_PRIVAT", ""))


def test_coach_ist_der_massstab():
    assert round(K.kopfanteil("coach-delgado"), 2) == 0.45
    assert "coach-delgado" not in K.ueber_ziel()


def test_neue_erwachsene_hoechstens_ziel():
    neu = sorted(set(K.ueber_ziel()) - BESTAND.keys())
    assert neu == [], f"Kopfanteil über {K.ZIEL_HOECHSTENS}: Figur im Stil des Coachs neu bauen ({neu})"


def test_bestand_wird_nur_kleiner():
    assert len(BESTAND) <= OBERGRENZE_BESTAND, "Bestand darf nur schrumpfen"
    gestiegen = {n: w for n, w in K.ueber_ziel().items() if n in BESTAND and w > BESTAND[n] + 1e-9}
    assert gestiegen == {}, f"Kopfanteil im Bestand gestiegen: {gestiegen}"


def test_bestand_ohne_erledigte():
    erledigt = sorted(BESTAND.keys() - K.ueber_ziel().keys())
    assert erledigt == [], f"aus BESTAND streichen und OBERGRENZE_BESTAND senken: {erledigt}"


def test_wortlaut_ersetzt_den_chibi_zusatz():
    alt = "woman about 40, friendly, slightly stylized proportions with a larger head (about one third)"
    neu = K.wortlaut(alt)
    assert neu.startswith("woman about 40, friendly, adult proportions") and "larger head" not in neu


@pytest.mark.skipif(not (PRIVAT / "spiel" / "figuren-neu").is_dir(), reason="ohne privates Paket")
def test_jede_figur_ist_gemessen():
    ordner = PRIVAT / "spiel" / "figuren-neu"
    figuren = {
        p.name
        for p in ordner.iterdir()
        if (p / "rotations" / "south.png").exists() and not p.name.startswith("statist-")
    }
    ohne = sorted(figuren - GEMESSEN.keys() - {"empfangsroboter"})
    assert ohne == [], "neue Figur: Kopfanteil von Hand in kopfanteil_gemessen.py eintragen"
