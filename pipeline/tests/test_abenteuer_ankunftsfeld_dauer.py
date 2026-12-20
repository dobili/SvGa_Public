"""Dauertest feste Ankunftsfelder in allen Szenen und Fassungen (Auftrag des Hauptchats, 20.12.2026).

Warum: In Riverton lag das feste Ankunftsfeld (40,54) des Übergangs pavillonEingang in drei
Fassungen unter einem Absperrbock; ``python -m pipeline.abenteuer.uebergaenge`` meldete es seit dem
10.11.2026, aber kein Dauertest wurde rot. Die App-Regel (ankunft.ts, ``begehbar`` oder
``freiMitMitte``) hielt die Kachel für eine Standkachel; die strengere Kachelregel hier
(pipeline/abenteuer/ankunftsfeld.py: Wand, Wasser, Möbel mit Kollision, Figur, Auslöser) erkennt es.
Den App-Test dazu liefert app/src/abenteuer/oberwelt/ankunftsfeld.karten.test.ts.
Ausnahmen nur mit Grund in GEPRUEFT; Ziel „0 Befunde“.
"""

from pipeline.abenteuer.ankunftsfeld import ankunftsbefunde
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.uebergaenge import szenen

# Befundtext → Grund, warum er bleiben darf.
GEPRUEFT: dict[str, str] = {}


def test_feste_ankunftsfelder_ohne_befund():
    befunde = ankunftsbefunde(szenen(), lade_moebel())
    assert [b for b in befunde if b not in GEPRUEFT] == []
    assert [g for g in GEPRUEFT if g not in befunde] == []
