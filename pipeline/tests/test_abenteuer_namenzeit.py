"""Dauertest der Prüfungen im Spielverlauf (pipeline/abenteuer/namenzeit-lauf.cjs).

Warum: Spieltest 7.12.2026 (Paket P2a, docs/spiel/MENSCHLICHES_AUGE.md G3, G4, G6, G8). Ein Mensch
merkt es sofort, wenn eine Figur einen Namen nennt, den er noch nicht kennt, sich nach dem
Kennenlernen noch einmal vorstellt, „um sieben“ sagt, obwohl die Uhr neun zeigt, oder an zwei
Orten zugleich steht. Die Funde dürfen nur weniger werden (OBERGRENZEN senken, sobald behoben oder
mit Grund in namenzeit-geprueft.cjs eingetragen).

Die Textbausteine (Namen, Vorstellungen, Zeitangaben) werden immer geprüft. Der Lauf selbst (ein
Spieler, ein Startwert, etwa sieben Minuten) nur mit ``ABENTEUER_SIMULATION=1``, wie die anderen
Simulationstests.
"""

import json
import os
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
SKRIPT = HAUPTORDNER / "pipeline" / "abenteuer" / "namenzeit-lauf.cjs"
# Obergrenzen je Prüfung für den Lauf des Dauertests (gruendlich, Startwert 1, ohne Uhr: mit Uhr kommt
# der Lauf in 15 Minuten nicht ans Ende; Stand 7.12.2026); dürfen nur sinken.
OBERGRENZEN = {"g3": 44, "g4": 0, "g6": 0, "g8": 1}
ZEITBUDGET_SEKUNDEN = 900


def _node(ausdruck: str):
    """Wertet einen JavaScript-Ausdruck mit den Textbausteinen aus und gibt das Ergebnis als JSON zurück."""
    code = (
        f"const T=require('./pipeline/abenteuer/namenzeit-text.cjs');console.log(JSON.stringify({ausdruck}))"
    )
    ergebnis = subprocess.run(
        ["node", "-e", code], cwd=HAUPTORDNER, capture_output=True, text=True, check=True
    )
    return json.loads(ergebnis.stdout)


def test_vorstellung_ist_erkannt():
    """„Ich bin Mae“ ist eine Vorstellung, „Ich bin müde“ nicht."""
    assert _node('T.vorstellung("Ich bin Mae. Hallo!", ["Mae"])') == "Ich bin Mae"
    assert _node('T.vorstellung("Ich bin müde.", ["Mae"])') is None
    assert _node('T.vorstellung("Freut mich, dich zu sehen.", [])') == "Freut mich"


def test_namen_in_texten_werden_gefunden():
    """„Frag Mae im Lesesaal“ nennt Mae; gewöhnliche Wörter („Trainer“) sind keine Namen."""
    ausdruck = (
        'T.erwaehnt("Frag Mae in Cedar Creek. Der Trainer weiß es.", T.namenstabelle()).map(m=>m.schluessel)'
    )
    assert _node(ausdruck) == ["mae", "cedarCreek"]


def test_zeitangaben_gegen_die_uhr():
    """Gruß und „Es ist …“ gegen die Stunde; „um zwei Felder“ und „gegen zwei Bauern“ sind keine Uhrzeiten."""
    arten = lambda text, stunde: [f["art"] for f in _node(f"T.zeitfunde({json.dumps(text)}, {stunde})")]  # noqa: E731
    assert arten("Guten Morgen!", 14) == ["gruss"]
    assert arten("Guten Morgen!", 7) == []
    assert arten("Es ist halb zehn.", 19) == ["jetzt"]
    assert arten("Es ist ein guter Abend.", 7) == []
    assert arten("Der Bus fährt um sieben.", 22) == ["um"]
    assert arten("Der Bus fährt morgen um sieben.", 22) == []
    assert arten("Ein Springer gegen zwei Bauern, um zwei Felder.", 22) == []


@pytest.fixture(scope="module")
def funde() -> dict[str, list[dict]]:
    if os.environ.get("ABENTEUER_SIMULATION") != "1":
        pytest.skip("Der Lauf dauert etwa sieben Minuten; mit ABENTEUER_SIMULATION=1 starten")
    ziel = HAUPTORDNER / "buch" / "arbeit" / "spieltest" / "dauertest.json"
    ziel.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "node",
            str(SKRIPT),
            "--spieler",
            "gruendlich",
            "--startwerte",
            "1",
            "--parallel",
            "1",
            "--ohne-uhr",
            "--sekunden",
            str(ZEITBUDGET_SEKUNDEN),
            "--json",
            str(ziel),
        ],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        timeout=ZEITBUDGET_SEKUNDEN + 120,
        check=False,
    )
    daten = json.loads(ziel.read_text(encoding="utf-8"))
    assert all("fehler" not in e for e in daten["ergebnisse"]), daten["ergebnisse"]
    je_pruefung: dict[str, list[dict]] = {name: [] for name in OBERGRENZEN}
    for fund in daten["funde"]:
        je_pruefung[fund["pruefung"]].append(fund)
    return je_pruefung


@pytest.mark.parametrize("pruefung", sorted(OBERGRENZEN))
def test_funde_unter_der_obergrenze(funde, pruefung):
    """Neue Stellen kommen nicht hinzu: je Prüfung höchstens OBERGRENZEN Funde."""
    liste = funde[pruefung]
    text = "\n".join(f"{f['stelle']} {f['beispiele'][0][:100]}" for f in liste)
    assert len(liste) <= OBERGRENZEN[pruefung], (
        f"{pruefung}: {len(liste)} Funde, Obergrenze {OBERGRENZEN[pruefung]}:\n{text}"
    )


def test_vorstellung_ueber_rolle():
    """Rolle oder Verwandtschaft stellt eine dritte Person vor (12.12.2026)."""
    ja = _node(
        '[T.mitRolle("Mein Bruder Luis denkt ewig.", "Luis"), T.mitRolle("Remy ist mein Enkel.", "Remy")]'
    )
    nein = _node('[T.mitRolle("Frag Luis.", "Luis"), T.mitRolle("Erst Kit, dann Haraldsen.", "Kit")]')
    assert ja == [True, True] and nein == [False, False]
