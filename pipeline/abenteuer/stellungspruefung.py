"""Stellungen des Abenteuers: legal, und die Seite am Zug passt zum Text (Spieltest P3, X9).

Regel: MENSCHLICHES_AUGE X9 („Jede Stellung der Begegnungen, Runden und Rätsel legal, Seite am Zug
passt zum Text ‚Weiß zieht‘“).

Warum: Ein Spieler, dem die Figur sagt „Weiß zieht und setzt matt“, und der dann Schwarz am Zug
sieht, hält das Spiel für kaputt. Eine illegale Stellung (zwei Könige im Schach, Bauer auf der
Grundreihe) zeigt dasselbe, nur schlimmer.

Prüfungen (alle mit python-chess, keine Engine):
1. ``legal``: Jede FEN in ``inhalte/abenteuer`` und ``inhalte/de/trainer`` (Schlüssel ``fen`` und
   ``fenVorher``) besteht ``Board.status()`` ohne Fehler (Könige, Bauernreihen, Schach der Seite,
   die nicht am Zug ist, Figurenzahl). „Zu viele Steine auf dem Brett“ und ähnliche Fälle sind
   ebenfalls Befunde.
2. ``kandidaten``: Kandidatenzüge einer Begegnung mit Start-FEN sind legal.
3. ``text``: Eine Ink-Zeile „Weiß zieht“ / „Schwarz am Zug“ in einem Knoten, auf den eine Begegnung
   (``erzaehlung``, ``danach``) oder eine Runde (``danach``, ``kennung``) verweist, passt zu der
   Seite am Zug der Stellung. Bei Runden aus einem Pool (Themen) prüft das Werkzeug jede Aufgabe
   des Pools: Steht „Weiß zieht“ im Text, darf keine Poolaufgabe Schwarz am Zug haben (``pool``),
   sonst sagt die Figur etwas Falsches.

Liste ``GEPRUEFT``: ``(art, stelle)`` mit Grund, für Funde, die so gewollt sind.

Aufruf (Hauptordner): ``python -m pipeline.abenteuer.stellungspruefung [--bericht DATEI]``.
Rückgabe 1 bei Befunden; Dauertest ``pipeline/tests/test_abenteuer_stellungspruefung.py``
(Obergrenze ``OBERGRENZE_POOL``, darf nur sinken).
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

import chess

HAUPT = Path(__file__).resolve().parents[2]
ABENTEUER = HAUPT / "inhalte" / "abenteuer"
TRAINER = HAUPT / "inhalte" / "de" / "trainer"
DIALOGE = ABENTEUER / "dialoge" / "de"
ZUSATZ = HAUPT / "app" / "public" / "daten" / "zusatzaufgaben.json"
FEN_SCHLUESSEL = {"fen", "fenVorher"}
# Seite am Zug im Text: „Weiß zieht“, „Schwarz am Zug“, „Weiß ist am Zug“.
SEITE_IM_TEXT = re.compile(r"\b(Weiß|Schwarz)\s+(?:ist\s+)?(?:zieht|am\s+Zug)\b")
KNOTEN = re.compile(r"^===\s*(\w+)\s*===")
# Ausnahmen mit Grund: (art, stelle) → Warum. Stelle ist Datei.Knoten (Ink) oder Datei:Pfad (JSON).
GEPRUEFT: dict[tuple[str, str], str] = {
    ("text", "ghost-town-saloon.victor_aufstellen"): (
        "Der Text beschreibt die Stellung vor Schwarz' 40. Zug (… b5); die Fernpartie beginnt "
        "nach diesem Zug, mit Weiß am Zug (Zug 41)."
    ),
}
# Poolfunde (Runde mit festem Text „Weiß zieht“, Pool enthält Schwarz-Aufgaben) dürfen nur sinken.
OBERGRENZE_POOL = 0


@dataclass(frozen=True)
class Befund:
    art: str  # legal | kandidaten | text | pool
    stelle: str
    text: str

    def __str__(self) -> str:
        return f"[{self.art}] {self.stelle}: {self.text}"


def alle_fen(daten: object, pfad: str = "") -> list[tuple[str, str]]:
    """Jede FEN eines JSON-Baums mit Pfad. Beispiel: ('begegnungen[3].startstellung.fen', 'r1b…')."""
    treffer: list[tuple[str, str]] = []
    if isinstance(daten, dict):
        for schluessel, wert in daten.items():
            stelle = f"{pfad}.{schluessel}" if pfad else schluessel
            if schluessel in FEN_SCHLUESSEL and isinstance(wert, str):
                treffer.append((stelle, wert))
            else:
                treffer += alle_fen(wert, stelle)
    elif isinstance(daten, list):
        for i, wert in enumerate(daten):
            treffer += alle_fen(wert, f"{pfad}[{i}]")
    return treffer


def pruefe_fen(stelle: str, fen: str) -> list[Befund]:
    """Ist die FEN lesbar und legal? Ausgabe: je Fehler ein Befund (Statusflags von python-chess)."""
    # Brettbeispiel mit Drachen (D/d, app/src/spiel/varianten/maerchenfiguren.ts): geprüft mit einer Dame an
    # seiner Stelle; seine Züge prüft brettbeispiel_pruefung.pruefe_drache.
    figuren, *rest = fen.split(" ")
    fen = " ".join([figuren.replace("D", "Q").replace("d", "q"), *rest])
    try:
        brett = chess.Board(fen)
    except ValueError as fehler:
        return [Befund("legal", stelle, f"FEN nicht lesbar ({fehler}): {fen}")]
    if brett.status() & chess.STATUS_BAD_CASTLING_RIGHTS:
        brett = chess.Board(fen, chess960=True)  # Schach960-Grundstellungen tragen die Rochaderechte so
    status = brett.status()
    if status == chess.STATUS_VALID:
        return []
    namen = [s.name for s in chess.Status if s != chess.STATUS_VALID and status & s]
    return [Befund("legal", stelle, f"{', '.join(namen)}: {fen}")]


def _lies(pfad: Path) -> object:
    return json.loads(pfad.read_text(encoding="utf-8"))


def legalitaet() -> list[Befund]:
    """Prüfung 1 über alle JSON-Dateien der Abenteuer- und Trainerdaten und die Zusatzaufgaben."""
    befunde: list[Befund] = []
    dateien = sorted([*ABENTEUER.glob("*.json"), *TRAINER.glob("*.json"), ZUSATZ])
    for datei in dateien:
        for stelle, fen in alle_fen(_lies(datei)):
            befunde += pruefe_fen(f"{datei.name}:{stelle}", fen)
    return befunde


def zug_der_fen(fen: str) -> str | None:
    """'Weiß' oder 'Schwarz' nach dem Feld der FEN; None bei kaputter FEN."""
    try:
        return "Weiß" if chess.Board(fen).turn == chess.WHITE else "Schwarz"
    except ValueError:
        return None


def kandidaten_der_begegnungen() -> list[Befund]:
    """Prüfung 2 (``kandidaten``): Die Kandidatenzüge einer Begegnung sind in der Start-FEN legal.

    Beispiel: ``wegIronwoodSilicon.stream`` (Kandidaten g6, Qe7, Nf6 gegen Qh5, Schwarz am Zug).
    Hinweis: ``farbe`` ist die Farbe des Lesers, nicht die Seite am Zug der FEN; der Gegner darf
    den ersten Zug haben. Deshalb wird die Farbe nicht gegen die FEN geprüft.
    """
    befunde = []
    for b in _lies(ABENTEUER / "begegnungen.json")["begegnungen"]:  # type: ignore[index]
        start = b.get("startstellung", {})
        if start.get("art") != "fen" or not b.get("kandidaten"):
            continue
        brett = chess.Board(start["fen"])
        for san in b["kandidaten"]:
            try:
                brett.parse_san(san)
            except ValueError:
                befunde.append(
                    Befund("kandidaten", b["kennung"], f"Kandidat {san} ist in der Stellung nicht legal")
                )
    return befunde


SPRUNG = re.compile(r"->\s*(\w+)")
AUFRUF = re.compile(r'~\s*beginne(?:Aufgaben|Partie|Gedaechtnis|Simultan)\("([A-Za-z0-9.]+)"')


def texte_je_knoten() -> tuple[dict[str, list[tuple[str, int, str]]], dict[str, str]]:
    """Ink-Zeilen mit „Weiß/Schwarz zieht“ und die Aufrufe ``~ beginneX("kennung")``, je Knoten.

    Ausgabe: (kennung → [(Stelle, Zeile, Seite)] der Zeilen im Knoten, der die Kennung aufruft;
    kennung → Stelle des Aufrufs). Ein Knoten ist der Abschnitt ab ``=== name ===``.
    """
    seiten_je_knoten: dict[str, list[tuple[str, int, str]]] = {}
    aufrufe: dict[str, list[str]] = {}
    vorgaenger: dict[str, set[str]] = {}  # Knoten → Knoten, die per „-> name“ dorthin springen
    for datei in sorted(DIALOGE.glob("*.ink")):
        knoten = ""
        for nummer, zeile in enumerate(datei.read_text(encoding="utf-8").splitlines(), 1):
            if m := KNOTEN.match(zeile):
                knoten = f"{datei.stem}.{m.group(1)}"
            for treffer in SEITE_IM_TEXT.finditer(zeile):
                # Stelle ist der Knoten, nicht die Zeile: Ein GEPRUEFT-Eintrag bleibt gültig, wenn
                # darüber Zeilen dazukommen (Meldung S2, 11.12.2026: ghost-town-saloon:109 → 110).
                stelle = knoten or datei.stem
                seiten_je_knoten.setdefault(knoten, []).append((stelle, nummer, treffer.group(1)))
            for sprung in SPRUNG.finditer(zeile):
                vorgaenger.setdefault(f"{datei.stem}.{sprung.group(1)}", set()).add(knoten)
            if m := AUFRUF.search(zeile):
                aufrufe.setdefault(m.group(1), []).append(knoten)
    je_kennung = {}
    for kennung, knoten_liste in aufrufe.items():
        # Der Knoten selbst und einer davor (die Ansage steht oft im Knoten, der hineinspringt).
        alle = {*knoten_liste, *(v for kn in knoten_liste for v in vorgaenger.get(kn, ()))}
        je_kennung[kennung] = [t for kn in sorted(alle) for t in seiten_je_knoten.get(kn, [])]
    return je_kennung, {k: v[0] for k, v in aufrufe.items()}


def _strings(daten: object) -> list[str]:
    if isinstance(daten, str):
        return [daten]
    if isinstance(daten, dict):
        return [s for w in daten.values() for s in _strings(w)]
    if isinstance(daten, list):
        return [s for w in daten for s in _strings(w)]
    return []


def seiten_der_runde(runde: dict, pool: list[dict]) -> set[str]:
    """Die Seiten am Zug, die in den Aufgaben der Runde vorkommen (Themen aus dem Taktikpool)."""
    themen = set(runde.get("themen", []))
    seiten = set()
    for aufgabe in pool:
        if aufgabe.get("motiv") in themen or aufgabe.get("thema") in themen:
            fen = aufgabe.get("fen", "")
            if s := zug_der_fen(fen):
                seiten.add(s)
    return seiten


def pool_aufgaben() -> list[dict]:
    """Taktikaufgaben und Zusatzaufgaben (Lichess) in einer Form mit ``fen`` und Thema."""
    taktik = _lies(TRAINER / "taktik.json")["aufgaben"]  # type: ignore[index]
    zusatz = []
    for eintrag in _lies(ZUSATZ)["aufgaben"]:  # type: ignore[index]
        # Die App spielt den ersten Zug (Zug des Gegners) selbst; der Leser übernimmt danach.
        brett = chess.Board(eintrag["fen"])
        brett.push_uci(eintrag["zuege"].split()[0])
        zusatz.append({**eintrag, "fen": brett.fen()})
    return [*taktik, *zusatz]


def text_gegen_stellung() -> list[Befund]:
    """Prüfung 3 (``text``, ``pool``): Seite im Text des aufrufenden Knotens gegen die Stellung."""
    je_kennung, _ = texte_je_knoten()
    befunde: list[Befund] = []
    pool = pool_aufgaben()
    for b in _lies(ABENTEUER / "begegnungen.json")["begegnungen"]:  # type: ignore[index]
        start = b.get("startstellung", {})
        if start.get("art") != "fen":
            continue
        am_zug = zug_der_fen(start["fen"])
        for stelle, nummer, seite in je_kennung.get(b["kennung"], []):
            if seite != am_zug:
                text = f"Zeile {nummer}: Text sagt {seite} am Zug, {b['kennung']} hat {am_zug}"
                befunde.append(Befund("text", stelle, text))
    for r in _lies(ABENTEUER / "runden.json")["runden"]:  # type: ignore[index]
        seiten = seiten_der_runde(r, pool)
        for stelle, nummer, seite in je_kennung.get(r["kennung"], []):
            if seiten - {seite}:
                andere = sorted(seiten - {seite})
                text = f"Zeile {nummer}: Text sagt {seite}, Pool von {r['kennung']} hat auch {andere}"
                befunde.append(Befund("pool", stelle, text))
    return befunde


def alle_befunde() -> list[Befund]:
    """Alle Prüfungen, ohne die Einträge aus ``GEPRUEFT``."""
    gefunden = [*legalitaet(), *kandidaten_der_begegnungen(), *text_gegen_stellung()]
    return [b for b in gefunden if (b.art, b.stelle) not in GEPRUEFT]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--bericht", type=Path, help="Befunde als Textdatei (nur lokal ablegen)")
    args = parser.parse_args()
    befunde = alle_befunde()
    zeilen = [str(b) for b in befunde]
    print("\n".join(zeilen) or "0 Befunde")
    if args.bericht:
        args.bericht.parent.mkdir(parents=True, exist_ok=True)
        args.bericht.write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
