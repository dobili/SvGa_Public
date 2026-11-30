"""Plausibilität der erkannten Bauteile: Verdachtsmuster, unsichtbare Wände, bekannte Irrtümer nachbessern.

Warum: Eine Bauteilliste irrt bei Treppenabsätzen am ehesten: An der Schule las sie die Vorderkante
des Absatzes als dritte Treppe (Stapel vom 28.11.2026), genau den Fehler, den der Autor gemeldet
hatte. ``verdacht`` zeigt solche Muster auf dem Bogen (bauteil_bogen.py), ``nachbessern`` wandelt
das sichere Muster beim Speichern der Vorschläge um. ``unsichtbare_waende`` prüft die abgeleitete
Kollision gegen das Bild (Grundsatz des Autors, 28.11.2026: „Alles, was begehbar aussieht, sollte
auch begehbar sein. Ich bin kein Freund von unsichtbaren Wänden.“): Eine gesperrte Zelle, unter der
im Bild fast nichts Deckendes liegt, ist ein Befund. Ziel 0; Ausnahmen nur mit Grund in AUSNAHMEN.
Regeln der Ableitung: bauteilregeln.py (KARTENREGELN 10.95).

Aufruf: ``python -m pipeline.abenteuer.bauteilpruefung [NAME …] [--privat PAKET]`` listet Verdacht
und unsichtbare Wände je Eintrag (Bilder aus dem privaten Paket).
"""

from __future__ import annotations

import argparse
import re
from pathlib import Path

from pipeline.abenteuer.bauteilgeometrie import beruehrt, deckende_zellen
from pipeline.abenteuer.bauteilregeln import PODEST, QUER, Ableitung, ableiten, lade_bauteile, richtung
from pipeline.abenteuer.kollisionfein import ZP, K

# trägt ein Teil in der Höhe (Beine, Mast, Sockel, Becken)
STUETZEN = {"saeule", "sonstiges", "sockel", "mauer", "wand", "massiv", "flaeche"}
THEKE = {"sonstiges", "wand", "sockel", "mauer"}
ANSCHLUSS_TREPPE = {"tuer", "schwelle", "steg", "bruecke", "sitzstufe"}  # daran hängt eine Treppe
TUERWORT = re.compile(r"^(balkon|dach)?tür\b|\btür (zu|zum|zur|des|auf)\b", re.IGNORECASE)
# Eintrag → Grund, warum gesperrte Zellen über fast durchsichtigen Pixeln richtig sind
AUSNAHMEN: dict[str, str] = {}
# Eintrag → Grund, warum eine Veranda oder ein Absatz ohne Zugang bleibt (im Bild kein Zugang: Befund
# für die Bildwahl, keine unsichtbare Wand und keine erfundene Treppe)
OHNE_ZUGANG: dict[str, str] = {
    "pd7Hausboot": "Deck (9 Pixel) kleiner als der Held, das Boot liegt im Wasser; im Bild kein Steg",
    "sc8Lodge": "Veranda vorn ringsum mit Geländer, im Bild keine Treppe und keine Lücke (Befund Bildwahl)",
}


def _treppen_verdacht(teile: list[dict]) -> list[str]:
    """Treppe unten zwischen Seitentreppen, Treppe ohne Anschluss, Absatz ohne Treppe."""
    treppen = [t for t in teile if t["typ"] == "treppe"]
    befunde = []
    for t in treppen:
        seiten = [s for s in treppen if s is not t and beruehrt(s["rahmen"], t["rahmen"])]
        if richtung(t, teile) == "unten" and any(richtung(s, teile) in QUER for s in seiten):
            befunde.append(f"Treppe unten {t['rahmen']} zwischen Seitentreppen: Mauer?")
        nachbarn = [
            x
            for x in teile
            if x["typ"] in PODEST | {"tuer", "schwelle", "steg", "bruecke"}
            and beruehrt(x["rahmen"], t["rahmen"], K)
        ]
        if not nachbarn:
            befunde.append(f"Treppe {t['rahmen']} ohne Tür, Absatz oder Veranda")
    for p in (t for t in teile if t["typ"] == "absatz"):
        if not any(beruehrt(p["rahmen"], s["rahmen"]) for s in treppen):
            befunde.append(f"Absatz {p['rahmen']} ohne Treppe")
    return befunde


