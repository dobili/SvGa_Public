"""Die Texte „Was ist neu“ (app/src/neuigkeiten.json) passen zu ihrem Schema."""

import json
from pathlib import Path

from jsonschema import Draft202012Validator

WURZEL = Path(__file__).resolve().parents[2]


def _lies(pfad: str) -> dict:
    return json.loads((WURZEL / pfad).read_text(encoding="utf-8"))


def test_neuigkeiten_passen_zum_schema():
    pruefer = Draft202012Validator(_lies("schemas/neuigkeiten.schema.json"))
    fehler = [f.message for f in pruefer.iter_errors(_lies("app/src/neuigkeiten.json"))]
    assert fehler == []
