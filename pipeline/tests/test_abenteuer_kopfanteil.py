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
    "abe": 0.607,
    "big-joe": 0.556,
    "blaeser": 0.552,
    "bot-amaya": 0.552,
    "bot-arjun": 0.552,
    "bot-bastian": 0.586,
    "bot-bodo": 0.536,
    "bot-clara": 0.586,
    "bot-david": 0.556,
    "bot-defne": 0.586,
    "bot-dennis": 0.586,
    "bot-doktor-falk": 0.63,
    "bot-elias": 0.593,
    "bot-ella": 0.586,
    "bot-erik": 0.552,
    "bot-fm-duarte": 0.556,
    "bot-frau-albrecht": 0.593,
    "bot-frau-demir": 0.593,
    "bot-frau-hoffmann": 0.621,
    "bot-frau-prof-reich": 0.63,
    "bot-frau-romero": 0.586,
    "bot-frau-schulz": 0.552,
    "bot-frau-sommer": 0.621,
    "bot-frau-wagner": 0.556,
    "bot-gm-berglund": 0.621,
    "bot-gm-ivanova": 0.586,
    "bot-gm-novak": 0.621,
    "bot-gm-okoro": 0.586,
    "bot-guenter": 0.621,
    "bot-herr-hartmann": 0.633,
    "bot-herr-krause": 0.586,
    "bot-herr-kuehn": 0.607,
    "bot-herr-lorenz": 0.6,
    "bot-herr-vogel": 0.552,
    "bot-herr-wolff": 0.593,
    "bot-herr-yilmaz": 0.571,
    "bot-igor": 0.586,
    "bot-im-becker": 0.536,
    "bot-im-kraft": 0.586,
    "bot-im-lindgren": 0.586,
    "bot-jakob": 0.552,
    "bot-jana": 0.586,
    "bot-johanna": 0.593,
    "bot-katrin": 0.552,
    "bot-lars": 0.6,
    "bot-leyla": 0.552,
    "bot-luca": 0.552,
    "bot-mara": 0.586,
    "bot-marco": 0.536,
    "bot-melek": 0.586,
    "bot-miriam": 0.621,
    "bot-nele": 0.593,
    "bot-nora": 0.586,
    "bot-ole": 0.552,
    "bot-oma-erna": 0.586,
    "bot-oma-ilse": 0.643,
    "bot-onkel-bernd": 0.586,
    "bot-onkel-otto": 0.552,
    "bot-opa-heinz": 0.533,
    "bot-opa-walter": 0.586,
    "bot-pia": 0.552,
    "bot-rolf": 0.552,
    "bot-ronja": 0.586,
    "bot-samira": 0.621,
    "bot-simon": 0.536,
    "bot-svenja": 0.586,
    "bot-tante-hilde": 0.552,
    "bot-trainer-maier": 0.552,
    "bot-wgm-tanaka": 0.586,
    "bot-wim-okafor": 0.586,
    "bot-yusuf": 0.552,
    "delphine": 0.552,
    "dime": 0.552,
    "dolores": 0.552,
    "dot": 0.552,
    "edna": 0.552,
    "okoro": 0.536,
    "old-pete": 0.552,
    "pruitt": 0.56,
    "rosie": 0.586,
    "schiffskoch": 0.538,
    "statist.london-kutscher": 0.538,
    "statist.musik": 0.538,
    "tobias": 0.552,
}
OBERGRENZE_BESTAND = 84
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
