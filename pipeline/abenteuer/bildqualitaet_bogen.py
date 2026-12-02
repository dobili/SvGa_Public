"""Vergleichsbögen der Bildqualität: Gemini-Bild neben einem LimeZu-Bild gleicher Art (2.12.2026).

Warum: Zahlen sagen, wo ein Bild aus der Reihe fällt; ob es wirklich stört (Perspektive, Stil,
Detail), sieht man nur am Bild. Jede Zeile zeigt links das Gemini-Bild, daneben ein LimeZu-Bild
derselben Katalogart in ähnlicher Größe, beide in Spielgröße und vierfach, auf Rasengrün und auf
Mittelgrau. Unter dem Namen stehen die Messwerte, die über der LimeZu-Grenze liegen.

Die Bögen enthalten Paketbilder und bleiben lokal (``buch/arbeit/`` oder ein Ordner außerhalb des
Repositorys), nie im öffentlichen Repository.
Aufruf über ``python -m pipeline.abenteuer.bildqualitaet --bogen ORDNER``.
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw

FAKTOR = 4  # Vergrößerung der Detailansicht
ABSTAND = 8  # Abstand zwischen den Feldern in Bogenpixeln
GRUND_GRAS, GRUND_GRAU = (104, 156, 72), (128, 128, 128)  # Spielrasen und neutraler Grund
TEXT = (20, 20, 20)
ZEILEN_JE_BOGEN = 8
TEXTHOEHE = 28  # Platz für Name und Befunde über jeder Zeile


def _auf_grund(bild: Image.Image, faktor: int, grund: tuple[int, int, int]) -> Image.Image:
    """Bild vergrößert (nächster Nachbar) auf einfarbigem Grund."""
    gross = bild.resize((bild.width * faktor, bild.height * faktor), Image.Resampling.NEAREST)
    feld = Image.new("RGBA", gross.size, grund + (255,))
    feld.alpha_composite(gross)
    return feld


def _felder(bild: Image.Image) -> list[Image.Image]:
    """Spielgröße auf Gras, vierfach auf Gras, vierfach auf Grau."""
    return [
        _auf_grund(bild, 1, GRUND_GRAS),
        _auf_grund(bild, FAKTOR, GRUND_GRAS),
        _auf_grund(bild, FAKTOR, GRUND_GRAU),
    ]


def zeile(
    name: str, befund: str, gemini: Image.Image, vergleich: Image.Image | None, vergleich_name: str
) -> Image.Image:
    """Eine Zeile: Gemini-Felder, dann Vergleichsfelder, darüber Name und Befund."""
    teile = _felder(gemini) + (
        [_auf_grund(vergleich, 1, GRUND_GRAS), _auf_grund(vergleich, FAKTOR, GRUND_GRAS)] if vergleich else []
    )
    breite = sum(t.width + ABSTAND for t in teile) + ABSTAND
    hoehe = max(t.height for t in teile) + TEXTHOEHE + ABSTAND
    bogen = Image.new("RGB", (max(breite, 900), hoehe), (235, 235, 230))
    zeichner = ImageDraw.Draw(bogen)
    zeichner.text((ABSTAND, 2), name, fill=TEXT)
    zeichner.text(
        (ABSTAND, 14), befund + (f"   | Vergleich: {vergleich_name}" if vergleich else ""), fill=TEXT
    )
    x = ABSTAND
    for teil in teile:
        bogen.paste(teil.convert("RGB"), (x, hoehe - ABSTAND - teil.height))
        x += teil.width + ABSTAND
    return bogen


def boegen_schreiben(zeilen: list[Image.Image], ordner: Path, vorsilbe: str) -> list[Path]:
    """Zeilen untereinander zu Bögen mit höchstens ZEILEN_JE_BOGEN Zeilen; Pfade der Bögen."""
    ordner.mkdir(parents=True, exist_ok=True)
    pfade = []
    for start in range(0, len(zeilen), ZEILEN_JE_BOGEN):
        teil = zeilen[start : start + ZEILEN_JE_BOGEN]
        bogen = Image.new("RGB", (max(z.width for z in teil), sum(z.height for z in teil)), (255, 255, 255))
        y = 0
        for z in teil:
            bogen.paste(z, (0, y))
            y += z.height
        pfad = ordner / f"{vorsilbe}_{start // ZEILEN_JE_BOGEN + 1:02d}.png"
        bogen.save(pfad)
        pfade.append(pfad)
    return pfade
