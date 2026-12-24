"""Ziele der Abbildungen zum Ausspielen → ``inhalte/de/trainer/abbildungsziele.json``.

Wozu diese Datei da ist:
    Empfehlung Q5-1c (vom Autor freigegeben, 4.12.2026): Eine Abbildung des Buches lässt sich mit
    Ziel gegen die Engine ausspielen („Gewinne“, „Halte Remis“, „Setze matt in N“). Der Leser
    spielt immer die Seite am Zug der Abbildung. Das Ziel bestimmt dieses Werkzeug offline:
    - bis sieben Steine aus der Lichess-Tablebase (pipeline/pruefen/tablebase.py, Zwischenspeicher
      in buch/arbeit): Gewinn bleibt Gewinn, Remis wird „Halte Remis“, Verlust fällt weg;
    - sonst aus Stockfish (dieselbe Engine wie die App) in zwei Tiefen; nur wenn beide Tiefen
      dasselbe Ziel ergeben, gilt es als eindeutig.
    Ein Matt in höchstens ``MATT_BIS`` Zügen wird „Setze matt in N“. „Halte Remis“ nur im Endspiel
    und nur, wenn die Seite am Zug höchstens so viel Material hat wie der Gegner und der Gegner noch
    gewinnen könnte (sonst gäbe es nichts zu halten). Unklare Stellungen fallen weg.
    Nur Nummern, Stellungen und Werte, kein Buchtext.

Aufruf (im Hauptordner, Engine über ``cd app && npm ci``, Netz für die Tablebase):
    python -m pipeline.trainer.abbildungsziele
"""

from __future__ import annotations

import json
import sys
import urllib.parse
import urllib.request
from dataclasses import dataclass
from datetime import date
from typing import Any

import chess

from pipeline.pruefen.tablebase import ADRESSE, FRIST_SEKUNDEN, Tablebase
from pipeline.trainer.daten import DATENORDNER, TRAINERORDNER, lies_json, schreibe_daten
from pipeline.trainer.engine import Engine, Zugwert, engine_vorhanden
from pipeline.trainer.mattsuche import kuerzestes_matt

SCHEMA = "trainer-abbildungsziele.schema.json"
ZIELDATEI = TRAINERORDNER / "abbildungsziele.json"
KAPITEL = range(13)
# Erst eine schnelle Sichtung aller Stellungen, dann die tiefe Prüfung der Kandidaten.
TIEFE_SICHTUNG = 12
TIEFE_PRUEFUNG = 18
# „Klar gewonnen“: mehr als etwa drei Bauern (eine Leichtfigur) aus Sicht der Seite am Zug.
GEWINN_AB = 3.0
# „Ausgeglichen“: höchstens ein halber Bauer.
REMIS_BIS = 0.5
# Bei der Sichtung etwas weiter fassen, damit die tiefe Prüfung nichts übersieht.
SICHTUNG_SPIELRAUM = 0.5
MATT_BIS = 5
HOECHSTENS_STEINE = 7
# Grenzen der App beim Ausspielen, wie im Endspieltrainer (endspiel.py: GEWINN_AB, REMIS_BIS).
APP_GEWINN_AB = 2.0
APP_REMIS_BIS = 0.8
# Regel: Kapitel 11 (Phasen) mit der Zusatzregel nach Speelman wie schach/phase.ts:
# Endspiel, wenn jede Seite ohne König höchstens 13 Punkte hat; Kapitel 8 bis 10 sind Endspiele.
ENDSPIEL_BIS_PUNKTE = 13
ENDSPIELKAPITEL = (8, 9, 10)
# Regel: Kapitel 0, Wert der Figuren (Bauer 1, Leichtfigur 3, Turm 5, Dame 9).
FIGURENWERT = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9}
# Allgemeine Kennung gegenüber der Tablebase (keine Angaben zum Projekt).
KENNUNG = "python-tablebase-client"


