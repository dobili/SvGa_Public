"""Tests für die Aufbereitung beider Wikis (Wunsch des Autors 20.12.2026): Links ins Wiki statt
ins Leere, Startseite und Rezepte, große Seiten geteilt, Verlauf getrennt, Stand je Seite."""

from __future__ import annotations

import re
from pathlib import Path

from pipeline.wiki import Wikiseite, baue_seiten
from pipeline.wiki_aufbereiten import GITHUB, Karten, teile_seite, ziel_fuer
from pipeline.wiki_spiel import baue_spielseiten

WURZEL = Path(__file__).resolve().parents[2]
WIKILINK = re.compile(r"\]\(wiki:([^)#\s]+)(?:#[^)\s]*)?\)")


def _seite(quelle: str = "docs/A.md", inhalt: str = "") -> Wikiseite:
    return Wikiseite(pfad="projekt/a", bereich="projekt", titel="A", inhalt=inhalt, quelle=quelle)


def test_kein_toter_interner_link() -> None:
    """Dauertest: Jeder relative Link der Quellen führt auf eine Wikiseite oder nach GitHub."""
    for bauen in (baue_seiten, baue_spielseiten):
        tote: list[str] = []
        seiten = bauen(tote=tote)
        assert tote == [], tote[:10]
        pfade = {s.pfad for s in seiten}
        for seite in seiten:
            for ziel in WIKILINK.findall(seite.inhalt):
                assert ziel in pfade, (seite.pfad, ziel)


def test_startseite_rezepte_verlauf_und_stand() -> None:
    for bauen in (baue_seiten, baue_spielseiten):
        seiten = bauen()
        start = [s for s in seiten if s.bereich == "start"]
        assert [s.pfad for s in start] == ["start/hier-anfangen"]
        assert start[0].inhalt.count("](wiki:") >= 6
        assert "```mermaid" in start[0].inhalt
        rezepte = [s for s in seiten if s.bereich == "rezepte"]
        assert len(rezepte) >= 6
        for rezept in rezepte:
            for teil in ("## Ziel", "## Dateien", "## Schritte", "## Typische Fehler", "```"):
                assert teil in rezept.inhalt, (rezept.pfad, teil)
        assert any(s.bereich == "verlauf" for s in seiten)
        assert all(re.fullmatch(r"(\d{4}-\d{2}-\d{2})?", s.geaendert) for s in seiten)


def test_teilt_grosse_seite_an_zwei_rauten() -> None:
    lang = "x" * 20_000
    seite = _seite(inhalt=f"Vorwort\n## Erster Teil\n{lang}\n## Zweiter Teil\n{lang}")
    anker: dict[tuple[str, str], str] = {}
    teile = teile_seite(seite, anker)
    assert [t.pfad for t in teile] == ["projekt/a", "projekt/a/erster-teil", "projekt/a/zweiter-teil"]
    assert "(wiki:projekt/a/erster-teil)" in teile[0].inhalt
    assert teile[0].inhalt.startswith("Vorwort")
    assert anker[("docs/A.md", "zweiter-teil")] == "projekt/a/zweiter-teil"
    assert teile_seite(_seite(inhalt="kurz\n## Eins\nA\n## Zwei\nB"), {}) == [
        _seite(inhalt="kurz\n## Eins\nA\n## Zwei\nB")
    ]


def test_ziel_fuer_links() -> None:
    karten = Karten(
        dateien={"docs/A.md": "projekt/a", "docs/B.md": "projekt/b"},
        anker={("docs/B.md", "teil-zwei"): "projekt/b/teil-zwei"},
        ueberschriften={"docs/A.md": ["Größe ändern"]},
    )
    seite = _seite()
    assert ziel_fuer("B.md", seite, WURZEL, karten) == "wiki:projekt/b"
    assert ziel_fuer("B.md#teil-zwei", seite, WURZEL, karten) == "wiki:projekt/b/teil-zwei"
    assert ziel_fuer("#größe-ändern", seite, WURZEL, karten) == "wiki:projekt/a#groesse-aendern"
    assert ziel_fuer("../CLAUDE.md", seite, WURZEL, karten) == f"{GITHUB}/blob/main/CLAUDE.md"
    assert ziel_fuer("../buch/a1/kap1.tex", seite, WURZEL, karten) == ""
    assert ziel_fuer("gibt-es-nicht.md", seite, WURZEL, karten) is None
    assert ziel_fuer("https://example.org", seite, WURZEL, karten) == "https://example.org"
