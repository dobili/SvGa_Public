"""Rhythmusmuster für das Schlagwerk: Besen, Klatschen, Schellen, Trommel, Uhr.

Warum: Der Puls eines Orts ist Teil seiner Fassung (Klangplan A2: „Klatschen auf 2 und 4“ im
Clubraum, „Besen auf kleiner Trommel“ im Clubkampf, in Cedar Creek kein Schlagwerk, dafür die
Turmuhr). Jedes Muster füllt einen Takt mit Noten einer Schlagwerkspur (``schlagwerk.py``).
"""

from collections.abc import Callable

from pipeline.abenteuer.ton.satz import LEISE, Note
from pipeline.abenteuer.ton.schlagwerk import (
    BECKEN,
    GROSSE_TROMMEL,
    HIHAT,
    HOLZBLOCK,
    KLATSCHEN,
    KLEINE_TROMMEL,
    SCHELLENEI,
    SEITLICH,
    TAMBURIN,
    TRIANGEL,
)

KURZ = 0.25
BETONUNG = 15

Rhythmus = Callable[[float, int, int, int], list[Note]]


def _schlag(nummer: int, zeit: float, staerke: int) -> Note:
    """Ein Schlag: Notennummer des Schlagwerks, Zeitpunkt, Stärke."""
    return Note(nummer, zeit, KURZ, max(1, min(127, staerke)))


