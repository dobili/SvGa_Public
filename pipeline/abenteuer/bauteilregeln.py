"""Kollision und Zeichentiefe aus den Bauteilen eines zusammengesetzten Bildes (Regel 10.95).

Warum (Wunsch des Autors, 28.11.2026): „Bei den Gebäudeassets muss eine Erkennung drübergehen, die
die enthaltenen Komponenten zuordnet: Wand, Treppe, Fenster, Veranda, Dach usw. […] Nur mit diesem
Wissen lässt sich sinnvoll über die Kollision entscheiden.“ An der Schule (mf4Schule) waren Treppen
und Mauer vertauscht: Die gestreiften Seiten des Treppenabsatzes sind Treppen, die Vorderkante ist
eine Mauer. Grundsatz des Autors (28.11.2026): „Alles, was begehbar aussieht, sollte auch begehbar
sein. Ich bin kein Freund von unsichtbaren Wänden.“

Eingabe je Katalogeintrag: Bauteile mit Typ und Rahmen in Bildpixeln [x0, y0, x1, y1] (Ende
ausschließlich), in ``katalog_korrekturen/bauteile.json``, von Claude am vergrößerten Bild bestimmt
(Regel 7a: Gemini nur für Bilderzeugung). Regeln (Blick von oben-vorn):

- **Körper:** Wand oder Sockel mit einem Dach darüber (oder auf gleicher Höhe, Flachdach) ist ein
  Gebäudekörper, ebenso eine Wand ab zwei Kacheln Höhe ohne Dach (Fassade). Er sperrt seinen
  Grundriss: über die Breite der Wand vom Fuß der Wand bis eine Kachel unter die Oberkante des
  Daches (dort darf der Held hinter dem First stehen, verdeckt). Körper mit verschiedenem Fuß
  (zurückgesetzter Seitenflügel) bleiben getrennt und bekommen eigene Tiefen (bauteiltiefe.py).
- **Verdecken, nicht sperren:** dach, schornstein, markise, schild, fenster, ``hoch`` (Tank auf
  Stelzen, Rotor, Umgang, Galerie, Balkon, Kranbrücke), ``auslage`` (Kasse, Vitrine auf der Theke).
- **Fuß:** freistehende Wand, Sockel, Mauer, Zaun sperren nur ihren Bodenstreifen (FUSS Pixel unten);
  Geländer, Säule, Pflanze einen schmalen (FUSS_SCHMAL); Geländer, Zaun und Mauer, die hoch und
  schmal im Bild stehen, laufen in die Tiefe und sperren ganz; sonstiges die untere Hälfte.
- **Geländer vorn an einem Deck** (Steg, Brücke; N2890, KARTENREGELN 6.14): sperrt sein ganzes Bild bis
  auf GELAENDER_KNAPP Pixel unter der Oberkante. Mit nur dem schmalen Fuß stand der Held mit den
  Füßen im gezeichneten Geländer, und der Teilbereich des Geländers deckte ihn bis zur Brust zu.
- **Grundfläche:** ``massiv`` (Denkmal, Lok auf Sockel, Fels, Brunnenbecken von vorn) sperrt vom Fuß
  bis ``tiefe`` Pixel darüber (ohne Angabe die halbe Breite); ``flaeche`` (Becken, Sitzinsel,
  Brunnen von oben) sperrt den ganzen Rahmen; mit ``form: "ellipse"`` beide nur die Ellipse.
- **Begehbar:** treppe, absatz, veranda, steg, bruecke, ``sitzstufe`` (Tribüne, je Reihe eine
  Tiefe), ``schwelle`` (Bodenplatte vor der Tür, ohne Mauer). Eine Treppe betritt man nur von ihrer
  offenen Seite (``richtung``); ihre beiden Seiten daneben sperren als Wangen. Ein Absatz oder eine
  Veranda hat links, rechts und vorn eine Mauer (im Körper, etwa als Dachterrasse, auch hinten),
  außer wo eine Treppe oder ein anderes begehbares Teil anschließt, und nur dort.
- **Tür:** Zugang, wenn ihre Unterkante höchstens eine Kachel über dem Fuß des Körpers liegt (frei
  bis zum Fuß) oder ein begehbares Teil an ihrer Schwelle anschließt; sonst verdeckt sie nur.
  Seit 13.12.2026 (Foto 1 des Autors) schneidet der Zugang die Fassade nicht mehr auf: frei bleiben
  nur seine Zellen auf begehbaren Teilen außerhalb des Türbilds, die Füße enden an der Sockelkante.
- **Sortierlinie:** Fuß des Körpers; ohne Körper die Unterkante der Sperre, bei einer ``flaeche``
  deren Mitte, bei einer Tribüne die Oberkante der Sitzstufen. Begehbare Teile über der Linie sind
  ``boden_bereiche``; ohne jede Sperre über begehbarem Grund: ``ebene: "boden"``.

Aufruf: ``python -m pipeline.abenteuer.bauteilregeln NAME … [--schreiben]`` zeigt (und schreibt) die
abgeleiteten Katalogfelder; Bögen in ``bauteil_bogen.py``, Prüfungen in ``bauteilpruefung.py``.
"""

