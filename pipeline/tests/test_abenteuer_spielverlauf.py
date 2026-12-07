"""Dauertest der Prüfungen im Spielverlauf (pipeline/abenteuer/spielverlauf.cjs, Paket P2b).

Warum: Der Spieltest (7.12.2026) prüft G7 Gegenstände, G5 erledigt aber verlangt, G10 Wiederholung,
X1 Angesprochene und X8 Reaktion nach Fund und Kauf im Lauf der Gesamtsimulation. Die offenen Funde
dürfen nur weniger werden (OBERGRENZEN senken, sobald Stellen behoben sind oder mit Grund in
spielverlauf-geprueft.cjs stehen). Der Lauf dauert Minuten und läuft deshalb nur mit
``ABENTEUER_SIMULATION=1``; die Muster der Prüfungen prüfen schnelle Tests ohne Lauf.
"""

import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
SKRIPT = HAUPTORDNER / "pipeline" / "abenteuer" / "spielverlauf.cjs"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
ZEITBUDGET_SEKUNDEN = 900

# Offene Funde je Prüfung und Typ im Lauf „gruendlich/1“ (Stand 7.12.2026, erster Lauf); darf nur
# sinken. Nicht aufgeführte Typen (G10 zuoft: Die Simulation spricht Figuren hunderte Male an) zählen
# nicht; G10 zweimalerklaert zählt.
OBERGRENZEN: dict[tuple[str, str], int] = {
    ("G7", "fehlt"): 1,
    ("G7", "doppelt"): 1,
    ("G5", "verlangt"): 2,
    ("G10", "zweimalerklaert"): 0,
    ("X1", "mehrzahl"): 0,
    ("X1", "name"): 0,
    ("X8", "kauf"): 10,
    ("X8", "kauf-ohneFigur"): 5,
    ("X8", "fund"): 22,
    ("X8", "fund-ohneFigur"): 47,
    ("X8", "karte"): 10,
}


def _node(*argumente: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        ["node", *argumente],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        timeout=ZEITBUDGET_SEKUNDEN + 120,
        check=False,
    )


def _braucht_node():
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")


def test_gegenstandsmuster():
    """„dein Schachbuch“ und „zeig mir die Lupe“ sind Besitz; „ein Schachbuch“ nicht."""
    _braucht_node()
    skript = (
        "const {muster,STAMM}=require('./pipeline/abenteuer/spielverlauf-gegenstaende.cjs');"
        "const m=muster(STAMM.schachbuch), l=muster(STAMM.lupe);"
        "console.log(JSON.stringify([m.test('Ich habe dein Schachbuch gesehen.'),"
        "l.test('Zeig mir die Lupe.'),m.test('Ein Schachbuch liegt im Regal.')]));"
    )
    assert json.loads(_node("-e", skript).stdout) == [True, True, False]


def test_jeder_gegenstand_hat_ein_wort():
    """Jede Gegenstandskennung aus Läden und Quests hat einen Wortstamm in spielverlauf-gegenstaende.cjs."""
    _braucht_node()
    skript = (
        "const {gegenstandsliste,STAMM}=require('./pipeline/abenteuer/spielverlauf-gegenstaende.cjs');"
        "console.log(JSON.stringify(gegenstandsliste().filter(k=>!STAMM[k])));"
    )
    assert json.loads(_node("-e", skript).stdout) == []


def test_auftragssatz_und_bezug():
    """„Bringst du mir die Kiste?“ ist ein Auftragssatz; der Schritttext liefert das Hauptwort."""
    _braucht_node()
    skript = (
        "const {AUFTRAGSSATZ,hauptwoerter}=require('./pipeline/abenteuer/spielverlauf-auftraege.cjs');"
        "console.log(JSON.stringify([AUFTRAGSSATZ.test('Bringst du mir die Kiste?'),"
        "AUFTRAGSSATZ.test('Die Kiste steht dort.'),"
        "[...hauptwoerter('Die Kiste auf den Dachboden bringen.')]]));"
    )
    assert json.loads(_node("-e", skript).stdout) == [True, False, ["kiste", "dachb"]]


def test_anrede_mit_namen_und_plural():
    """Plural-Anrede „ihr beide“ und „euch“ werden erkannt, „ihr Buch“ nicht."""
    _braucht_node()
    skript = (
        "const {PLURAL}=require('./pipeline/abenteuer/spielverlauf-angesprochene.cjs');"
        "console.log(JSON.stringify([PLURAL.test('Ihr beide seid spät.'),PLURAL.test('Das ist für euch.'),"
        "PLURAL.test('Sie nimmt ihr Buch.')]));"
    )
    assert json.loads(_node("-e", skript).stdout) == [True, True, False]


def test_offene_funde_unter_der_obergrenze(tmp_path):
    """Neue Funde im Lauf des gründlichen Spielers (Startwert 1) kommen nicht hinzu."""
    if os.environ.get("ABENTEUER_SIMULATION") != "1":
        pytest.skip("Lauf dauert Minuten; mit ABENTEUER_SIMULATION=1 starten")
    _braucht_node()
    ausgabe = tmp_path / "funde.json"
    lauf = _node(
        str(SKRIPT), "--pruefung", "g7,g5,g10,x1,x8", "--startwerte", "1", "--spieler", "gruendlich",
        "--sekunden", str(ZEITBUDGET_SEKUNDEN), "--prozesse", "1", "--json", str(ausgabe),
    )  # fmt: skip
    assert ausgabe.exists(), f"Lauf ohne Ausgabe:\n{lauf.stdout}\n{lauf.stderr}"
    gezaehlt: dict[tuple[str, str], int] = {}
    for fund in json.loads(ausgabe.read_text(encoding="utf-8"))["funde"]:
        schluessel = (fund["pruefung"], fund["typ"])
        gezaehlt[schluessel] = gezaehlt.get(schluessel, 0) + 1
    zu_viele = {
        k: (n, OBERGRENZEN[k]) for k, n in gezaehlt.items() if k in OBERGRENZEN and n > OBERGRENZEN[k]
    }
    unbekannt = {k: n for k, n in gezaehlt.items() if k not in OBERGRENZEN and k != ("G10", "zuoft")}
    meldung = f"Mehr Funde als Obergrenze: {zu_viele}; ohne Obergrenze: {unbekannt}"
    assert not zu_viele and not unbekannt, meldung
