"""Kanten und Zugänge der Bauteile: Wangen der Treppen, Mauern der Absätze, Türen als Zugang
(KARTENREGELN 10.95, Regeln im Kopf von bauteilregeln.py).

Warum ausgelagert: bauteilregeln.py bleibt unter 400 Zeilen. Warum diese Regeln: An der Schule
(mf4Schule) waren Treppen und Mauer vertauscht; beim Erfassen aller Gebäude (28.11.2026) fehlten
Teilöffnungen (Pfahlhaus mit Leiter), erhöhte Absätze (Dachterrasse) und Türen im Obergeschoss.
"""

from __future__ import annotations

from pipeline.abenteuer.bauteilgeometrie import (
    NAEHE,
    Rahmen,
    Zelle,
    beruehrt,
    innen,
    liegt_an,
    rand,
    spannen,
    zellen,
)
from pipeline.abenteuer.bauteiltypen import (
    ANSCHLUSS,
    BEGEHBAR,
    GEGENSEITE,
    KOERPER,
    KOERPERWAND,
    LAENGS,
    NACHBARSEITEN,
    PODEST,
    SCHWELLE,
    TUER_HOEHE,
)
from pipeline.abenteuer.kollisionfein import ZP

GROSS = 10**6  # „unbegrenzt“ für eine Öffnung über die ganze Kante


def richtung(treppe: dict, teile: list[dict]) -> str:
    """Offene Seite einer Treppe: angegeben, sonst gegenüber dem Absatz oder der Tür, an der sie hängt.

    Beispiel: Treppe links an einem Absatz (Absatz rechts von ihr) → „links“. Sonst „unten“.
    """
    if treppe.get("richtung") in GEGENSEITE:
        return treppe["richtung"]
    r = treppe["rahmen"]
    for t in teile:
        if t is treppe or t["typ"] not in PODEST | {"tuer", "wand", "sockel"} or not beruehrt(r, t["rahmen"]):
            continue
        a = t["rahmen"]
        if a[0] >= r[2] - NAEHE:
            return "links"
        if a[2] <= r[0] + NAEHE:
            return "rechts"
        if a[3] <= r[1] + NAEHE or a[1] < r[1]:
            return "unten"
    return "unten"


def _oeffnung(seite: str, nachbar: Rahmen) -> Rahmen:
    """Der Teil der Kante, an dem ein begehbares Teil anschließt (Spalten oben/unten, Zeilen seitlich)."""
    if seite in LAENGS:
        return [nachbar[0], -GROSS, nachbar[2], GROSS]
    return [-GROSS, nachbar[1], GROSS, nachbar[3]]


def _erhoeht(p: Rahmen, teile: list[dict], grund: list[Rahmen]) -> bool:
    """Ob ein Absatz erhöht liegt: im Körper oder auf einer Wand (Dachterrasse über dem Erdgeschoss)."""
    if any(innen(p, g) for g in grund):
        return True
    return any(
        t["typ"] in KOERPERWAND and spannen(p, t["rahmen"]) and abs(t["rahmen"][1] - p[3]) <= ZP
        for t in teile
    )


def _schmal(treppe: dict, teile: list[dict]) -> bool:
    """Ob eine Treppe (Leiter) so schmal ist, dass zwischen ihren Wangen kein Held (KOERPER) Platz hat.

    Warum (Probe 28.11.2026, Pfahlhäuser und Wohnwagen): Eine Leiter von 12 bis 16 Pixeln Breite
    behielt mit zwei Wangen von je einer Zelle 4 bis 8 Pixel; der Held (12 Pixel) kam nicht hinauf,
    obwohl die Leiter im Bild der Weg aufs Deck ist. Ihre Holme sind keine Wand neben dem Lauf,
    sondern der Lauf selbst: Die ganze Breite bleibt begehbar.
    Beispiel: Leiter [16,54,28,80] mit Richtung unten → 12 − 8 < 12 → schmal.
    """
    x0, y0, x1, y1 = treppe["rahmen"]
    quer = x1 - x0 if richtung(treppe, teile) in LAENGS else y1 - y0
    return quer - 2 * ZP < KOERPER


