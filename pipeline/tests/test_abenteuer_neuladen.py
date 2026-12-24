"""Neuladen mitten im Gespräch: nichts verloren, nichts doppelt (pipeline/abenteuer/neuladen-lauf.cjs).

Warum: Nach dem Finale fehlte nach einem Neuladen die Siegerehrung (24.12.2026); 172 Gespräche verloren
so Zeilen, Funde oder Reisen. Seitdem speichert die App ein Gespräch ganz oder gar nicht
(app/src/abenteuer/oberwelt/offenesgespraech.ts). Kurzer Lauf über den Anfang des Spiels; mit
``ABENTEUER_SIMULATION=1`` das ganze Spiel. Der Lauf mit ``--alt`` muss Funde nennen, sonst prüfte er nichts.
Dass die App wirklich so sichert, prüft app/tests/e2e/abenteuer-neuladen.spec.ts im Browser.
"""

import os
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
SKRIPT = HAUPTORDNER / "pipeline" / "abenteuer" / "neuladen-lauf.cjs"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
KURZ, GANZ = 40, 5400


def lauf(*argumente: str) -> str:
    """Startet das Werkzeug und gibt seine Ausgabe zurück."""
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    return subprocess.run(["node", str(SKRIPT), *argumente], capture_output=True, text=True).stdout


def test_nichts_verloren_nichts_doppelt(tmp_path):
    proben = str(tmp_path / "proben.json")
    ganz = os.environ.get("ABENTEUER_SIMULATION") == "1"
    neu = lauf("--sekunden", str(GANZ if ganz else KURZ), "--proben", proben)
    assert ", 0 Gespräche mit Fund" in neu, neu
    assert ", 0 Gespräche mit Fund" not in lauf("--aus", proben, "--alt")
