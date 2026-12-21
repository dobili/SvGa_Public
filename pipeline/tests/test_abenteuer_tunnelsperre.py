"""Dauertest zu pipeline/abenteuer/tunnelsperre.py (Befund des Autors, 21.12.2026): „0 Befunde“."""

from pipeline.abenteuer import tunnelsperre


def test_keine_befunde() -> None:
    befunde = tunnelsperre.pruefe()
    assert befunde == [], "\n".join(befunde)
