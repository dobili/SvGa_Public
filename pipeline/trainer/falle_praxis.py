"""Praxisfallen für „Falle oder Köder“: Köderzüge aus den Eröffnungen echter Partien (Lichess, CC0).

Wozu diese Datei da ist:
    Bisher kommen die Fallen aus dem Buch (Kapitel 2 bis 4) und aus Lichess-Puzzles. Dazu sucht
    dieser Generator Fallen dort, wo Menschen der Leserstärke wirklich hineinlaufen: im Zugbaum des
    Praxisbuchs (praxisbaum.py, ein Monat der Lichess-Datenbank, Zählungen je 200er-Band).
    Definition (Empfehlung Q3-2, vom Autor freigegeben): Eine Falle ist ein Köderzug, der nicht der
    beste ist und die Stellung deutlich verschlechtert, es sei denn, der Gegner antwortet mit dem
    naheliegenden falschen Zug. „Naheliegend“ heißt: Menschen seiner Stärke spielen ihn laut
    Lichess häufig. Regel: Kapitel 4, „Köder: Material, das absichtlich angeboten wird, damit der
    Gegner einen bestimmten Zug spielt“, und der Fallencheck vor jedem Schlag.
    Weil der Trainer fragt „Nehmen oder nicht?“, zählen als naheliegende Antwort nur Schläge (der
    Schlagreflex, Kapitel 4); stille Fehler wie eine übersehene Gabel ohne Schlag bleiben draußen.

Ablauf:
    1. Kandidaten ohne Engine: Stelle nach dem Köderzug (höchstens Zug 15, kein Schach), dazu ein
       Schlag, den in einem Band von 600 bis 1600 mindestens 20 % der Spieler wählen.
    2. Vorsieb mit Tiefe 10: Der Schlag liegt mindestens 1,5 Bauern hinter dem besten Zug.
    3. Urteil mit Tiefe 18 wie die übrigen Fallen (falle.urteil): Falle nach dem Maßstab R50, dazu
       Verlust durch den Schlag mindestens 2 Bauern, und der Köderzug liegt mindestens 0,5 Bauern
       hinter dem besten Zug des Fallenstellers (die richtige Antwort widerlegt ihn).
    4. Keine Doppelten zu den vorhandenen Aufgaben (gleiche Stellung, gleicher Schlag); Fallen,
       deren Stellung das Fallenkabinett (Kapitel 4) zeigt, tragen die Abbildung als „imBuch“.

Aufruf (im Hauptordner, Engine aus ``cd app && npm ci``):
    python -m pipeline.trainer.falle_praxis            # rechnen und in falle.json eintragen
    python -m pipeline.trainer.falle_praxis --trocken  # nur rechnen und auflisten
    python -m pipeline.trainer.falle_praxis --markieren  # ohne Engine: nur „imBuch“ neu setzen
"""

from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass

import chess

from pipeline.trainer.daten import DATENORDNER, lies_json, schreibe_daten
from pipeline.trainer.engine import Engine, engine_vorhanden
from pipeline.trainer.falle import (
    SCHEMA,
    TIEFE,
    ZIELDATEI,
    Angebot,
    Urteil,
    _aufgabe,
    tiefe_bis_urteil,
    urteil,
)
from pipeline.trainer.praxisbaum import Stelle, quelle_des_praxisbuchs, stellen
from pipeline.trainer.schwierigkeit import Messung, stufe_von_messung

# Bänder der Leser (untere Grenzen 600 bis 1600, also Spieler von 600 bis 1799): Einsteiger bis
# leicht Fortgeschrittene, für die das Buch und der Trainer gedacht sind.
BAND_VON = 600
BAND_BIS = 1800
# „Häufig“: Mindestens jeder fünfte Spieler des Bandes wählt den Schlag; in den Eröffnungen ist
# er damit fast immer die häufigste oder zweithäufigste Antwort. Der Vorschlag 30 % ließ im ganzen
# Baum nur eine Falle übrig (Messung 4.12.2026); klassische Fallen wie 1. e4 e5 2. f4 d6 3. fxe5??
# Dh4+ (24 % der 600er) fielen heraus.
HAEUFIG_AB = 0.20
# So viele Antworten braucht ein Band, damit der Anteil trägt (bei 200 schwankt ein Anteil von
# 20 % nur um etwa 3 Punkte).
MINDEST_ANTWORTEN = 200
# Der Köderzug ist mindestens einen halben Bauern schlechter als der beste Zug: In der Eröffnung
# heißt das, der Leser bekommt mit der richtigen Antwort einen bleibenden Vorteil (aus „=“ wird
# „+=“), der Köder ist also ein echtes Risiko. Köder, die einen ganzen Bauern kosten, spielen
# Menschen selten genug, dass sie im Praxisbuch (Züge ab 2 %) kaum vorkommen: Mit 1,0 blieb eine
# Falle übrig, mit 0,7 ebenso (Messung 4.12.2026, Tiefe 18). Darunter (0,1 bei 1. e4 e5 2. d4 f6
# 3. dxe5 fxe5??) ist der „Köder“ ein normaler Zug und der Schlag ein bloßer Fehler, keine Falle.
KOEDER_VERLUST_AB = 0.5
# Der naheliegende Schlag kostet mindestens zwei Bauern (oder führt ins Matt): deutlich mehr als
# das Gambit eines Bauern, das man in der Eröffnung oft nehmen darf.
FALLE_VERLUST_AB = 2.0
# Nur Fallen der Eröffnung: bis zum 15. Zug (Kapitel 4 zeigt Fallen der ersten Züge).
HOECHSTENS_ZUG = 15
VORSIEB_TIEFE = 10
VORSIEB_VERLUST_AB = 1.5
KAPITEL_FALLENKABINETT = "kap04.json"
GRUNDSTELLUNG = chess.STARTING_FEN


