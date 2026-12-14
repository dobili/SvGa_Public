"""Dauertest: jeder Gegner hat ein eigenes Porträt oder eine Figur (pipeline/abenteuer/gegnerportraet.py,
Befund des Autors 12.12.2026). Braucht das private Paket (SVGA_PRIVAT)."""

import os
from pathlib import Path

import pytest

from pipeline.abenteuer.gegnerportraet import WARTET_AUF_BILD, befunde, bildnamen, kebab

PRIVAT = Path(os.environ.get("SVGA_PRIVAT", ""))
MIT_PAKET = pytest.mark.skipif(not (PRIVAT / "spiel" / "portraets").is_dir(), reason="ohne privates Paket")


def test_kebab_wie_die_app():
    assert kebab("coachDelgado") == "coach-delgado"
    assert kebab("hale1858") == "hale1858"


@MIT_PAKET
def test_alle_gegner_mit_bild():
    assert befunde(PRIVAT) == []


@MIT_PAKET
def test_wartende_liste_schrumpft_nur():
    """Was S3 geliefert hat, muss aus WARTET_AUF_BILD heraus (sonst prüft niemand den Namen)."""
    assert WARTET_AUF_BILD & bildnamen(PRIVAT) == set()