def _neue_typen_verdacht(teile: list[dict]) -> list[str]:
    """Muster der neuen Typen: Teil in der Höhe ohne Stütze, Auslage ohne Theke,
    Sitzstufe ohne Reihenzahl, massiv ohne Tiefe, Tür als Fenster eingetragen (alter Behelf)."""
    befunde = []
    for t in teile:
        r, typ = t["rahmen"], t["typ"]
        unter = [s for s in teile if s is not t and beruehrt(s["rahmen"], r) and s["rahmen"][3] > r[3]]
        getragen = any(s["typ"] in STUETZEN for s in unter) or any(
            s is not t and s["typ"] in ("hoch", "dach") and beruehrt(s["rahmen"], r) for s in teile
        )  # steht auf, hängt an oder liegt auf einem anderen Teil in der Höhe oder einem Dach
        if typ == "hoch" and not getragen:
            befunde.append(f"Teil in der Höhe {r} ohne Stütze darunter")
        if typ == "auslage" and not any(s["typ"] in THEKE and beruehrt(s["rahmen"], r) for s in teile):
            befunde.append(f"Auslage {r} ohne Theke")
        if typ == "sitzstufe" and not t.get("reihen"):
            befunde.append(f"Sitzstufe {r} ohne Zahl der Reihen")
        if typ == "massiv" and not t.get("tiefe"):
            befunde.append(f"massiv {r} ohne Tiefe (halbe Breite geschätzt)")
        if typ == "fenster" and TUERWORT.search(t.get("hinweis", "")):
            befunde.append(f"Fenster {r} ist eine Tür? ({t.get('hinweis')})")
    return befunde


def verdacht(teile: list[dict]) -> list[str]:
    """Muster, bei denen die Erkennung oft irrt (zur Prüfung auf dem Bogen, nichts wird geändert).

    Warum: Gemini nannte die Vorderkante des Absatzes der Schule einmal „Treppe unten“ (Stapel vom
    28.11.2026), obwohl die Treppen seitlich liegen. Dazu die Muster der neuen Typen (Sitzstufe,
    Teil in der Höhe, Auslage, Schwelle, massiv) und Türen, die noch als Fenster eingetragen sind.
    Beispiel: Schule mit Treppe unten [98,354,285,367] → ein Befund.
    """
    return _treppen_verdacht(teile) + _neue_typen_verdacht(teile)


