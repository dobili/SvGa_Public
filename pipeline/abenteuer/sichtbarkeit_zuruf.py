"""Prüfung „zuruf“ der Sichtbarkeit (sichtbarkeit.py): Der Held spricht jemanden an, der weit weg steht.

Warum: Befund des Autors (23.12.2026, Ankunft in Cedar Creek): Die Kamera schwenkte zu Ivy und Jonah vor
der Bibliothek, der Held stand noch an der Haltestelle und außerhalb des Bildes, konnte ihnen aber
„Wer hat denn gewonnen?“ zurufen. Die Prüfung sah bis dahin nur nach, ob die sprechende Figur im Bild
ist, nicht der Held.

Regel: Bei einer Wahl in Anführungszeichen spricht der Held mit der zuletzt sprechenden oder handelnden
Figur. Sie steht höchstens ``RUFWEITE`` Felder entfernt (**zuruf**), und der Held ist im Ausschnitt
(**zuruf_held_unsichtbar**, wenn die Kamera auf jemand anderen geschwenkt ist). Ausgenommen wie überall:
Ambrose, Begleiter, Zeilen unter einem Szenenbild. Telefon, Bühne, Rufe übers Wasser stehen mit Grund in
``sichtbarkeit_geprueft``.
Abhängigkeiten: sichtbarkeit.py (Fund, Lagen), sichtbarkeit_anteil.py, szenenbild.py.
"""

import re

from pipeline.abenteuer.anwesenheit import OHNE_PLATZ
from pipeline.abenteuer.figurenort import DATEN
from pipeline.abenteuer.sichtbarkeit_anteil import sichtanteil
from pipeline.abenteuer.szenenbild import unter_szenenbild

# So weit (Felder, waagrecht oder senkrecht) trägt ein gewöhnlicher Satz.
RUFWEITE = 5
# Wahl mit wörtlicher Rede: „* [„Wer hat denn gewonnen?“]“, auch mit Bedingung davor.
REDE = re.compile(r"^\s*[*+][^\[]*\[\s*„([^“]*)“")


def pruefe_zuruf(lauf, stand, zeile, datei: str) -> None:
    """Hängt Funde an ``lauf.funde``, wenn der Held in dieser Wahl aus der Ferne spricht."""
    from pipeline.abenteuer.sichtbarkeit import Fund, _fort, _lage

    treffer = REDE.match(zeile.text)
    wer = stand.letzte
    if zeile.art != "wahl" or not treffer or wer is None or wer in OHNE_PLATZ:
        return
    if wer in lauf.begleiter and not _fort(wer, datei, zeile.nummer):
        return
    if unter_szenenbild(DATEN / "dialoge" / "de" / f"{datei}.ink", zeile.nummer):
        return
    objekte = [o for o in lauf.karte.objekte_von(wer) if _lage(lauf.karte, stand, o)]
    felder = {f for o in objekte for f in _lage(lauf.karte, stand, o)}
    if not felder:
        return
    abstand = min(max(abs(h[0] - f[0]), abs(h[1] - f[1])) for h in stand.held for f in felder)
    ort = (datei, zeile.nummer, zeile.knoten, lauf.karte.kennung, treffer.group(1), abstand)
    if abstand > RUFWEITE:
        lauf.funde.append((Fund("zuruf", wer, *ort), objekte[0]))
    ansicht = lauf.ansichten["hoch"]
    zu_sehen, _ = sichtanteil(ansicht, lauf.karte.groesse, stand.held, [stand.schwenk], stand.held)
    if stand.schwenk is not None and zu_sehen == 0:
        lauf.funde.append((Fund("zuruf_held_unsichtbar", wer, *ort), objekte[0]))
