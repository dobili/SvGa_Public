"""Dauertest fein 1,5: Gemini-Teile des Katalogs in 1,5-facher Auflösung.

Warum: Entscheidung des Autors 10.12.2026 abends: Alle Gemini-Teile bekommen eine feine Fassung
(`quelle_fein`, `fein: 1.5`), damit sie neben den Figuren nicht grob wirken. `quelle` bleibt das
1×-Bild für Prüfungen, Editor und Vorschau; `breite` und `hoehe` bleiben Spielpixel.

Die Umstellung läuft in Teilschritten (Rohbild-Fälle, Grenzfälle, Schilder, Flutfassungen,
Neubestellungen nach der Entscheidung des Autors). Deshalb zählt der Test die Katalogeinträge mit
Gemini-Bild ohne feine Fassung und hält sie unter OBERGRENZE, die nur sinken darf (Ziel 0).
Handzeichnungen in der Gemini-Liste (Wert „von Hand gezeichnet“) zählen nicht.

Mit SVGA_PRIVAT prüft der zweite Test die Bildmaße: Die feine Fassung misst 1,5 × die Spielmaße,
bei ungeraden Maßen 1,5 × (Maß + 1), damit die Kanten Vielfache von 3 bleiben (Hinweis S4).
"""

from __future__ import annotations

import json
import os
from pathlib import Path

import pytest

from pipeline.abenteuer.moebelliste import lade_moebel

WURZEL = Path(__file__).resolve().parents[2]
GEMINI = WURZEL / "inhalte" / "abenteuer" / "katalog_korrekturen" / "gemini_bilder.json"
FEIN = 1.5
# Stand 10.12.2026 abends nach den Rohbild- und Grenzfällen den Westernfassaden und drei Flut-Kreolhäusern; darf nur sinken.
OBERGRENZE = 221


def gemini_bilder() -> set[str]:
    """Bildpfade der Gemini-Liste, die ein Werkzeug erzeugt (ohne Handzeichnungen)."""
    liste = json.loads(GEMINI.read_text(encoding="utf-8"))
    return {pfad for pfad, herkunft in liste.items() if herkunft != "von Hand gezeichnet"}


def ohne_feine_fassung() -> list[str]:
    """Katalogeinträge mit Gemini-Bild als `quelle` und ohne `fein`."""
    bilder = gemini_bilder()
    return sorted(n for n, e in lade_moebel().items() if e.get("quelle") in bilder and "fein" not in e)


def test_gemini_teile_mit_feiner_fassung():
    offen = ohne_feine_fassung()
    assert len(offen) <= OBERGRENZE, f"{len(offen)} Gemini-Teile ohne feine Fassung (Obergrenze {OBERGRENZE})"


def test_obergrenze_ist_knapp():
    # Sinkt die Zahl, wird die Obergrenze nachgezogen, damit kein Rückschritt unbemerkt bleibt.
    assert len(ohne_feine_fassung()) == OBERGRENZE


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="braucht das private Paket (SVGA_PRIVAT)")
def test_masse_der_feinen_fassung():
    from PIL import Image

    privat = Path(os.environ["SVGA_PRIVAT"])
    falsch = []
    for name, e in lade_moebel().items():
        if e.get("fein") != FEIN or "ausschnitt" in e:
            continue
        with Image.open(privat / e["quelle_fein"]) as bild:
            soll = {
                (round(b * FEIN), round(h * FEIN))
                for b in (e["breite"], e["breite"] + 1)
                for h in (e["hoehe"], e["hoehe"] + 1)
            }
            if (bild.width, bild.height) not in soll:
                falsch.append(f"{name}: {bild.width}×{bild.height} statt 1,5 × {e['breite']}×{e['hoehe']}")
    assert not falsch, "\n".join(falsch)
