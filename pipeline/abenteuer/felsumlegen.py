"""Befehl: Felswände einer Szene natürlich umlegen (schräg, vor und zurück) statt gerade.

Warum: Befund des Autors (2.12.2026, Zedernpfad): Felswände liefen gerade über die Karte, nur um
eine Reihe versetzt. Dieses Werkzeug verschiebt jede Spalte eines Felsbands um einige Reihen nach
oben oder unten, sodass die Wand schräg nach hinten und vorn läuft, mit Nasen und Buchten; die
Zeichnung (``felsbahn``) macht aus den Sprüngen um eine oder zwei Reihen schräge Wände.

Was bleibt (Prüfungen erreichbarkeit, ansprechziel, uebergang, weltpuzzle, klippenband):
- Kartenränder (je ``RAND`` Spalten) und die Enden jedes Bands (Treppen, Wasserfälle, Lücken,
  Wege) behalten ihre Reihen; dazwischen gleitet die Wand und kehrt dorthin zurück.
- Die Wand deckt nur Boden derselben Art wie der Boden neben ihr (keine Wege, kein Wasser), keine
  Auslöser, Figuren, Laufwege, Sperren und kein festes Ding (Haus, Gleis, Schild); zur nächsten Wand
  bleiben ``GANG`` Felder frei, am Wasser ein Uferstreifen. Liegt ein Weg an Kante oder Fuß, bleibt
  diese Seite, wo sie ist. An die Wand gebundene Dinge (Seil, Wasserfall, Gleis) halten ihre Spalten.
- Natur und Kleinkram (Bäume, Steine, Kakteen, Farn, Äste), die danach im Fels oder direkt an ihm
  stünden, rücken auf das nächste freie Feld derselben Bodenart; das Werkzeug meldet jede Stelle.
- Zinnen (gleichförmige Kerben) werden vorher geglättet; ein Band, das dadurch nicht weniger gerade
  wird, bleibt, wie es war.

Szenen mit Fassungen (``-meisterschaft``, ``-mine-offen``, ``-steg-neu``, ``-neon``) werden mit
der Grundszene gemeinsam umgelegt: dieselbe Verschiebung, erlaubt nur, was in allen erlaubt ist.

Ablauf (im Hauptordner): python -m pipeline.abenteuer.felsumlegen SZENE [FASSUNG …] [--trocken]
Ausgabe: geänderte Szenendateien (ohne ``--trocken``), Liste der verschobenen Möbel.
"""

import argparse
import json
import random
from pathlib import Path

from pipeline.abenteuer.felsgerade import ZIEL, laengste_gerade, messung
from pipeline.abenteuer.felslage import Lage, nachbessern
from pipeline.abenteuer.felsumlegen_regeln import (
    entzinne,
    erlaubte_schuebe,
    setze_lauf,
    verschiebe_spalte,
)
from pipeline.abenteuer.kartenbau import INHALTE, raster
from pipeline.abenteuer.klippenband import gerade_stuecke, sichtbar
from pipeline.abenteuer.klippenrolle import HOEHE_STANDARD, Stapel, baender

# Kartenränder: so viele Spalten links und rechts bleiben, wie sie sind (Nachbarkarten).
RAND = 2
# Weiteste Verschiebung einer Spalte in Reihen und kürzestes Band, das umgelegt wird.
WEITESTE, KUERZESTES = 4, 7
# Spalten bis zum nächsten Wendepunkt (zufällig dazwischen, plus eins).
ZIEL_ABSTAND = (4, 9)
# So viele Saaten probiert das Werkzeug je Band, bis die Wand nirgends länger als ZIEL gerade läuft.
VERSUCHE = 40
# Kleinster Höhenwechsel zwischen zwei Wendepunkten (Anteil des Spielraums).
WECHSEL = 0.35
# Ebenes Stück an einem Wendepunkt (Spalten, 0 heißt keins).
RAST = (0, 3)
# Kosten eines Fußsprungs um zwei Reihen und um mehr (Vor- oder Rücksprung mit Ecke).
SPRUNG2, SPRUNG_WEIT = 1.5, 6.0


