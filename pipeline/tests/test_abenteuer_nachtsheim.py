"""Nachts nach Hause (Befund N6, 22.12.2026): Die Simulation rechnet `nachts_heim` wie die App.

Warum: Dieselbe Regel steht in ``app/src/abenteuer/regeln/nachtsheim.ts`` und in
``pipeline/abenteuer/gesamtsimulation-uhr.cjs``; liefen sie auseinander, prüfte die Simulation eine
Welt, die es im Spiel nicht gibt. Dazu die Auflage: Wer selbst eine Quest beginnt, braucht eine
Bedingung, damit er nachts nicht fehlt, solange er sie vergeben kann.
"""

import json
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
DATEN = HAUPTORDNER / "inhalte" / "abenteuer"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
# Wer eine Quest vergibt (Startknoten in quests.json) → Objekt in orte.json.
QUESTGEBER = {
    "cedarCreek.sternennacht": "cedarCreek.mae",
    "riverton.schuppen": "riverton.albescu",
    "riverton.zuschauen": "riverton.tamsin",
    "wegMapleCedar.flohmarkt": "wegMapleCedar.odette",
}
SKRIPT = """
const R = require("./pipeline/abenteuer/gesamtsimulation-regeln.cjs");
const w = R.ladeWelt();
const da = (stunde, vars) => {
  const st = R.neuerStand(1);
  Object.assign(st, { stunde });
  Object.assign(st.vars, vars);
  return R.objekteJetzt(w, st, "cedarCreek.bibliothek").map((o) => o.name);
};
console.log(JSON.stringify([da(12, {}), da(23, {}), da(23, { reiheMaeBestanden: true })]));
"""


def _figuren() -> dict[str, dict]:
    orte = json.loads((DATEN / "orte.json").read_text(encoding="utf-8"))["orte"]
    return {f["kennung"]: f for ort in orte for f in ort["figuren"]}


def test_questgeber_haben_eine_bedingung():
    figuren = _figuren()
    for quest, kennung in QUESTGEBER.items():
        assert isinstance(figuren[kennung].get("nachts_heim"), str), quest


def test_keine_andere_figur_mit_nachts_heim_vergibt_eine_quest():
    quests = json.loads((DATEN / "quests.json").read_text(encoding="utf-8"))["quests"]
    dialoge = {
        f["dialog"]: k
        for k, f in _figuren().items()
        if f.get("nachts_heim") and k not in QUESTGEBER.values() and f.get("dialog")
    }
    for quest in quests:
        knoten = quest["start"].get("knoten", "")
        for dialog, kennung in dialoge.items():
            assert not (knoten == dialog or knoten.startswith(f"{dialog}_")), (
                f"{quest['kennung']} beginnt bei {kennung}: Bedingung in nachts_heim fehlt"
            )


@pytest.mark.skipif(shutil.which("node") is None or not INKJS.exists(), reason="Node fehlt")
def test_simulation_laesst_kinder_nachts_fehlen():
    lauf = subprocess.run(["node", "-e", SKRIPT], cwd=HAUPTORDNER, capture_output=True, text=True, check=True)
    tag, nacht, einladung = json.loads(lauf.stdout)
    assert {"dex", "mae"} <= set(tag)
    assert not {"dex", "mae"} & set(nacht)
    # Auch Mae mit ihrer Einladung: In Cedar Creek ruht nachts die Geschichte (23.12.2026).
    assert not {"dex", "mae"} & set(einladung)


def test_coach_und_sam_folgen_zu_hause_weiter_der_uhr() -> None:
    """Ihr `wenn` (weg, während das Team in Cedar Creek spielt) hielte sie sonst immer im Club fest."""
    figuren = _figuren()
    for kennung in ("mapleFalls.coachDelgado", "mapleFalls.sam"):
        assert "nachtImLesesaal" in figuren[kennung]["wenn"]
        assert figuren[kennung]["uhr"] is True
