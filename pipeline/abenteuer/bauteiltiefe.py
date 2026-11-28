"""Teilbereiche mit eigener Zeichentiefe aus den Bauteilen (KARTENREGELN 10.95, Katalogfeld
``teilbereiche``, App: app/src/abenteuer/oberwelt/teilbereiche.ts).

Warum (Lücken der Ableitung, gefunden beim Erfassen am 28.11.2026): Ein Bild hat sonst eine einzige
Sortierlinie. Drei Fälle brauchen mehrere:

- **Überdach:** Ein Vordach über Säulen oder Zapfsäulen (Tankstelle), ein Teil in der Höhe (``hoch``:
  Tank auf Stelzen, Umgang) liegt über dem Helden, solange er darunter hinter der vordersten Stütze
  steht; jede Stütze deckt ihn nur, wenn er hinter ihr steht. Der Laden dahinter behält seinen Fuß.
  Ein Vordach (``markise``) zählt nur mit Säulen darunter (Laubengang des Motels).
- **Sitzstufen:** Je Reihe einer Tribüne eine Tiefe an der Oberkante der Reihe: Auf einer Reihe steht
  der Held vor den Reihen dahinter und hinter denen davor, hinter der Tribüne ganz dahinter.
- **Körper in verschiedener Tiefe:** Ein zurückgesetzter Seitenflügel behält seinen eigenen Fuß als
  Sortierlinie, in den Spalten, in denen kein Körper weiter vorn steht.

Die Bereiche überlappen sich nicht (frühere gehen vor: Überdach, Sitzstufen, Körper); der Rest des
Bildes behält die Sortierlinie des Bildes.
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from pipeline.abenteuer.bauteilgeometrie import NAEHE, Rahmen, abziehen, spannen, traegt
from pipeline.abenteuer.kollisionfein import ZP, K

if TYPE_CHECKING:
    from pipeline.abenteuer.bauteilregeln import Ableitung

STUETZEN = {"saeule", "sonstiges", "sockel", "mauer"}  # trägt ein Vordach, steht unter ihm
DACHSTUETZEN = {"saeule"}  # unter einer Markise zählen nur Säulen (sonst Auslage, Schild …)
UEBER_STUETZE = 1  # das Überdach liegt knapp über der vordersten Stütze (heldtiefe.ts hebt um 0,01)
TIEFENSPRUNG = K  # Körper, deren Fuß um so viel über dem vordersten liegt, bekommen eine eigene Tiefe


def _ist_ueberdach(teil: dict, teile: list[dict]) -> bool:
    """Ein Teil in der Höhe, ein Dach ohne Wand darunter oder eine Markise (mit Säulen geprüft)."""
    if teil["typ"] in ("hoch", "markise"):
        return True
    if teil["typ"] != "dach":
        return False
    return not any(traegt(w["rahmen"], teil["rahmen"]) for w in teile if w["typ"] in ("wand", "sockel"))


def stuetzen(dach: dict, teile: list[dict]) -> list[Rahmen]:
    """Die Stützen unter einem Überdach: beginnen in ihm oder direkt darunter und reichen tiefer.

    Beispiel Tankstelle: Vordach [80,2,184,126], Säulen [80,124,92,160] → eine Stütze bis 160.
    """
    arten = DACHSTUETZEN if dach["typ"] == "markise" else STUETZEN
    d = dach["rahmen"]
    return [
        s["rahmen"]
        for s in teile
        if s is not dach
        and s["typ"] in arten
        and spannen(s["rahmen"], d)
        and d[1] <= s["rahmen"][1] <= d[3] + NAEHE
        and s["rahmen"][3] > d[3]
    ]


def ueberdaecher(teile: list[dict]) -> list[dict]:
    """Je Überdach mit Stützen: das Dach knapp über der vordersten Stütze, jede Stütze an ihrem Fuß."""
    bereiche = []
    for dach in (t for t in teile if _ist_ueberdach(t, teile)):
        unter = stuetzen(dach, teile)
        if not unter:
            continue
        d = dach["rahmen"]
        bereiche.append({"rechteck": list(d), "sortierlinie": max(s[3] for s in unter) + UEBER_STUETZE})
        for s in unter:
            bereiche.append({"rechteck": [s[0], max(s[1], d[3]), s[2], s[3]], "sortierlinie": s[3]})
    return bereiche


def sitzreihen(teile: list[dict]) -> list[dict]:
    """Je Reihe einer Sitzstufe ein Bereich mit der Oberkante der Reihe als Sortierlinie.

    Reihen waagerecht (``richtung`` unten oder oben, Anzahl ``reihen``, sonst je Kachel eine); ein
    Flügel, der in die Tiefe läuft (links, rechts), ist ein Bereich mit seiner Oberkante.
    Beispiel: [4,16,60,48] mit 4 Reihen → Linien 16, 24, 32, 40.
    """
    bereiche = []
    for s in (t for t in teile if t["typ"] == "sitzstufe"):
        x0, y0, x1, y1 = s["rahmen"]
        if s.get("richtung", "unten") in ("links", "rechts"):
            bereiche.append({"rechteck": [x0, y0, x1, y1], "sortierlinie": y0})
            continue
        zahl = max(1, s.get("reihen") or round((y1 - y0) / K))
        grenzen = [y0 + round(i * (y1 - y0) / zahl) for i in range(zahl + 1)]
        for oben, unten in zip(grenzen, grenzen[1:], strict=False):
            bereiche.append({"rechteck": [x0, oben, x1, unten], "sortierlinie": oben})
    return bereiche


def koerpertiefen(koerper: list[Rahmen]) -> list[dict]:
    """Je Körper, dessen Fuß über dem vordersten liegt, ein Bereich mit seinem Fuß als Sortierlinie,
    in den Spalten, in denen kein Körper weiter vorn steht (der vorderste ist der Rest des Bildes).

    Beispiel: Haupthaus [0,20,200,100], Flügel davor [60,40,140,140] → [0,0,60,100] und
    [140,0,200,100] mit Linie 100.
    """
    if len(koerper) < 2:
        return []
    vorn = max(g[3] for g in koerper)
    bereiche = []
    for g in sorted(koerper, key=lambda r: -r[3]):
        if g[3] > vorn - TIEFENSPRUNG:
            continue
        stuecke = [[g[0], 0, g[2], g[3]]]
        for h in (h for h in koerper if h[3] > g[3] and h is not g):
            stuecke = [r for s in stuecke for r in abziehen(s, [h[0], 0, h[2], g[3]])]
        bereiche += [{"rechteck": s, "sortierlinie": g[3]} for s in stuecke if s[2] - s[0] >= ZP]
    return bereiche


def ohne_ueberlappung(bereiche: list[dict]) -> list[dict]:
    """Die Bereiche so beschnitten, dass sie sich nicht überlappen (frühere gehen vor)."""
    aus: list[dict] = []
    for b in bereiche:
        stuecke = [b["rechteck"]]
        for f in aus:
            stuecke = [r for s in stuecke for r in abziehen(s, f["rechteck"])]
        aus += [{**b, "rechteck": s} for s in stuecke if s[2] > s[0] and s[3] > s[1]]
    return aus


def teilbereiche(teile: list[dict], erg: Ableitung) -> list[dict]:
    """Alle Teilbereiche eines Bildes (Dateikopf); leer, wenn eine Sortierlinie genügt.

    Ausgabe: [{"rechteck": [x0, y0, x1, y1], "sortierlinie": n}, …] in Pixeln des Katalogbilds.
    Bereiche mit der Sortierlinie des ganzen Bildes fallen weg (sie ändern nichts).
    """
    bereiche = ohne_ueberlappung(ueberdaecher(teile) + sitzreihen(teile) + koerpertiefen(erg.koerper))
    return [b for b in bereiche if b.get("sortierlinie") != erg.sortierlinie or erg.ebene]
