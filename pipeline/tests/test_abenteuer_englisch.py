"""Englische Dialoge haben dieselbe Logik wie die deutschen (Dokument 17, Abschnitt 2, Regel 4).

Warum: Die englische Fassung (Erweiterung I, vom Autor abgenickt 5.12.2026) übersetzt nur Text.
Knoten, Variablen, Sprünge und Tags müssen gleich bleiben, sonst springt die englische Geschichte
anders als die deutsche, und die Gesamtsimulation (die das Deutsche spielt) prüft sie nicht mit.
Ändert jemand einen deutschen Dialog, meldet dieser Test die englische Datei, bis sie nachzieht.
Fehlt eine englische Datei, spielt das Spiel diesen Dialog deutsch (ladeDialog, gewollter
Rückfall); das meldet der Test nur in der Liste NOCH_DEUTSCH, die nur schrumpfen darf.

Verglichen werden je Datei: die Folge der Knoten und Stiche, der Sprünge (``-> ziel``), der
Variablen (``VAR``) und der Tags (``#name:wert``). Text, Kommentare und Rückgabetexte von
Funktionen dürfen abweichen.
"""

import re
from pathlib import Path

DIALOGE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "dialoge"

# Dialoge, die noch keine englische Fassung haben (seit 0.3.123 keine mehr; neue Dialoge kommen
# hier nur vorübergehend hinein, bis die Übersetzung steht).
NOCH_DEUTSCH: set[str] = set()

KNOTEN = re.compile(r"^\s*(={1,3})\s*(function\s+)?(\w+)")
SPRUNG = re.compile(r"->\s*([\w.]+)")
VARIABLE = re.compile(r"^\s*VAR\s+(\w+)")
TAG = re.compile(r"#\s*([\w-]+(?::[^#\s|}]*)?)")
KOMMENTAR = re.compile(r"//.*$")
# Die Mutter heißt im Englischen „Mom“ (Hauptchat, 24.12.2026); „Mama Bear“ ist ein Rufname am Funk.
MAMA = re.compile(r"\bMama\b(?! Bear)")


def gerippe(inhalt: str) -> list[str]:
    """Logik eines Dialogs als Liste. Beispiel: "=== a ===\\nHallo #sprecher:x\\n-> b" → […]."""
    teile: list[str] = []
    for zeile in inhalt.splitlines():
        zeile = KOMMENTAR.sub("", zeile)
        if treffer := KNOTEN.match(zeile):
            teile.append(f"knoten {treffer.group(3)}")
        if treffer := VARIABLE.match(zeile):
            teile.append(f"var {treffer.group(1)}")
        teile += [f"sprung {z}" for z in SPRUNG.findall(zeile)]
        teile += [f"tag {t}" for t in TAG.findall(zeile)]
    return teile


def test_englische_dialoge_haben_dieselbe_logik():
    abweichend = []
    for englisch in sorted((DIALOGE / "en").glob("*.ink")):
        deutsch = DIALOGE / "de" / englisch.name
        assert deutsch.exists(), f"{englisch.name}: keine deutsche Quelle"
        de = gerippe(deutsch.read_text(encoding="utf-8"))
        en = gerippe(englisch.read_text(encoding="utf-8"))
        if de != en:
            paare = enumerate(zip(de, en, strict=False))
            erste = next((i for i, (a, b) in paare if a != b), min(len(de), len(en)))
            abweichend.append(
                f"{englisch.name}: ab Element {erste}: de {de[erste : erste + 2]} en {en[erste : erste + 2]}"
            )
    assert abweichend == []


def test_nur_bekannte_dialoge_noch_deutsch():
    deutsch = {p.name for p in (DIALOGE / "de").glob("*.ink")}
    englisch = {p.name for p in (DIALOGE / "en").glob("*.ink")}
    assert deutsch - englisch <= NOCH_DEUTSCH, sorted(deutsch - englisch - NOCH_DEUTSCH)


def test_mutter_heisst_im_englischen_mom():
    """Warum: Beide Wörter standen gemischt in denselben Gesprächen (46-mal „Mama“ neben „Mom“)."""
    dateien = [*sorted((DIALOGE / "en").glob("*.ink")), DIALOGE.parent / "texte" / "en.json"]
    funde = [
        f"{datei.name}:{nummer}"
        for datei in dateien
        for nummer, zeile in enumerate(datei.read_text(encoding="utf-8").splitlines(), 1)
        if MAMA.search(KOMMENTAR.sub("", zeile))
    ]
    assert funde == []


def test_gerippe_erkennt_logik():
    """Die Muster greifen (sonst prüfte der Test nichts)."""
    probe = "=== start ===\nVAR x = 1\nHallo. #sprecher:ambrose\n* [Ja] -> weiter // Kommentar -> nicht\n"
    assert gerippe(probe) == ["knoten start", "var x", "tag sprecher:ambrose", "sprung weiter"]
