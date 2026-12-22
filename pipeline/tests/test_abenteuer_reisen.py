"""Reisen mit Mama und Juno: alte Spielstände und neue Merker (Entscheidung des Autors, 22.12.2026).

Warum: Seit den Reisen zu dritt gehen Mama und Juno nach einer Fahrt mit dem Fernbus auch in den alten
Orten mit. Das sagt der neue Merker `reisenZuDritt`; ältere Stände kennen ihn nicht und dürfen sich beim
Laden nicht ändern (CLAUDE.md, Regel 9). Der Stand in ``altstaende/`` ist mit der Fassung vor dieser
Änderung erspielt, gleich nach dem Aufbruch am Highway.
"""

import json
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
STAND = Path(__file__).resolve().parent / "altstaende" / "vor-reisen-nach-highway-aufbruch.json"
MERKER = ("reisenZuDritt", "mamaVorausDelacroix", "junoInDelacroixGewesen")
ALTE_ORTE = (
    "cedarCreek.aussen",
    "riverton.aussen",
    "ironwood.aussen",
    "siliconBay.aussen",
    "portDelacroix.aussen",
    "wegDelacroixDesert.canyonpfad",
)

SKRIPT = """
const { ladeWelt } = require("./pipeline/abenteuer/gesamtsimulation-regeln.cjs");
const { ladeStand } = require("./pipeline/abenteuer/altstand-lauf.cjs");
const { begleiter } = require("./pipeline/abenteuer/anwesenheit-lauf.cjs");
const [datei, werte, karten] = process.argv.slice(1);
const welt = ladeWelt();
const st = ladeStand(datei);
Object.assign(st.vars, JSON.parse(werte));
const wer = JSON.parse(karten).map((k) => [k, [...begleiter(welt, st, k)].sort()]);
console.log(JSON.stringify(Object.fromEntries(wer)));
"""


def _begleiter(werte: dict[str, object]) -> dict[str, list[str]]:
    """Wer geht in den alten Orten mit, wenn im alten Stand noch ``werte`` gesetzt werden?"""
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    lauf = subprocess.run(
        ["node", "-e", SKRIPT, str(STAND), json.dumps(werte), json.dumps(ALTE_ORTE)],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        timeout=120,
        check=True,
    )
    return json.loads(lauf.stdout)


def test_alter_stand_kennt_die_neuen_merker_nicht():
    werte = json.loads(STAND.read_text(encoding="utf-8"))["vars"]
    assert werte["highwayAufbruchGesehen"] is True
    assert not [m for m in MERKER if m in werte]


def test_im_alten_stand_geht_mama_erst_nach_einer_neuen_fahrt_mit():
    assert all("mutter" not in wer for wer in _begleiter({}).values())
    for karte, wer in _begleiter({"reisenZuDritt": True}).items():
        assert {"mutter", "juno"} <= set(wer), karte


def test_nach_der_arena_reist_niemand_mehr_mit():
    danach = {"reisenZuDritt": True, "arenaGesehen": True, "abschiedGesehen": True}
    assert all("mutter" not in wer for wer in _begleiter(danach).values())
