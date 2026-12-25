"""Tests für pipeline/abenteuer/stuhlblick.py (Befund des Autors, Spieltest 9.12.2026, Sammlung
Nr. 7: Stühle im Clubraum der Kantine Ironwood mit der Lehne auf derselben Seite). Kleine Kunstbilder
für die Lehnenmessung, dazu der Dauertest „0 Befunde“ ohne private Bilder (lehnen.json)."""

from pipeline.abenteuer import stuhlblick
from pipeline.abenteuer.stuhlblick import ansichtsbefunde, katalogbefunde, lehnenseite


def _stuhl(lehne_rechts: bool) -> list[list[bool]]:
    """Kunststuhl 9 × 12: Sitz ab Zeile 6, Lehne (eine Spalte) ab Zeile 0 auf einer Seite."""
    lehne = 8 if lehne_rechts else 0
    return [[x == lehne or y >= 6 for x in range(9)] for y in range(12)]


def test_lehne_rechts_heisst_blick_links():
    assert lehnenseite(_stuhl(True)) == "rechts"
    assert lehnenseite(_stuhl(False)) == "links"


def test_vorderansicht_hat_keine_seite():
    flach = [[y >= 2 for _ in range(9)] for y in range(12)]
    assert lehnenseite(flach) is None


def test_katalogblick_gegen_lehne():
    lehnen = {"wzStuhlRechts": ["generic_125.png", "rechts"]}
    falsch = {"wzStuhlRechts": {"quelle": "generic_125.png", "blick": "rechts"}}
    richtig = {"wzStuhlRechts": {"quelle": "generic_125.png", "blick": "links"}}
    neu = {"wzStuhlRechts": {"quelle": "kitchen_282.png", "blick": "rechts"}}
    assert [b.split()[0] for b in katalogbefunde(falsch, lehnen)] == ["katalog"]
    assert katalogbefunde(richtig, lehnen) == []
    assert [b.split()[0] for b in katalogbefunde(neu, lehnen)] == ["neu_messen"]


def test_rueckansicht_muss_von_hinten_gezeichnet_sein():
    """Akademie Silicon Bay (25.12.2026): Blick „oben“ im Katalog, das Bild zeigt den Stuhl von vorn."""
    katalog = {"stuhl": {"quelle": "a.png", "blick": "oben"}}
    vorn, hinten, alt = (
        {"stuhl": ["a.png", "vorn"]},
        {"stuhl": ["a.png", "hinten"]},
        {"stuhl": ["b.png", "hinten"]},
    )
    arten = [
        [b.split()[0] for b in ansichtsbefunde(katalog, a, {}, {"stuhl"})] for a in (vorn, hinten, alt, {})
    ]
    assert arten == [["ansicht"], [], ["neu_ansehen"], ["ansicht_fehlt"]]


def test_stuhlblick_ohne_befund():
    befunde = stuhlblick.pruefe()
    assert befunde == [], "\n".join(befunde)
