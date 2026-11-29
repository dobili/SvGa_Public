"""Teilbereiche mit eigener Zeichentiefe aus den Bauteilen (KARTENREGELN 10.95, Katalogfeld
``teilbereiche``, App: app/src/abenteuer/oberwelt/teilbereiche.ts).

Warum (Lücken der Ableitung, gefunden beim Erfassen am 28.11.2026): Ein Bild hat sonst eine einzige
Sortierlinie. Vier Fälle brauchen mehrere:

- **Überdach:** Ein Vordach über Säulen oder Zapfsäulen (Tankstelle), ein Teil in der Höhe (``hoch``:
  Tank auf Stelzen, Umgang) liegt über dem Helden, solange er darunter hinter der vordersten Stütze
  steht; jede Stütze deckt ihn nur, wenn er hinter ihr steht. Der Laden dahinter behält seinen Fuß.
  Ein Vordach (``markise``) zählt nur mit Säulen darunter (Laubengang des Motels).
- **Sitzstufen:** Je Reihe einer Tribüne eine Tiefe an der Oberkante der Reihe: Auf einer Reihe steht
  der Held vor den Reihen dahinter und hinter denen davor, hinter der Tribüne ganz dahinter.
- **Körper in verschiedener Tiefe:** Ein zurückgesetzter Seitenflügel behält seinen eigenen Fuß als
  Sortierlinie, in den Spalten, in denen kein Körper weiter vorn steht.

- **Vorbauten** (Probe 28.11.2026): Geländer, Mauer, Pfosten vor der Hauswand (Veranda der Villa)
  mit ihrem Fuß als Linie: Der Held steht vor der Wand und hinter dem Geländer.

Die Bereiche überlappen sich nicht (frühere gehen vor: Überdach, Sitzstufen, Vorbauten, Körper);
der Rest des Bildes behält die Sortierlinie des Bildes.
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from pipeline.abenteuer.bauteilgeometrie import NAEHE, Rahmen, abziehen, innen, spannen, traegt, zellen
from pipeline.abenteuer.bauteiltypen import LINIE_VERHAELTNIS, LINIENTEILE
from pipeline.abenteuer.kollisionfein import ZP, K

# Füße zählen wie die Standardtiefe des Kartenbaus (y + Höhe − K // 2): Teile mit gleichem Fuß
# haben dieselbe Tiefe wie ihre Nachbarn ohne Bauteile (Übergabe Akt 3, 28.11.2026).
HALBE_KACHEL = K // 2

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


def _eigener_fuss(fuss: int, linie: int | None) -> bool:
    """Ob ein Teil mit diesem Fuß eine eigene Tiefe braucht: Er liegt mehr als NAEHE vor oder hinter
    der Sortierlinie des Bildes (sonst gehört er zum Rest des Bildes, siehe ``teilbereiche``)."""
    return linie is None or abs(fuss - linie) > NAEHE


def ueberdaecher(teile: list[dict], linie: int | None = None) -> list[dict]:
    """Je Überdach mit Stützen: das Dach knapp über der vordersten Stütze, jede Stütze an ihrem Fuß.

    Warum gleiche Füße keinen eigenen Bereich bekommen (Probe 28.11.2026, Wasserturm dd6Wasserturm):
    Bein und Leiter mit derselben Linie 106 waren zwei Teile; wer hinter dem Bein und neben der
    Leiter stand, lag zugleich unter dem einen und über dem anderen (Widerspruch der Heldtiefe).
    Stützen, deren Fuß auf der Linie des Bildes (``linie``, höchstens NAEHE daneben) steht, bleiben
    im Rest des Bildes: ein Teil, eine Tiefe, keine Widersprüche zwischen ihnen.
    """
    bereiche = []
    for dach in (t for t in teile if _ist_ueberdach(t, teile)):
        unter = stuetzen(dach, teile)
        if not unter:
            continue
        d = dach["rahmen"]
        bereiche.append(
            {"rechteck": list(d), "sortierlinie": max(s[3] for s in unter) + UEBER_STUETZE - HALBE_KACHEL}
        )
        for s in (s for s in unter if _eigener_fuss(s[3], linie)):
            bereiche.append(
                {"rechteck": [s[0], max(s[1], d[3]), s[2], s[3]], "sortierlinie": s[3] - HALBE_KACHEL}
            )
    return bereiche


def vorbauten(teile: list[dict], erg: Ableitung, fuss: int | None) -> list[dict]:
    """Je freistehendes sperrendes Teil vor (oder hinter) der Linie des Bildes ein Bereich mit seinem
    Fuß als Sortierlinie: Geländer und Mauer an der Vorderkante einer Veranda oder eines Absatzes,
    Pfosten, Säulen, Kübel, Zaun vor dem Haus. Die vordersten zuerst (sie gewinnen Überlappungen).

    Warum (Probe 28.11.2026, Villa pd7Villa2): Die Villa hatte eine Linie am Fuß der Hauswand (170);
    wer auf der Veranda hinter dem Geländer (Fuß 206) stand, wurde über das Geländer gezeichnet
    (77 Stellen). Mit eigenem Bereich steht der Held vor der Hauswand und hinter dem Geländer.
    Nicht dabei: Teile in einem Körper (Fassade), Geländer, Zäune und Mauern, die in die Tiefe laufen
    (ihr Fuß ist keine Linie: ein Pfosten der Tribüne mit Linie am Fuß höbe den Helden auf den
    oberen Reihen über die Reihen vor ihm), Teile ohne Sperre und Teile mit dem Fuß auf der Linie.
    Beispiel: Veranda mit Geländer [60,182,122,206], Haus bis 170 → {[60,182,122,206], Linie 206}.
    """
    from pipeline.abenteuer.bauteilregeln import fussrahmen

    bereiche = []
    for t in sorted(teile, key=lambda t: -t["rahmen"][3]):
        r = t["rahmen"]
        in_tiefe = t["typ"] in LINIENTEILE and r[3] - r[1] >= LINIE_VERHAELTNIS * (r[2] - r[0])
        if in_tiefe or any(innen(r, g) for g in erg.koerper) or not _eigener_fuss(r[3], fuss):
            continue
        if fussrahmen(t) is None or not (zellen(fussrahmen(t)) & erg.sperre):
            continue
        bereiche.append({"rechteck": list(r), "sortierlinie": r[3] - HALBE_KACHEL})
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
        bereiche += [
            {"rechteck": s, "sortierlinie": g[3] - HALBE_KACHEL} for s in stuecke if s[2] - s[0] >= ZP
        ]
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
    # Fuß des Körpers: Die Sortierlinie liegt eine halbe Kachel darüber (bauteilregeln.HALBE_KACHEL);
    # ob ein Teil einen eigenen Fuß hat, zählt gegen den Fuß selbst.
    fuss = (
        erg.sortierlinie + HALBE_KACHEL if erg.koerper and erg.sortierlinie is not None else erg.sortierlinie
    )
    bereiche = ueberdaecher(teile, fuss) + sitzreihen(teile) + vorbauten(teile, erg, fuss)
    bereiche = ohne_ueberlappung(bereiche + koerpertiefen(erg.koerper))
    return [b for b in bereiche if b.get("sortierlinie") != erg.sortierlinie or erg.ebene]
