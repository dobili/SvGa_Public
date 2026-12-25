"""Der Pfeil einer Nebenquest zeigt auf ein Ziel, das den Schritt voranbringt, in jeder Reihenfolge.

Warum: Befund des Autors (25.12.2026, Port Delacroix): Er spielte erst um die Nadel und sammelte dann
die Bretter; der Pfeil zeigte auf Miss Odile, und sie sagte nur einen Alltagssatz. Der ganze Lauf
(``pipeline/abenteuer/pfeilneben.cjs``, drei Spieler) dauert etwa 20 Minuten und läuft nur mit
``ABENTEUER_SIMULATION=1``; die Kette des Autors wird immer geprüft.
"""

import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
ORDNER = HAUPTORDNER / "pipeline" / "abenteuer"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
ZEITBUDGET_SEKUNDEN = 900

ohne_node = pytest.mark.skipif(
    shutil.which("node") is None or not INKJS.exists(),
    reason="Node oder app/node_modules/inkjs fehlt",
)

# Vier Bretter gesammelt, Ambrose schweigt noch: Stand für Schritt 2 (Simultan).
BRETTER = {"tiefpunktGesehen": True, "brettersammelnBegonnen": True, "bretterGesammelt": 4}
VORRUNDEN = {
    "reiheRemyBestanden": True,
    "reiheLouBestanden": True,
    "siegePortDelacroixRemyPartie": 1,
    "siegePortDelacroixLouPartie": 1,
}
LEIM = BRETTER | {"leimAuftrag": True}
NADEL = (
    LEIM | VORRUNDEN | {"odileHandGegeben": True, "nadelPortDelacroix": 1, "clubkampfPortDelacroixNadel": 1}
)


def ziel_und_wirkung(variablen: dict) -> list:
    """Pfeilziel von Schritt 2 der Quest Musikhaus und ob das Gespräch dort weiterbringt."""
    skript = f"""
const p = require({json.dumps(str(ORDNER / "pfeilziel.cjs"))});
const r = require({json.dumps(str(ORDNER / "gesamtsimulation-regeln.cjs"))});
const welt = r.ladeWelt();
const st = r.neuerStand(1);
Object.assign(st.vars, {json.dumps(variablen)});
const schritt = welt.quests.find((q) => q.kennung === "portDelacroix.wiederaufbau").schritte[1];
const z = p.pfeilziel(schritt, st.vars, {{ begegnungen: [], runden: [] }});
const zeilen = p.versuche(welt, p.abzug(st), p.knotenZu(welt, z), schritt.ereignis, 1, z.umweg);
console.log(JSON.stringify([z.objekt, zeilen === null]));"""
    lauf = subprocess.run(["node", "-e", skript], cwd=HAUPTORDNER, capture_output=True, text=True, check=True)
    return json.loads(lauf.stdout.splitlines()[-1])


@ohne_node
@pytest.mark.parametrize(
    ("variablen", "objekt"),
    [
        (BRETTER, "odile"),
        (LEIM, "remy"),
        (LEIM | {"reiheRemyBestanden": True, "siegePortDelacroixRemyPartie": 1}, "lou"),
        (LEIM | VORRUNDEN, "odile"),
        (NADEL, "henri"),
        (NADEL | {"fotoAmbroseGesehen": True}, "celeste"),
        (NADEL | {"fotoAmbroseGesehen": True, "ambroseSprichtWieder": True}, "odile"),
    ],
)
def test_simultan_in_jeder_reihenfolge(variablen, objekt):
    assert ziel_und_wirkung(variablen) == [objekt, True]


@ohne_node
@pytest.mark.skipif(os.environ.get("ABENTEUER_SIMULATION") != "1", reason="nur mit ABENTEUER_SIMULATION=1")
def test_alle_nebenquests():
    lauf = subprocess.run(
        ["node", str(ORDNER / "pfeilneben.cjs"), "--zeige", "--sekunden", str(ZEITBUDGET_SEKUNDEN)],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
    )
    assert lauf.stdout.strip().endswith("\n0 Funde"), lauf.stdout[-6000:] + lauf.stderr[-2000:]
