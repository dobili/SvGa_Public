"""Engstellen durch feine Sperren: Passt der Held noch durch?

Warum: Mit feinen Sperren (``kollisionfein.py``, Wunsch des Autors, 16.11.2026) kann eine Lücke
schmaler werden als der Held. Der Held stößt mit einem Fußkörper von 12 × 4 Pixeln an
(``oberwelt/heldkoerper.ts``, seit 30.11.2026; vorher 12 × 12); durch eine Lücke von drei Vierteln
einer Kachel passt er gerade noch, durch eine halbe nicht mehr.

Regel: Die Erreichbarkeit rechnet auf einem Raster von 4 Pixeln mit einem Körper von 12 × 4 Pixeln
(3 × 1 Zellen, ``HELD``), wie die Arcade-Physik der App den Helden schiebt. Weil alle feinen Sperren auf
4 Pixel ausgerichtet sind, passt der Held genau dann durch, wenn ein Weg auf diesem Raster frei ist
(Möbel mit Feinschub zählen mit jeder berührten Zelle, etwas strenger als die App).
- Befund: Ein Ziel (Auslöser, Übergang, Figur), das ohne die feinen Felder erreichbar war, ist mit
  ihnen nicht mehr erreichbar (ein Durchgang ist schmaler als 12 Pixel).
- Hinweis: Ein Weg zu einem Ziel wird enger als 16 Pixel (eine Kachel), der Held passt aber noch.
Ein Auslöser zählt als erreicht, wenn der Fußkörper des Helden auf seiner Kachel liegt (wie
``oberwelt/ausloeserebene.ts`` mit ``heldkoerper.fusskachel``); eine Figur oder ein Auslöser auf
gesperrter Kachel, wenn sie auf einer Nachbarkachel liegt. Gestartet wird auf dem Auslöser
``start``, sonst auf dem ersten Auslöser nach Namen. Läuft nur für Szenen mit feinen Feldern oder
feinen Möbelmasken.
"""

from collections import deque

from pipeline.abenteuer.kollisionfein import (
    FELDER,
    ZP,
    Z,
    hat_fein,
    hat_feine_moebel,
    kacheln_aus,
    sperrzellen,
)

K = 16
# Fußkörper des Helden in Zellen (Breite, Höhe): 12 × 4 px, oberwelt/heldkoerper.ts KOERPER_ZELLEN.
HELD = (3, 1)
# Oberkante des Fußkörpers unter dem Punkt des Helden (Mitte der Fußkachel), heldkoerper.ts.
KOERPER_OBEN = 4
# Halbe Breite des Fußkörpers in Pixeln (heldkoerper.ts KOERPER_HALB).
KOERPER_HALB = 6
# Unterkante des Fußkörpers (Fußlinie) unter dem Punkt des Helden (heldkoerper.ts KOERPER_UNTEN).
KOERPER_UNTEN = 8
# Mitte des Fußkörpers unter dem Punkt des Helden (heldkoerper.ts KOERPER_MITTE).
KOERPER_MITTE = (KOERPER_OBEN + KOERPER_UNTEN) // 2
KACHELKOERPER = 4  # eine ganze Kachel (16 × 16 px), für den Hinweis
# Körpertiefe in Zellen (oberwelt/koerpertiefe.ts): So hoch muss ein freies Rechteck in den Spalten des
# Körpers sein, das ihn enthält (die Höhe des alten Körpers, 12 px).
KOERPERTIEFE = 3
Feld = tuple[int, int]
NACHBARN = ((1, 0), (-1, 0), (0, 1), (0, -1))
Koerper = int | tuple[int, int]


def masse(koerper: Koerper) -> tuple[int, int]:
    """(Breite, Höhe) eines Körpers in Zellen; eine Zahl steht für einen quadratischen Körper."""
    return (koerper, koerper) if isinstance(koerper, int) else koerper


def punkt_der_lage(x: int, y: int) -> tuple[int, int]:
    """Punkt des Helden (Pixel, Mitte der Fußkachel im Ruhestand) zur Lage seines Fußkörpers mit der
    linken oberen Zelle (x, y): Mitte in x, Oberkante ``KOERPER_OBEN`` unter dem Punkt.

    Beispiel: Lage (11, 55) → (50, 216): Fußkörper x 44 bis 56, y 220 bis 224.
    """
    return x * ZP + KOERPER_HALB, y * ZP - KOERPER_OBEN


