"""Vorschau des Rücklaufs im Karteneditor: die Karte mit der Form der Objekte, geänderte rot umrandet.

Warum ausgelagert (29.11.2026): editorrueck.py bleibt unter 400 Zeilen, seit der Rücklauf auch die
Zeichentiefe (editortiefe.py) schreibt. Aufruf aus ``editorrueck.main`` mit ``--privat``.
"""

from pathlib import Path
from typing import TYPE_CHECKING

if TYPE_CHECKING:  # Pillow nur für die Vorschau
    from PIL.Image import Image as Bild


def vorschau(szene: dict, privat: Path, markiert: set[int]) -> "Bild":
    """Vorschau wie kartenbild.py, aber mit der Form der Objekte (Drehung, Maßstab, Spiegeln);
    geänderte Objekte rot umrandet. Braucht Pillow und das private Repository."""
    from PIL import Image, ImageDraw

    from pipeline.abenteuer.kartenbau import platziere
    from pipeline.abenteuer.kartenbild import moebelbild, zeichne
    from pipeline.abenteuer.moebelliste import lade_moebel
    from pipeline.abenteuer.objektform import formbild, mit_deckkraft

    grund = zeichne(szene, privat)[0].copy()
    moebel = lade_moebel()
    gesetzt, _ = platziere(szene, moebel)
    for s in sorted(gesetzt, key=lambda s: s["tiefe"]):
        bild = mit_deckkraft(formbild(moebelbild(privat, moebel[s["name"]]), s), s)
        grund.alpha_composite(bild, (max(0, s["x"]), max(0, s["y"])))
    zeichner = ImageDraw.Draw(grund)
    # Kennung wie im Kartenbau (id oder „möbel@index“) → Index des Objekts in der Szene.
    nummern = {o.get("id", f"{o['moebel']}@{j}"): j for j, o in enumerate(szene.get("objekte", []))}
    for s in gesetzt:
        if nummern.get(s["id"]) in markiert:
            zeichner.rectangle(
                (s["x"], s["y"], s["x"] + s["breite"] - 1, s["y"] + s["hoehe"] - 1), outline="red"
            )
    return grund.resize((grund.width * 2, grund.height * 2), Image.NEAREST)


def geaenderte_objekte(eintrag: dict) -> set[int]:
    """Indizes der Objekte im Nachher, die neu sind oder sich geändert haben."""
    alt, neu = eintrag["vorher"].get("objekte", []), eintrag["nachher"].get("objekte", [])
    zuordnung = eintrag.get("zuordnung") or [None] * len(neu)
    return {j for j, i in enumerate(zuordnung) if i is None or alt[i] != neu[j]}
