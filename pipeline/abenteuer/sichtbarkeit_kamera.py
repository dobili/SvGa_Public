"""Kameraausschnitt der Oberwelt im Gespräch, nachgerechnet wie die App (für sichtbarkeit.py).

Warum: Befund des Autors (28.11.2026): Juno umarmte den Helden, stand aber nicht im Bild. Ob eine
Figur im Bild steht, hängt am Ausschnitt der Kamera: Sie folgt dem Helden, hält an den Kartenrändern
und fährt bei ``#schwenk`` zu einem Ziel. Diese Datei rechnet den Ausschnitt wie
app/src/abenteuer/oberwelt/kamera.ts (verdeckte Ränder, Grenzen), kameraregie.ts (Folgeversatz),
schwenk.ts (Versatz zum Ziel mit Dialogfenster) und weltmassstab.ts (ZOOM 3) nach. Änderungen dort
gehören auch hierher. Die begleitende Kamera bei wartenden Wegen (Vorschlag des Autors, 3.12.2026)
wählt ihre Figur wie begleitkamera.ts (begleitfigur).

Zwei Formate: Hochformat (Handy 390 × 844 CSS-Pixel, maßgeblich) und Querformat (844 × 390). Im
Gespräch deckt das Dialogfenster hoch den unteren Teil (etwa ab y 520), quer die Textspalte rechts.

Abhängigkeiten: nur die Standardbibliothek.
"""

import math
from dataclasses import dataclass

# Wie weltmassstab.ts: Bildschirmpixel je Kartenpixel; Kachel der Karten.
ZOOM = 3
KACHEL = 16
# Wie kamera.ts (Bildschirmpixel): Knöpfe unten hoch, Joystick links und Aktionsknopf rechts quer,
# Münzen oben; Kopf ragt über die Fußkachel.
VERDECKT_HOCHFORMAT_PX = 240
VERDECKT_QUER_LINKS_PX = 184
VERDECKT_QUER_RECHTS_PX = 96
VERDECKT_OBEN_PX = 56
KOPF_LUFT = 8
# Dialogfenster hoch: Beispiel in schwenk.ts (raenderMitDialog) „Dialog ab y 520“ bei 844 Höhe.
DIALOG_HOCH_PX = 844 - 520
# Textspalte quer: Beispiel in textspalte.ts (iPhone quer, Spalte 294 und Rand → 102 Kartenpixel).
TEXTSPALTE_QUER_PX = 306
# Eine Figur gilt als im Bild, wenn ihre Fußkachel so weit innerhalb des freien Ausschnitts liegt
# (Kartenpixel): halbe Körperbreite seitlich, der Kopf ragt oben etwa 20 Pixel über den Fuß. Unten
# darf der Fuß bis 10 Pixel unter der Oberkante des Dialogfensters liegen: Oberkörper und Kopf
# bleiben darüber zu sehen (die Höhe des Fensters wechselt mit der Textlänge).
RAND_SEITE = 6
RAND_OBEN = 14
RAND_UNTEN = -10

FORMATE = {"hoch": (390, 844), "quer": (844, 390)}


def js_runden(wert: float) -> int:
    """Rundet wie ``Math.round`` in JavaScript (halbe Werte nach oben, auch negative: −30,5 → −30)."""
    return math.floor(wert + 0.5)


@dataclass(frozen=True)
class Ansicht:
    """Ein Format: sichtbare Fläche (Kartenpixel), verdeckte Ränder ohne und mit Dialog."""

    breite: float
    hoehe: float
    raender: tuple[int, int, int, int]  # oben, unten, links, rechts (Kameragrenzen, Folgeversatz)
    dialograender: tuple[float, float, float, float]  # dazu das Dialogfenster (Schwenkversatz)


def ansicht(format_: str) -> Ansicht:
    """Die Ansicht eines Formats im Gespräch.

    Beispiel: „hoch“ → 130 × 281⅓, oben 19, unten 80; mit Dialog unten 108.
    „quer“ → 281⅓ × 130, oben 19, links 61, rechts 102 (Textspalte).
    """
    px_breite, px_hoehe = FORMATE[format_]
    breite, hoehe = px_breite / ZOOM, px_hoehe / ZOOM
    oben = max(KOPF_LUFT, js_runden(VERDECKT_OBEN_PX / ZOOM))
    quer = breite > hoehe and px_hoehe <= 600
    if not quer:
        unten = min(js_runden(VERDECKT_HOCHFORMAT_PX / ZOOM), math.floor(hoehe / 3))
        dialog_unten = max(unten, DIALOG_HOCH_PX / ZOOM)
        return Ansicht(breite, hoehe, (oben, unten, 0, 0), (oben, dialog_unten, 0, 0))

    def seite(px: int) -> int:
        return min(js_runden(px / ZOOM), math.floor(breite / 4))

    rechts = max(seite(VERDECKT_QUER_RECHTS_PX), js_runden(TEXTSPALTE_QUER_PX / ZOOM))
    raender = (oben, 0, seite(VERDECKT_QUER_LINKS_PX), rechts)
    return Ansicht(breite, hoehe, raender, raender)