def kanten(teile: list[dict], grund: list[Rahmen] | None = None) -> set[Zelle]:
    """Wangen der Treppen und Mauern der Absätze (Kanten ohne anschließendes begehbares Teil).

    Warum (Pfahlhaus mit Leiter, Autor 28.11.2026): Eine Treppe an einem Teil der Vorderkante
    öffnet nur diesen Teil; der Rest der Kante bleibt Mauer. Ein erhöhter Absatz (im Körper oder auf
    einer Wand: Dachterrasse) hat auch hinten eine Mauer, wo dahinter kein Körper sperrt.
    Beispiel: Deck [0,40,64,56] mit Leiter [30,56,46,80] → unten offen nur in den Spalten 30 bis 46.
    """
    grund = grund or []
    begehbar = [t["rahmen"] for t in teile if t["typ"] in BEGEHBAR]
    gesperrt: set[Zelle] = set()
    stufen = {z for t in teile if t["typ"] == "treppe" for z in zellen(t["rahmen"])}
    im_koerper = {z for g in grund for z in zellen(g)}
    for t in (t for t in teile if t["typ"] == "treppe" and not _schmal(t, teile)):
        for seite in NACHBARSEITEN[richtung(t, teile)]:
            if not any(liegt_an(t["rahmen"], b, seite) for b in begehbar):
                gesperrt |= zellen(rand(t["rahmen"], seite))
    for p in (t["rahmen"] for t in teile if t["typ"] in PODEST):
        seiten = ["links", "rechts", "unten"] + (["oben"] if _erhoeht(p, teile, grund) else [])
        for seite in seiten:
            offen = set()
            for b in (b for b in begehbar if b is not p and liegt_an(p, b, seite)):
                offen |= zellen(_oeffnung(seite, b))
            kante = {z for z in zellen(rand(p, seite)) if z not in offen}
            if seite == "oben":  # hinten nur, wo kein Körper dahinter schon sperrt (Tür zur Terrasse)
                kante = {(x, y) for x, y in kante if (x, y - 1) not in im_koerper}
            gesperrt |= kante - stufen  # eine Treppe im Absatz bleibt offen
    return gesperrt


def _am_boden(tuer: Rahmen, teile: list[dict], g: Rahmen) -> bool:
    """Ob die Tür am Boden liegt: höchstens TUER_HOEHE über dem Fuß der Wand unter ihr, und die
    Wandstücke unter ihr reichen ohne Lücke bis an den Fuß des Körpers.

    Warum: In einer Eingangsnische zwischen zwei Sockeln (Hotel Bayview) misst der Fuß der Wand, nicht
    der Sockel daneben; eine Tür im Dachaufbau (Post) sitzt zwar am Fuß ihres Aufbaus, darunter liegen
    aber Flachdach und Erdgeschoss: kein Zugang vom Boden.
    """
    unter = [
        t["rahmen"]
        for t in teile
        if t["typ"] in KOERPERWAND and spannen(t["rahmen"], tuer) and t["rahmen"][3] > tuer[1]
    ]
    eigene = [w for w in unter if w[1] < tuer[3] <= w[3] + NAEHE]
    fuss = max((w[3] for w in eigene), default=g[3])
    if fuss - tuer[3] > TUER_HOEHE:
        return False
    weiter = True
    while weiter:  # Wandstücke direkt darunter (Sockel) verlängern den Fuß
        weiter = False
        for w in unter:
            if w[1] <= fuss + NAEHE and w[3] > fuss:
                fuss, weiter = w[3], True
    return g[3] - fuss <= TUER_HOEHE


def zugaenge(teile: list[dict], grund: list[Rahmen]) -> list[Rahmen]:
    """Je Tür im Körper der Zugang: Türbreite, von der Schwelle bis zum Fuß des Körpers.

    Warum (Behelfe der Erfassung, 28.11.2026): Eine Tür im Obergeschoss ist kein Zugang vom Boden.
    Zugang ist sie nur, wenn ihre Unterkante höchstens TUER_HOEHE über dem Fuß liegt (dann frei bis
    zum Fuß) oder ein begehbares Teil (Absatz, Veranda, Treppe, Schwelle, Steg) an ihrer Schwelle
    anschließt (dann frei bis auf dieses Teil). Sonst ist sie wie ein Fenster: verdeckt nur.
    Beispiel Schule: Tür [120,262,170,322], Fuß 336 → Zugang [120,318,170,336].
    """
    aus = []
    for t in (t for t in teile if t["typ"] == "tuer"):
        x0, _, x1, y1 = t["rahmen"]
        schwelle = [x0, y1 - SCHWELLE, x1, y1]
        for g in grund:
            if not (g[0] < x1 and x0 < g[2] and g[1] < y1 <= g[3] + NAEHE):
                continue
            if _am_boden(t["rahmen"], teile, g):
                aus.append([x0, y1 - SCHWELLE, x1, max(y1, g[3])])
                continue
            an = [p["rahmen"] for p in teile if p["typ"] in ANSCHLUSS and beruehrt(schwelle, p["rahmen"])]
            if an:
                aus.append([x0, y1 - SCHWELLE, x1, max(y1, min(p[1] for p in an)) + ZP])
    return [list(z) for z in dict.fromkeys(tuple(z) for z in aus)]  # eine Tür in zwei Körpern: einmal