def besen(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Besen: Wischen in Achteln (Schellenei), leiser Schlag auf 2 und 4 (oder 2 und 3 im Walzer)."""
    noten = [
        _schlag(SCHELLENEI, beginn + i * 0.5, staerke - 10 + (6 if i % 2 == 0 else 0))
        for i in range(taktart * 2)
    ]
    schlaege = (1, 3) if taktart == 4 else (1, 2)
    noten += [_schlag(KLEINE_TROMMEL, beginn + s, staerke - 5) for s in schlaege]
    return noten


def klatschen(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Händeklatschen auf 2 und 4 (im Walzer auf 2 und 3)."""
    schlaege = (1, 3) if taktart == 4 else (1, 2)
    return [_schlag(KLATSCHEN, beginn + s, staerke) for s in schlaege]


def schellen(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Schellenei in Achteln, die Zählzeiten etwas lauter."""
    return [
        _schlag(SCHELLENEI, beginn + i * 0.5, staerke - (0 if i % 2 == 0 else 10)) for i in range(taktart * 2)
    ]


def schlagzeug(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Leises Schlagzeug: große Trommel auf 1 und 3, Cajón auf 2 und 4, Hi-Hat in Achteln."""
    noten = [
        _schlag(HIHAT, beginn + i * 0.5, staerke - 12 + (6 if i % 2 == 0 else 0)) for i in range(taktart * 2)
    ]
    noten += [_schlag(GROSSE_TROMMEL, beginn + s, staerke + 5) for s in range(0, taktart, 2)]
    noten += [_schlag(SEITLICH, beginn + s, staerke) for s in range(1, taktart, 2)]
    return noten


def jazz(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Jazz mit Besen: Becken leise auf jedem Schlag mit „und“ vor 2 und 4, Hi-Hat auf 2 und 4."""
    noten = [_schlag(HIHAT, beginn + s, staerke - 6) for s in (1, 3) if s < taktart]
    noten += [_schlag(SCHELLENEI, beginn + s, staerke - 4) for s in range(taktart)]
    noten += [_schlag(SCHELLENEI, beginn + s - 1 / 3, staerke - 12) for s in (2, 4) if s <= taktart]
    if takt % 4 == 0:
        noten.append(_schlag(BECKEN, beginn, staerke - 18))
    return noten


def marsch(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Marsch: große Trommel auf 1 und 3, kleine Trommel mit Vorschlag auf 2 und 4."""
    noten = [_schlag(GROSSE_TROMMEL, beginn + s, staerke + BETONUNG) for s in range(0, taktart, 2)]
    for s in range(1, taktart, 2):
        noten += [
            _schlag(KLEINE_TROMMEL, beginn + s - 0.25, staerke - 10),
            _schlag(KLEINE_TROMMEL, beginn + s, staerke + 5),
        ]
    return noten


def tamburin(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Tamburin auf 2 und 4, dazu Schellenei in Achteln (Cajun, Fest)."""
    noten = schellen(beginn, taktart, takt, staerke - 8)
    return noten + [_schlag(TAMBURIN, beginn + s, staerke) for s in range(1, taktart, 2)]


def uhr(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Das Ticken der Turmuhr: Holzblock auf jedem Schlag, ganz leise (Cedar Creek, kein Schlagzeug)."""
    return [_schlag(HOLZBLOCK, beginn + s, staerke - 20 + (5 if s == 0 else 0)) for s in range(taktart)]


def triangel(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Triangel auf der Eins jedes zweiten Takts (Glanz über Festmusik)."""
    return [_schlag(TRIANGEL, beginn, staerke - 10)] if takt % 2 == 0 else []


# ---------------------------------------------------------------- Rhythmen für Akt 2 (15.12.2026)
# Warum: andere Rhythmusfamilien als in Akt 1 (Wunsch des Autors): Train-Beat für Riverton (Bahn),
# Polka und Galopp, Habanera auf dem Holzblock.


def zug(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Train-Beat: kleine Trommel in Sechzehnteln, betont auf 2 und 4, große Trommel auf 1 und 3."""
    noten = [
        _schlag(KLEINE_TROMMEL, beginn + i * KURZ, staerke - 14 + (BETONUNG if i % 8 == 4 else 0))
        for i in range(taktart * 4)
    ]
    return noten + [_schlag(GROSSE_TROMMEL, beginn + s, staerke) for s in range(0, taktart, 2)]


def polka(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Polka und Galopp: große Trommel auf jedem Schlag, kleine Trommel auf jedem „und“."""
    noten = [_schlag(GROSSE_TROMMEL, beginn + s, staerke + (5 if s == 0 else 0)) for s in range(taktart)]
    return noten + [_schlag(KLEINE_TROMMEL, beginn + s + 0.5, staerke - 6) for s in range(taktart)]


def habanera(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Habanera auf dem Holzblock je zwei Schläge (punktierte Achtel, Sechzehntel, zwei Achtel)."""
    zeiten = (0.0, 0.75, 1.0, 1.5)
    return [
        _schlag(HOLZBLOCK, beginn + start + z, staerke - (0 if z == 0 else 8))
        for start in range(0, taktart, 2)
        for z in zeiten
    ]


# ---------------------------------------------------------------- Rhythmen für Akt 3 (15.12.2026)
# Bossa nova (Bus), Second Line (Port Delacroix), Lope des Westerns (Desert Springs).
# Clave der Bossa über zwei Takte (3 – 2), Zeiten im Takt.
CLAVE = ((0.0, 1.5, 3.0), (1.0, 2.0))
# Second Line: kleine Trommel mit Betonungen gegen den Schlag, große Trommel auf 1 und „zwei und“.
ZWEITE_LINIE_KLEIN = (0.75, 1.0, 2.5, 3.0, 3.75)
ZWEITE_LINIE_GROSS = (0.0, 1.5, 2.0)
# Lope: Hufschlag in punktierter Achtel und Sechzehntel auf jedem zweiten Schlag.
LOPE = (0.75, 1.0, 2.75, 3.0)


def bossa(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Bossa nova: Clave auf dem Holzblock (3 – 2 über zwei Takte), Schellenei in Achteln."""
    noten = [_schlag(SCHELLENEI, beginn + i * 0.5, staerke - 12) for i in range(taktart * 2)]
    return noten + [_schlag(HOLZBLOCK, beginn + z, staerke - 4) for z in CLAVE[takt % 2] if z < taktart]


def zweite_linie(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Second Line aus New Orleans: kleine Trommel gegen den Schlag, große Trommel vorn."""
    noten = [
        _schlag(KLEINE_TROMMEL, beginn + z, staerke - (0 if z in (1.0, 3.0) else 8))
        for z in ZWEITE_LINIE_KLEIN
    ]
    return noten + [_schlag(GROSSE_TROMMEL, beginn + z, staerke + 4) for z in ZWEITE_LINIE_GROSS]


def lope(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Lope des Westerns: Hufschlag auf dem Holzblock, große Trommel leise auf 1 und 3."""
    noten = [_schlag(HOLZBLOCK, beginn + z, staerke - (10 if z % 1 else 2)) for z in LOPE if z < taktart]
    return noten + [_schlag(GROSSE_TROMMEL, beginn + s, staerke - 6) for s in range(0, taktart, 2)]


# ---------------------------------------------------------------- Rhythmen für Akt 4 (15.12.2026)
# Motorik (gerader Puls des Krautrocks) für Kampf und Fahrt, Schlagwerk im 7/8 der Hochebene.


def motorik(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Motorik: große Trommel auf jedem Schlag, kleine Trommel auf 2 und 4, Hi-Hat in Achteln."""
    noten = [_schlag(HIHAT, beginn + i * 0.5, staerke - 12) for i in range(taktart * 2)]
    noten += [_schlag(GROSSE_TROMMEL, beginn + s, staerke) for s in range(taktart)]
    return noten + [_schlag(KLEINE_TROMMEL, beginn + s, staerke - 2) for s in range(1, taktart, 2)]


def sieben_schlag(beginn: float, taktart: int, takt: int, staerke: int = LEISE) -> list[Note]:
    """Schlagwerk im 7/8 (Schläge sind Achtel): große Trommel auf 1, Holzblock auf 3 und 5, Schellen."""
    noten = [_schlag(SCHELLENEI, beginn + s, staerke - 12) for s in range(taktart)]
    noten.append(_schlag(GROSSE_TROMMEL, beginn, staerke + 2))
    return noten + [_schlag(HOLZBLOCK, beginn + s, staerke - 4) for s in (2, 4) if s < taktart]


RHYTHMEN: dict[str, Rhythmus] = {
    "besen": besen,
    "klatschen": klatschen,
    "schellen": schellen,
    "schlagzeug": schlagzeug,
    "jazz": jazz,
    "marsch": marsch,
    "tamburin": tamburin,
    "uhr": uhr,
    "triangel": triangel,
    "zug": zug,
    "polka": polka,
    "habanera_schlag": habanera,
    "bossa_schlag": bossa,
    "zweite_linie": zweite_linie,
    "lope": lope,
    "motorik": motorik,
    "sieben_schlag": sieben_schlag,
}
