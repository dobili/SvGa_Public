"""Raster als Bitreihen: freie Rechtecke und zusammenhängende Flächen ohne Schleife über Zellen.

Warum (24.12.2026): Die Prüfer der Begehbarkeit (engstelle.py, durchlass.py) gingen jede Karte Zelle
für Zelle ab, mehrere Millionen Schritte je Prüfer. Hier ist jede Reihe eine Ganzzahl, Bit x steht für
Spalte x; Verschieben und Verknüpfen rechnen eine ganze Reihe auf einmal, wie Bitboards im Schach.
Die Regeln stehen weiter in engstelle.py, hier steht nur das Rechnen.

Abhängigkeiten: nur die Standardbibliothek. Genutzt von engstelle.py.
"""

from collections.abc import Iterable, Iterator

Feld = tuple[int, int]
Reihen = list[int]
_ZU_ZIFFERN = bytes.maketrans(b"\x00\x01", b"01")
_ZU_BYTES = bytes.maketrans(b"01", b"\x00\x01")


def aus_gesperrt(gesperrt: Iterable[Feld], breite: int, hoehe: int) -> Reihen:
    """Die freien Zellen als Bitreihen. Zellen außerhalb der Karte zählen nicht.

    Beispiel: gesperrt {(1, 0)}, Karte 3 × 1 → [0b101].
    """
    voll = (1 << breite) - 1
    reihen = [voll] * hoehe
    for x, y in gesperrt:
        if 0 <= x < breite and 0 <= y < hoehe:
            reihen[y] &= ~(1 << x)
    return reihen


def aus_bytes(feld: bytes | bytearray, breite: int) -> Reihen:
    """Ein Feld mit einem Byte je Zelle (0 oder 1, Reihe für Reihe) als Bitreihen."""
    ziffern = bytes(feld).translate(_ZU_ZIFFERN)
    return [int(ziffern[i : i + breite][::-1], 2) for i in range(0, len(ziffern), breite)]


def als_bytes(reihen: Reihen, breite: int) -> bytearray:
    """Umkehrung von ``aus_bytes``."""
    feld = bytearray()
    for r in reihen:
        feld += format(r, f"0{breite}b").encode()[::-1].translate(_ZU_BYTES)
    return feld


def spalten(reihe: int) -> Iterator[int]:
    """Die gesetzten Spalten einer Reihe, von links. Beispiel: 0b101 → 0, 2."""
    while reihe:
        letztes = reihe & -reihe
        yield letztes.bit_length() - 1
        reihe ^= letztes


def rechtecke(frei: Reihen, kb: int, kh: int) -> Reihen:
    """Die linken oberen Ecken aller freien Rechtecke von ``kb`` × ``kh`` Zellen (ganz in der Karte)."""
    waag = []
    for reihe in frei:
        for _ in range(kb - 1):
            reihe &= reihe >> 1
        waag.append(reihe)
    # Rechts vom Rand stehen Nullen; bei kb Verschiebungen fallen Rechtecke über den Rand von selbst weg.
    aus = []
    for y in range(len(waag)):
        if y + kh > len(waag):
            aus.append(0)
            continue
        reihe = waag[y]
        for weitere in waag[y + 1 : y + kh]:
            reihe &= weitere
        aus.append(reihe)
    return aus


def _laufe(reihe: int, rechts: int, links: int, breite: int) -> int:
    """Breitet eine Reihe waagrecht aus (Schrittweite verdoppelt sich, Kogge-Stone).

    ``rechts``: Zellen, die man von links betreten darf; ``links``: die man von rechts betreten darf.
    """
    nach_rechts, nach_links, weite = reihe, reihe, 1
    while weite < breite:
        nach_rechts |= rechts & (nach_rechts << weite)
        rechts &= rechts << weite
        nach_links |= links & (nach_links >> weite)
        links &= links >> weite
        weite *= 2
    return nach_rechts | nach_links


def flute(start: Reihen, frei: Reihen, waag: Reihen, senk: Reihen, breite: int) -> Reihen:
    """Alle Zellen, die von ``start`` aus in Schritten nach links, rechts, oben, unten erreichbar sind.

    Eingaben: Startzellen, freie Zellen; ``waag`` erlaubt den Schritt zwischen x und x + 1 derselben
    Reihe, ``senk`` den zwischen y und y + 1 derselben Spalte (je an der linken oder oberen Zelle).
    Ausgabe: die erreichten Zellen, die Startzellen eingeschlossen.
    """
    hoehe = len(frei)
    rechts = [(w << 1) & f & (g << 1) for w, f, g in zip(waag, frei, frei, strict=True)]
    links = [w & f & (f >> 1) for w, f in zip(waag, frei, strict=True)]
    erreicht = [0] * hoehe
    offen = {y: reihe for y, reihe in enumerate(start) if reihe}
    while offen:
        y, neu = offen.popitem()
        reihe = _laufe(erreicht[y] | neu, rechts[y], links[y], breite)
        neu = reihe & ~erreicht[y]
        if not neu:
            continue
        erreicht[y] = reihe
        if y + 1 < hoehe and (unten := neu & senk[y] & frei[y + 1] & ~erreicht[y + 1]):
            offen[y + 1] = offen.get(y + 1, 0) | unten
        if y > 0 and (oben := neu & senk[y - 1] & frei[y - 1] & ~erreicht[y - 1]):
            offen[y - 1] = offen.get(y - 1, 0) | oben
    return erreicht
