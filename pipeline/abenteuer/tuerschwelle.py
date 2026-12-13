"""Türschwelle (Befund des Autors, 6.12.2026): Vor einer Haustür bleibt der Held mit den Füßen auf der
Schwelle stehen, nicht in der Tür.

Warum: Am braunen Schuppen in Cedar Creek (cc27SchuppenBraun, 48 × 72) stand der Held beim Lauf in die
Tür schon mit den Füßen im Haus. Ursache: Die feine Maske eines Bildes, dessen Höhe kein Vielfaches
einer Kachel ist, endete nach den ganzen Kacheln (Pixel 64); die untersten 8 Pixel der Wand mit der
Tür sperrten nicht. Seit 6.12.2026 zählt die angefangene Kachel unten mit (konturkollision.feine_maske,
feinmasken.py, objektform.geformt). Dieser Dauertest fängt jede Tür, vor der der Held zu weit kommt.

Regel (Blick von oben-vorn, Fußkörper wie oberwelt/heldkoerper.ts: 12 × 4 Pixel, unten auf der
Fußlinie): Der Held kommt von unten an eine Sperre, bis sein Fußstreifen ihre Unterkante berührt; seine
Füße stehen dann 4 Pixel darunter. Seit der Kollisionsprüfung vom 13.12.2026 (Foto 1 des Autors: Held
in der Bogentür der Schule, Füße über der Sockelkante) schneidet der Zugang einer Tür (bauteilregeln,
bauteilkanten.zugaenge) die Fassade nicht mehr auf. Also steht der ganze Fußstreifen vor jeder Tür
unter ihrer Unterkante, die Füße mindestens STREIFEN_HOEHE Pixel darunter. Ein Befund ist eine Tür,
unter der die Füße mehr als TOLERANZ Pixel höher kommen: „Held steht in der Tür“.

Eingaben: alle Gebäude (Katalogart ``gebaeude`` oder ``haus``) auf Außenkarten, wie sie in der Szene
liegen (``objektform.geformt``: Maßstab, Spiegeln); Tür aus den Bauteilen (``tuer``,
katalog_korrekturen/bauteile.json), sonst aus tuermasse.json. Türen im Obergeschoss zählen nicht
(unter ihnen sperrt der Körper, die Füße bleiben ohnehin unter ihr).

Aufruf: ``python -m pipeline.abenteuer.tuerschwelle [--alle]`` (Befunde je Gebäude, ``--alle`` auch
die Orte). Dazu ``tuer_am_wasser``: Vor keiner Haustür liegt Wasser, außer am Bootsschuppen
(Katalogfeld ``zum_wasser``). Dauertest: pipeline/tests/test_abenteuer_tuerschwelle.py, „0 Befunde“;
Ausnahmen mit Grund in AUSNAHMEN.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from pipeline.abenteuer.kollisionfein import ZP, Z, maskenzellen
from pipeline.abenteuer.objektform import geformt
from pipeline.abenteuer.tuergroesse import GEBAEUDE, tuer_von

HAUPT = Path(__file__).resolve().parents[2]
INHALTE = HAUPT / "inhalte" / "abenteuer"
# Fußstreifen des Helden in Zellen (12 Pixel breit = 3 Zellen, 4 Pixel hoch = 1 Zelle)
STREIFEN_ZELLEN = 3
# so viele Pixel dürfen die Füße über die Unterkante der Tür kommen: weniger als eine Zelle, die
# Rundung skalierter Masken (Maßstab 1,25: Tür bis 115, Zelle bis 112)
TOLERANZ = 3
# Höhe des Fußstreifens in Pixeln (eine Zelle): So weit unter der Türunterkante enden die Füße.
STREIFEN_HOEHE = ZP
# Wasser im Raster der Szene
WASSER = "~"
# Katalogname → Grund, warum der Held hier in die Tür treten darf
AUSNAHMEN: dict[str, str] = {
    "pd7Villa2": "Tür auf der Veranda: Der Türrahmen der Bauteile schließt die Schwelle mit der Matte ein "
    "(bis Pixel 172), die Wand endet bei 168; die Füße stehen auf der Matte vor der Tür (Ansicht 6.12.2026)",
    "ld14BlockhuetteGruen": "Bild 80 × 93, Katalog 80 × 80 (bauteile.json, geprüft 28.11.2026): Die Tür "
    "reicht bis Pixel 84 unter die Maske; die Füße enden an der Maskenunterkante 80, also schon 4 px "
    "unter der Wand der Hütte, die strenge Regel (13.12.2026) kann dort keine Zelle mehr sperren",
}

Tuer = tuple[int, int, int, int]


def tueren(name: str, angabe: dict, bauteile: dict) -> list[Tuer]:
    """Die Türen eines Gebäudebilds in Bildpixeln [x0, y0, x1, y1): aus den Bauteilen, sonst gemessen.

    Beispiel: cc27SchuppenBraun → [(16, 40, 32, 72)] (Bauteil „tuer“, Doppeltür).
    """
    teile = bauteile.get(name, {}).get("bauteile", [])
    aus = [tuple(t["rahmen"]) for t in teile if t.get("typ") == "tuer" and len(t.get("rahmen", [])) == 4]
    if aus:
        return aus
    gemessen = tuer_von(angabe)
    return [gemessen] if gemessen else []


def reichweite(zellen: set[tuple[int, int]], tuer: Tuer) -> int | None:
    """Wie weit die Füße des Helden von unten an die Tür heranreichen: kleinste Fußlinie in Pixeln
    über alle Lagen des Fußstreifens, die ganz in der Türbreite liegen, oder None, wenn unter der Tür
    nichts sperrt (die Tür steht frei, etwa eine Tür ohne Haus dahinter).

    Beispiel: Spalten der Tür bis Zellreihe 15 gesperrt (Pixel 64), Tür bis 72 → 68: Füße 4 Pixel im Haus.
    """
    x0, _, x1, y1 = tuer
    spalten = range(-(-x0 // ZP), x1 // ZP)
    tiefste: list[int] = []
    for links in range(spalten.start, spalten.stop - STREIFEN_ZELLEN + 1):
        unten = None
        for x in range(links, links + STREIFEN_ZELLEN):
            gesperrt = [y for (cx, y) in zellen if cx == x and y * ZP < y1 + ZP]
            if gesperrt:
                unten = max(unten or 0, (max(gesperrt) + 1) * ZP)
        if unten is not None:
            tiefste.append(unten + ZP)  # Fußstreifen (eine Zelle) unter der Sperre: Fußlinie
    return min(tiefste) if tiefste else None


def befunde_eintrag(name: str, angabe: dict, eintrag: dict, bauteile: dict) -> list[str]:
    """Befunde eines gesetzten Gebäudes: Türen, vor denen die Füße zu weit ins Haus kommen."""
    form = geformt(angabe, eintrag) or angabe
    if not form.get("kollision", angabe.get("kollision")) or eintrag.get("kollision") is False:
        return []
    massstab = float(eintrag.get("massstab", 1))
    zellen = maskenzellen(form)
    aus = []
    for t in tueren(name, angabe, bauteile):
        x0, y0, x1, y1 = (round(w * massstab) for w in t)
        if eintrag.get("spiegeln"):
            x0, x1 = form["breite"] - x1, form["breite"] - x0
        fuss = reichweite(zellen, (x0, y0, x1, y1))
        # skaliert: eine skalierte Zelle Rundung dazu (skalierte_feine_maske sperrt ab halber Deckung)
        erlaubt = TOLERANZ if massstab == 1 else ZP * massstab + 1
        soll = y1 + STREIFEN_HOEHE  # Fußstreifen ganz unter der Tür (13.12.2026)
        if fuss is not None and soll - fuss > erlaubt and y1 - fuss <= y1 - y0:
            tief = f"Unterkante der Tür {y1} ({soll - fuss} Pixel zu weit oben)"
            aus.append(f"Tür {t}: Füße kommen bis Pixel {fuss}, {tief}")
    return aus


def pruefe(alle: bool = False) -> list[str]:
    """Alle Befunde über die Außenszenen (je Gebäude und Maßstab einmal, mit ``alle`` je Ort)."""
    from pipeline.abenteuer.bauteilregeln import lade_bauteile
    from pipeline.abenteuer.moebelliste import lade_moebel

    moebel, bauteile = lade_moebel(), lade_bauteile()
    gesehen: dict[tuple, list[str]] = {}
    orte: dict[tuple, list[str]] = {}
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):  # ohne varianten/ (Entwürfe)
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if szene.get("art") != "aussen":
            continue
        for e in szene.get("objekte", []):
            name = e.get("moebel", "")
            angabe = moebel.get(name)
            if not angabe or angabe.get("art") not in GEBAEUDE or name in AUSNAHMEN or e.get("drehung"):
                continue
            form = (bool(e.get("spiegeln")), json.dumps(e.get("maske_fein")))
            schluessel = (name, e.get("massstab", 1), *form)
            if schluessel not in gesehen:
                gesehen[schluessel] = befunde_eintrag(name, angabe, e, bauteile)
            orte.setdefault(schluessel, []).append(f"{pfad.stem} {e.get('feld')}")
    aus = []
    for (name, massstab, *_), liste in ((k, v) for k, v in gesehen.items() if v):
        wo = orte[(name, massstab, *_)]
        zusatz = f" (Orte: {', '.join(wo)})" if alle else f" ({len(wo)} Stellen)"
        aus += [f"{name} (Maßstab {massstab}): {b}{zusatz}" for b in liste]
    return aus


def tuer_am_wasser(szene: dict, moebel: dict, bauteile: dict) -> list[str]:
    """Türen, vor denen Wasser liegt (Befund des Autors 6.12.2026, Hütte am Bach in Cedar Creek).

    Warum: Vor einer Haustür muss man stehen können; nur ein Bootsschuppen oder Bootshaus
    (Katalogfeld ``zum_wasser``) öffnet sein Tor zum Wasser. Geprüft wird das Feld direkt unter der
    Mitte jeder Tür, unter dem Fuß des Bildes (Wasser „~“, Brücken und Stege zählen als Land).
    Beispiel: ws5Huette auf (50, 27) in cedar-creek-aussen, Tür über (51, 31) im Bach → Befund.
    """
    from pipeline.abenteuer.kartenbau import K, platziere, raster

    zeilen, aus = raster(szene), []
    gesetzt, _ = platziere(szene, moebel)
    for s in gesetzt:
        angabe = moebel.get(s["name"], {})
        if angabe.get("art") not in GEBAEUDE or angabe.get("zum_wasser"):
            continue
        massstab = s["breite"] / max(1, angabe["breite"])
        for x0, _, x1, y1 in tueren(s["name"], angabe, bauteile):
            # vor dem Fuß des Bildes (Pfahlhaus: am Fuß seiner Treppe), nicht schon unter der Türkante
            fx = int(s["x"] + (x0 + x1) / 2 * massstab) // K
            fy = max(int(s["y"] + y1 * massstab), s["y"] + s["hoehe"]) // K
            if 0 <= fy < len(zeilen) and 0 <= fx < len(zeilen[0]) and zeilen[fy][fx] == WASSER:
                aus.append(f"{szene.get('karte')}: Tür von {s['name']} öffnet ins Wasser bei ({fx}, {fy})")
    return aus


def pruefe_wasser() -> list[str]:
    """``tuer_am_wasser`` über alle Außenszenen (ohne varianten/)."""
    from pipeline.abenteuer.bauteilregeln import lade_bauteile
    from pipeline.abenteuer.moebelliste import lade_moebel

    moebel, bauteile, aus = lade_moebel(), lade_bauteile(), []
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if szene.get("art") == "aussen":
            aus += tuer_am_wasser(szene, moebel, bauteile)
    return aus


def main(argv: list[str]) -> int:
    befunde = pruefe("--alle" in argv) + pruefe_wasser()
    print("\n".join(befunde) or "0 Befunde")
    print(f"{len(befunde)} Befunde (Zellen {ZP} Pixel, {Z} je Kachel)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
