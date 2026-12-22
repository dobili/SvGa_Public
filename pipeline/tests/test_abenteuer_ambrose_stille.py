"""Dauertest: Zwischen Tiefpunkt und Versöhnung spricht Ambrose in keinem Dialog, außer in der Werkstatt.

Warum: Durchsicht vom 22.12.2026: In alten Orten plauderte er weiter, obwohl er nach dem Vorwurf in
Port Delacroix schweigt. Regeln und Verfahren stehen in pipeline/abenteuer/ambrose-stille.cjs.
"""

import re
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
SKRIPT = HAUPTORDNER / "pipeline" / "abenteuer" / "ambrose-stille.cjs"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
DIALOGE = HAUPTORDNER / "inhalte" / "abenteuer" / "dialoge"
REGEL = (
    "~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)"
)
ohne_node = pytest.mark.skipif(
    shutil.which("node") is None or not INKJS.exists(),
    reason="Node oder app/node_modules/inkjs fehlt",
)


def ink_dateien_mit_regel() -> list[Path]:
    return [p for p in DIALOGE.rglob("*.ink") if "=== function ambroseDa()" in p.read_text("utf-8")]


@ohne_node
def test_keine_funde_in_den_staenden():
    """Zwei erspielte Stände (gründlich, eilig) direkt nach dem Vorwurf: „0 Funde“."""
    lauf = subprocess.run(["node", str(SKRIPT)], cwd=HAUPTORDNER, capture_output=True, text=True)
    assert lauf.returncode == 0, (lauf.stdout + lauf.stderr)[-4000:]
    # Gegenprobe: Es wurde wirklich gespielt.
    knoten = [int(n) for n in re.findall(r"(\d+) Knoten", lauf.stdout)]
    assert len(knoten) >= 1 and min(knoten) > 200


@ohne_node
def test_erkennt_ambrose_ohne_den_schutz():
    """Gegenprobe: Mit aufgehobener Stille meldet derselbe Weg die bekannten Stellen wieder."""
    skript = (
        "const m=require('./pipeline/abenteuer/ambrose-stille.cjs');"
        "m.STILLE.ambroseSprichtWieder=true;"
        "const f=m.offeneFunde(m.pruefe('pipeline/tests/altstaende/tiefpunkt-gruendlich.json'));"
        "console.log(f.join('\\n'))"
    )
    lauf = subprocess.run(["node", "-e", skript], cwd=HAUPTORDNER, capture_output=True, text=True, check=True)
    assert "cedar-creek-aussen.plakat" in lauf.stdout and "lockport-gasthaus.kegelkoenig" in lauf.stdout


def test_ueberall_dieselbe_regel():
    """Ink kennt keine gemeinsamen Funktionen; jede Kopie muss gleich lauten, in beiden Sprachen."""
    dateien = ink_dateien_mit_regel()
    assert len(dateien) >= 56
    abweichend = [
        p.name
        for p in dateien
        if p.read_text("utf-8").split("=== function ambroseDa() ===\n")[1].split("\n")[0] != REGEL
    ]
    assert abweichend == []


def test_kein_alter_schutz_neben_dem_neuen():
    """Wo die Regel steht, blendet kein `{not abschiedGesehen: …}` Ambrose mehr allein aus."""
    funde = []
    for p in ink_dateien_mit_regel():
        zeilen = p.read_text("utf-8").split("\n")
        for nr, zeile in enumerate(zeilen):
            code = zeile.split("//")[0]
            if "~ return" in code or not re.search(r"\{[^}]*not abschiedGesehen[^}]*:", code):
                continue
            if "not ambroseDa() and not abschiedGesehen" in code:
                continue
            if "sprecher:ambrose" in "\n".join(zeilen[nr : nr + 3]):
                funde.append(f"{p.parent.name}/{p.name}:{nr + 1}")
    assert funde == []
