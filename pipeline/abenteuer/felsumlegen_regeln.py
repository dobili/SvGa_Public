"""Regeln zum Umlegen einer Felswand: was eine Spalte darf und wie sie sich verschiebt.

Warum: ``felsumlegen`` legt Felsbänder schräg und in Wellen (Befund des Autors 2.12.2026). Damit dabei
nichts Spielbares verloren geht, prüft dieses Modul je Spalte, welche Verschiebung erlaubt ist, und
führt sie im Raster der ``felslage.Lage`` aus.

Rolle im Gesamtbild: reine Logik ohne Bilder, von ``felsumlegen`` benutzt.
"""

from pipeline.abenteuer.felslage import Lage
from pipeline.abenteuer.klippenrolle import WAND, WASSER, Stapel

# Felder ohne Wand (Wasser zählt mit) zwischen der verschobenen Wand und der nächsten Wand.
GANG = 3
# Zinnen glätten: so viele Nachbarspalten je Seite bestimmen den Median.
ZINNE = 4
# Fenster für den Boden frei werdender Felder: Spalten je Seite, Reihen in die Tiefe.
FENSTER_BREITE, FENSTER_TIEFE = 6, 4
# Liegt dort nur Wasser und Fels, sucht es so weit in alle Richtungen (nie Wasser als neuer Boden).
FENSTER_WEIT = 8
# Gewicht eines Wegfelds beim Auszählen (ein Hundertstel eines anderen Bodens).
WEGGEWICHT = 0.01


def oberkante(lage: Lage, stapel: Stapel) -> int:
    """Oberste Reihe der zusammenhängenden Wand über dem Stapel (bis zur Hochfläche oder zum Rand)."""
    y = stapel.oben
    while y > 0 and lage.zeichen(stapel.x, y - 1) == WAND:
        y -= 1
    return y


def _darf_wand_werden(lage: Lage, x: int, reihen: range, boden: str) -> bool:
    """Ob die Felder Wand werden dürfen: Boden der Art neben der Wand, kein Weg, ungeschützt, von
    keinem festen Ding bedeckt (Gleis, Schild, Haus), und diese Art herrscht ringsum vor (ein Streifen
    am Wandfuß, etwa ein Saum oder Pfad, bleibt frei)."""
    return all(
        lage.zeichen(x, y) == boden
        and (x, y) not in lage.geschuetzt
        and (x, y) not in lage.fest
        and boden not in lage.wege
        and boden not in (WAND, WASSER)
        and _herrschend(lage, x, y) == boden
        for y in reihen
    )


def _herrschend(lage: Lage, x: int, y: int) -> str:
    """Der häufigste Boden um das Feld (``FENSTER_BREITE`` Spalten je Seite, zwei Reihen je Seite)."""
    zaehler: dict[str, int] = {}
    for b in range(y - 2, y + 3):
        for a in range(x - FENSTER_BREITE, x + FENSTER_BREITE + 1):
            z = lage.zeichen(a, b)
            if z not in (WAND, WASSER):
                zaehler[z] = zaehler.get(z, 0) + 1
    return max(zaehler, key=lambda z: (zaehler[z], z == lage.zeichen(x, y))) if zaehler else WAND


def _gang_frei(lage: Lage, x: int, reihen: range) -> bool:
    """Ob die Reihen frei von Wand sind (Wasser zählt als frei: Fels darf am Fluss stehen)."""
    return all(0 < y < len(lage.zeilen) - 1 and lage.zeichen(x, y) != WAND for y in reihen)


def _frei_oben(lage: Lage, x: int, oben: int) -> bool:
    """Ob die Wand oben frei steht und mitwandern darf: kein Fels darüber (Hochfläche) und kein Weg
    (dessen Rand bliebe sonst zackig, Befund Bergstraße beim Umlegen 2.12.2026)."""
    darueber = lage.zeichen(x, oben - 1)
    return oben > 0 and darueber != WAND and darueber not in lage.wege


