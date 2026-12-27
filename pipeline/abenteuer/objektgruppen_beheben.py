"""Auflagen auf die Platte schieben: ``objektgruppen --beheben`` (ausgelagert am 27.12.2026).

Warum eigene Datei: objektgruppen.py prüft, hier wird geschrieben; beide bleiben unter 400 Zeilen.
Geschrieben wird nur der ``versatz`` der gemeldeten Einträge, der übrige Text der Szene bleibt.
"""

import json
import re

from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.objektgruppen import (
    SPIEL,
    SZENEN,
    Befund,
    Paar,
    deckend,
    fussbefunde,
    geprueft,
    lade_platten,
    paare_der_szene,
    platte_in_welt,
)
from pipeline.abenteuer.objektgruppen_spuele import ist_eingelassen

LUFT = 2  # so weit hinter der Vorderkante (bzw. vor der Hinterkante) setzt ``--beheben`` den Fuß
# Stellen, die ``--beheben`` nicht anfasst (Szenenanfang, Auflage). Leer seit 9.12.2026: Die Spüle
# der Raststätte Crossroads steht mit ``auf`` auf dem Stahltisch (objektgruppen_spuele, „ohne_auf“).
NICHT_BEHEBEN: set[tuple[str, str]] = set()


def verschiebung(paar: Paar, katalog: dict, rahmen: dict, platten: dict) -> int:
    """Pixel, um die ``--beheben`` die Auflage senkrecht schiebt (0: nichts zu tun).

    Beispiel: Kasse mit Fuß 7 px unter der Vorderkante der Theke → −9 (Fuß ``LUFT`` px dahinter).
    """
    angabe = katalog[paar.unterlage["name"]]
    platte = platte_in_welt(paar.unterlage, angabe, platten)
    if platte is None or paar.frei:
        return 0
    fuss = deckend(paar.auflage, katalog, rahmen)[3]
    if ist_eingelassen(paar.auflage["name"], katalog[paar.auflage["name"]]):
        return round(platte[1] - fuss)  # Becken bis an die Vorderkante (objektgruppen_spuele)
    if fuss > platte[1] + SPIEL:
        return round(platte[1] - LUFT - fuss)
    if fuss < platte[0]:
        return round(min(platte[0] + LUFT, platte[1]) - fuss)
    return 0


def behebe() -> int:
    """Schiebt hängende und schwebende Auflagen ``auf`` einer Unterlage auf die Platte (``versatz``).

    Nur Paare mit ``auf`` (frei gesetzte bleiben Befund) und ohne GEPRUEFT oder NICHT_BEHEBEN.
    Ausgabe: Zahl geänderter Einträge. Die Szenen behalten ihren Stil (editorrueck.als_text).
    """
    katalog, rahmen, platten = lade_moebel(), lade_rahmen(), lade_platten()
    zahl = 0
    for pfad in sorted(SZENEN.glob("*.json")):
        alt = pfad.read_text(encoding="utf-8")
        szene, neu = json.loads(alt), alt
        for paar in paare_der_szene(pfad.stem, szene, katalog, rahmen):
            weg = any(pfad.stem.startswith(s) and paar.auflage["name"] == a for s, a in NICHT_BEHEBEN)
            arten = [art for art, _ in fussbefunde(paar, katalog, rahmen, platten)]
            b = Befund(
                pfad.stem, arten[0] if arten else "", paar.auflage["name"], paar.unterlage["name"], None, ""
            )
            schub = verschiebung(paar, katalog, rahmen, platten)
            if schub and not weg and not geprueft(b):
                eintrag = szene["objekte"][paar.nummer]
                dx, dy = eintrag.get("versatz", [0, 0])
                eintrag["versatz"] = [dx, dy + schub]
                neu = setze_versatz(neu, szene["objekte"], paar.nummer)
                zahl += 1
        if neu != alt:
            if json.loads(neu) != szene:  # bricht ab, statt eine falsche Datei zu schreiben
                raise ValueError(f"{pfad.name}: Versatz nicht eindeutig zu setzen")
            pfad.write_text(neu, encoding="utf-8")
    return zahl


def setze_versatz(text: str, objekte: list[dict], nummer: int) -> str:
    """Setzt im Dateitext den ``versatz`` des Eintrags ``objekte[nummer]`` (nur diese Textstelle).

    Warum: Szenen sind teils von Hand, teils mit Prettier formatiert; neu schreiben änderte viele
    Zeilen ohne Grund. Der Eintrag wird über das k-te ``"moebel": "NAME"`` gefunden (k = wie viele
    Einträge davor dasselbe Möbel haben). Ohne Versatz kommt er hinter die Zeile mit ``auf``.
    """
    eintrag = objekte[nummer]
    k = sum(1 for e in objekte[:nummer] if e.get("moebel") == eintrag["moebel"])
    treffer = list(re.finditer(r'"moebel": "' + re.escape(eintrag["moebel"]) + '"', text))
    anfang = treffer[k].start()
    ende = text.index("}", anfang)
    stueck = text[anfang:ende]
    dx, dy = eintrag["versatz"]
    if '"versatz"' in stueck:
        stueck = re.sub(r'"versatz": \[[^\]]*\]', f'"versatz": [{dx}, {dy}]', stueck)
    else:
        zeile = re.search(r'\n([ ]*)"auf": "[^"]*"', stueck)
        trenner = ",\n" + zeile.group(1) if zeile else ", "
        stelle = zeile.end() if zeile else re.search(r'"auf": "[^"]*"', stueck).end()
        stueck = stueck[:stelle] + f'{trenner}"versatz": [{dx}, {dy}]' + stueck[stelle:]
    return text[:anfang] + stueck + text[ende:]
