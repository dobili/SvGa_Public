"""Dauertest Fahrzeugumriss (Befund des Autors 21.12.2026, Foto 6: Juno stand mitten im Bus).

Die App sperrt jeden Wagen mit dem deckenden Umriss seiner Blickrichtung (app/src/abenteuer/
oberwelt/fahrzeuggrundriss.ts, misseUmrisse: Rahmen 0 bis 7 der ersten Reihe, Deckkraft ab 40).
Fehlt in einer Richtung jeder deckende Pixel, fiele sie auf den groben Ersatz zurück. Geprüft: jeder
Bogen im privaten Paket (Pkw, Busse, Züge) hat in allen acht Richtungen einen Umriss, der in der
Zelle liegt und mindestens so breit wie der Körper des Helden ist. Nur mit SVGA_PRIVAT.
"""

import json
import os
from pathlib import Path

import pytest

SICHTBAR_AB = 40  # wie sitzumriss.ts, SICHTBAR_AB
RICHTUNGEN = 8
HELD_BREITE = 12  # heldkoerper.ts, KOERPER_BREITE (Spielpixel)


def _boegen() -> list[Path]:
    wurzel = Path(os.environ.get("SVGA_PRIVAT", "")) / "spiel" / "fahrzeuge"
    return sorted(p for p in wurzel.glob("*/*.json") if p.with_suffix(".png").exists())


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="Bögen nur im privaten Paket")
def test_jeder_bogen_hat_in_jeder_richtung_einen_umriss():
    from PIL import Image

    boegen = _boegen()
    assert boegen, "keine Fahrzeugbögen gefunden"
    fehlt = []
    for pfad in boegen:
        angabe = json.loads(pfad.read_text(encoding="utf-8"))
        zelle, dichte = angabe["zelle"], angabe.get("dichte") or 1
        bild = Image.open(pfad.with_suffix(".png")).convert("RGBA")
        for i in range(RICHTUNGEN):
            rahmen = bild.crop((i * zelle, 0, (i + 1) * zelle, zelle)).getchannel("A")
            kasten = rahmen.point(lambda a: 255 if a >= SICHTBAR_AB else 0).getbbox()
            breite = (kasten[2] - kasten[0]) / dichte if kasten else 0
            if not kasten or min(breite, (kasten[3] - kasten[1]) / dichte) < HELD_BREITE:
                fehlt.append(f"{pfad.parent.name}/{pfad.stem} Richtung {i}: {kasten}")
    assert fehlt == [], "\n".join(fehlt)
