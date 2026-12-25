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


def test_liest_auch_die_texte_vor_und_nach_der_partie():
    """24.12.2026: Das Testteam sprach gespiegelt weiter vom „Bauern auf e4“ (texte, nicht Ink)."""
    b = {"erzaehlung": {"vorher": "erzaehlung.testteamWald.vorher", "verlauf": {"sieg": "x"}}}
    assert spiegelduelle._textschluessel(b["erzaehlung"]) == ["erzaehlung.testteamWald.vorher", "x"]
    assert "Benji" in spiegelduelle._erzaehlung(b, "de")
    assert spiegelduelle.FELD.search("Er schlägt deinen Bauern auf e4, du schlägst")
