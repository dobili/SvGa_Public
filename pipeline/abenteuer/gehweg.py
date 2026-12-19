"""Gehwege im Gespräch: jeder ``#gehe``-Moment aller Dialoge mit Lage von Held und Figuren.

Warum (Befund des Autors, 7.12.2026, Spieltest P7): „Wenn das Spiel den Helden in einem Gespräch
selbst bewegt, ist die Wegfindung oft holprig: Der Held bleibt ständig irgendwo hängen“ (Cedar Creek,
„Hinter euch hupt der Bus“: Blick flackert links und rechts, er überlappt mit der Begleiterin), und
Figuren, die ein ``#gehe`` bewegt, gehen durch Möbel. Die Wegfindung der App (gefuehrterweg.ts,
ruhigerweg.ts, wegpunkte.ts, heldfuehrung.ts) rechnet das Prüfwerkzeug
``app/src/abenteuer/oberwelt/gehweg.karten.test.ts`` mit den echten Karten durch; welche Momente es
gibt und wo Held und Figuren dann stehen, weiß nur der Durchlauf der Dialoge hier (sichtbarkeit.py).

Was es tut: Jeder Dialog wird wie in gehdauer.py von jedem Einstieg aus Zeile für Zeile durchlaufen
(Held vor der Figur, auf dem Auslöser oder am Übergang der Ankunft; ``#gehe`` und ``#stelle``
verschieben). Für jedes ``#gehe`` (auch ``>nebenbei``) schreibt es einen Moment: Fundstelle, Karte,
Nummer des Wegs in der Zeile (``nr``, die App plant sie in dieser Reihenfolge), wer, Ziel, Zusätze,
mögliche Startfelder, Felder des Helden und die Felder der Figuren, die ein
früheres ``#gehe`` versetzt hat. Wege derselben Zeile tragen dieselbe Zeilennummer (sie laufen
zugleich). Dazu je Karte die Dateien aller Fassungen (orte.json, ``zustaende``).

Ausgabe: ``app/src/abenteuer/oberwelt/gehmomente.json`` (erzeugt, eingecheckt; der Dauertest
pipeline/tests/test_abenteuer_gehweg.py prüft, dass sie zu den Dialogen passt).
Aufruf: ``python -m pipeline.abenteuer.gehweg [--pruefen]`` (schreibt; mit ``--pruefen`` nur
vergleichen, Rückgabe 1 bei Abweichung). Danach im Ordner app/:
``npx vitest run src/abenteuer/oberwelt/gehweg.karten.test.ts`` (Befunde, Dauertest).
Abhängigkeiten: gehdauer.py, sichtbarkeit.py, sichtbarkeit_karte.py, figurenort.py.
"""

import json
import sys
from collections import deque
from dataclasses import replace
from pathlib import Path

from pipeline.abenteuer import sichtbarkeit as sicht
from pipeline.abenteuer.anwesenheit import lade_welt
from pipeline.abenteuer.figurenort import DATEN, _fluss, lade_orte
from pipeline.abenteuer.gehdauer import _anfang, wartende
from pipeline.abenteuer.sichtbarkeit_karte import Einstieg, lade_karten

HAUPT = Path(__file__).resolve().parents[2]
ZIEL = HAUPT / "app" / "src" / "abenteuer" / "oberwelt" / "gehmomente.json"
# Höchstens so viele Startfelder je Moment (mehrere Einstiege: Held vor einer Figur auf vier Seiten).
HOECHSTENS_FELDER = 4


def _felder(felder) -> list[list[int]]:
    return [list(f) for f in sorted(felder)[:HOECHSTENS_FELDER]]


def _momente_der_zeile(lauf: sicht.Lauf, stand: sicht.Stand, tags, stelle: dict) -> list[dict]:
    """Die Momente einer Zeile: je Weg eines ``#gehe`` (mehrere Wege trennt ``;``)."""
    momente = []
    for name, wert in tags:
        if name != "gehe":
            continue
        for teil in wert.split(";"):
            wer, ziel, *zusatz = [s.strip() for s in teil.split(">")]
            if not wer or not ziel:
                continue
            start = stand.held if wer == "held" else sicht._lage(lauf.karte, stand, wer)
            if not start:
                continue
            momente.append(
                {
                    **stelle,
                    "nr": len(momente),
                    "wer": wer,
                    "ziel": ziel,
                    "zusatz": sorted(zusatz),
                    "start": _felder(start),
                    "held": _felder(stand.held),
                    "lagen": {o: _felder(f) for o, f in sorted(stand.lagen.items())},
                }
            )
    return momente