def wunschlinie(spalten: list[int], saat: str) -> dict[int, float]:
    """Gewünschte Lage des Wandfußes je Spalte als Anteil (0 ganz oben, 1 ganz unten) des Spielraums.

    Wendepunkte alle ``ZIEL_ABSTAND`` Spalten, abwechselnd höher und tiefer (mindestens
    ``WECHSEL`` des Spielraums), manche mit einem kurzen ebenen Stück (``RAST``); dazwischen gerade
    verbunden (schräge Abschnitte verschiedener Neigung). Beispiel: 0.5, 0.1 (zwei Spalten eben),
    0.7, 0.3, 1.0 … je vier bis zehn Spalten.
    """
    zufall = random.Random(saat)
    punkte, x, wert = [(spalten[0], 0.5)], spalten[0], 0.5
    while x < spalten[-1]:
        x = min(spalten[-1], x + zufall.randint(*ZIEL_ABSTAND))
        hoeher = wert > 0.5 if zufall.random() < 0.8 else wert <= 0.5
        wert = (
            zufall.uniform(0, max(0.0, wert - WECHSEL))
            if hoeher
            else zufall.uniform(min(1.0, wert + WECHSEL), 1)
        )
        punkte.append((x, wert))
        rast = zufall.randint(*RAST)
        if rast and x + rast < spalten[-1]:
            x += rast
            punkte.append((x, wert))
    linie = {}
    for (x0, w0), (x1, w1) in zip(punkte, punkte[1:], strict=False):
        for x in range(x0, x1 + 1):
            linie[x] = w0 + (w1 - w0) * (x - x0) / max(1, x1 - x0)
    return linie


def verlauf(
    spalten: list[int], fuesse: dict[int, int], erlaubt: dict[int, set[int]], saat: str
) -> dict[int, int]:
    """Verschiebung je Spalte eines Bands (Viterbi): nah an der Wunschlinie, Fuß springt selten weit.

    Eingaben: Spalten des Bands (aufsteigend), Fußreihe je Spalte, erlaubte Verschiebungen, Saat.
    Ausgabe: Spalte → Verschiebung. Kosten: Abstand des neuen Fußes zur Wunschlinie im Spielraum der
    Spalte (höchster bis tiefster erlaubter Fuß); ein Sprung des Fußes um zwei Reihen kostet
    ``SPRUNG2``, weiter ``SPRUNG_WEIT``. Beispiel: 20 freie Spalten → der Fuß steigt schräg, fällt,
    steigt. Sonderfall: Wo nichts erlaubt ist (Wege, Figuren), bleibt die Wand, wo sie ist.
    """
    linie = wunschlinie(spalten, saat)
    kosten: dict[int, tuple[float, list[int]]] = {0: (0.0, [])}
    vorige = None
    for x in spalten:
        moegliche = sorted(erlaubt.get(x, {0}))
        tief, hoch = fuesse[x] + moegliche[0], fuesse[x] + moegliche[-1]
        wunsch = tief + linie[x] * (hoch - tief)
        neu: dict[int, tuple[float, list[int]]] = {}
        for schub in moegliche:
            fuss = fuesse[x] + schub
            beste = None
            for alt, (summe, weg) in kosten.items():
                sprung = 0 if vorige is None else abs(fuss - (fuesse[vorige] + alt))
                strafe = 0 if sprung <= 1 else SPRUNG2 if sprung == 2 else SPRUNG_WEIT
                wert = summe + strafe + abs(fuss - wunsch)
                if beste is None or wert < beste[0]:
                    beste = (wert, [*weg, schub])
            neu[schub] = beste
        kosten, vorige = neu, x
    _, weg = kosten.get(0) or min(kosten.values())
    return dict(zip(spalten, weg, strict=False))


