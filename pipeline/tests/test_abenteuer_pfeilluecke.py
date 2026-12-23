"""Tests für pfeilluecke.cjs: In der Lücke nach der Einladung führt jeder Halt in Ironwood weiter.

Fund 23.12.2026 (Probelauf Akt 2): Pfeil und „Was jetzt?“ nannten den Bus nach Silicon Bay, der Halt
zwei Felder daneben bot nur den Bus nach Riverton an.
"""

import json
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"

SKRIPT = """
const fs = require("fs");
const R = require("./pipeline/abenteuer/gesamtsimulation-regeln.cjs");
const P = require("./pipeline/abenteuer/pfeilziel.cjs");
const L = require("./pipeline/abenteuer/pfeilluecke.cjs");
const welt = R.ladeWelt();
const st = R.neuerStand(1);
Object.assign(st.vars, { endeAkt1Gesehen: true, einladungGesehen: true });
const echt = (d) => fs.readFileSync(`inhalte/abenteuer/dialoge/de/${d}.ink`, "utf8");
const staende = new Map([["siliconBay", P.abzug(st)]]);
const pruefe = (gespraeche) => L.pruefeLuecken(welt, staende, echt, gespraeche);
const halt = L.haltestellenZu(welt, "wegIronwoodSilicon.raststaette")[0];
console.log(JSON.stringify({
  luecken: L.liesLuecken().map((l) => l.text),
  halte: L.halteBei(welt, halt.karte, halt.halt, echt).map((a) => a.name),
  echt: pruefe((s, d, fertig) => P.sprichAn(welt, s, d, 1, fertig) === null),
  nurDerPfeil: pruefe((s, d) => d === "ironwood-aussen.bus_silicon_bay"),
}));
"""


@pytest.fixture(scope="module")
def ergebnis() -> dict:
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    lauf = subprocess.run(
        ["node", "-e", SKRIPT], cwd=HAUPTORDNER, capture_output=True, text=True, timeout=120, check=True
    )
    return json.loads(lauf.stdout)


def test_liest_alle_luecken_aus_wasjetzt(ergebnis):
    assert len(ergebnis["luecken"]) == 10
    assert {"cedarCreek", "siliconBay", "capitalArena"} <= set(ergebnis["luecken"])


def test_beide_halte_in_ironwood_fuehren_nach_silicon_bay(ergebnis):
    assert sorted(ergebnis["halte"]) == ["busRiverton", "busSiliconBay"]
    assert ergebnis["echt"] == []


def test_ein_falscher_halt_neben_dem_pfeil_ist_ein_fund(ergebnis):
    (fund,) = ergebnis["nurDerPfeil"]
    assert "ironwood.aussen.busRiverton" in fund