@dataclass(frozen=True)
class Kandidat:
    """Köderzug und häufiger Schlag mit dem Band, in dem der Schlag am häufigsten ist."""

    stelle: Stelle
    angebot: Angebot
    band: int
    anteil: float
    antworten: int


def stellungsschluessel(brett: chess.Board) -> str:
    """Stellung ohne Zugzähler (Figuren, Seite am Zug, Rochaderechte, en passant)."""
    return " ".join(brett.fen().split()[:4])


def _haeufigster_schlag(stelle: Stelle, brett: chess.Board) -> list[tuple[str, int, float, int]]:
    """Je Schlag (SAN) das Band mit dem höchsten Anteil, nur ab HAEUFIG_AB und MINDEST_ANTWORTEN."""
    bestes: dict[str, tuple[str, int, float, int]] = {}
    for band, zaehlung in sorted(stelle.baender.items()):
        if zaehlung.summe < MINDEST_ANTWORTEN:
            continue
        for san in zaehlung.zuege:
            anteil = zaehlung.anteil(san)
            if anteil < HAEUFIG_AB or not brett.is_capture(brett.parse_san(san)):
                continue
            if san not in bestes or anteil > bestes[san][2]:
                bestes[san] = (san, band, anteil, zaehlung.summe)
    return list(bestes.values())


def kandidaten(alle: list[Stelle] | None = None) -> list[Kandidat]:
    """Alle Köderzüge mit häufigem Schlag als Antwort (ohne Engine), ohne Zugumstellungen doppelt.

    Beispiel: nach 1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 (Köderzug Nd4) nimmt ein großer Teil der
    Weißspieler mit Nxe5 – der Kandidat für die Falle mit 4... Qg5.
    Sonderfall: Steht der Leser nach dem Köderzug im Schach, ist das Nehmen oft erzwungen; solche
    Stellen fehlen (wie in fallentrainer.ts, Eignung „kein Schach“).
    """
    gesehen: set[tuple[str, str]] = set()
    ergebnis: list[Kandidat] = []
    for stelle in alle if alle is not None else stellen(BAND_VON, BAND_BIS):
        if not stelle.zugfolge:
            continue
        brett = stelle.brett()
        if brett.is_check() or brett.fullmove_number > HOECHSTENS_ZUG:
            continue
        vorher = brett.copy()
        vorzug = vorher.pop()
        for san, band, anteil, summe in _haeufigster_schlag(stelle, brett):
            schluessel = (stellungsschluessel(brett), san)
            if schluessel in gesehen:
                continue
            gesehen.add(schluessel)
            angebot = Angebot(vorher, vorzug, brett, brett.parse_san(san))
            ergebnis.append(Kandidat(stelle, angebot, band, anteil, summe))
    return ergebnis


def vorsieb(engine: Engine, k: Kandidat) -> bool:
    """Schnelle Probe mit geringer Tiefe: Kostet der Schlag überhaupt deutlich etwas?"""
    bester = engine.bester(k.angebot.brett, VORSIEB_TIEFE)
    gespielt = engine.alle_zuege(k.angebot.brett, VORSIEB_TIEFE, nur=[k.angebot.schlag])
    if bester is None or not gespielt:
        return False
    return bester.wert - gespielt[0].wert >= VORSIEB_VERLUST_AB


def koederverlust(engine: Engine, k: Kandidat, u: Urteil) -> float | None:
    """Wie viel schlechter der Köderzug ist als der beste Zug des Fallenstellers (Bauern).

    Der Köderzug ist so viel wert wie die Stellung danach bei bester Antwort des Lesers, aus Sicht
    des Fallenstellers also −wertVorher. None, wenn die Engine keinen Zug findet.
    """
    bester = engine.bester(k.angebot.vorher, TIEFE)
    if bester is None:
        return None
    return round(bester.wert + u.wert_vorher, 2)


