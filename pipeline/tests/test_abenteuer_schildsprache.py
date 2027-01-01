"""Dauertest der Schildsprache (pipeline/abenteuer/schildsprache.py, RO53.6): Namen englisch,
Hinweise deutsch, jede Aufschrift eingeordnet. Die Werkzeuge im privaten Paket prüft der zweite
Test nur, wenn das Paket da ist (SVGA_PRIVAT oder schach-abenteuer-inhalte neben dem Repository).
"""

import os
from pathlib import Path

import pytest

pytest.importorskip("PIL")  # schildbild.py zeichnet mit Pillow; in Actions ohne Pillow übersprungen

from pipeline.abenteuer import schildsprache as S  # noqa: E402

PRIVAT = Path(
    os.environ.get("SVGA_PRIVAT") or Path(__file__).resolve().parents[2].parent / "schach-abenteuer-inhalte"
)


def test_schildbild_ohne_befund():
    assert S.befunde(None) == []


@pytest.mark.skipif(not (PRIVAT / "werkzeuge").is_dir(), reason="privates Paket fehlt")
def test_werkzeuge_ohne_befund():
    assert S.befunde(PRIVAT) == []


def test_aufschrift_erkennen():
    assert S.ist_aufschrift("STORE")
    assert not S.ist_aufschrift("15.20.08")
    assert not S.ist_aufschrift("PD")
    assert not S.ist_aufschrift("DRHRD")
    assert not S.ist_aufschrift("FFFEMM......")


def test_deutscher_name_ist_befund(monkeypatch):
    monkeypatch.setattr(S, "NAMEN", S.NAMEN | {"WASCHSALON"})
    monkeypatch.setattr(
        S, "aufschriften", lambda privat: {"WASCHSALON": {"probe.py"}, "GESPERRT": {"probe.py"}}
    )
    assert S.befunde(None) == ["„WASCHSALON“ (probe.py) ist ein Name, aber deutsch"]


def test_neue_aufschrift_ist_befund(monkeypatch):
    monkeypatch.setattr(S, "aufschriften", lambda privat: {"NEUER LADEN": {"probe.py"}})
    assert "nicht eingeordnet" in S.befunde(None)[0]


def test_sprachbild_passt_zum_grundbild() -> None:
    """Katalogfeld sprachbild: Die Fassung gibt es, sie ist gleich groß und trägt selbst keine weitere."""
    from pipeline.abenteuer.moebelliste import lade_moebel

    moebel = lade_moebel()
    paare = [(n, b) for n, v in moebel.items() for b in v.get("sprachbild", {}).values()]
    assert ("mf13PlakatZaehlen", "mf13PlakatZaehlenEn") in paare
    for name, bild in paare:
        grund, fassung = moebel[name], moebel[bild]
        assert (grund["breite"], grund["hoehe"]) == (fassung["breite"], fassung["hoehe"]), bild
        assert "sprachbild" not in fassung, bild