def unsichtbare_waende(erg: Ableitung, alpha: bytes, breite: int, hoehe: int) -> list[tuple[int, int]]:
    """Gesperrte Zellen, unter denen im Bild weniger als MINDESTENS_DECKEND deckende Pixel liegen.

    Warum: Grundsatz des Autors (Dateikopf). Nur Zellen in ganzen Kacheln zählen (wie maske_fein).
    Mit dem Bild abgeleitet (``ableiten(teile, deckend)``) ist das Ergebnis leer; ohne Bild zeigt es,
    wo ein Bauteilrahmen über das Gezeichnete hinausreicht (Schatten, Giebelecken).
    Beispiel: Körper bis eine Kachel unter einem Dach, das dort schon endet → Zellen über leerem Grund.
    """
    deckend = deckende_zellen(alpha, breite, hoehe)
    ganz = (breite // K * K, hoehe // K * K)
    return [
        (x, y) for x, y in sorted(erg.sperre - deckend) if (x + 1) * ZP <= ganz[0] and (y + 1) * ZP <= ganz[1]
    ]


def podeste_ohne_zugang(teile: list[dict], erg: Ableitung, breite: int, hoehe: int) -> list[list[int]]:
    """Veranden und Absätze, auf die der Held von außen nicht kommt (Fußkörper von HELD Zellen, wie
    engstelle.stellplaetze; Fuß in der Mitte des Körpers, Weg von außerhalb des Bildes).

    Warum (Probe 28.11.2026, Villa pd7Villa2): Der Eingang der Veranda (x 16 bis 60) fehlte in der
    Bauteilliste; die Ableitung zog eine Mauer an die Vorderkante, die Veranda war unerreichbar,
    obwohl das Bild dort offen ist. Fehlt der Eintrag, wird er ergänzt (Treppe oder Schwelle); fehlt
    der Zugang auch im Bild, ist das ein Befund für die Bildwahl, keine unsichtbare Wand.
    Beispiel: Veranda mit Geländern links und rechts und offener Mitte ohne Schwelle → [Veranda].
    """
    from collections import deque

    from pipeline.abenteuer.bauteilgeometrie import zellen
    from pipeline.abenteuer.engstelle import HELD, KOERPERTIEFE, Laufgitter

    kb, kh = HELD
    rand = max(kb, KOERPERTIEFE) + 1
    spalten, reihen = -(-breite // ZP), -(-hoehe // ZP)
    # Mit Körpertiefe wie die App (koerpertiefe.ts): Raster mit Rand, Ursprung um ``rand`` verschoben.
    gitter = Laufgitter(
        {(x + rand, y + rand) for x, y in erg.sperre}, spalten + 2 * rand, reihen + 2 * rand, HELD
    )
    innen = range(rand, spalten - kb + rand + 1), range(rand, reihen - kh + rand + 1)
    offen = deque(
        (x, y)
        for y in range(gitter.hoehe)
        for x in range(gitter.breite)
        if gitter.steht(x, y) and not (x in innen[0] and y in innen[1])
    )
    gesehen = set(offen)
    while offen:
        for n in gitter.nachbarn(*offen.popleft()):
            if n not in gesehen:
                gesehen.add(n)
                offen.append(n)
    fuesse = {(x - rand + kb // 2, y - rand + kh // 2) for x, y in gesehen}
    return [
        t["rahmen"]
        for t in teile
        if t["typ"] in PODEST and (zellen(t["rahmen"]) - erg.sperre) and not (zellen(t["rahmen"]) & fuesse)
    ]


def nachbessern(teile: list[dict]) -> list[dict]:
    """Bessert das häufigste Missverständnis der Erkennung nach: eine „Treppe unten“, die zwischen zwei
    Seitentreppen unter einem Absatz liegt, ist dessen Vorderkante (Mauer).

    Warum: An der Schule (mf4Schule, hb7Schule, mfSchule) las Gemini die Vorderkante des Absatzes im
    Stapel und in drei weiteren Läufen als dritte Treppe, obwohl der Autor sie als Mauer bestimmt hat
    (28.11.2026). Ausgabe: neue Liste, das Bauteil mit Typ „mauer“ und Hinweis; sonst unverändert.
    """
    treppen = [t for t in teile if t["typ"] == "treppe"]
    absaetze = [t["rahmen"] for t in teile if t["typ"] in PODEST]
    aus = []
    for t in teile:
        seiten = [s for s in treppen if s is not t and beruehrt(s["rahmen"], t["rahmen"])]
        unter_absatz = any(
            a[0] < t["rahmen"][2] and t["rahmen"][0] < a[2] and a[3] <= t["rahmen"][1] + ZP for a in absaetze
        )
        if (
            t["typ"] == "treppe"
            and richtung(t, teile) == "unten"
            and unter_absatz
            and sum(richtung(s, teile) in QUER for s in seiten) >= len(QUER)
        ):
            aus.append(
                {
                    "typ": "mauer",
                    "rahmen": t["rahmen"],
                    "hinweis": "nachgebessert: Treppe unten zwischen Seitentreppen",
                }
            )
        else:
            aus.append(t)
    return aus


def pruefe_alle(privat: Path, namen: list[str] | None = None) -> dict[str, dict]:
    """Je Eintrag mit Bild: Verdacht, unsichtbare Wände der Ableitung mit Bild (Ziel 0; Einträge in
    AUSNAHMEN ohne) und „rahmen“: Zellen, die nur die Rahmen ohne Bild sperren würden (zu groß gezogen)."""
    from pipeline.abenteuer.bauteil_bogen import _bild
    from pipeline.abenteuer.moebelliste import lade_moebel

    bauteile, moebel = lade_bauteile(), lade_moebel()
    aus = {}
    for name in namen or sorted(bauteile):
        if name not in moebel or not (privat / moebel[name]["quelle"]).is_file():
            continue
        bild = _bild(moebel[name], privat)
        alpha, (breite, hoehe) = bild.getchannel("A").tobytes(), bild.size
        roh = unsichtbare_waende(ableiten(bauteile[name]["bauteile"]), alpha, breite, hoehe)
        mit_bild = ableiten(bauteile[name]["bauteile"], deckende_zellen(alpha, breite, hoehe))
        waende = [] if name in AUSNAHMEN else unsichtbare_waende(mit_bild, alpha, breite, hoehe)
        teile = bauteile[name]["bauteile"]
        ohne = [] if name in OHNE_ZUGANG else podeste_ohne_zugang(teile, mit_bild, breite, hoehe)
        verdachte = verdacht(teile) + [f"Veranda oder Absatz {r} ohne Zugang" for r in ohne]
        aus[name] = {"verdacht": verdachte, "waende": waende, "rahmen": roh, "ohne_zugang": ohne}
    return aus


def main(argv: list[str] | None = None) -> int:
    """Befehlszeile; Aufruf im Dateikopf."""
    from pipeline.abenteuer.anordnung_bild import privat as privat_paket

    teil = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teil.add_argument("namen", nargs="*")
    teil.add_argument("--privat", type=Path, default=None)
    args = teil.parse_args(argv)
    privat = args.privat or privat_paket()
    if privat is None:
        print("Kein privates Paket: keine Prüfung gegen die Bilder.")
        return 1
    ergebnis = pruefe_alle(privat, args.namen or None)
    for name, e in ergebnis.items():
        if e["verdacht"] or e["waende"] or e["rahmen"]:
            print(
                f"{name}: {len(e['waende'])} unsichtbare Wandzellen, {len(e['rahmen'])} ohne Bild; "
                + "; ".join(e["verdacht"])
            )
    zahl = {k: sum(len(e[k]) for e in ergebnis.values()) for k in ("waende", "rahmen", "verdacht")}
    print(
        f"{len(ergebnis)} Einträge: {zahl['waende']} unsichtbare Wandzellen (mit Bild), "
        f"{zahl['rahmen']} Zellen nur durch zu große Rahmen (ohne Bild), {zahl['verdacht']} Verdachtsfälle"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