def beurteile(engine: Engine, k: Kandidat) -> tuple[Urteil, float] | None:
    """Urteil und Köderverlust, wenn der Kandidat eine Praxisfalle nach der Definition ist."""
    if not vorsieb(engine, k):
        return None
    u = urteil(engine, k.angebot)
    if u is None or u.antwort != "falle" or u.wert_vorher - u.wert_nachher < FALLE_VERLUST_AB:
        return None
    verlust = koederverlust(engine, k, u)
    if verlust is None or verlust < KOEDER_VERLUST_AB:
        return None
    return u, verlust


@dataclass
class Fallenkabinett:
    """Was Kapitel 4 zeigt: jede Stellung und jedes Zugpaar (Schlag, Widerlegung) → Abbildung."""

    stellungen: dict[str, str]
    zugpaare: dict[tuple[str, str], str]


def _ohne_zeichen(san: str) -> str:
    return san.rstrip("+#!?")


def _durchlaufe(zuege: list[dict], brett: chess.Board, abbildung: str, kabinett: Fallenkabinett) -> None:
    """Trägt jede Stellung und jedes Zugpaar eines Zugbaums des Buches ein."""
    for knoten in zuege:
        kopie = brett.copy()
        try:
            kopie.push_san(knoten["zug"])
        except ValueError as fehler:
            print(f"Buchzug {knoten['zug']} nicht spielbar: {fehler}", file=sys.stderr)
            continue
        eigene = knoten["abbildungen"][0] if knoten["abbildungen"] else abbildung
        kabinett.stellungen.setdefault(stellungsschluessel(kopie), eigene)
        for weiter in knoten["weiter"]:
            paar = (_ohne_zeichen(knoten["zug"]), _ohne_zeichen(weiter["zug"]))
            kabinett.zugpaare.setdefault(paar, eigene)
        _durchlaufe(knoten["weiter"], kopie, eigene, kabinett)


def fallenkabinett() -> Fallenkabinett:
    """Stellungen und Zugpaare aus Kapitel 4 (Abbildungen und Zugfolgen) mit ihrer Abbildung.

    Warum: Fallen, die das Buch schon zeigt, sollen markiert statt gedoppelt werden.
    Beispiel: die Stellung nach 1. d4 d5 2. c4 dxc4 3. e3 b5 4. a4 → „4.1“ (Klammerfalle); das
    Zugpaar (fxe5, Qh4) → „4.38“ (Falle im Abgelehnten Königsgambit).
    """
    kapitel = lies_json(DATENORDNER / KAPITEL_FALLENKABINETT)
    kabinett = Fallenkabinett({}, {})
    erste: dict[str, str] = {}
    for abb in kapitel["abbildungen"]:
        kabinett.stellungen.setdefault(stellungsschluessel(chess.Board(abb["fen"])), abb["id"])
        if "beispiel" in abb:
            erste.setdefault(abb["beispiel"]["id"], abb["id"])
    for beispiel in kapitel["beispiele"]:
        brett = chess.Board(beispiel.get("startFen", GRUNDSTELLUNG))
        _durchlaufe(beispiel["zuege"], brett, erste.get(beispiel["id"], ""), kabinett)
    return kabinett


def buchabbildung(aufgabe: dict, kabinett: Fallenkabinett) -> str | None:
    """Die Abbildung aus Kapitel 4, die diese Falle schon zeigt, oder None.

    Gleich ist dieselbe Stellung nach dem Köderzug oder dieselbe Falle mit anderem Köder: gleicher
    Schlag und gleiche Widerlegung (1. e4 e5 2. f4 d6 3. fxe5?? Qh4+ ist die Falle aus Abb. 4.38,
    dort mit 2... Bc5 als Köder).
    """
    stelle = kabinett.stellungen.get(stellungsschluessel(chess.Board(aufgabe["fen"])))
    if stelle:
        return stelle
    if len(aufgabe["fortsetzung"]) < 2:
        return None
    paar = (_ohne_zeichen(aufgabe["fortsetzung"][0]), _ohne_zeichen(aufgabe["fortsetzung"][1]))
    return kabinett.zugpaare.get(paar)


def markiere(aufgaben: list[dict], kabinett: Fallenkabinett) -> None:
    """Setzt „imBuch“ an jeder Praxisfalle, die Kapitel 4 schon zeigt (ohne Engine)."""
    for a in aufgaben:
        a["herkunft"].pop("imBuch", None)
        abbildung = buchabbildung(a, kabinett)
        if abbildung:
            a["herkunft"]["imBuch"] = abbildung