from __future__ import annotations

import argparse
import json
from dataclasses import dataclass, field
from pathlib import Path

from pipeline.abenteuer.bauteilgeometrie import (
    NAEHE,
    Rahmen,
    Zelle,
    ellipsenzellen,
    innen,
    liegt_an,
    spannen,
    traegt,
    unten,
    zellen,
)
from pipeline.abenteuer.bauteilkanten import kanten, richtung, zugaenge
from pipeline.abenteuer.bauteiltiefe import HALBE_KACHEL
from pipeline.abenteuer.bauteiltypen import (
    BEGEHBAR,
    DECKS,
    FUSS,
    FUSS_SCHMAL,
    FUSSTEILE,
    GELAENDER_KNAPP,
    GRUNDFLAECHE,
    HOHE_WAND,
    KOERPERWAND,
    LAENGS,
    LINIE_VERHAELTNIS,
    LINIENTEILE,
    PODEST,
    QUER,
    RUECKEN,
    SCHMAL,
    SONSTIGES_HOECHSTENS,
    TYPEN,
    VERDECKEN,
)
from pipeline.abenteuer.kollisionfein import ZP
from pipeline.abenteuer.moebelliste import ORDNER

# Für Aufrufer, die Geometrie, Typen und Kanten von hier holen (Tests, bauteilpruefung.py)
__all__ = [
    "LAENGS", "PODEST", "QUER", "VERDECKEN", "kanten", "liegt_an", "richtung", "zellen", "zugaenge",
]  # fmt: skip

KORREKTUREN = ORDNER.parent / "katalog_korrekturen"
HANDDATEI = KORREKTUREN / "bauteile.json"


@dataclass
class Ableitung:
    """Das Ergebnis der Regeln für ein Bild (Zellen von ZP × ZP Pixeln, Pixel ab oben links)."""

    sperre: set[Zelle] = field(default_factory=set)
    boden: set[Zelle] = field(default_factory=set)
    sortierlinie: int | None = None
    ebene: str | None = None
    boden_bereiche: list[Rahmen] = field(default_factory=list)
    zugaenge: list[Rahmen] = field(default_factory=list)
    koerper: list[Rahmen] = field(default_factory=list)
    teilbereiche: list[dict] = field(default_factory=list)


def lade_json(pfad: Path) -> dict:
    """Eine Bauteildatei (Name → {"bauteile": […], "geprueft": …}) oder leer, wenn sie fehlt."""
    return json.loads(pfad.read_text(encoding="utf-8")) if pfad.is_file() else {}


def lade_bauteile(hand: Path = HANDDATEI) -> dict[str, dict]:
    """Alle Bauteillisten aus bauteile.json, von Claude am Bild bestimmt (Regel 7a: kein Gemini).

    Beispiel: mf4Schule → Absatz mit zwei Seitentreppen und Mauer an der Vorderkante.
    """
    return lade_json(hand)


