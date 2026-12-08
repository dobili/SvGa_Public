"""Dauertest Uhr und Reihenfolge im Spielverlauf (pipeline/abenteuer/uhrfolge-lauf.cjs).

Warum: Spieltest Akt 1 (7.12.2026, Bündel 3 und 4). Nach der Sternennacht (22 Uhr) stellte
``#uhr:abend`` mit „bis der Nachmittag vergeht“ die Uhr 21 Stunden weiter, und der Coach kam mit dem
Bus „Stunden zu spät“, nachdem der Held schon heimgefahren war. Beides sieht nur ein Lauf durch das
ganze Spiel. Ziel und Stand: 0 Funde.

Die Uhrregel (wie regeln/spieluhr.ts, uhrNachAngabe) wird immer geprüft; der Lauf (zwei Spieler,
einige Minuten) nur mit ``ABENTEUER_SIMULATION=1`` wie die anderen Simulationstests.
"""

import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
SKRIPT = HAUPTORDNER / "pipeline" / "abenteuer" / "uhrfolge-lauf.cjs"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
ZEITBUDGET_SEKUNDEN = 300
STUNDE = 60

ohne_node = pytest.mark.skipif(
    shutil.which("node") is None or not INKJS.exists(),
    reason="Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)",
)


def _uhr(minute: int, angabe: str) -> int:
    lauf = "require('./pipeline/abenteuer/uhrfolge-lauf.cjs')"
    code = f"console.log({lauf}.uhrNach({minute}, {json.dumps(angabe)}))"
    aus = subprocess.run(["node", "-e", code], cwd=HAUPTORDNER, capture_output=True, text=True, check=True)
    return int(aus.stdout)


@ohne_node
def test_uhrregel_wie_die_app():
    """Vorwärts, gleiche Phase bleibt, Nachlauf bis 3 Stunden nach dem Ziel bleibt (spieluhr.ts)."""
    assert _uhr(14 * STUNDE, "abend") == 19 * STUNDE
    assert _uhr(22 * STUNDE, "abend") == 22 * STUNDE
    assert _uhr(23 * STUNDE, "abend") == (24 + 19) * STUNDE
    assert _uhr(23 * STUNDE, "morgen") == (24 + 7) * STUNDE
    assert _uhr(12 * STUNDE, "12") == 12 * STUNDE


@ohne_node
def test_keine_spruenge_und_keine_vertauschte_reihenfolge(tmp_path: Path):
    """Kein ``#uhr`` springt unerzählt über Mitternacht, kein Knoten läuft erst nach seinem Aktende."""
    if os.environ.get("ABENTEUER_SIMULATION") != "1":
        pytest.skip("Lauf dauert einige Minuten; mit ABENTEUER_SIMULATION=1 starten")
    ziel = tmp_path / "uhrfolge.json"
    befehl = ["node", str(SKRIPT), "--startwerte", "1", "--spieler", "gruendlich,launisch"]
    subprocess.run(
        [*befehl, "--sekunden", str(ZEITBUDGET_SEKUNDEN), "--json", str(ziel)],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
    )
    ergebnis = json.loads(ziel.read_text(encoding="utf-8"))
    offen = [f"{f['art']} {f['stelle']}: {f['text'][:80]}" for f in ergebnis["funde"]]
    assert offen == [], "beheben oder mit Grund in GEPRUEFT (uhrfolge-lauf.cjs):\n" + "\n".join(offen)
