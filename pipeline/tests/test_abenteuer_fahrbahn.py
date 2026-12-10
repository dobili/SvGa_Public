"""Tests für pipeline/abenteuer/fahrbahn.py (Befunde des Autors, Spieltest 10.12.2026, Sammlung
Nr. 34 und 43): Autobahn und Schnellstraße sind von keinem begehbaren Feld aus erreichbar, außer über
Brücken. Dauertest „0 Befunde“ über alle Szenen."""

from pipeline.abenteuer import fahrbahn


def test_jede_karte_mit_autobahn_ist_gelistet_und_dicht():
    befunde = fahrbahn.pruefe()
    assert befunde == [], "\n".join(befunde)


def test_glasbruecke_und_raststaette_sind_gelistet():
    assert set(fahrbahn.FAHRBAHN) >= {"weg-ironwood-silicon-glasbruecke", "weg-ironwood-silicon-raststaette"}