def koerper(teile: list[dict]) -> list[Rahmen]:
    """Die Grundrisse der Gebäudekörper, vom Fuß der Wand bis RUECKEN unter die Oberkante.

    Warum: Im Blick von oben-vorn liegt der Grundriss hinter der Fassade unter dem Dach; dort darf
    niemand hin. Körper ist eine Wand (oder ein Sockel) mit einem Dach, das auf ihrer Höhe oder
    darüber beginnt, oder eine hohe Wand (ab HOHE_WAND, Fassade mit Flachdach ohne eigenes Dach).
    Je Dach gilt seine Oberkante nur in seinen Spalten (Pultdach neben einer Dachterrasse: kein
    Hüllrechteck, keine unsichtbare Wand über der Terrasse). Übereinander liegende Körper und Körper
    in denselben Spalten verschmelzen (gestapelte Wandstücke eines Stadthauses).
    Beispiel Schule: Wand [8,196,376,330], Dach ab 2 → [8,18,376,330]; der Sockel darunter
    [8,322,376,336] hängt an der Wand → Fuß 336.
    """
    daecher = [t["rahmen"] for t in teile if t["typ"] == "dach"]
    waende = [t["rahmen"] for t in teile if t["typ"] in KOERPERWAND]
    grund: list[Rahmen] = []
    for w in waende:
        ueber = [d for d in daecher if traegt(w, d)]
        for d in ueber:
            grund.append([max(w[0], d[0]), min(d[1] + RUECKEN, w[3] - ZP), min(w[2], d[2]), w[3]])
        if ueber or w[3] - w[1] >= HOHE_WAND:
            for x0, x1 in _luecken(w, ueber):
                grund.append([x0, min(w[1] + RUECKEN, w[3] - ZP), x1, w[3]])
    for w in waende:  # Sockel und Wandstücke direkt unter einem Körper gehören dazu
        for g in grund:
            breit = 2 * (min(w[2], g[2]) - max(w[0], g[0])) >= g[2] - g[0]
            darunter = spannen(w, g) and w[1] >= g[3] - 2 * ZP  # Sockel am Fuß, nicht ein Nachbarkörper
            if (breit or darunter) and w[1] <= g[3] + NAEHE and w[3] > g[3]:
                g[3] = w[3]
    return _verschmelzen(grund)


def _luecken(w: Rahmen, daecher: list[Rahmen]) -> list[tuple[int, int]]:
    """Die Spalten der Wand, über denen keins der Dächer liegt (mindestens eine Zelle breit)."""
    luecken, x = [], w[0]
    for d0, d1 in sorted((d[0], d[2]) for d in daecher):
        if d0 - x >= ZP:
            luecken.append((x, min(d0, w[2])))
        x = max(x, d1)
    if w[2] - x >= ZP:
        luecken.append((x, w[2]))
    return [(a, b) for a, b in luecken if b - a >= ZP]


def _zusammen(f: Rahmen, g: Rahmen) -> bool:
    """Ob zwei Körper zu einem gehören: dieselben Spalten oder übereinander gestapelt.

    Warum: Ein zurückgesetzter Seitenflügel neben der Hauptfassade hat einen anderen Fuß; als
    Hüllrechteck gesperrt, läge eine unsichtbare Wand vor dem Flügel (Grundsatz des Autors).
    """
    gleiche_spalten = abs(f[0] - g[0]) <= NAEHE and abs(f[2] - g[2]) <= NAEHE
    gestapelt = g[1] >= f[3] - NAEHE or f[1] >= g[3] - NAEHE
    return gleiche_spalten or gestapelt


def _verschmelzen(grund: list[Rahmen]) -> list[Rahmen]:
    """Zusammengehörige Körper (überlappend oder höchstens RUECKEN übereinander) als ein Rahmen."""
    fertig: list[Rahmen] = []
    for g in sorted(grund, key=lambda r: r[1]):
        for f in fertig:
            nah = spannen(f, g) and g[1] <= f[3] + RUECKEN and f[1] <= g[3] + RUECKEN
            if nah and _zusammen(f, g):
                f[:] = [min(f[0], g[0]), min(f[1], g[1]), max(f[2], g[2]), max(f[3], g[3])]
                break
        else:
            fertig.append(list(g))
    return fertig


