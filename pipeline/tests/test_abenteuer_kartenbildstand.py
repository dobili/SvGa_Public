"""Tests des Vergleichs „Kartenbild passt zur Karte“ (pipeline/abenteuer/kartenbildstand.py)."""

import pytest

pytest.importorskip("PIL.Image")  # in Actions fehlt Pillow

from PIL import Image  # noqa: E402

from pipeline.abenteuer.kartenbildstand import KARTEN, abweichung, befunde, spiegle  # noqa: E402


def _bild(pfad, farbe=(10, 20, 30), punkte=(), groesse=(8, 6)):
    pfad.parent.mkdir(parents=True, exist_ok=True)
    bild = Image.new("RGB", groesse, farbe)
    for punkt in punkte:
        bild.putpixel(punkt, (11, 20, 30))
    bild.save(pfad)
    return pfad


def test_ein_kaum_sichtbarer_unterschied_zaehlt(tmp_path):
    alt, neu = _bild(tmp_path / "a.png"), _bild(tmp_path / "b.png", punkte=[(2, 1), (4, 3)])
    assert abweichung(alt, neu) == (2, 4.17, (2, 1, 5, 4))
    assert abweichung(alt, alt) is None
    assert "Größe" in abweichung(alt, _bild(tmp_path / "c.png", groesse=(8, 7)))


def test_befunde_nennen_fehlende_und_verwaiste_bilder(tmp_path):
    paket, neu = tmp_path / "paket", tmp_path / "neu"
    _bild(paket / "gleich.png"), _bild(neu / "gleich.png")
    _bild(paket / "alt.png"), _bild(neu / "alt.png", punkte=[(0, 0)])
    _bild(paket / "verwaist.png"), _bild(neu / "frisch.png")
    texte = befunde(paket, neu)
    assert [t.split(":")[0] for t in texte] == ["frisch.png", "verwaist.png", "alt.png"]
    assert not any("verwaist" in t for t in befunde(paket, neu, vollstaendig=False))


def test_spiegel_schreibt_nie_ins_paket(tmp_path):
    """Der Zeichner speichert in ``grafik/karten``: Dort darf kein Verweis ins private Paket liegen."""
    privat = tmp_path / "privat"
    _bild(privat / KARTEN / "karte.png")
    _bild(privat / "spiel/grafik/stil.png")
    _bild(privat / "spiel/moebel/tisch.png")
    ziel = spiegle(privat, tmp_path / "ziel")
    assert not (ziel / KARTEN).is_symlink() and not (ziel / "spiel/grafik").is_symlink()
    assert list((ziel / KARTEN).iterdir()) == []
    assert (ziel / "spiel/moebel/tisch.png").exists() and (ziel / "spiel/grafik/stil.png").exists()
