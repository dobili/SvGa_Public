"""Dauertests Zeitereignisse an logischen Stellen (Befund des Autors 20.12.2026 abends).

Warum: Die Zeitbrücke B3 (Sams Einladung zum Angeln) lief auf der Landstraße; Juno sprach, stand
aber nicht im Bild und war nicht mit {held} unterwegs. Zwei Werkzeuge prüfen Zeitbrücken,
Eingangsdialoge und Übergänge mit Dialog:
- ``pipeline/abenteuer/zeitereignis.py`` (statisch, immer): Zeitbrücken ohne Karte oder Orte, in
  denen jemand Anwesendes spricht; das Zuhause als Ort einer Erzählzeile auf einer fremden Karte.
- ``pipeline/abenteuer/zeitereignis-lauf.cjs`` (Gesamtsimulation, nur mit ABENTEUER_SIMULATION=1):
  Jeder Sprecher eines Ereignisdialogs steht in diesem Moment auf der geltenden Kartenfassung oder
  ist Begleiter.
Ausnahmen nur mit Grund (GEPRUEFT in zeitereignis.py und zeitereignis-geprueft.cjs).
"""

import os
import shutil
import subprocess
from pathlib import Path

import pytest

from pipeline.abenteuer.zeitereignis import befunde, ist_anruf, veraltete_ausnahmen, zeilen

HAUPTORDNER = Path(__file__).resolve().parents[2]
SKRIPT = HAUPTORDNER / "pipeline" / "abenteuer" / "zeitereignis-lauf.cjs"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
# Sicherheitsnetz je Lauf: Der Lauf endet nach Schritten; unter Last reichten 300 Sekunden nicht bis
# Silicon Bay (20.12.2026, Mamas Anruf kommt seitdem erst in Maple Falls).
SEKUNDEN = 900
SPIELER = "gruendlich,eilig"


def test_statisch_null_befunde():
    assert befunde() == []


def test_keine_veralteten_ausnahmen():
    assert veraltete_ausnahmen() == []


def test_anruf_und_einladung_werden_unterschieden():
    """Mamas Anruf beginnt mit „Dein Telefon summt“; Sams Einladung zeigt Junos Telefon vor Ort."""
    assert ist_anruf(zeilen("ironwood-aussen.joe_ruft_an"))
    assert not ist_anruf(zeilen("maple-falls-aussen.angeln_einladung"))


def test_szenenbild_zeilen_sind_markiert():
    """Unter einem Szenenbild (Bildfolge) zählt der Ort der Karte nicht."""
    liste = zeilen("maple-falls-aussen.angeln_einladung")
    assert any(bild for _, text, bild in liste if "Morgennebel" in text)


@pytest.fixture(scope="module")
def lauf() -> str:
    if os.environ.get("ABENTEUER_SIMULATION") != "1":
        pytest.skip("Der Lauf dauert bis zu einer halben Stunde; mit ABENTEUER_SIMULATION=1 starten")
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    befehl = [
        "node",
        str(SKRIPT),
        "--startwerte",
        "1",
        "--spieler",
        SPIELER,
        "--sekunden",
        str(SEKUNDEN),
        "--bestand",
    ]
    frist = 2 * SEKUNDEN + 600
    ergebnis = subprocess.run(befehl, cwd=HAUPTORDNER, capture_output=True, text=True, timeout=frist)
    return ergebnis.stdout


def test_simulation_null_funde(lauf: str):
    assert lauf.strip().splitlines()[-1] == "0 Funde", lauf


def test_simulation_erreicht_das_finale(lauf: str):
    """Ohne Zeitnot: Die Ankunft in Capital City läuft (sonst prüfte der Lauf nur den Anfang)."""
    assert (
        "Nie gelaufen" not in lauf
        or "capital-arena-aussen.ankunft_zu_fuss" not in lauf.split("Nie gelaufen")[1].splitlines()[0]
    )
