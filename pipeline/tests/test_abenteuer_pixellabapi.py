"""Dauertest PixelLab-Werkzeug (pipeline/abenteuer/pixellabapi.py) ohne Netz.

Warum: Das Werkzeug gibt Generierungen des Abos aus. Kostenrechnung, Richtungsnamen und die Pflicht
zur Ansicht bei mitgegebenen Richtungen sollen stimmen, bevor eine Anfrage hinausgeht; der Schlüssel
kommt nie aus dem Code (Platzhalter, den der Proxy ersetzt).
"""

from pathlib import Path

import pytest

from pipeline.abenteuer import pixellabapi


def test_kosten_wie_anleitung():
    # Anleitung der Schnittstelle: 64×64 → 1, 128×128 → 2, 256×256 → 8, 160×160 → 4
    assert pixellabapi.kosten_drehen(64, 64) == 1
    assert pixellabapi.kosten_drehen(128, 128) == 2
    assert pixellabapi.kosten_drehen(160, 160) == 4
    assert pixellabapi.kosten_drehen(256, 256) == 8
    assert pixellabapi.kosten_drehen(16, 16) == 1


def test_weitere_richtungen_lesen():
    assert pixellabapi._weitere("east=a.png,north=b.png") == {"east": Path("a.png"), "north": Path("b.png")}
    assert pixellabapi._weitere(None) == {}


def test_ansicht_noetig_mit_weiteren(tmp_path):
    with pytest.raises(ValueError):
        pixellabapi.drehen(tmp_path / "x.png", "west", {"east": tmp_path / "y.png"}, None, None)
    with pytest.raises(ValueError):
        pixellabapi.drehen(tmp_path / "x.png", "links", {}, None, None)


def test_kein_schluessel_im_code():
    text = Path(pixellabapi.__file__).read_text()
    assert pixellabapi.PLATZHALTER_SCHLUESSEL == "vom-proxy-gesetzt"
    assert "Bearer {schluessel}" in text and "PIXELLAB_API_KEY" in text