@dataclass(frozen=True)
class Ziel:
    """Das Ziel einer Abbildung für die Seite am Zug."""

    ziel: str  # gewinn, remis, matt
    matt_in: int | None
    quelle: str  # tablebase, engine
    wert: float


def tablebase_abfrage(fen: str) -> dict[str, Any]:
    """Eine Abfrage bei der Lichess-Tablebase; Fehler werden nicht verschluckt."""
    anfrage = urllib.request.Request(
        f"{ADRESSE}?{urllib.parse.urlencode({'fen': fen})}", headers={"User-Agent": KENNUNG}
    )
    with urllib.request.urlopen(anfrage, timeout=FRIST_SEKUNDEN) as antwort:
        return json.loads(antwort.read().decode("utf-8"))


def material(brett: chess.Board, farbe: chess.Color) -> int:
    """Alle Steine einer Farbe außer dem König in Punkten (Regel: Kapitel 0, Figurenwert)."""
    return sum(FIGURENWERT[art] * len(brett.pieces(art, farbe)) for art in FIGURENWERT)


def ist_endspiel(brett: chess.Board, kapitel: int) -> bool:
    """Endspiel nach Kapitel (8 bis 10) oder nach der Zusatzregel (je Seite höchstens 13 Punkte)."""
    if kapitel in ENDSPIELKAPITEL:
        return True
    return all(material(brett, farbe) <= ENDSPIEL_BIS_PUNKTE for farbe in chess.COLORS)


def remis_lohnt(brett: chess.Board) -> bool:
    """Gibt es etwas zu halten? Die Seite am Zug hat nicht mehr Material, der Gegner kann gewinnen.

    Beispiel: König und Bauer gegen König, der König ohne Bauern ist am Zug → ja. Zwei nackte
    Könige oder ein Mehrbauer der Seite am Zug → nein.
    """
    am_zug, gegner = brett.turn, not brett.turn
    if material(brett, am_zug) > material(brett, gegner):
        return False
    return not brett.has_insufficient_material(gegner)


def spielbar(brett: chess.Board) -> bool:
    """Gültige Stellung mit beiden Königen, die noch nicht zu Ende ist (Lehrbilder fallen weg)."""
    return brett.is_valid() and not brett.is_game_over()


def ziel_aus_wert(brett: chess.Board, bester: Zugwert, kapitel: int, spielraum: float) -> str | None:
    """Ziel aus dem Wert der Engine (Sicht der Seite am Zug); None bei unklar.

    Beispiel: Wert +4,2 → „gewinn“; Matt in 3 → „matt“; 0,1 im Endspiel mit weniger Material
    → „remis“; +1,5 → None.
    """
    if bester.matt is not None and 0 < bester.matt <= MATT_BIS:
        return "matt"
    if bester.wert >= GEWINN_AB - spielraum:
        return "gewinn"
    if abs(bester.wert) <= REMIS_BIS + spielraum and ist_endspiel(brett, kapitel) and remis_lohnt(brett):
        return "remis"
    return None


def ziel_mit_tablebase(kategorie: str, bester: Zugwert, brett: chess.Board) -> Ziel | None:
    """Ziel aus der Kategorie der Tablebase; die Engine nennt nur die Zahl der Züge bis zum Matt.

    Beispiel: Abb. 8.4 (Dame gegen König, Weiß am Zug) → „win“ und Matt in 6 → „gewinn“.
    Sonderfälle: „cursed-win“ und „blessed-loss“ (Gewinn nur ohne 50-Züge-Regel) sind unklar.
    """
    if kategorie == "win":
        matt = bester.matt if bester.matt is not None and 0 < bester.matt <= MATT_BIS else None
        # Die Engine nennt nicht immer das kürzeste Matt (Abb. 8.57: 4 statt 3): nachprüfen.
        matt = kuerzestes_matt(brett, matt) if matt else None
        return Ziel("matt" if matt else "gewinn", matt, "tablebase", bester.wert)
    if kategorie == "draw" and remis_lohnt(brett):
        return Ziel("remis", None, "tablebase", bester.wert)
    return None


