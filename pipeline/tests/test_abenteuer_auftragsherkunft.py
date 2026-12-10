"""Dauertest: Jeder Questbeginn hat Herkunft und Ziel (pipeline/abenteuer/auftragsherkunft.py).

Warum: Befund des Autors 9.12.2026: Tagebuchaufgaben ohne erkennbaren Auftrag (Lockport, Brief zum
Kapitän). Ziel „0 Befunde“; bis die erzählerischen Behebungen da sind, gilt eine Obergrenze, die nur
sinken darf.
"""

from pipeline.abenteuer import auftragsherkunft as ah
from pipeline.abenteuer.naechsterschritt import Welt

OBERGRENZE = 1


def test_questbeginne_mit_herkunft():
    offen = ah.offen(ah.pruefe())
    assert len(offen) <= OBERGRENZE, "\n".join(str(b) for b in offen)


def test_gepruefte_gibt_es_noch():
    kennungen = {q["kennung"] for q in Welt().quests}
    assert not set(ah.GEPRUEFT) - kennungen


def test_lockport_herkunft_ist_imogens_dialog():
    befunde = {b.quest: b for b in ah.pruefe()}
    assert befunde["lockport.tafelSchleuse"].stufe == "ok"
    assert "lockport-aussen.tafel_schleuse" in befunde["lockport.tafelSchleuse"].herkunft
