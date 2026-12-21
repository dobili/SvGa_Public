"""Dauertest zu pipeline/abenteuer/gleisdeck.py (Befund des Autors, 21.12.2026): „0 Befunde“."""

from pipeline.abenteuer import gleisdeck


def test_keine_befunde() -> None:
    befunde = gleisdeck.pruefe()
    assert befunde == [], "\n".join(befunde)