def _bester_verlauf(
    spalten: list[int], fuesse: dict, erlaubt: dict, saat: str, feste: dict
) -> dict[int, int]:
    """Der Verlauf mit der kürzesten geraden Strecke aus ``VERSUCHE`` Saaten (bei Gleichstand der
    erste); ``feste`` sind die Füße der Spalten am Kartenrand, die bleiben, wie sie sind."""
    beste, wert = {}, None
    for versuch in range(VERSUCHE):
        schuebe = verlauf(spalten, fuesse, erlaubt, f"{saat}/{versuch}")
        alle = {**feste, **{x: fuesse[x] + schuebe[x] for x in spalten}}
        band = tuple(Stapel(x, 0, alle[x]) for x in sorted(alle))
        gerade = laengste_gerade(band)[0]
        if wert is None or gerade < wert:
            beste, wert = schuebe, gerade
        if gerade <= ZIEL:
            break
    return beste


def _gruppe_lesen(namen: list[str]) -> list[tuple[Path, dict]]:
    return [(p := INHALTE / "szenen" / f"{n}.json", json.loads(p.read_text("utf-8"))) for n in namen]


def _aktuell(lagen: list[Lage], band: tuple[Stapel, ...], hoehe: int, grund: dict) -> tuple[Stapel, ...]:
    """Das Band im jetzigen Raster, das an der Stelle des alten liegt (dieselben Spalten, Reihen
    höchstens ``WEITESTE`` daneben); Stapel außerhalb der Spalten des alten Bands zählen nicht."""
    zeilen = ["".join(z) for z in lagen[0].zeilen]
    alt = {s.x: s for s in band}
    beste: tuple[Stapel, ...] = ()
    for neu in baender(tuple(zeilen), hoehe):
        treffer = tuple(
            s
            for s in sichtbar(grund, zeilen, neu)
            if s.x in alt and abs(s.unten - alt[s.x].unten) <= WEITESTE + 2
        )
        beste = max(beste, treffer, key=len)
    return beste


def _versuch(
    lagen: list[Lage], band: tuple[Stapel, ...], hoehe: int, saat: str, glaetten: bool
) -> tuple[int, int]:
    """Ein Versuch an einem Band: wahlweise erst Zinnen glätten, dann umlegen (ändert die Lagen).
    Ausgabe: (geglättete Spalten, verschobene Spalten)."""
    grund = {"wandart": True} if lagen[0].wandart else {}
    breite = len(lagen[0].zeilen[0])
    innen = [s for s in band if RAND <= s.x < breite - RAND]
    geglaettet = []
    if glaetten and len({s.x for s in innen}) == len(innen):
        geglaettet = entzinne(lagen[0], innen[2:-2], hoehe)
        for lage in lagen[1:]:
            for x, lauf, neu in geglaettet:
                setze_lauf(lage, x, lauf, neu)
    jetzt = _aktuell(lagen, band, hoehe, grund)
    stapel = {s.x: s for s in jetzt}
    spalten = sorted(x for x in stapel if RAND <= x < breite - RAND)
    if len(spalten) < KUERZESTES:
        return len(geglaettet), 0
    enden = {spalten[0], spalten[1], spalten[-2], spalten[-1], band[0].x, band[-1].x}
    erlaubt = {
        x: {0}
        if x in enden
        else set.intersection(*(erlaubte_schuebe(lage, stapel[x], WEITESTE) for lage in lagen))
        for x in spalten
    }
    fuesse = {x: stapel[x].unten for x in spalten}
    feste = {s.x: s.unten for s in jetzt if s.x not in fuesse}
    schuebe = _bester_verlauf(spalten, fuesse, erlaubt, saat, feste)
    for lage in lagen:
        for x, schub in schuebe.items():
            if schub:
                verschiebe_spalte(lage, stapel[x], schub)
    return len(geglaettet), sum(1 for s in schuebe.values() if s)


