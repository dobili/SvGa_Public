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
ZEITBUDGET_SEKUNDEN = 1200  # 14.12.2026: Pflichtpartien in allen Clubs, Cliquen zu dritt (600 s zu knapp)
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
    """Vorwärts, gleiche Phase bleibt, Nachlauf bis 3 Stunden, Dunkelheit bleibt (spieluhr.ts)."""
    assert _uhr(14 * STUNDE, "abend") == 19 * STUNDE
    assert _uhr(22 * STUNDE, "abend") == 22 * STUNDE
    # Schon dunkel (bis 5 Uhr, DUNKEL_BIS, 8.12.2026 abends): „abend“ um 23 Uhr bleibt stehen.
    assert _uhr(23 * STUNDE, "abend") == 23 * STUNDE
    assert _uhr(6 * STUNDE, "abend") == 19 * STUNDE
    assert _uhr(23 * STUNDE, "morgen") == (24 + 7) * STUNDE
    assert _uhr(12 * STUNDE, "12") == 12 * STUNDE
    # Mehrtägige Sprünge (Spieltest Akt 2, 8.12.2026): „Es dauert neun Tage“ mit #uhr:15+9.
    assert _uhr(11 * STUNDE, "15+9") == (9 * 24 + 15) * STUNDE
    assert _uhr(22 * STUNDE, "morgen+1") == (24 + 7) * STUNDE


def _zeitwort(text: str, stunde: int, tag_gewechselt: bool = False) -> str:
    modul = "require('./pipeline/abenteuer/uhrfolge-zeitwort.cjs')"
    argumente = (
        f"{json.dumps(text)}, ['sprecher:erzaehler'], {stunde * STUNDE}, {str(tag_gewechselt).lower()}"
    )
    aufruf = f"{modul}.zeitwortBefund({argumente})"
    aus = subprocess.run(
        ["node", "-e", f"console.log({aufruf})"], cwd=HAUPTORDNER, capture_output=True, text=True, check=True
    )
    return aus.stdout.strip()


@ohne_node
def test_zeitwort_gegen_die_uhr():
    """Spieltest Akt 2 (8.12.2026, Bündel A): Abendzug um 11 Uhr, Sonntag ohne neuen Tag."""
    assert _zeitwort("Der Zug ruckelt durch die Dunkelheit.", 11) == "abend"
    assert _zeitwort("Der Zug ruckelt durch die Dunkelheit.", 19) == "null"
    assert _zeitwort("Um eins singt jemand.", 19) == "nacht"
    assert _zeitwort("- Am Sonntag regnet es richtig.", 14) == "tag"
    assert _zeitwort("- Am Sonntag regnet es richtig.", 14, True) == "null"
    assert _zeitwort("Am Morgen klappern unten Schlüssel.", 15) == "morgen"


@ohne_node
def test_zeitwort_akt3():
    """Spieltest Akt 3 (8.12.2026, Bündel A): Mira kommt bei Dunkelheit um 10 Uhr, „Am nächsten Morgen“
    ohne neuen Tag, „Es ist Sommer“ ohne Sprung."""
    assert _zeitwort("Als es dunkel wird, kommt Mira.", 10) == "abend"
    assert _zeitwort("Als es dunkel wird, kommt Mira.", 19) == "null"
    assert _zeitwort("Am nächsten Morgen ist die Halle leer.", 8) == "tag"
    assert _zeitwort("Am nächsten Morgen ist die Halle leer.", 7, True) == "null"
    assert _zeitwort("Es ist Sommer, und du bist fünfzehn.", 9) == "tag"
    assert _zeitwort("Am dritten Morgen kommt die Küste.", 7, True) == "null"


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