def erlaubte_schuebe(lage: Lage, stapel: Stapel, weiteste: int) -> set[int]:
    """Alle Verschiebungen (Reihen, nach unten positiv), die diese Spalte verträgt.

    Nach unten: Die Felder unter dem Fuß werden Wand; sie müssen Boden der Art direkt unter dem Fuß
    sein, ungeschützt, und darunter bleiben ``GANG`` freie Felder. Nach oben (freistehende Wand):
    ebenso über der Oberkante. Unter einer Hochfläche (Wand bis zum Rand) wächst oder schrumpft nur
    der Fuß; die Wand bleibt mindestens so hoch wie der Stapel.
    Beispiel: Band mitten im Wald, Wege weit weg → −4 bis 4.
    """
    x, oben, unten = stapel.x, oberkante(lage, stapel), stapel.unten
    frei_oben = _frei_oben(lage, x, oben)
    erlaubt = {0}
    if x in lage.gebunden:
        return erlaubt
    weg_unten = lage.zeichen(x, unten + 1) in lage.wege  # der Fuß bleibt am Weg, sonst zackt sein Rand
    if lage.zeichen(x, oben - 1) in lage.wege:
        return erlaubt  # Weg an der Kante: dicker würde die Wand zur flachen Felsfläche (Bergstraße)
    for schub in range(1, weiteste + 1):
        neu = range(unten + 1, unten + schub + 1)
        if not _darf_wand_werden(lage, x, neu, lage.zeichen(x, unten + 1)):
            break
        ufer = lage.zeichen(x, unten + schub + 1) != WASSER  # ein Streifen Ufer bleibt am Fuß
        if ufer and _gang_frei(lage, x, range(unten + schub + 1, unten + schub + 1 + GANG)):
            erlaubt.add(schub)
    for schub in range(1, 0 if weg_unten else weiteste + 1):
        if frei_oben:
            neu = range(oben - schub, oben)
            if not _darf_wand_werden(lage, x, neu, lage.zeichen(x, oben - 1)):
                break
            if _gang_frei(lage, x, range(oben - schub - GANG, oben - schub)):
                erlaubt.add(-schub)
        elif unten - schub - oben + 1 >= stapel.unten - stapel.oben + 1:
            erlaubt.add(-schub)
    return erlaubt


def flaechenboden(lage: Lage, x: int, y: int, richtung: int) -> str:
    """Der Boden, den frei werdende Felder bekommen: der häufigste Boden in einem Fenster neben der
    Wand (13 Spalten breit, vier Reihen tief), damit ein Weg am Wandfuß nicht unter die Wand wächst.

    Beispiel: Wand über einem zwei Felder breiten Erdweg im Nadelwald → Nadelstreu.
    """
    for tiefe, breite in ((FENSTER_TIEFE, FENSTER_BREITE), (FENSTER_WEIT, FENSTER_WEIT)):
        zaehler: dict[str, int] = {}
        for b in range(y, y + richtung * tiefe, richtung):
            for a in range(x - breite, x + breite + 1):
                z = lage.zeichen(a, b)
                if z not in (WAND, WASSER):
                    # Wege zählen kaum: Ein frei werdendes Feld wird kein Stück Weg ins Nichts.
                    zaehler[z] = zaehler.get(z, 0) + (WEGGEWICHT if z in lage.wege else 1)
        if zaehler:
            return max(zaehler, key=lambda z: (zaehler[z], z == lage.zeichen(x, y)))
    return "."


def verschiebe_spalte(lage: Lage, stapel: Stapel, schub: int) -> None:
    """Die Wand der Spalte um ``schub`` Reihen verschieben (Raster der Lage ändert sich).

    Freistehend wandert die ganze Wand; unter einer Hochfläche nur der Fuß. Frei werdende Felder
    bekommen den Boden, der vorher daneben lag (oben der von oben, unten der von unten).
    """
    x, oben, unten = stapel.x, oberkante(lage, stapel), stapel.unten
    frei_oben = _frei_oben(lage, x, oben)
    boden_oben, boden_unten = flaechenboden(lage, x, oben - 1, -1), flaechenboden(lage, x, unten + 1, 1)
    neu_oben = oben + schub if frei_oben else oben
    neu_unten = unten + schub
    for y in range(min(oben, neu_oben), max(unten, neu_unten) + 1):
        if neu_oben <= y <= neu_unten:
            lage.zeilen[y][x] = WAND
        else:
            lage.zeilen[y][x] = boden_oben if y < neu_oben else boden_unten


