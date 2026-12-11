"""Bully-Münzen in der Gesamtsimulation: Jeder Bully bringt genau einmal 40 Münzen.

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
const bully = {};
for (const [k, name] of [["bully.zane", "Zane"], ["bully.rae", "Rae"], ["bully.kip", "Kip"]])
  for (const f of fassungen(k)) bully[f] = name;
const welt = { bully };
function lauf(karte) {
  const st = { vars: {}, karten: karte ? { kuehlerKopf: 1 } : {}, muenzen: 0, zeitachse: [] };
  const folge = [["Zane", "sieg"], ["Zane", "sieg"], ["Zane", "sieg"], ["Rae", "niederlage"],
    ["Rae", "sieg"], ["Rae", "sieg"], ["Kip", "remis"], ["Kip", "sieg"], ["Kip", "sieg"]];
  for (const [name, a] of folge) bullyErgebnis(welt, st, name, a);
  return { muenzen: st.muenzen, vars: st.vars };
}
console.log(JSON.stringify({ ohne: lauf(false), mit: lauf(true) }));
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


def test_jeder_bully_zahlt_genau_einmal_40(ergebnis: dict):
    assert ergebnis["ohne"]["muenzen"] == 3 * 40


def test_clique_mit_kuehlem_kopf_bringt_100_dazu(ergebnis: dict):
    assert ergebnis["mit"]["muenzen"] == 3 * 40 + 100


def test_variablen_wie_die_app(ergebnis: dict):
    variablen = ergebnis["ohne"]["vars"]
    assert variablen["bullyCliqueBesiegt"] is True
    assert variablen["bullyRaeNiederlagen"] == 1
    assert all(variablen[f"bully{n}Besiegt"] for n in ("Zane", "Rae", "Kip"))
