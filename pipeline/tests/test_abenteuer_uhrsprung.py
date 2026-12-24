"""Uhrsprung (pipeline/abenteuer/uhrsprung-lauf.cjs): Nach einem Gespräch, das die Uhr stellt, sind alle da.

Warum: Verifizierer, 24.12.2026 (Teil 128). Der Held wartete nachts vor der Capital Arena bis zum
Morgen, und die Halle blieb leer: Die App stellt die Figuren erst beim nächsten Kartenwechsel neu auf.
Zwei Tests: Der kurze stellt den Fall der Arena nach (vorher rot: der Übergang wechselte mitten in der
Nacht); der lange spielt die Gesamtsimulation mit einer Ankunft um 3 Uhr (ABENTEUER_SIMULATION=1).
"""

import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
SKRIPT = HAUPTORDNER / "pipeline" / "abenteuer" / "uhrsprung-lauf.cjs"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
SEKUNDEN = 2700
NACHTS = 3
ARENA = """
const U = require("./pipeline/abenteuer/uhrsprung-lauf.cjs");
const R = require("./pipeline/abenteuer/gesamtsimulation-regeln.cjs");
const w = R.ladeWelt();
const st = R.neuerStand(1);
Object.assign(st.vars, { endeAkt3Gesehen: true, ankunftCapitalArenaGesehen: true, arenaGesehen: false });
st.karte = "capitalArena.aussen";
st.stunde = 3;
const tuer = w.karteZuOrt["capitalArena.aussen"].ausloeser.find((a) => a.name === "halleTuer");
const bilanz = (h) => [...U.figurenUm(w, st, "capitalArena.halle", h)];
console.log(JSON.stringify({ nachts: bilanz(3), morgens: bilanz(7), wechselt: R.gilt(st, tuer.wenn) }));
"""


@pytest.fixture(autouse=True)
def _node():
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")


def test_arena_betritt_man_nachts_erst_am_morgen():
    lauf = subprocess.run(["node", "-e", ARENA], cwd=HAUPTORDNER, capture_output=True, text=True, check=True)
    ergebnis = json.loads(lauf.stdout)
    assert "turnierleiterin" not in ergebnis["nachts"]
    assert {"turnierleiterin", "lin", "nova"} <= set(ergebnis["morgens"])
    assert ergebnis["wechselt"] is False, "nachts erst warten, dann hinein (halleTuer, `wenn`)"


def test_nach_jedem_uhrsprung_sind_alle_da():
    if os.environ.get("ABENTEUER_SIMULATION") != "1":
        pytest.skip("Der Lauf dauert bis zu einer Dreiviertelstunde; mit ABENTEUER_SIMULATION=1 starten")
    umgebung = {**os.environ, "SIM_STUNDE": str(NACHTS), "SIM_ANKUNFT": str(NACHTS)}
    lauf = subprocess.run(
        ["node", str(SKRIPT), "--sekunden", str(SEKUNDEN)],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        env=umgebung,
        timeout=SEKUNDEN + 600,
    )
    assert "Abspann: ja" in lauf.stdout and lauf.stdout.strip().endswith("0 Funde"), lauf.stdout
