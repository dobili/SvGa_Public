"""Rätsel mit zweiter Lösung: Stockfish MultiPV über die Aufgaben der Runden (Spieltest P3, S2).

Regel: MENSCHLICHES_AUGE S2 („Spieler findet ein anderes Matt oder einen gleich guten Gewinnzug,
das Spiel sagt ‚falsch‘“). Stockfish entscheidet, nicht das Modell.

Welche Aufgaben: Die Rundenaufgaben des Abenteuers kommen aus dem Taktikpool
(``inhalte/de/trainer/taktik.json``, Buch und Lichess) und den Zusatzaufgaben
(``app/public/daten/zusatzaufgaben.json``, Lichess; die App spielt den ersten Zug des Gegners selbst,
der Leser übernimmt danach, ``app/src/training/zusatzaufgaben.ts``). Gedächtnis- und
Simultanstellungen sowie Wegsperren sind Partien oder Merkaufgaben ohne feste Lösung; dort gibt es
keine „zweite Lösung“ (siehe Bericht).

Was die App annimmt (``app/src/training/taktiktrainer.ts``): den Lösungszug, jeden Zug unter
``akzeptiert``, jeden mattsetzenden Zug, und bei Mattaufgaben jedes Matt in nicht mehr eigenen Zügen
als die Lösung. Bei Gewinnaufgaben also nur Lösungszug und ``akzeptiert``.

Fund (nur Gewinn- und Rettungsaufgaben, Mattaufgaben deckt die App ab):
- ``zweitloesung``: Ein anderer erster Zug, den Stockfish (MultiPV, feste Tiefe) höchstens
  ``GLEICHWERTIG_BIS`` Bauern schlechter bewertet als den besten Zug (oder beide über ``DECKEL``),
  und den die App nicht annimmt. Gleiches Maß wie pipeline/trainer/uebungen.py und
  app/src/training/taktikalternativen.messung.ts.
- ``bessere``: Der Lösungszug liegt mehr als ``GLEICHWERTIG_BIS`` unter dem besten Zug (die Aufgabe
  verlangt dann einen schwächeren Zug; ein besserer gilt als „falsch“).

Aufruf (Hauptordner; ``cd app && npm ci`` für die Engine):
``python -m pipeline.abenteuer.zweitloesung [--tiefe 14] [--prozesse 4] [--ziel DATEI.json]``.
Ergebnis nach ``buch/arbeit/spieltest/zweitloesung.json`` (lokal). Mit ``--pruefen`` liest das Werkzeug
diese Datei (Vorschau der Funde) und gibt 1 zurück, wenn es Funde gibt, die nicht in ``GEPRUEFT``
stehen. Dauertest ``pipeline/tests/test_abenteuer_zweitloesung.py`` (Obergrenze, die nur sinkt).
"""

from __future__ import annotations

import argparse
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import chess
import chess.engine

from pipeline.trainer.engine import Engine, bauern, engine_vorhanden

HAUPT = Path(__file__).resolve().parents[2]
TAKTIK = HAUPT / "inhalte" / "de" / "trainer" / "taktik.json"
ZUSATZ = HAUPT / "app" / "public" / "daten" / "zusatzaufgaben.json"
ZIEL = HAUPT / "buch" / "arbeit" / "spieltest" / "zweitloesung.json"
GLEICHWERTIG_BIS = 0.3  # Bauern, wie pipeline/trainer/uebungen.py
DECKEL = 6.0  # darüber zählt kein Unterschied mehr (klar gewonnen)
VARIANTEN = 4
STANDARD_TIEFE = 14
# Bekannte Funde, die so bleiben dürfen: Aufgaben-ID → Grund.
GEPRUEFT: dict[str, str] = {}
# Obergrenze der offenen Funde im Dauertest; sinkt nur (Stand 7.12.2026 nach dem ersten Lauf).
OBERGRENZE_FUNDE = 10_000


def aufgaben() -> list[dict]:
    """Alle Gewinn- und Rettungsaufgaben: id, fen (Leser am Zug), loesung (erster Zug), akzeptiert."""
    liste = []
    for a in json.loads(TAKTIK.read_text(encoding="utf-8"))["aufgaben"]:
        if a["ziel"] == "matt":
            continue
        liste.append(
            {"id": a["id"], "fen": a["fen"], "loesung": a["loesung"][0], "akzeptiert": a["akzeptiert"]}
        )
    for e in json.loads(ZUSATZ.read_text(encoding="utf-8"))["aufgaben"]:
        if e["ziel"] == "matt":
            continue
        zuege = e["zuege"].split()
        brett = chess.Board(e["fen"])
        brett.push_uci(zuege[0])  # Zug des Gegners, den die App selbst spielt
        loesung = brett.san(chess.Move.from_uci(zuege[1]))
        liste.append({"id": f"lichess:{e['id']}", "fen": brett.fen(), "loesung": loesung, "akzeptiert": []})
    return liste