def bestimme(engine: Engine, tablebase: Tablebase, fen: str, kapitel: int) -> Ziel | None:
    """Das Ziel einer Abbildung oder None (unklar, Verlust, nichts zu halten)."""
    brett = chess.Board(fen)
    if not spielbar(brett):
        return None
    sichtung = engine.bester(brett, TIEFE_SICHTUNG)
    if sichtung is None:
        return None
    steine = len(brett.piece_map())
    if steine > HOECHSTENS_STEINE and ziel_aus_wert(brett, sichtung, kapitel, SICHTUNG_SPIELRAUM) is None:
        return None
    pruefung = engine.bester(brett, TIEFE_PRUEFUNG)
    if pruefung is None:
        return None
    if steine <= HOECHSTENS_STEINE:
        urteil = tablebase.urteil(fen)
        return ziel_mit_tablebase(urteil.kategorie, pruefung, brett) if urteil else None
    flach = ziel_aus_wert(brett, sichtung, kapitel, 0.0)
    tief = ziel_aus_wert(brett, pruefung, kapitel, 0.0)
    if tief is None or flach is None or (tief == "remis") != (flach == "remis"):
        return None
    matt = kuerzestes_matt(brett, pruefung.matt) if tief == "matt" and pruefung.matt else None
    return Ziel(tief, matt, "engine", pruefung.wert)


def abbildungen() -> list[tuple[str, str, int]]:
    """(Nummer, FEN, Kapitel) aller Abbildungen der App-Daten, in Buchreihenfolge."""
    ergebnis = []
    for kapitel in KAPITEL:
        daten = lies_json(DATENORDNER / f"kap{kapitel:02d}.json")
        ergebnis += [(a["id"], a["fen"], kapitel) for a in daten["abbildungen"]]
    return ergebnis


def eintrag(nummer: str, fen: str, ziel: Ziel) -> dict[str, Any]:
    """Ein Eintrag der Datei; der Leser ist die Seite am Zug."""
    return {
        "abbildung": nummer,
        "fen": fen,
        "leser": fen.split()[1],
        "ziel": ziel.ziel,
        "mattIn": ziel.matt_in,
        "quelle": ziel.quelle,
        "wert": round(ziel.wert, 2),
    }


def baue(engine: Engine, tablebase: Tablebase) -> dict[str, Any]:
    """Die ganze Datei mit allen Abbildungen, die ein eindeutiges Ziel haben."""
    ziele = []
    for nummer, fen, kapitel in abbildungen():
        ziel = bestimme(engine, tablebase, fen, kapitel)
        if ziel:
            ziele.append(eintrag(nummer, fen, ziel))
            print(f"  {nummer:6} {ziel.ziel:6} {ziel.quelle:9} {ziel.wert:+7.2f} matt={ziel.matt_in}")
    return {
        "schemaVersion": 1,
        "erzeugt": {
            "datum": date.today().isoformat(),
            "engine": "Stockfish 19 lite (ein Kern); Lichess-Tablebase bis 7 Steine",
            "skript": "pipeline/trainer/abbildungsziele.py",
        },
        "auswahl": {
            "gewinnAb": GEWINN_AB,
            "remisBis": REMIS_BIS,
            "mattBis": MATT_BIS,
            "tiefen": [TIEFE_SICHTUNG, TIEFE_PRUEFUNG],
        },
        "massstab": {"gewinnAb": APP_GEWINN_AB, "remisBis": APP_REMIS_BIS},
        "ziele": ziele,
    }


def main() -> int:
    if not engine_vorhanden():
        print("Engine fehlt: cd app && npm ci", file=sys.stderr)
        return 1
    with Engine() as engine:
        daten = baue(engine, Tablebase(abfrage=tablebase_abfrage))
    schreibe_daten(ZIELDATEI, daten, SCHEMA)
    print(f"{len(daten['ziele'])} Abbildungen mit Ziel nach {ZIELDATEI.name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