def _lege_band(lagen: list[Lage], band: tuple[Stapel, ...], hoehe: int, saat: str) -> str:
    """Ein Band umlegen, mit und ohne vorheriges Glätten der Zinnen; es gilt der Versuch mit der
    kürzesten geraden Strecke, der keine Wand über ``klippenband.GERADE_HOECHSTENS`` Felder in einer
    Reihe hinterlässt. Wird das Band so nicht weniger gerade, bleibt es, wie es war.
    Ausgabe: Meldung (leer, wenn nichts geändert wurde)."""
    grund = {"wandart": True} if lagen[0].wandart else {}
    sicherung = [[list(z) for z in lage.zeilen] for lage in lagen]
    vorher, bestes = laengste_gerade(band)[0], None
    for glaetten in (True, False):
        zahlen = _versuch(lagen, band, hoehe, saat, glaetten)
        neu = _aktuell(lagen, band, hoehe, grund)
        nachher = laengste_gerade(neu)[0]
        if nachher < vorher and not gerade_stuecke(neu) and (bestes is None or nachher < bestes[0]):
            bestes = (nachher, zahlen, [[list(z) for z in lage.zeilen] for lage in lagen])
        for lage, zeilen in zip(lagen, sicherung, strict=False):
            lage.zeilen = [list(z) for z in zeilen]
    if bestes is None:
        return ""
    nachher, (geglaettet, bewegt), stand = bestes
    for lage, zeilen in zip(lagen, stand, strict=False):
        lage.zeilen = zeilen
    return f"{geglaettet} Spalten geglättet, {bewegt} verschoben, gerade {vorher} → {nachher}"


def lege_um(namen: list[str], trocken: bool = False, zeigen: bool = False) -> list[str]:
    """Alle Felsbänder der Grundszene (und ihrer Fassungen) umlegen; Meldungen als Zeilen.

    Beispiel: ``lege_um(["weg-maple-cedar-zedernpfad"])`` → beide langen Bänder laufen in Wellen.
    """
    gruppe = _gruppe_lesen(namen)
    lagen = [Lage.aus_szene(szene) for _, szene in gruppe]
    grund = gruppe[0][1]
    zeilen = raster(grund)
    hoehe = int(grund.get("klippenhoehe", HOEHE_STANDARD))
    meldungen = []
    for nummer, band in enumerate(baender(tuple(zeilen), hoehe)):
        band = sichtbar(grund, zeilen, band)
        if len({s.x for s in band}) >= KUERZESTES:
            meldung = _lege_band(lagen, band, hoehe, f"{grund['karte']}/{nummer}")
            meldungen += [f"Band {nummer} (Spalten {band[0].x}–{band[-1].x}): {meldung}"] if meldung else []
    vorher = messung(grund)[0]
    nachher = messung({**grund, "raster": ["".join(z) for z in lagen[0].zeilen]})[0]
    meldungen.append(f"längste gerade Strecke: {vorher} → {nachher} Felder")
    if zeigen:
        meldungen += ["".join(z) for z in lagen[0].zeilen]
    for (pfad, szene), lage in zip(gruppe, lagen, strict=False):
        text, neu = lage.uebernimm(szene, pfad.read_text("utf-8"))
        text, nachher = nachbessern(
            json.loads(text), text, lage.alt
        )  # der Textersatz muss gültiges JSON lassen
        meldungen += [f"{pfad.stem}: {m}" for m in neu + nachher]
        if not trocken:
            pfad.write_text(text, "utf-8")
    return meldungen


def main() -> None:
    """Legt um und druckt die Meldungen. Aufruf im Dateikopf."""
    teiler = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teiler.add_argument("szenen", nargs="+", help="Grundszene, dann ihre Fassungen")
    teiler.add_argument("--trocken", action="store_true", help="nichts schreiben")
    teiler.add_argument("--zeigen", action="store_true", help="neues Raster der Grundszene drucken")
    a = teiler.parse_args()
    for zeile in lege_um(a.szenen, a.trocken, a.zeigen):
        print(f"  {zeile}")


if __name__ == "__main__":
    main()
