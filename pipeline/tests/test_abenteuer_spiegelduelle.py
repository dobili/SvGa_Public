"""Dauertest der spiegelbaren Stellungsduelle (pipeline/abenteuer/spiegelduelle.py).

Die Datei inhalte/abenteuer/spiegelduelle.json muss zur Rechnung passen; sonst spiegelte die App
ein Duell, dessen Text inzwischen eine Farbe nennt (oder ließe ein neutrales aus).
Abhilfe: ``python -m pipeline.abenteuer.spiegelduelle --schreiben``.
"""

from pipeline.abenteuer import spiegelduelle


def test_datei_passt_zur_rechnung():
    ja, _ = spiegelduelle.rechne()
    assert spiegelduelle.ZIEL.read_text(encoding="utf-8") == spiegelduelle.inhalt(ja)


def test_farbwort_und_feld():
    assert spiegelduelle.FARBWORT.search("Du hast Weiß.")
    assert spiegelduelle.ENGLISCH.search("the black king")
    assert not spiegelduelle.FARBWORT.search("Weißt du was?")
    assert not spiegelduelle.FARBWORT.search("Dann weiß keiner, was darunter ist.")
    assert spiegelduelle.FARBWORT.search("Hier ist der weiße König.")
    assert spiegelduelle.FARBWORT.search("Du spielst Schwarz.")
    assert spiegelduelle.FELD.search("Spiel Sf3!")
    assert not spiegelduelle.FELD.search("Basa1d")
