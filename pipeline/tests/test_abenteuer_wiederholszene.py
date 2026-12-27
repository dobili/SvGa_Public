"""Dauertest: Beim zweiten Ansprechen spielt keine Figur aus Akt 1 ihre ganze Szene noch einmal.

Warum: Befund des Verifizierers (22.12.2026, Zwillinge in Cedar Creek). Regeln und Verfahren stehen in
pipeline/abenteuer/wiederholszene.cjs.
"""

import json
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
ohne_node = pytest.mark.skipif(
    shutil.which("node") is None or not INKJS.exists(),
    reason="Node oder app/node_modules/inkjs fehlt",
)


def _stand_ohne_nadel(name: str, ordner: Path) -> str:
    """Der alte Stand ohne die Nadel aus Maple Falls, für die Gegenproben mit den Zwillingen.

    Warum (27.12.2026): Mit der Nadel bieten sie nach ihrer Szene Räuberschach an, und Gespräche mit
    Partie zählt die Prüfung nicht. Ohne sie bleibt genau die Szene, an der der Befund entstand.
    """
    stand = json.loads((HAUPTORDNER / "pipeline/tests/altstaende" / name).read_text(encoding="utf-8"))
    stand["vars"]["nadelMapleFalls"] = 0
    ziel = ordner / name
    ziel.write_text(json.dumps(stand), encoding="utf-8")
    return ziel.as_posix()


def _node(*argumente: str) -> subprocess.CompletedProcess:
    return subprocess.run(["node", *argumente], cwd=HAUPTORDNER, capture_output=True, text=True)


@ohne_node
def test_keine_wiederholte_szene_in_akt_1():
    lauf = _node("pipeline/abenteuer/wiederholszene.cjs")
    assert lauf.returncode == 0, (lauf.stdout + lauf.stderr)[-3000:]


@ohne_node
def test_erkennt_szene_und_ambroses_satz_aber_keinen_alltagssatz():
    skript = """
    const { wiederholt } = require("./pipeline/abenteuer/wiederholszene.cjs");
    const z = (n, sprecher = "") => Array.from({ length: n }, (_, i) => ({ text: `Zeile ${i}`, sprecher }));
    console.log(JSON.stringify([
      wiederholt(z(6), z(6)), wiederholt(z(2, "ambrose"), z(2, "ambrose")), wiederholt(z(2), z(2)),
      wiederholt(z(6), [{ text: "Etwas Neues", sprecher: "" }]),
    ]));
    """
    assert json.loads(_node("-e", skript).stdout) == [6, 2, 0, 0]


@ohne_node
def test_erkennt_die_zwillinge_ohne_merker(tmp_path):
    """Gegenprobe mit eingebautem Fehler: Fehlt der Merker der Zwillinge, meldet derselbe Weg sie wieder."""
    skript = """
    const { pruefe } = require("./pipeline/abenteuer/wiederholszene.cjs");
    const stand = process.argv[1];
    console.log([...pruefe(stand, new Map(), ["zwillingeAGesehen"]).keys()].join("\\n"));
    """
    stand = _stand_ohne_nadel("akt1-ankunftCedarCreekGesehen.json", tmp_path)
    assert "cedarCreek.zwillinge cedar-creek-aussen.zwillinge" in _node("-e", skript, stand).stdout


@ohne_node
def test_erkennt_zwillinge_und_busfahrer_nach_dem_sieg_ohne_merker(tmp_path):
    """Verifizierer, 22.12.2026: Vier Zeilen und ein Einstieg vor der Buswahl blieben unter der Schwelle."""
    skript = """
    const { pruefe } = require("./pipeline/abenteuer/wiederholszene.cjs");
    const stand = process.argv[1];
    const merker = ["zwillingeBGesehen", "ketteringBGesehen"];
    console.log([...pruefe(stand, new Map(), merker).keys()].join("\\n"));
    """
    funde = _node("-e", skript, _stand_ohne_nadel("akt1-endeAkt1Gesehen.json", tmp_path)).stdout
    assert "cedarCreek.zwillinge cedar-creek-aussen.zwillinge" in funde
    assert "cedarCreek.kettering cedar-creek-aussen.kettering (Einstieg)" in funde