def _achse(karte: float, sicht: float, vor: float, nach: float) -> tuple[float, float]:
    """Grenzen einer Achse wie kamera.ts (achse): Anfang und Länge."""
    frei = sicht - vor - nach
    if karte >= frei:
        return -vor, karte + vor + nach
    return -vor - math.floor((frei - karte) / 2), sicht


def _klemme(mitte: float, karte: float, sicht: float, vor: float, nach: float) -> float:
    """Linker bzw. oberer Rand der Ansicht für eine Bildmitte, an den Kameragrenzen gehalten."""
    anfang, laenge = _achse(karte, sicht, vor, nach)
    return min(max(mitte - sicht / 2, anfang), anfang + laenge - sicht)


def ausschnitt(
    a: Ansicht, karte: tuple[int, int], held: tuple[float, float], ziel: tuple[float, float] | None
) -> tuple[float, float]:
    """Linke obere Ecke der Ansicht (Kartenpixel) für Held oder Schwenkziel.

    Ohne Schwenk zielt Phaser auf „Held − Folgeversatz“ (kameraregie.ts), mit Schwenk legt der
    Versatz das Ziel in die Mitte der freien Fläche neben dem Dialog (schwenk.ts, schwenkversatz).
    Beispiel: Clubraum (416 × 240), Held auf (15,5), hoch → x 183, die Kamera hält unten am Rand.
    """
    oben, unten, links, rechts = a.raender
    if ziel is None:
        mitte = (held[0] - js_runden((links - rechts) / 2), held[1] - js_runden((oben - unten) / 2))
    else:
        d_oben, d_unten, d_links, d_rechts = a.dialograender
        mitte = (ziel[0] - (d_links - d_rechts) / 2, ziel[1] - (d_oben - d_unten) / 2)
    breite, hoehe = karte[0] * KACHEL, karte[1] * KACHEL
    return (
        _klemme(mitte[0], breite, a.breite, links, rechts),
        _klemme(mitte[1], hoehe, a.hoehe, oben, unten),
    )


def im_bild(a: Ansicht, ecke: tuple[float, float], feld: tuple[int, int]) -> bool:
    """Steht eine Figur auf ``feld`` (Kacheln) im freien Ausschnitt ab ``ecke``?

    Frei ist, was das Dialogfenster nicht deckt (hoch unten, quer rechts); Münzen und Joystick
    blendet die App im Gespräch aus oder sie liegen über dem Rand. Beispiel: hoch, Ecke (183, 0),
    Juno auf (22,8) → x 360 liegt rechts außerhalb (183 bis 313) → nein.
    """
    _, d_unten, _, d_rechts = a.dialograender
    x = feld[0] * KACHEL + KACHEL / 2 - ecke[0]
    y = feld[1] * KACHEL + KACHEL / 2 - ecke[1]
    frei_breite = a.breite - d_rechts
    frei_hoehe = a.hoehe - d_unten
    return RAND_SEITE <= x <= frei_breite - RAND_SEITE and RAND_OBEN <= y <= frei_hoehe - RAND_UNTEN


def kachelmitte(feld: tuple[int, int]) -> tuple[float, float]:
    """Mitte einer Kachel in Kartenpixeln."""
    return feld[0] * KACHEL + KACHEL / 2, feld[1] * KACHEL + KACHEL / 2


def mitte(felder) -> tuple[float, float]:
    """Mitte der Felder (Kacheln), wie die Auflösung eines Schwenkziels."""
    xs, ys = [f[0] for f in felder], [f[1] for f in felder]
    return ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2)


def begleitfigur(tags: list[tuple[str, str]], lage, held) -> str | None:
    """Wen die Kamera begleitet, wie app/src/abenteuer/oberwelt/begleitkamera.ts.

    Zeile ohne ``#schwenk``, wartender Weg (ohne ``nebenbei``), der Held geht nicht selbst wartend;
    ohne wartenden Weg zählen Wege ``nebenbei``, wenn erzählt wird oder der Gehende spricht;
    von den Figuren mit Lage (``lage(name)`` → Felder, leer: fort) die vom Helden entfernteste.
    Beispiel: ``[("gehe", "victor>held")]`` → „victor“; mit ``("schwenk", "dash")`` → None.
    """
    if any(name == "schwenk" for name, _ in tags):
        return None
    sprecher = next((wert for name, wert in tags if name == "sprecher"), None)
    wartend, nebenbei = [], []
    for name, wert in tags:
        for teil in wert.split(";") if name == "gehe" else []:
            stuecke = [t.strip() for t in teil.split(">")]
            if len(stuecke) >= 2:
                (nebenbei if "nebenbei" in stuecke[2:] else wartend).append(stuecke[0])
    if "held" in wartend:
        return None
    if not wartend:
        # Nur nebenbei (10.12.2026): die Figur, wenn erzählt wird oder sie selbst spricht.
        wartend = [w for w in nebenbei if w != "held" and sprecher in (None, "erzaehler", w)]
    hx, hy = mitte(held)
    punkte = {w: mitte(lage(w)) for w in wartend if lage(w)}
    return max(punkte, key=lambda w: abs(punkte[w][0] - hx) + abs(punkte[w][1] - hy), default=None)
