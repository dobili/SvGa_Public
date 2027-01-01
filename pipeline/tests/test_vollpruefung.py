"""Auswahl der Stufen im Vollprüflauf (pipeline/vollpruefung.py): Tippfehler dürfen nie „grün“ ergeben."""

from pathlib import Path

import pytest

from pipeline import vollpruefung as v

ALLE = v.stufen(Path("/privat"), None, None)


def test_auswahl_nach_stufe_und_schritt():
    assert [s.name for s in v.ausschnitt(ALLE, "bau", "karten", [])] == ["bau", "rechnen", "karten"]
    (stufe,) = v.ausschnitt(ALLE, None, None, ["simulation-2"])
    assert [x.name for x in stufe.schritte] == ["simulation-2"]


@pytest.mark.parametrize(
    "wahl", [("gibtsnicht", None, []), (None, None, ["gibtsnicht"]), ("browser-a", None, ["ruff"])]
)
def test_unbekanntes_bricht_ab(wahl):
    with pytest.raises(SystemExit):
        v.ausschnitt(ALLE, *wahl)


def test_baut_vor_dem_browser_wenn_der_bau_fehlt(tmp_path, monkeypatch):
    gelaufen = []
    monkeypatch.setattr(v, "ZIEL", tmp_path)
    monkeypatch.setattr(v, "standkennung", lambda _: "a")
    monkeypatch.setattr(v, "laufe", lambda s, _: (gelaufen.append(s.name) or s.name != "bau", 0.0))
    lauf = v.Lauf(tmp_path, weiter=False)
    lauf.stufe(next(s for s in ALLE if s.name == "browser-a"))
    assert gelaufen == ["bau"]  # roter Bau: kein Browsertest auf einem alten Stand
    assert lauf.rot == ["bau", "browser-a"]
