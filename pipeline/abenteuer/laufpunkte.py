"""Laufwege der Statisten als Punktliste: gemeinsame Grundlage von statistenweg.py und laufbahn.py.

Warum: Seit der Freigabe des Autors (20.12.2026) kann ein Statist statt ``von`` und ``bis`` einen
Weg mit mehreren Punkten haben (Eigenschaften ``weg``, ``wegart``, ``halt``; App:
app/src/abenteuer/oberwelt/laufweg.ts). Beide Prüfwerkzeuge brauchen dieselbe Lesart: welche
Punkte, welche Abschnitte die Figur geht und welche Kacheln sie dabei betritt. Diese Datei ist die
eine Stelle dafür, damit Pipeline, App und Karteneditor (werkzeuge/karteneditor/js/laufwege.js)
dieselben Wege meinen.

Format (Text wie in Tiled, siehe inhalte/abenteuer/szenen/README.md):
- ``weg``: Punkte „x,y“ mit Leerzeichen, mindestens zwei; fehlt er, gilt ``von`` ↔ ``bis``.
- ``wegart``: ``hin_zurueck`` (Vorgabe), ``runde`` (vom letzten Punkt zum ersten weiter) oder
  ``durch`` (am letzten Punkt geht die Figur fort und kommt am ersten wieder; der letzte Punkt liegt
  an einer Tür, einem Übergang oder am Kartenrand).
- ``halt``: Pausen „x,y:Sekunden“ an Punkten des Wegs.
Zwischen zwei Punkten geht die App erst waagerecht, dann senkrecht (keine Wegsuche).

Eingaben: ein Eintrag der Belebung (dict). Ausgabe: ``Laufweg`` oder None, Formatbefunde als Text.
"""

from dataclasses import dataclass, field

Feld = tuple[int, int]
WEGARTEN = ("hin_zurueck", "runde", "durch")
VORGABE = "hin_zurueck"
MINDEST_PUNKTE = 2


@dataclass(frozen=True)
class Laufweg:
    """Der Weg eines Statisten: Punkte in Gehreihenfolge, Wegart, Pausen je Punkt."""

    name: str
    punkte: tuple[Feld, ...]
    art: str = VORGABE
    halte: dict[Feld, float] = field(default_factory=dict)
    mehrpunkt: bool = False  # aus ``weg`` (sonst aus von und bis)


def feld_aus(text: object) -> Feld | None:
    """„17,75“ → (17, 75); sonst None (auch für Kommazahlen und fehlende Teile)."""
    teile = str(text).split(",") if isinstance(text, str) else []
    if len(teile) != MINDEST_PUNKTE:
        return None
    try:
        return int(teile[0]), int(teile[1])
    except ValueError:
        return None


def lies_punkte(text: object) -> tuple[Feld, ...] | None:
    """„3,41 30,41 30,48“ → ((3, 41), (30, 41), (30, 48)); None, wenn es keine zwei gültigen sind."""
    if not isinstance(text, str):
        return None
    punkte = [feld_aus(t) for t in text.split()]
    if len(punkte) < MINDEST_PUNKTE or any(p is None for p in punkte):
        return None
    return tuple(p for p in punkte if p is not None)


def lies_halte(text: object) -> dict[Feld, float]:
    """„30,48:8“ → {(30, 48): 8.0}; Ungültiges fällt weg (formatbefunde meldet es)."""
    halte: dict[Feld, float] = {}
    for teil in text.split() if isinstance(text, str) else []:
        ort, _, sekunden = teil.partition(":")
        f = feld_aus(ort)
        try:
            s = float(sekunden)
        except ValueError:
            continue
        if f and s >= 0:
            halte[f] = s
    return halte


def laufweg(eintrag: dict) -> Laufweg | None:
    """Der Weg eines laufenden Statisten; None für Tiere und Statisten ohne Weg oder auf der Stelle.

    Beispiel: {"typ": "statist", "eigenschaften": {"von": "1,1", "bis": "4,1"}} → Punkte (1,1), (4,1).
    """
    if eintrag.get("typ") != "statist":
        return None
    e = eintrag.get("eigenschaften", {})
    punkte = lies_punkte(e.get("weg"))
    mehrpunkt = punkte is not None
    if punkte is None:
        von, bis = feld_aus(e.get("von")), feld_aus(e.get("bis"))
        punkte = (von, bis) if von and bis else None
    if punkte is None or len(set(punkte)) < MINDEST_PUNKTE:
        return None
    art = e.get("wegart") if e.get("wegart") in WEGARTEN else VORGABE
    return Laufweg(eintrag.get("name", "?"), punkte, art, lies_halte(e.get("halt")), mehrpunkt)


def weg(von: Feld, bis: Feld) -> list[Feld]:
    """Kacheln von ``von`` nach ``bis``: erst waagerecht, dann senkrecht (wie die App).

    Beispiel: (1, 1) → (3, 2) ergibt (1, 1), (2, 1), (3, 1), (3, 2).
    """
    (x0, y0), (x1, y1) = von, bis
    schritt_x = 1 if x1 >= x0 else -1
    schritt_y = 1 if y1 >= y0 else -1
    felder = [(x, y0) for x in range(x0, x1 + schritt_x, schritt_x)]
    return felder + [(x1, y) for y in range(y0 + schritt_y, y1 + schritt_y, schritt_y)]


def abschnitte(w: Laufweg) -> list[tuple[Feld, Feld]]:
    """Die Abschnitte, die die Figur geht: hin und zurück beide Richtungen (der Rückweg geht wieder
    erst waagerecht, liegt also an Ecken anders), bei ``runde`` dazu vom letzten zum ersten Punkt,
    bei ``durch`` nur vorwärts.
    """
    vor = list(zip(w.punkte, w.punkte[1:], strict=False))
    if w.art == "hin_zurueck":
        return vor + [(b, a) for a, b in reversed(vor)]
    if w.art == "runde":
        return vor + [(w.punkte[-1], w.punkte[0])]
    return vor


def kacheln(w: Laufweg) -> list[Feld]:
    """Alle Kacheln, die die Figur auf ihrem Weg betritt (ohne Doppelte, in Gehreihenfolge)."""
    gesehen: dict[Feld, None] = {}
    for a, b in abschnitte(w):
        gesehen.update(dict.fromkeys(weg(a, b)))
    return list(gesehen)


def formatbefunde(eintrag: dict) -> list[str]:
    """Fehler im Format: ``weg`` unlesbar, fremde ``wegart``, ``halt`` neben dem Weg, ``wegart`` oder
    ``halt`` ohne ``weg`` (die App liest beide nur mit Punktliste).
    """
    e = eintrag.get("eigenschaften", {})
    name = eintrag.get("name", "?")
    aus = []
    punkte = lies_punkte(e.get("weg")) if "weg" in e else None
    if "weg" in e and punkte is None:
        aus.append(f"{name}: weg „{e['weg']}“ ist keine Liste von mindestens zwei Punkten x,y")
    if "wegart" in e and e["wegart"] not in WEGARTEN:
        aus.append(f"{name}: wegart „{e['wegart']}“ unbekannt (erlaubt: {', '.join(WEGARTEN)})")
    if ("wegart" in e or "halt" in e) and "weg" not in e:
        aus.append(f"{name}: wegart oder halt ohne weg (die App liest sie nur mit Punktliste)")
    for f in lies_halte(e.get("halt")):
        if punkte and f not in punkte:
            aus.append(f"{name}: halt {f} liegt auf keinem Punkt des Wegs")
    return aus