def setze_lauf(lage: Lage, x: int, lauf: tuple[int, int], neu: tuple[int, int]) -> bool:
    """Die Wand der Spalte von den Reihen ``lauf`` (oben, unten) auf ``neu`` setzen, wenn erlaubt.

    Neue Wandfelder müssen ungeschützter Boden der Art neben der Wand sein; frei werdende Felder
    bekommen den Boden der Fläche daneben (``flaechenboden``). Ausgabe: ob gesetzt wurde.
    """
    (oben, unten), (neu_oben, neu_unten) = lauf, neu
    if neu_unten - neu_oben < unten - oben and oben > 0 and lage.zeichen(x, oben - 1) == WAND:
        return False
    # In gebundenen Spalten (Gleis am Fuß, Seil an der Kante) darf sich nur die Oberkante ändern,
    # und nirgends ein Feld, das ein festes Ding bedeckt.
    if (neu_oben != oben and lage.zeichen(x, oben - 1) in lage.wege) or (
        neu_unten != unten and lage.zeichen(x, unten + 1) in lage.wege
    ):
        return False  # Wegränder bleiben gerade, wie sie gebaut sind
    anders = set(range(min(oben, neu_oben), max(oben, neu_oben))) | set(
        range(min(unten, neu_unten) + 1, max(unten, neu_unten) + 1)
    )
    if (x in lage.gebunden and neu_unten != unten) or any((x, y) in lage.fest for y in anders):
        return False
    darueber, darunter = lage.zeichen(x, oben - 1), lage.zeichen(x, unten + 1)
    if not (
        _darf_wand_werden(lage, x, range(neu_oben, oben), darueber)
        and _darf_wand_werden(lage, x, range(unten + 1, neu_unten + 1), darunter)
    ):
        return False
    boden_oben, boden_unten = flaechenboden(lage, x, oben - 1, -1), flaechenboden(lage, x, unten + 1, 1)
    for y in range(min(oben, neu_oben), max(unten, neu_unten) + 1):
        if neu_oben <= y <= neu_unten:
            lage.zeilen[y][x] = WAND
        else:
            lage.zeilen[y][x] = boden_oben if y < neu_oben else boden_unten
    return True


def _haeufigste(werte: list[int]) -> int:
    """Häufigster Wert; bei Gleichstand der mittlere der häufigsten (Median)."""
    anzahl = {w: werte.count(w) for w in werte}
    beste = sorted(w for w, n in anzahl.items() if n == max(anzahl.values()))
    return beste[len(beste) // 2]


def entzinne(lage: Lage, stapel: list[Stapel], hoehe: int) -> list[tuple[int, tuple, tuple]]:
    """Zinnen und Kerben glätten: Ober- und Unterkante jeder Spalte auf den häufigsten Wert
    ihrer Nachbarschaft (``ZINNE`` Spalten je Seite) setzen, bevor die Wand neu gelegt wird.

    Warum: Befunde der Kartenblick-Helfer (2.12.2026): gleichförmige Kerben an der Kante und
    „Zinnen“ am Wandfuß (Canyonrand, Diner, Ghost Town). Ein- und zweifeldrige Zähne sind kein Fels.
    Ausgabe: die Änderungen (Spalte, alter Lauf, neuer Lauf) für die Fassungen der Szene.
    Sonderfall: Unter einer Hochfläche bleibt die Oberkante; die Wand bleibt mindestens ``hoehe``
    Reihen hoch.
    """
    laeufe = {s.x: (oberkante(lage, s), s.unten) for s in stapel}
    geaendert = []
    for x, (oben, unten) in laeufe.items():
        nachbarn = [laeufe[a] for a in range(x - ZINNE, x + ZINNE + 1) if a in laeufe]
        frei_oben = oben > 0 and lage.zeichen(x, oben - 1) != WAND
        neu_oben = _haeufigste([o for o, _ in nachbarn]) if frei_oben else oben
        neu_unten = _haeufigste([u for _, u in nachbarn])
        if neu_unten - neu_oben + 1 < hoehe or (neu_oben, neu_unten) == (oben, unten):
            continue
        if setze_lauf(lage, x, (oben, unten), (neu_oben, neu_unten)):
            geaendert.append((x, (oben, unten), (neu_oben, neu_unten)))
    return geaendert