def _rechtecke(gesperrt: set, breite: int, hoehe: int, kb: int, kh: int) -> bytearray:
    """Je Zelle (linke obere Ecke), ob ein Rechteck von ``kb`` × ``kh`` Zellen dort frei ist."""
    zeile_frei = bytearray(breite * hoehe)
    for y in range(hoehe):
        lauf = 0
        for x in range(breite - 1, -1, -1):
            lauf = 0 if (x, y) in gesperrt else lauf + 1
            zeile_frei[y * breite + x] = 1 if lauf >= kb else 0
    frei = bytearray(breite * hoehe)
    for x in range(breite):
        lauf = 0
        for y in range(hoehe - 1, -1, -1):
            lauf = lauf + 1 if zeile_frei[y * breite + x] else 0
            frei[y * breite + x] = 1 if lauf >= kh else 0
    return frei


def stellplaetze(
    gesperrt: set, breite: int, hoehe: int, koerper: Koerper, tiefe: int = KOERPERTIEFE
) -> bytearray:
    """Je Zelle (linke obere Ecke des Körpers), ob ein Körper von ``koerper`` Zellen dort frei steht.

    Eingaben: gesperrte Zellen, Breite und Höhe der Karte in Zellen, Körper (Breite, Höhe) in Zellen
    oder eine Zahl (quadratisch), Körpertiefe in Zellen. Ausgabe: 1 = frei.
    Körpertiefe (oberwelt/koerpertiefe.ts, 30.11.2026): Ist der Körper flacher als ``tiefe``, muss in
    seinen Spalten ein freies Rechteck von ``tiefe`` Zellen Höhe liegen, das ihn enthält; sonst
    schlüpfte der Fußkörper durch Ritzen zwischen zwei Bildern, die der alte Körper nie fand.
    Beispiel: eine freie Fläche von 4 × 4 Zellen mit Körper 3 → die Ecken (0, 0) bis (1, 1); mit dem
    Fußkörper (3, 1) → (0, 0) bis (1, 3); eine Ritze von einer Zelle Höhe → keine Lage.
    """
    kb, kh = masse(koerper)
    frei = _rechtecke(gesperrt, breite, hoehe, kb, kh)
    if kh >= tiefe:
        return frei
    tief = _rechtecke(gesperrt, breite, hoehe, kb, tiefe)
    spiel = tiefe - kh
    for y in range(hoehe):
        for x in range(breite):
            i = y * breite + x
            if frei[i] and not any(y >= k and tief[(y - k) * breite + x] for k in range(spiel + 1)):
                frei[i] = 0
    return frei


class Laufgitter:
    """Lagen eines Körpers und die erlaubten Schritte zwischen ihnen (Zellen von 4 Pixeln).

    Warum (30.11.2026): Mit Körpertiefe genügt es nicht, dass zwei Nachbarlagen frei sind. In der App
    gleitet der Held pixelweise; zwischen zwei Lagen berührt der Fußkörper eine Zellspalte oder
    -reihe mehr, und dort muss die Körpertiefe auch reichen (``koerpertiefe.ts`` prüft jede Lage in
    Pixeln). Sonst schlüpfte er schräg an zwei Ecken vorbei, die 8 Pixel auseinanderliegen (Diner
    Maple Falls, hinter die Theke). Ein Schritt nach rechts gilt, wenn der um eine Spalte breitere
    Körper dort steht, einer nach unten, wenn der um eine Reihe höhere es tut. Für quadratische Körper
    ohne Tiefenregel ist das dasselbe wie „beide Lagen frei“.
    """

    def __init__(self, gesperrt: set, breite: int, hoehe: int, koerper: Koerper) -> None:
        kb, kh = masse(koerper)
        self.breite, self.hoehe = breite, hoehe
        self.frei = stellplaetze(gesperrt, breite, hoehe, koerper)
        self._waag = stellplaetze(gesperrt, breite, hoehe, (kb + 1, kh))
        self._senk = stellplaetze(gesperrt, breite, hoehe, (kb, kh + 1))

    def steht(self, x: int, y: int) -> bool:
        """Ob der Körper mit der linken oberen Zelle (x, y) frei steht."""
        return 0 <= x < self.breite and 0 <= y < self.hoehe and bool(self.frei[y * self.breite + x])

    def nachbarn(self, x: int, y: int) -> list[Feld]:
        """Die Lagen, in die der Körper von (x, y) aus einen Schritt gehen kann."""
        b = self.breite
        ziele = []
        for dx, dy in NACHBARN:
            n = (x + dx, y + dy)
            if not self.steht(*n):
                continue
            ecke = (min(x, n[0]), min(y, n[1]))
            schritt = self._waag if dy == 0 else self._senk
            if schritt[ecke[1] * b + ecke[0]]:
                ziele.append(n)
        return ziele


