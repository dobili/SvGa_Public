"""Textfassungen (pipeline/abenteuer/textfassung.cjs): Sätze, die nur in einer bestimmten Lage falsch waren.

Warum: Die Funde des Probelaufs Akt 1 (22.12.2026) hängen an Merkern, die in der Gesamtsimulation selten
so zusammenkommen (Bus am Freitag, Fährstein erst nach dem Abschied). textfassungen.json hält je Fund die
Lage und den erwarteten Satz fest; auf dem Stand davor schlugen die Fälle fehl.
"""

import json
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
WERKZEUG = HAUPTORDNER / "pipeline" / "abenteuer" / "textfassung.cjs"
FAELLE = Path(__file__).with_name("textfassungen.json")

ohne_inkjs = pytest.mark.skipif(
    not (HAUPTORDNER / "app" / "node_modules" / "inkjs").exists(), reason="inkjs fehlt (npm ci in app/)"
)


def _lauf(datei: Path) -> subprocess.CompletedProcess:
    return subprocess.run(["node", str(WERKZEUG), str(datei)], capture_output=True, text=True, check=False)


@ohne_inkjs
def test_alle_faelle_sagen_das_richtige():
    ergebnis = _lauf(FAELLE)
    assert ergebnis.returncode == 0, ergebnis.stdout + ergebnis.stderr


@ohne_inkjs
def test_falscher_satz_und_fehlender_merker_fallen_auf(tmp_path):
    fall = {
        "fund": "Probe",
        "knoten": "weg-maple-cedar.schild_cedar",
        "vars": {"gibtEsNicht": 1},
        "sagt": ["Mond"],
        "sagt_nicht": ["Hier wird es still"],
    }
    datei = tmp_path / "faelle.json"
    datei.write_text(json.dumps([fall]), encoding="utf-8")
    ergebnis = _lauf(datei)
    assert ergebnis.returncode == 1
    assert "1 Fälle, 3 Fehler" in ergebnis.stdout
