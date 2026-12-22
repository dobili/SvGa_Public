"""Alte Spielstände laufen weiter (CLAUDE.md, Regel 9; Auftrag vom 22.12.2026).

Warum: Juno begleitet {held} seit dem 22.12.2026 vom Ende von Akt 1 bis Riverton. In Ständen bis 0.4.16
steht `begleiter` nach der Heimfahrt schon leer; dort muss orte.json sie mitgehen lassen. Die Stände in
``altstaende/`` hat die Gesamtsimulation der Fassung 0.4.14 (ef220b82b) erspielt: einer mitten im
Auswärtsspiel in Cedar Creek (`begleiter` gesetzt), einer nach der Heimfahrt (`begleiter` leer).
"""

import json
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
SKRIPT = HAUPTORDNER / "pipeline" / "abenteuer" / "altstand-lauf.cjs"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
STAENDE = Path(__file__).resolve().parent / "altstaende"
FRIST_SEKUNDEN = 600


def test_stand_nach_der_heimfahrt_ist_wirklich_alt():
    """Der eine Stand hat `begleiter` noch gesetzt, der andere schon geleert (alte Regel)."""
    vor = json.loads((STAENDE / "0.4.14-akt1-in-cedar-creek.json").read_text(encoding="utf-8"))["vars"]
    nach = json.loads((STAENDE / "0.4.14-nach-akt1-heimfahrt.json").read_text(encoding="utf-8"))["vars"]
    assert vor["begleiter"] == "juno" and not vor["endeAkt1Gesehen"]
    assert nach["begleiter"] == "" and nach["endeAkt1Gesehen"]


@pytest.mark.parametrize("name", sorted(p.stem for p in STAENDE.glob("0.4.14-*.json")))
def test_alter_stand_kommt_mit_juno_nach_riverton(name: str):
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    lauf = subprocess.run(
        ["node", str(SKRIPT), str(STAENDE / f"{name}.json"), "--sekunden", str(FRIST_SEKUNDEN - 60)],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        timeout=FRIST_SEKUNDEN,
    )
    assert lauf.returncode == 0, lauf.stdout + lauf.stderr


@pytest.mark.parametrize("name", sorted(p.stem for p in STAENDE.glob("vor-uebergaengen-*.json")))
def test_alter_stand_mitten_in_akt_1_haengt_nicht(name: str):
    """Übergänge Akt 1 (22.12.2026): Vor der Änderung endete der Aufbruch am selben Abend.

    Ein Stand steht kurz vor dem Gespräch mit Mama, einer direkt danach (`aufbruchGesehen` gesetzt, der
    Merker `aufbruchBesprochen` unbekannt). Beide kommen ans Ende von Akt 1.
    """
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    stand = STAENDE / f"{name}.json"
    assert "aufbruchBesprochen" not in json.loads(stand.read_text(encoding="utf-8"))["vars"]
    lauf = subprocess.run(
        ["node", str(SKRIPT), str(stand), "--bis", "endeAkt1Gesehen", "--sekunden", str(FRIST_SEKUNDEN - 60)],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        timeout=FRIST_SEKUNDEN,
    )
    assert lauf.returncode == 0, lauf.stdout + lauf.stderr
