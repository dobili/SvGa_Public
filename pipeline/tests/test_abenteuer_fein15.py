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

Farbe (Befund des Autors 11.12.2026: „Häufig sind die Farben bei der 1,5-Fassung viel blasser, weniger
knallig, passt nicht zu unserem Stil“): Mit SVGA_PRIVAT weichen mittlere HSV-Sättigung und -Helligkeit
der deckenden Pixel jeder feinen Fassung (alle `quelle_fein`, auch fein 2) höchstens FARBE_TOLERANZ
von der Spielfassung ab (privat werkzeuge/fein15_farben.py gleicht an). Ausreißer höchstens
FARBE_OBERGRENZE, sinkt nur; Ausnahmen mit Grund in FARBE_AUSNAHMEN.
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
# Stand 11.12.2026 nach der Wahl des Autors in Mappe 2 (ohne WAHL_ALT); sinkt nur.
# Scheinwerfer und Serverschrank sind 1×, weil sie auch angeglichen blasser blieben.
OBERGRENZE = 81
# Wahl des Autors 11.12.2026 (Mappe 2): diese Teile bleiben 1× (Bildname ohne Endung).
WAHL_ALT = {
    "acker_11x18",
    "acker_gemini",
    "altstadt_gelato",
    "by9HuetteKrebs",
    "faehrhaus_see",
    "fahrkartenschalter_fenster",
    "fassade_schmiede",
    "felsbogen_rot",
    "gluecksrad_bude",
    "kantine_breit",
    "kasse_apfelstand",
    "luke_zu",
    "motel_lodge",
    "pd18MusikhausRuine",
    "rampe_bergstrasse",
    "schleusentor_offen_breit",
    "schleusentor_zu_breit",
    "wohnhaus_giebel_gruen",
}
WAHL_GRUND = "Wahl des Autors 11.12."
FARBE_TOLERANZ = 0.03
FARBE_OBERGRENZE = 0
# Feine Fassungen, deren Mittelwerte aus Formgründen abweichen (Sichtprüfung 11.12.2026):
DUENN = "dünner Rahmen statt schwarzer 1×-Kontur: heller, nicht blasser"
FARBE_AUSNAHMEN = {
    "spiel/eigene/fahrrad_juno_fein.png": DUENN,
    "spiel/eigene/fahrrad_kopfueber_fein.png": DUENN,
    "spiel/eigene/fahrrad_steht_fein.png": DUENN,
    "spiel/eigene/lieferrad_fein.png": DUENN,
    "spiel/eigene/heizluefter_keller_fein.png": "glühende Heizspirale; angeglichen würde sie grau",
}


def gemini_bilder() -> set[str]:
    """Bildpfade der Gemini-Liste, die ein Werkzeug erzeugt (ohne Handzeichnungen)."""
    liste = json.loads(GEMINI.read_text(encoding="utf-8"))
    return {pfad for pfad, herkunft in liste.items() if herkunft != "von Hand gezeichnet"}


def ohne_feine_fassung() -> list[str]:
    """Katalogeinträge mit Gemini-Bild als `quelle` und ohne `fein`."""
    bilder = gemini_bilder()
    return sorted(
        n
        for n, e in lade_moebel().items()
        if e.get("quelle") in bilder and "fein" not in e and Path(e["quelle"]).stem not in WAHL_ALT
    )


def test_gemini_teile_mit_feiner_fassung():
    offen = ohne_feine_fassung()
    assert len(offen) <= OBERGRENZE, f"{len(offen)} Gemini-Teile ohne feine Fassung (Obergrenze {OBERGRENZE})"


def test_wahl_alt_bleibt_einfach():
    # WAHL_GRUND: diese Teile behalten nur ihr 1×-Bild.
    fein = sorted(n for n, e in lade_moebel().items() if "fein" in e and Path(e["quelle"]).stem in WAHL_ALT)
    assert not fein, f"{WAHL_GRUND}: ohne feine Fassung, aber {fein}"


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


def _sat_hell(bild) -> tuple[float, float]:
    """Mittlere HSV-Sättigung und -Helligkeit der deckenden Pixel (0 bis 1)."""
    import numpy as np

    feld = np.array(bild.convert("RGBA"))
    hsv = np.array(bild.convert("RGB").convert("HSV")).astype(float) / 255
    deckt = feld[..., 3] > 0
    return float(hsv[..., 1][deckt].mean()), float(hsv[..., 2][deckt].mean())


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="braucht das private Paket (SVGA_PRIVAT)")
def test_farben_wie_spielfassung():
    from PIL import Image

    privat = Path(os.environ["SVGA_PRIVAT"])
    paare = {(e["quelle"], e["quelle_fein"]) for e in lade_moebel().values() if e.get("quelle_fein")}
    abweichend = []
    for quelle, fein in sorted(paare):
        if fein in FARBE_AUSNAHMEN:
            continue
        with Image.open(privat / quelle) as heute, Image.open(privat / fein) as neu:
            (s1, v1), (s2, v2) = _sat_hell(heute), _sat_hell(neu)
        if abs(s2 - s1) > FARBE_TOLERANZ or abs(v2 - v1) > FARBE_TOLERANZ:
            abweichend.append(f"{fein}: Sättigung {s2 - s1:+.3f}, Helligkeit {v2 - v1:+.3f}")
    assert len(abweichend) <= FARBE_OBERGRENZE, "\n".join(abweichend)