def untersuche(engine: Engine, a: dict, tiefe: int) -> dict | None:
    """Ein Fund zur Aufgabe oder None. Eingabe: Aufgabe aus ``aufgaben()``, Tiefe der Suche.

    Beispiel: Aufgabe mit Lösung Dxh7+, Stockfish bewertet auch Sg5 gleich gut (beide +8) und die
    App nimmt Sg5 nicht an → ``{"art": "zweitloesung", "zug": "Ng5", …}``.
    """
    brett = chess.Board(a["fen"])
    infos = engine.engine.analyse(brett, chess.engine.Limit(depth=tiefe), multipv=VARIANTEN, game=object())
    zuege = [(brett.san(i["pv"][0]), bauern(i["score"])) for i in infos if i.get("pv")]
    if not zuege:
        return None
    bester = zuege[0][1]
    wert_loesung = next((w for san, w in zuege if san == a["loesung"]), None)
    angenommen = {a["loesung"], *a["akzeptiert"]}
    if wert_loesung is None:
        # Der Lösungszug fehlt unter den besten vier: eindeutig schwächer als jeder von ihnen.
        return {"id": a["id"], "fen": a["fen"], "art": "bessere", "loesung": a["loesung"],
                "zuege": zuege}  # fmt: skip
    if gleichwertig(bester, wert_loesung) is False:
        return {"id": a["id"], "fen": a["fen"], "art": "bessere", "loesung": a["loesung"],
                "zuege": zuege}  # fmt: skip
    for san, wert in zuege:
        if san not in angenommen and gleichwertig(wert_loesung, wert):
            return {"id": a["id"], "fen": a["fen"], "art": "zweitloesung", "loesung": a["loesung"],
                    "zug": san, "zuege": zuege}  # fmt: skip
    return None


def gleichwertig(besser: float, anderer: float) -> bool:
    """Ist ``anderer`` höchstens GLEICHWERTIG_BIS schlechter als ``besser`` (oder beide ≥ DECKEL)?"""
    return anderer >= besser - GLEICHWERTIG_BIS or (besser >= DECKEL and anderer >= DECKEL)


def _arbeiter(paket: tuple[list[dict], int]) -> list[dict]:
    liste, tiefe = paket
    funde = []
    with Engine() as engine:
        for a in liste:
            fund = untersuche(engine, a, tiefe)
            if fund:
                funde.append(fund)
    return funde


def lauf(tiefe: int, prozesse: int) -> dict:
    """Alle Aufgaben, auf ``prozesse`` Engines verteilt. Ausgabe: Ergebnisdaten für die Datei."""
    alle = aufgaben()
    pakete = [(alle[i::prozesse], tiefe) for i in range(prozesse)]
    with ProcessPoolExecutor(max_workers=prozesse) as pool:
        funde = [f for teil in pool.map(_arbeiter, pakete) for f in teil]
    return {"tiefe": tiefe, "aufgaben": len(alle), "funde": sorted(funde, key=lambda f: f["id"])}


def offene_funde(daten: dict) -> list[dict]:
    """Funde ohne Eintrag in ``GEPRUEFT``."""
    return [f for f in daten["funde"] if f["id"] not in GEPRUEFT]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--tiefe", type=int, default=STANDARD_TIEFE)
    parser.add_argument("--prozesse", type=int, default=4)
    parser.add_argument("--ziel", type=Path, default=ZIEL)
    parser.add_argument("--pruefen", action="store_true", help="vorhandene Ergebnisdatei lesen")
    args = parser.parse_args()
    if args.pruefen:
        daten = json.loads(args.ziel.read_text(encoding="utf-8"))
    else:
        if not engine_vorhanden():
            print("Engine fehlt: cd app && npm ci", file=sys.stderr)
            return 2
        daten = lauf(args.tiefe, args.prozesse)
        args.ziel.parent.mkdir(parents=True, exist_ok=True)
        args.ziel.write_text(json.dumps(daten, ensure_ascii=False, indent=1), encoding="utf-8")
    offen = offene_funde(daten)
    arten = {art: sum(f["art"] == art for f in offen) for art in ("zweitloesung", "bessere")}
    print(f"{daten['aufgaben']} Aufgaben, Tiefe {daten['tiefe']}, offene Funde {arten}")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main())