def mittenkachel(x: int, y: int, koerper: Koerper) -> Feld:
    """Die Kachel unter der Mitte eines Körpers mit der Ecke in Zelle (x, y) (beim Fußkörper die
    Kachel seiner Füße, wie ``heldkoerper.kachelDerLage``)."""
    kb, kh = masse(koerper)
    return ((x * ZP + kb * ZP // 2) // K, (y * ZP + kh * ZP // 2) // K)


def erreichte_lagen(gitter: Laufgitter, koerper: Koerper, start: set[Feld]) -> set[Feld]:
    """Die Lagen des Körpers, die von einer Lage mit der Mitte auf einer Kachel aus ``start``
    erreichbar sind; ohne ``start`` alle freien Lagen."""
    b = gitter.breite
    offen = deque(
        (x, y)
        for y in range(gitter.hoehe)
        for x in range(b)
        if gitter.frei[y * b + x] and (not start or mittenkachel(x, y, koerper) in start)
    )
    gesehen = set(offen)
    while offen:
        for n in gitter.nachbarn(*offen.popleft()):
            if n not in gesehen:
                gesehen.add(n)
                offen.append(n)
    return gesehen


def erreichte_kacheln(gesperrt: set, groesse: Feld, koerper: Koerper, start: set[Feld]) -> set[Feld]:
    """Die Kacheln, auf denen die Mitte des Körpers stehen kann, ausgehend von ``start``.

    Beispiel: ein Gang von 2 Zellen Breite → mit Körper 3 nur die Startkachel selbst.
    """
    if not start:
        return set()
    gitter = Laufgitter(gesperrt, groesse[0] * Z, groesse[1] * Z, koerper)
    return {mittenkachel(x, y, koerper) for x, y in erreichte_lagen(gitter, koerper, start)}


def an_sperre_darueber(gesperrt: set, stellen: list[tuple[int, int]]) -> frozenset:
    """Punkte des Helden, deren Fußkörper direkt unter einer gesperrten Zelle steht.

    Warum (30.11.2026): Mit dem Fußkörper kommt der Held von unten bis 4 px an eine Wand heran. Eine
    Grubenlampe an der Wand (Steinbruch, n7Grubenlampe) reicht im Bild tiefer als sein Fuß; er steht
    trotzdem davor, nicht dahinter (konturkollision_tiefe.dahinter_falsch)."""
    ergebnis = set()
    for x, y in stellen:
        zx, zy = (x - KOERPER_HALB) // ZP, (y + KOERPER_OBEN) // ZP - 1
        if any((zx + i, zy) in gesperrt for i in range(HELD[0])):
            ergebnis.add((x, y))
    return frozenset(ergebnis)


def _ziele(szene: dict) -> dict[str, tuple[set[Feld], bool]]:
    """Name → (Kacheln, nur ansehen von nebenan). Figuren schaut man von nebenan an."""
    ziele: dict[str, tuple[set[Feld], bool]] = {}
    for a in szene.get("ausloeser", []):
        felder, _ = ziele.setdefault(a["name"], (set(), bool(a.get("auf_moebel"))))
        felder.add(tuple(a["feld"]))
    for f in szene.get("figuren", []):
        ziele[f"Figur {f['name']}"] = ({tuple(f["feld"])}, True)
    return ziele


def _erreicht(
    felder: set[Feld], nebenan: bool, kacheln: set[Feld], gesperrt: set[Feld], figur: bool = False
) -> bool:
    """Ob ein Ziel erreicht ist; eine Figur auch über die Theke (karten.ueber_theke, wie die App)."""
    from pipeline.abenteuer.karten import ueber_theke

    nah = {(x + dx, y + dy) for x, y in felder for dx, dy in NACHBARN}
    if figur and any(ueber_theke(f, kacheln, gesperrt) for f in felder):
        return True
    if nebenan or felder <= gesperrt:
        return bool((nah | felder) & kacheln)
    return bool(felder & kacheln)


def ohne_fein(szene: dict) -> dict:
    """Die Szene ohne feine Felder und feine Möbelmasken (der Vergleich „vorher“)."""
    grob = {k: v for k, v in szene.items() if k not in FELDER}
    grob["objekte"] = [{k: v for k, v in e.items() if k != "maske_fein"} for e in szene.get("objekte", [])]
    return grob


def pruefe_engstellen(szene: dict, zeilen: list[str], gesetzt: list[dict], moebel: dict) -> tuple[list, list]:
    """(Befunde, Hinweise) zu Engstellen durch feine Sperren; leer ohne feine Felder.

    Beispiel: Ein Gang von einer Kachel Breite bekommt auf beiden Seiten ein feines Viertel → der
    Gang ist 8 px breit, die Tür dahinter unerreichbar → Befund „Engstelle: tuer ist mit den feinen
    Sperren nicht mehr erreichbar (Durchgang schmaler als 12 px)“.
    """
    if not hat_fein(szene) and not hat_feine_moebel(gesetzt):
        return [], []
    from pipeline.abenteuer.figurensperre import fusszellen
    from pipeline.abenteuer.kartenbau import platziere

    grob = ohne_fein(szene)
    # Figuren sperren ihren Fußstreifen (seit 30.11.2026 abends, figurensperre.fusszellen); ihr
    # Rücken hängt an den Sperren der Kachel darüber, also an beiden Fassungen gleich gemessen.
    grund = sperrzellen(zeilen, gesetzt, szene)
    figuren = fusszellen(szene, gesetzt, moebel, grund)
    mit = grund | figuren
    # „Vorher“ auch ohne die feinen Masken des Katalogs (feinmasken.py, KARTENREGELN 10.88).
    grobkatalog = {n: {k: v for k, v in a.items() if k != "maske_fein"} for n, a in moebel.items()}
    ohne = sperrzellen(zeilen, platziere(grob, grobkatalog)[0], grob) | figuren
    ziele = _ziele(szene)
    if not ziele:
        return [], []
    startname = "start" if "start" in ziele else sorted(ziele)[0]
    start = ziele[startname][0]
    groesse = (len(zeilen[0]), len(zeilen))
    erreicht = {
        (art, koerper): erreichte_kacheln(zellen, groesse, koerper, start)
        for art, zellen in (("mit", mit), ("ohne", ohne))
        for koerper in (HELD, KACHELKOERPER)
    }
    gesperrt = {"mit": kacheln_aus(mit), "ohne": kacheln_aus(ohne)}
    befunde, hinweise = [], []
    for name, (felder, nebenan) in sorted(ziele.items()):
        if name == startname:
            continue
        figur = name.startswith("Figur ")
        ist = {
            (art, k): _erreicht(felder, nebenan, erreicht[(art, k)], gesperrt[art], figur)
            for art, k in erreicht
        }
        if ist[("ohne", HELD)] and not ist[("mit", HELD)]:
            befunde.append(
                f"Engstelle: {name} {sorted(felder)} ist mit den feinen Sperren nicht mehr erreichbar "
                "(Durchgang schmaler als 12 px)"
            )
        elif ist[("ohne", KACHELKOERPER)] and not ist[("mit", KACHELKOERPER)]:
            hinweise.append(f"Engstelle: Der Weg zu {name} {sorted(felder)} wird enger als 16 px")
    return befunde, hinweise