def unsichtbar_wartende(daten: Path = DATEN) -> set[str]:
    """Objektnamen der Figuren, die unsichtbar warten, bis ihr Dialog sie auftreten lässt
    (``auftritt.wartet``). Nur Figuren mit ``wenn``: Eine ständige Figur, die bloß zeitweise wartet
    (Mr. Kettering kommt am Samstagmorgen mit dem Bus, 19.12.2026), wird sonst an ihrem Platz
    angesprochen; dort steht dann auch der Held."""
    return {
        f["kennung"].split(".", 1)[1]
        for ort in lade_orte(daten)
        for f in ort["figuren"]
        if (f.get("auftritt") or {}).get("wartet") and f.get("wenn")
    }


def _durchlaufe(
    lauf: sicht.Lauf, einstieg: Einstieg, warten: dict[str, str], unsichtbar: set[str]
) -> list[dict]:
    """Alle Momente eines Einstiegs (Breitensuche über den Fluss wie gehdauer.py)."""
    datei, _, knoten = einstieg.dialog.partition(".")
    fluss = _fluss(DATEN, datei)
    start = fluss.namen.get((knoten,)) if fluss else None
    if start is None:
        return []
    momente: list[dict] = []
    anfang = _anfang(lauf.karte, einstieg, warten)
    if einstieg.art == "figur" and einstieg.name in unsichtbar:
        # Die Figur wartet unsichtbar in der Tür (auftritt.wartet) und tritt mit ihrem Dialog auf;
        # der Held steht dann nicht vor ihrem Platz, sondern dort, wo er hereinkam.
        anfang = replace(anfang, held=frozenset(lauf.karte.ankunft) or anfang.held)
    schlange = deque([(start, anfang)])
    besucht = {start}
    while schlange:
        index, stand = schlange.popleft()
        zeile = fluss.zeilen[index]
        gelesen = sicht._zeile_lesen(zeile)
        if gelesen is not None:
            tags = sicht._tags(gelesen[1])
            stelle = {
                "datei": datei,
                "zeile": zeile.nummer,
                "knoten": zeile.knoten,
                "karte": lauf.karte.kennung,
            }
            momente += _momente_der_zeile(lauf, stand, tags, stelle)
            stand = sicht._bewege(lauf, stand, tags)
        for weiter in sorted(fluss.nachfolger.get(index, ())):
            if weiter not in besucht:
                besucht.add(weiter)
                schlange.append((weiter, stand))
    return momente


def fassungen(daten: Path = DATEN) -> dict[str, list[str]]:
    """Kennung der Karte → Dateien aller Fassungen (Grundkarte zuerst, dann ``zustaende``)."""
    return {
        k["kennung"]: [k["datei"], *sorted(set((k.get("zustaende") or {}).values()))]
        for ort in lade_orte(daten)
        for k in ort["karten"]
    }


def alle_momente(daten: Path = DATEN) -> dict:
    """Alle Momente (ohne Doppelte, sortiert) und die Fassungen der Karten, auf denen sie spielen."""
    karten, einstiege = lade_karten(daten)
    welt = lade_welt(daten)
    warten = wartende(daten)
    unsichtbar = unsichtbar_wartende(daten)
    gesehen: dict[str, dict] = {}
    for einstieg in sorted(set(einstiege), key=lambda e: (e.karte, e.dialog, e.art, e.name)):
        karte = karten[einstieg.karte]
        if karte.ort in welt.erinnerungsorte:
            continue
        for moment in _durchlaufe(sicht.Lauf(karte, [], set(), {}), einstieg, warten, unsichtbar):
            gesehen.setdefault(json.dumps(moment, sort_keys=True, ensure_ascii=False), moment)
    momente = sorted(gesehen.values(), key=lambda m: (m["datei"], m["zeile"], m["nr"], json.dumps(m)))
    alle = fassungen(daten)
    return {
        "karten": {k: alle[k] for k in sorted({m["karte"] for m in momente}) if k in alle},
        "momente": momente,
    }


def als_text(inhalt: dict) -> str:
    """JSON mit einem Moment je Zeile (kurz und gut zu vergleichen; prettier lässt die Datei aus)."""
    zeilen = [json.dumps(m, ensure_ascii=False, separators=(",", ":")) for m in inhalt["momente"]]
    karten = json.dumps(inhalt["karten"], ensure_ascii=False, separators=(",", ":"))
    return '{"karten":' + karten + ',\n"momente":[\n' + ",\n".join(zeilen) + "\n]}\n"


def main(argumente: list[str] | None = None) -> int:
    """Schreibt gehmomente.json; mit ``--pruefen`` nur vergleichen."""
    argumente = sys.argv[1:] if argumente is None else argumente
    text = als_text(alle_momente())
    if "--pruefen" in argumente:
        gleich = ZIEL.exists() and json.loads(ZIEL.read_text(encoding="utf-8")) == json.loads(text)
        print(
            "gehmomente.json passt"
            if gleich
            else "gehmomente.json veraltet: python -m pipeline.abenteuer.gehweg"
        )
        return 0 if gleich else 1
    ZIEL.write_text(text, encoding="utf-8")
    print(f"{len(json.loads(text)['momente'])} Momente nach {ZIEL.relative_to(HAUPT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
