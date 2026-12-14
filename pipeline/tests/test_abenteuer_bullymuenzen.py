"""Bully-Münzen in der Gesamtsimulation: Jede Clique (Anführer und zwei Mitläufer) bringt einmal 40.

Seit 14.12.2026 (Entscheidung des Hauptchats nach Vorschlag S1): Einzelne Bullies zahlen nichts,
sobald die drei eines Orts geschlagen sind, gibt es einmal 40 (App: regeln/bullies.ts,
gruppenMuenzen). So bleibt die Summe wie vorher mit drei Anführern zu 40.

Warum: Am 10.12.2026 stand kurz an zwei Stellen, wer die 40 Münzen je erstem Bully-Sieg zahlt
(App oder Nebenquest). Entschieden: die App (regeln/muenzen.ts, strassensiegMuenzen), und die
Gesamtsimulation spiegelt sie (gesamtsimulation-ergebnis.cjs, bullyErgebnis). Dieser Test hält
fest, dass jeder Bully über alle Fassungen seiner Begegnung (normal, Vorgabe, 3 + 2) genau einmal
zahlt und die Clique ohne „Kühler Kopf“ nichts extra bringt, mit der Karte 100.
Abhängigkeiten: Node und app/node_modules/inkjs (gesamtsimulation-welt.cjs lädt den
Ink-Übersetzer; im Pipeline-Lauf von Actions fehlt er, dann wird übersprungen).
"""

from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
ERGEBNIS = HAUPTORDNER / "pipeline" / "abenteuer" / "gesamtsimulation-ergebnis.cjs"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"

SKRIPT = """
const { bullyErgebnis } = require(process.argv[1]);
const fassungen = (n) => [n, n + "Vorgabe", n + "Langsam"];
const cliquen = { riverton: ["Zane", "Dante", "Jojo"], siliconBay: ["Rae", "Mika", "Brick"],
  capitalArena: ["Kip", "Trey", "Sloane"] };
const bully = {};
const bullyOrt = {};
for (const [ort, namen] of Object.entries(cliquen))
  for (const name of namen) {
    bullyOrt[name] = ort;
    for (const f of fassungen("bully." + name.toLowerCase())) bully[f] = name;
  }
const welt = { bully, bullyOrt };
function lauf(karte, folge) {
  const st = { vars: {}, karten: karte ? { kuehlerKopf: 1 } : {}, muenzen: 0, zeitachse: [] };
  for (const [name, a] of folge) bullyErgebnis(welt, st, name, a);
  return { muenzen: st.muenzen, vars: st.vars };
}
const alle = [["Zane", "sieg"], ["Zane", "sieg"], ["Dante", "niederlage"], ["Dante", "sieg"],
  ["Jojo", "sieg"], ["Jojo", "sieg"], ["Rae", "niederlage"], ["Rae", "sieg"], ["Mika", "sieg"],
  ["Brick", "sieg"], ["Kip", "remis"], ["Kip", "sieg"], ["Trey", "sieg"], ["Sloane", "sieg"]];
const halb = [["Zane", "sieg"], ["Dante", "sieg"], ["Rae", "sieg"]];
console.log(JSON.stringify({ ohne: lauf(false, alle), mit: lauf(true, alle), halb: lauf(false, halb) }));
"""


@pytest.fixture(scope="module")
def ergebnis() -> dict:
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    lauf = subprocess.run(
        ["node", "-e", SKRIPT, str(ERGEBNIS)],
        capture_output=True,
        text=True,
        check=True,
        cwd=HAUPTORDNER,
    )
    return json.loads(lauf.stdout)


def test_jede_clique_zahlt_genau_einmal_40(ergebnis: dict):
    assert ergebnis["ohne"]["muenzen"] == 3 * 40


def test_einzelne_bullies_zahlen_nichts(ergebnis: dict):
    assert ergebnis["halb"]["muenzen"] == 0


def test_clique_mit_kuehlem_kopf_bringt_100_dazu(ergebnis: dict):
    assert ergebnis["mit"]["muenzen"] == 3 * 40 + 100


def test_variablen_wie_die_app(ergebnis: dict):
    variablen = ergebnis["ohne"]["vars"]
    assert variablen["bullyCliqueBesiegt"] is True
    assert variablen["bullyRaeNiederlagen"] == 1
    assert all(variablen[f"bully{n}Besiegt"] for n in ("Zane", "Dante", "Jojo", "Rae", "Kip"))