def kennung(k: Kandidat) -> str:
    """Kennung aus der Zugfolge, etwa „falle-p-e4-e5-Nf3-Nc6-Bc4-Nd4-Nxe5“ (ohne + und #)."""
    zuege = [*k.stelle.zugfolge, k.angebot.brett.san(k.angebot.schlag)]
    return "falle-p-" + "-".join(z.replace("+", "").replace("#", "").replace("=", "") for z in zuege)


def aufgabe(engine: Engine, k: Kandidat, u: Urteil, verlust: float, eichung: dict) -> dict:
    """Die Aufgabe im Format von falle.json, Herkunft „praxis“ mit Band, Anteil und Köderverlust."""
    herkunft: dict = {
        "quelle": "praxis",
        "zugfolge": " ".join(k.stelle.zugfolge),
        "band": k.band,
        "anteil": round(k.anteil, 3),
        "antworten": k.antworten,
        "koederVerlust": verlust,
    }
    tiefe = tiefe_bis_urteil(engine, k.angebot.brett, k.angebot.schlag, u.antwort)
    stufe = stufe_von_messung(Messung(tiefe, 1), eichung)
    return _aufgabe(kennung(k), k.angebot, u, herkunft, tiefe, stufe)


def vorhandene_schluessel(daten: dict) -> set[tuple[str, str]]:
    """(Stellung, Schlag) aller Aufgaben außer den Praxisfallen: die dürfen nicht doppelt kommen."""
    return {
        (stellungsschluessel(chess.Board(a["fen"])), a["angebot"])
        for a in daten["aufgaben"]
        if a["herkunft"]["quelle"] != "praxis"
    }


def suche(engine: Engine, daten: dict) -> list[dict]:
    """Alle Praxisfallen: Kandidaten, Engine-Urteil, Doppelte weg, Buchfallen markiert."""
    schon_da = vorhandene_schluessel(daten)
    liste = kandidaten()
    print(f"{len(liste)} Kandidaten", file=sys.stderr)
    aufgaben = []
    for k in liste:
        schlag = k.angebot.brett.san(k.angebot.schlag)
        if (stellungsschluessel(k.angebot.brett), schlag) in schon_da:
            continue
        ergebnis = beurteile(engine, k)
        if ergebnis is None:
            continue
        a = aufgabe(engine, k, *ergebnis, daten["eichung"])
        print(f"Falle {a['id']}: {a['herkunft']} Verlust {a['verlustBeimNehmen']}", file=sys.stderr)
        aufgaben.append(a)
    markiere(aufgaben, fallenkabinett())
    return aufgaben


def praxisquelle(anzahl: int) -> dict:
    """Der Eintrag unter „quellen“ für die Praxisfallen (Lizenz für docs/LIZENZEN.md)."""
    return {
        "kennung": "praxis",
        "name": f"{quelle_des_praxisbuchs()}, Zählungen des Praxisbuchs",
        "lizenz": "CC0 1.0",
        "adresse": "https://database.lichess.org/",
        "anzahl": anzahl,
    }


def eintragen(daten: dict, neue: list[dict]) -> dict:
    """Ersetzt die Praxisfallen und ihre Quelle in den Daten von falle.json."""
    daten["aufgaben"] = [a for a in daten["aufgaben"] if a["herkunft"]["quelle"] != "praxis"] + neue
    daten["quellen"] = [q for q in daten["quellen"] if q["kennung"] != "praxis"] + [praxisquelle(len(neue))]
    daten["massstab"]["praxis"] = {
        "haeufigAb": HAEUFIG_AB,
        "bandVon": BAND_VON,
        "bandBis": BAND_BIS,
        "koederVerlustAb": KOEDER_VERLUST_AB,
        "falleVerlustAb": FALLE_VERLUST_AB,
        "hoechstensZug": HOECHSTENS_ZUG,
    }
    return daten


def main() -> None:
    parser = argparse.ArgumentParser(description="Praxisfallen für „Falle oder Köder“ suchen")
    parser.add_argument("--trocken", action="store_true", help="nur rechnen, nichts schreiben")
    parser.add_argument(
        "--markieren",
        action="store_true",
        help="ohne Engine nur „imBuch“ der vorhandenen Praxisfallen neu setzen",
    )
    args = parser.parse_args()
    daten = lies_json(ZIELDATEI)
    if args.markieren:
        neue = [a for a in daten["aufgaben"] if a["herkunft"]["quelle"] == "praxis"]
        markiere(neue, fallenkabinett())
    else:
        if not engine_vorhanden():
            sys.exit("Engine fehlt: cd app && npm ci")
        with Engine() as engine:
            neue = suche(engine, daten)
    print(f"{len(neue)} Praxisfallen", file=sys.stderr)
    if not args.trocken:
        schreibe_daten(ZIELDATEI, eintragen(daten, neue), SCHEMA)


if __name__ == "__main__":
    main()
