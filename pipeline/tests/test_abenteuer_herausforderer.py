"""Herausforderer (pipeline/abenteuer/herausforderer.py): Dauertest der Zuordnung der App-Bots.

Warum: Wunsch des Autors (1.12.2026, docs/spiel/33_Botbegegnungen.md): Jeder der 84 Bots der App
ist genau einmal einer Karte zugeordnet; jeder gesetzte Bot hat Profil, Begegnung, Figur, Name,
Szenenplatz in jeder Fassung, Ink-Knoten und Tagesablauf. Die Namensregeln gleichen denen der App
(app/src/abenteuer/regeln/herausforderer.ts).
"""

from pipeline.abenteuer import herausforderer as h


def test_herausforderer_ohne_befund():
    """Alle Bots zugeordnet, alle gesetzten vollständig."""
    befunde = h.pruefe()
    assert befunde == [], "\n".join(befunde[:40])


def test_alle_bots_der_app_gelesen():
    """80 Bots in zehn Gruppen und vier Spaß-Bots, mit Stil."""
    bots = h.bots_der_app()
    assert len(bots) == 84
    assert bots["tom"] == {"name": "Tom", "bild": "max", "stil": "angreifer"}
    assert bots["kiki"]["stil"] == "taktiker"
    assert h.gruppen()["tom"] == "1" and "kiki" not in h.gruppen()


def test_namen_wie_in_der_app():
    """Figur, Begegnung und Dialogdatei wie regeln/herausforderer.ts."""
    assert h.figur("frau-prof-reich") == "botFrauProfReich"
    assert h.begegnung("oma-erna") == "herausforderer.omaErna"
    assert h.dialogdatei("yusuf") == "herausforderer-3"
    assert h.knoten("oma-erna") == "bot_oma_erna"
    assert h.dialogdatei("bodo") == "herausforderer-spass"


def test_zusaetze_der_figur():
    """``wenn`` und daneben ``uhr: true`` sind erlaubt; ``uhr: false`` oder ``uhr`` allein nicht."""
    assert h._ohne_zusatz({"kennung": "a", "wenn": "x", "uhr": True}) == {"kennung": "a"}
    assert h._ohne_zusatz({"kennung": "a", "wenn": "x", "uhr": False}) == {"kennung": "a", "uhr": False}
    assert h._ohne_zusatz({"kennung": "a", "uhr": True}) == {"kennung": "a", "uhr": True}
