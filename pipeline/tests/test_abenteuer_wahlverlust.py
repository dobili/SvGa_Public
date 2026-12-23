"""Dauertest gegen verlorene Antworten (``pipeline/abenteuer/wahlverlust.py``).

Warum: Die Kahnfahrt von Ironwood nach Lockport stand nie zur Wahl (23.12.2026), weil hinter dem Block mit
den Antworten sofort ``-> END`` kam.
"""

from pipeline.abenteuer.wahlverlust import pruefe, verluste

BLOCK = "{a:\n    * [Ja]\n        -> END\n- else:\n    Nein.\n}\n"


def test_keine_antwort_geht_verloren():
    assert pruefe() == [], "-> END in den anderen Zweig ziehen"


def test_ende_hinter_dem_block_ist_ein_befund():
    assert verluste(BLOCK + "-> END\n") == [(6, "-> END")]
    assert verluste("{b:\n    " + BLOCK.replace("\n", "\n    ") + "\n}\nText\n") == [(9, "Text")]


def test_was_auf_die_wahl_wartet_ist_in_ordnung():
    for danach in ("* [Weiter]", "- Danach.", "-> DONE", "=== knoten ===", "// nur ein Kommentar"):
        assert verluste(BLOCK + danach + "\n") == []
