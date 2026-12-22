"""Dauertests Begleitung lückenlos (Befund des Autors 22.12.2026: Juno zwischen Maple Falls und Riverton).

Warum: Juno wollte nach Akt 1 mit {held} nach Riverton, stand aber in Maple Falls am Schachclub und lief
erst in Cedar Creek plötzlich mit. ``pipeline/abenteuer/begleitluecke-lauf.cjs`` spielt das Spiel und geht
bei jedem Stand der Begleitung alle offenen Übergänge ab: Dazukommen und Fortgehen muss erzählt sein.
OFFEN hält gemeldete Funde, deren Behebung eine Entscheidung zur Geschichte braucht; die Zahl sinkt nur.
"""

import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
SKRIPT = HAUPTORDNER / "pipeline" / "abenteuer" / "begleitluecke-lauf.cjs"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
# Obergrenze der offenen, gemeldeten Funde: darf nur sinken (Ziel 0).
OFFEN_HOECHSTENS = 0
SEKUNDEN = 1200
# Startwert 2 kommt bis nach dem Epilog; Startwert 1 bleibt in der Simulation nach der Arena hängen.
STARTWERT = "2"


def node(quelltext: str) -> object:
    """Führt JavaScript mit den Regeln des Laufs (``b``) aus und liest dessen JSON-Ausgabe."""
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    kopf = f"const b = require({json.dumps(str(SKRIPT))});"
    ergebnis = subprocess.run(
        ["node", "-e", kopf + f"console.log(JSON.stringify({quelltext}))"],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        timeout=120,
        check=True,
    )
    return json.loads(ergebnis.stdout)


def test_wechsel_und_nennung():
    assert node('b.wechsel(new Set(["juno"]), new Set(["mutter"]))') == [
        {"wer": "mutter", "art": "dazu"},
        {"wer": "juno", "art": "fort"},
    ]
    assert node('b.nennt(["erzaehler: Mama bleibt unten."], "mutter")') is True
    assert node('b.nennt(["juno: Da bist du ja!"], "juno")') is True
    assert node('b.nennt(["erzaehler: Der Weg endet hier."], "juno")') is False


def test_einsteigende_aus_dem_tag():
    assert node('b.einsteigende(["fahrzeug:bus>abfahrt:held,kettering"])') == ["held", "kettering"]
    assert node('b.einsteigende(["fahrzeug:bus>ankunft"])') is None


def test_wartet_anderswo():
    assert node('b.WARTET.test("Juno wartet in Cedar Creek am Steg.")') is True
    assert node('b.WARTET.test("Juno wartet schon neben einem grünen Fahrrad.")') is False


def test_beim_zweiten_mal_ohne_zeile():
    """Der Merker gilt nur an seiner Grenze und erst, wenn der Satz einmal gesagt ist."""
    grenze = '"mapleFalls.park", "wegMapleCedar.landstrasse", "dazu"'
    assert node(f"b.schonErzaehlt({{vars: {{junoEinholenErzaehlt: true}}}}, {grenze})") is True
    assert node(f"b.schonErzaehlt({{vars: {{}}}}, {grenze})") is False
    fort = '"mapleFalls.park", "wegMapleCedar.landstrasse", "fort"'
    assert node(f"b.schonErzaehlt({{vars: {{junoEinholenErzaehlt: true}}}}, {fort})") is False


def test_offene_funde_nur_weniger():
    ausnahmen = 'require("./pipeline/abenteuer/begleitluecke-geprueft.cjs")'
    offen = node(f"Object.values({ausnahmen}.OFFEN)")
    assert len(offen) <= OFFEN_HOECHSTENS
    assert all(offen)
    assert all(node(f"Object.values({ausnahmen}.GEPRUEFT)"))


def test_lauf_ohne_neue_funde():
    if os.environ.get("ABENTEUER_SIMULATION") != "1":
        pytest.skip("Der Lauf dauert bis zu 20 Minuten; mit ABENTEUER_SIMULATION=1 starten")
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    ergebnis = subprocess.run(
        ["node", str(SKRIPT), "--startwerte", STARTWERT, "--sekunden", str(SEKUNDEN)],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        timeout=SEKUNDEN + 600,
    )
    assert ergebnis.returncode == 0, ergebnis.stdout[-4000:] + ergebnis.stderr[-1000:]