def fussrahmen(teil: dict) -> Rahmen | None:
    """Der sperrende Teil eines freistehenden Bauteils (Fuß), oder None, wenn es nicht sperrt."""
    typ, r = teil["typ"], teil["rahmen"]
    breite, hoehe = r[2] - r[0], r[3] - r[1]
    if typ in LINIENTEILE and hoehe >= LINIE_VERHAELTNIS * breite:
        return list(r)
    if typ in FUSSTEILE:
        return unten(r, FUSS)
    if typ in SCHMAL:
        return unten(r, FUSS_SCHMAL)
    if typ == "sonstiges":
        return unten(r, min(hoehe // 2, SONSTIGES_HOECHSTENS))
    return None


def gelaender_vorn(teil: dict, teile: list[dict]) -> Rahmen | None:
    """Die Sperre eines Geländers an der Vorderkante eines Decks (Steg, Brücke), sonst None.

    Warum (Befund N2890, 2.12.2026): Ein Geländer sperrt sonst nur seinen schmalen Fuß (FUSS_SCHMAL).
    Auf der unteren Bahn eines quer liegenden Stegs stand der Held dann mit den Füßen im gezeichneten
    Geländer; dessen Teilbereich (Linie am Fuß) liegt über ihm und deckte Beine und Rumpf, man sah nur
    den Kopf. Regel: Das Geländer sperrt von GELAENDER_KNAPP Pixeln unter seiner Oberkante (auf eine
    Zelle abgerundet) bis zu seinem Fuß; es deckt die Füße des Helden höchstens knapp.
    Erkannt: quer liegendes Geländer (nicht in die Tiefe), waagerecht über einem Deck, sein Fuß an
    dessen Unterkante (höchstens NAEHE darüber), seine Oberkante unter der des Decks (nicht hinten).
    Beispiel: cc7Fussbruecke, Deck [0,0,112,32], Geländer vorn [0,24,112,32] → [0,24,112,32];
    ws5Steg6, Geländer [0,22,96,32] → [0,24,96,32] (deckt die Füße 2 Pixel).
    """
    x0, y0, x1, y1 = teil["rahmen"]
    if teil["typ"] != "gelaender" or y1 - y0 >= LINIE_VERHAELTNIS * (x1 - x0):
        return None
    for deck in (d["rahmen"] for d in teile if d["typ"] in DECKS):
        if spannen(teil["rahmen"], deck) and y1 >= deck[3] - NAEHE and y0 > deck[1]:
            oben = (y0 + GELAENDER_KNAPP) // ZP * ZP
            return [x0, min(oben, y1 - ZP), x1, y1]
    return None


def grundzellen(teil: dict) -> set[Zelle]:
    """Die Sperre eines ``massiv`` oder einer ``flaeche``: Grundfläche in Draufsicht.

    massiv: vom Fuß bis ``tiefe`` Pixel darüber (ohne Angabe die halbe Breite, mindestens FUSS);
    flaeche: der ganze Rahmen. Mit ``form: "ellipse"`` die Ellipse darin.
    Beispiel: Lok auf dem Sockel [0,12,80,62] mit tiefe 20 → Zellen der Pixel 42 bis 62.
    """
    r = teil["rahmen"]
    if teil["typ"] == "massiv":
        tiefe = teil.get("tiefe") or max(FUSS, (r[2] - r[0]) // 2)
        r = unten(r, min(tiefe, r[3] - r[1]))
    return ellipsenzellen(r) if teil.get("form") == "ellipse" else zellen(r)


def ableiten(teile: list[dict], deckend: set[Zelle] | None = None) -> Ableitung:
    """Sperre, Boden, Sortierlinie, Bodenbereiche und Teilbereiche aus den Bauteilen (Regeln im Dateikopf).

    Eingabe: Bauteile wie in bauteile.json; ``deckend`` (bauteilgeometrie.deckende_zellen) sind die
    Zellen, in denen das Bild deckt. Mit ihnen sperrt nur, was sichtbar im Weg ist (Grundsatz des
    Autors, 28.11.2026: keine unsichtbaren Wände, etwa über dem Schatten neben einer Villa, den der
    Wandrahmen mit umfasst, oder neben einem Giebel). Ausgabe: ``Ableitung``.
    Beispiel Schule: Körper bis Pixel 336 sperrt, Seitentreppen des Absatzes begehbar, die
    Vorderkante (Mauer) sperrt, Sortierlinie 336. Sonderfall: nur Steg und Geländer → Bodenebene.
    """
    from pipeline.abenteuer.bauteiltiefe import teilbereiche

    teile = [t for t in teile if t.get("typ") in TYPEN and len(t.get("rahmen", [])) == 4]
    erg = Ableitung(koerper=koerper(teile))
    for g in erg.koerper:
        erg.sperre |= zellen(g)
    for t in teile:
        if (
            t["typ"] not in SCHMAL
            and (f := fussrahmen(t))
            and not any(innen(t["rahmen"], g) for g in erg.koerper)
        ):
            erg.sperre |= zellen(f)
    for t in (t for t in teile if t["typ"] in BEGEHBAR):
        erg.boden |= zellen(t["rahmen"])
    erg.sperre -= erg.boden
    erg.sperre |= kanten(teile, erg.koerper)
    for t in (t for t in teile if t["typ"] in SCHMAL):
        erg.sperre |= zellen(gelaender_vorn(t, teile) or fussrahmen(t) or t["rahmen"])
    flaechen = set()
    for t in (t for t in teile if t["typ"] in GRUNDFLAECHE):
        erg.sperre |= grundzellen(t)
        if t["typ"] == "flaeche":
            flaechen |= grundzellen(t)
    erg.zugaenge = zugaenge(teile, erg.koerper)
    # Regel: Kollisionsprüfung des Autors 13.12.2026 (Foto 1, Held in der Bogentür der Schule): Der
    # Zugang schneidet die Fassade nicht mehr auf. Frei bleiben nur seine Zellen auf begehbaren Teilen
    # (Podest, Treppe, Veranda) außerhalb des Türbilds; der Türauslöser wirkt vom Feld davor.
    tuerbild = set().union(*(zellen(t["rahmen"]) for t in teile if t["typ"] == "tuer"))
    begehbar = set().union(*(zellen(t["rahmen"]) for t in teile if t["typ"] in BEGEHBAR))
    for z in erg.zugaenge:
        erg.sperre -= (zellen(z) & begehbar) - tuerbild
    # Die Zellreihe mit der Unterkante jeder Tür sperrt ganz, auch wenn die Tür sie nur anschneidet
    # (zellen() zählt nur Zellen mit der Mitte im Rahmen): Füße ganz unter der Tür (tuerschwelle).
    # Ausnahme: Zellen eines begehbaren Teils (Schwelle, Absatz, Veranda), das die Tür unten
    # überlappt; was begehbar gezeichnet ist, bleibt begehbar (Grundsatz des Autors 28.11.2026).
    for t in (t for t in teile if t["typ"] == "tuer"):
        x0, _, x1, y1 = t["rahmen"]
        erg.sperre |= {(x, (y1 - 1) // ZP) for x in range(x0 // ZP, -(-x1 // ZP))} - begehbar
    if deckend is not None:
        erg.sperre &= deckend
    erg.boden -= erg.sperre
    _linie(erg, teile, flaechen)
    erg.teilbereiche = teilbereiche(teile, erg)
    return erg


def _linie(erg: Ableitung, teile: list[dict], flaechen: set[Zelle]) -> None:
    """Sortierlinie, Bodenbereiche und Bodenebene (Regeln im Dateikopf)."""
    stufen = [t["rahmen"] for t in teile if t["typ"] == "sitzstufe" and t.get("richtung", "unten") != "oben"]
    if erg.koerper:
        erg.sortierlinie = max(g[3] for g in erg.koerper) - HALBE_KACHEL
    elif stufen:
        erg.sortierlinie = min(s[1] for s in stufen)  # auf den Stufen vor Lehne und Pfosten
    elif erg.sperre and not (
        erg.boden
        and all(t["typ"] in BEGEHBAR | SCHMAL | LINIENTEILE for t in teile)
        and not any(t["typ"] == "sitzstufe" for t in teile)  # Tribüne: Reihen mit eigener Tiefe
    ):
        mitten = [(t["rahmen"][1] + t["rahmen"][3]) // 2 for t in teile if t["typ"] == "flaeche"]
        untere = [(y + 1) * ZP for _, y in erg.sperre - flaechen]
        erg.sortierlinie = max(untere + mitten)
    elif erg.boden:
        erg.ebene = "boden"
        return
    # Bodenbereiche reichen bis zum Fuß des Körpers, nicht nur bis zur Linie eine halbe Kachel darüber.
    linie = (erg.sortierlinie or 0) + (HALBE_KACHEL if erg.koerper else 0)
    for t in (t for t in teile if t["typ"] in BEGEHBAR - {"sitzstufe"}):
        x0, y0, x1, y1 = t["rahmen"]
        if y0 < linie:
            erg.boden_bereiche.append([x0, y0, x1, min(y1, linie)])


def main(argv: list[str] | None = None) -> int:
    """Befehlszeile: abgeleitete Felder zeigen, mit ``--schreiben`` in den Katalog schreiben."""
    from pipeline.abenteuer.bauteilausgabe import schreibe
    from pipeline.abenteuer.moebelliste import lade_moebel

    teil = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teil.add_argument("namen", nargs="+")
    teil.add_argument("--schreiben", action="store_true", help="Felder in den Katalog schreiben")
    args = teil.parse_args(argv)
    bauteile, moebel = lade_bauteile(), lade_moebel()
    fehlend = [n for n in args.namen if n not in bauteile or n not in moebel]
    if fehlend:
        print("Ohne Bauteile oder nicht im Katalog:", ", ".join(fehlend))
        return 1
    for name in args.namen:
        erg = ableiten(bauteile[name]["bauteile"])
        print(
            f"{name}: Sortierlinie {erg.sortierlinie}, Ebene {erg.ebene}, {len(erg.sperre)} Sperrzellen, "
            f"Zugänge {erg.zugaenge}, Bodenbereiche {erg.boden_bereiche}, Teilbereiche {erg.teilbereiche}"
        )
    if args.schreiben:
        print(f"{schreibe(args.namen, bauteile, moebel)} Einträge geschrieben")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
