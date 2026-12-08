"""Dauertest „Knie an der Sitzkante“: Wer zum Betrachter sitzt, sitzt vorn auf der Sitzfläche.

Warum (Befund des Autors, 8.12.2026 abends): Fast jede sitzende Figur saß zu weit hinten, auf den
hellen Holzhockern im Turnier standen Unterschenkel und Schuhe auf dem Hocker; es sah aus, als säße
sie auf der Lehne. Seine Regel: Das Knie liegt an der vorderen Sitzkante, die Unterschenkel hängen
davor. Die Kante steht je Sitzmöbel im Katalog (`sitzkante`, Anteil der sichtbaren Höhe), das Knie
liegt KNIE_UEBER_FUSS Kartenpixel über den Füßen (sitzplatz.py, App oberwelt/sitzkante.ts).
Geprüft: alle Figuren und Statisten der Szenen mit ``sitzt: unten`` auf einem Sitzmöbel bis zwei
Kacheln Höhe. Ersetzt die Prüfung vom 30.11.2026 (ein Drittel des Hockers frei unter den Füßen), die
genau das Sitzen auf der Lehne erzwang.
"""

from pathlib import Path

from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.deckrahmen import rahmen_von
from pipeline.abenteuer.kartenbau import K, lade, platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.objektform import hat_form
from pipeline.abenteuer.sitzplatz import (
    FUSS_UNTER_MOEBEL,
    KNIE_UEBER_FUSS,
    finde_sitz,
    fusslinie_vorn,
    ist_sitzmoebel,
    sitzlage,
)

SZENEN = Path(__file__).parents[2] / "inhalte/abenteuer/szenen"
# So weit darf das Knie über der Kante liegen, wenn die Füße am Boden vor dem Möbel anstoßen.
KNIE_SPIELRAUM = 4


def _sitze(gesetzt: list[dict], katalog: dict, rahmen: dict) -> list[dict]:
    """Sitzmöbel wie sitzplatz.sitzmoebel, der sichtbare Teil aus den Bildrändern (ungeformt)."""
    sitze = []
    for s in gesetzt:
        angabe = katalog.get(s["name"], {})
        if not ist_sitzmoebel(s["name"], angabe.get("art")) or hat_form(s):
            continue
        x0, y0, x1, y1 = rahmen_von(s["name"], s, rahmen)
        sichtbar = (s["x"] + x0, s["y"] + y0, x1 - x0, y1 - y0)
        mehr = {k: angabe[k] for k in ("blick", "sitzkante") if k in angabe}
        sitze.append({**s, "sichtbar": sichtbar, **mehr})
    return sitze


def _sitzende(szene: dict) -> list[tuple[str, tuple[int, int]]]:
    """Name und Feld aller nach vorn Sitzenden (Figuren und Statisten)."""
    figuren = [(f["name"], tuple(f["feld"])) for f in szene.get("figuren", []) if f.get("sitzt") == "unten"]
    statisten = [
        (b["name"], tuple(b["feld"]))
        for b in szene.get("belebung", [])
        if b.get("eigenschaften", {}).get("sitzt") == "unten"
    ]
    return figuren + statisten


def test_fusslinie_vorn() -> None:
    """Holzhocker sichtbar 100 bis 110, Kante bei der Hälfte: Knie 105, Füße 110."""
    assert fusslinie_vorn(100, 10, 0.5) == 100 + 5 + KNIE_UEBER_FUSS
    # Tiefe Kante (Wartebank): Die Füße bleiben höchstens FUSS_UNTER_MOEBEL unter dem Möbel.
    assert fusslinie_vorn(100, 25, 0.88) == 125 + FUSS_UNTER_MOEBEL


def test_knie_an_der_sitzkante() -> None:
    katalog, rahmen, funde = lade_moebel(), lade_rahmen(), []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = lade(pfad)
        sitzende = _sitzende(szene)
        if not sitzende:
            continue
        sitze = _sitze(platziere(szene, katalog)[0], katalog, rahmen)
        for name, feld in sitzende:
            sitz = finde_sitz(sitze, feld)
            if sitz is None or sitz["hoehe"] > 2 * K:
                continue
            if "sitzkante" not in sitz:
                funde.append(f"{pfad.name}: {sitz['name']} ohne Katalogangabe sitzkante ({name})")
                continue
            knie = (feld[1] + 1) * K + sitzlage(sitz, feld, "unten")[1] - KNIE_UEBER_FUSS
            _, sy, _, sh = sitz["sichtbar"]
            kante = sy + round(sh * sitz["sitzkante"])
            if not kante - KNIE_SPIELRAUM <= knie <= kante + 1:
                funde.append(f"{pfad.name}: {name} auf {sitz['name']}: Knie {knie}, Sitzkante {kante}")
    assert funde == []


def test_stationen_mit_sitzkante() -> None:
    """Auch Sitzstationen der Tagesabläufe und aus Ink (stationslage.py) mit Blick zum Betrachter
    stehen auf Möbeln mit Katalogangabe ``sitzkante`` (sonst gilt nur die Vorgabe 0,7)."""
    from pipeline.abenteuer.stationslage import karten_und_stationen

    karten, stationen = karten_und_stationen()
    ohne = set()
    for st in stationen:
        if st.haltung != "sitzt":
            continue
        for karte in karten.get(st.karte, []):
            if st.fassung and karte.fassung != st.fassung:
                continue
            sitz = finde_sitz(karte.sitze, st.feld)
            vorn = sitz is not None and (st.richtung or sitz.get("blick") or "unten") == "unten"
            if vorn and sitz["hoehe"] <= 2 * K and "sitzkante" not in sitz:
                ohne.add(sitz["name"])
    assert sorted(ohne) == []
