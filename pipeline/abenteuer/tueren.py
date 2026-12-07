"""B5 Türen ohne Ziel: Eine gezeichnete Tür hat einen Übergang oder einen Auslöser mit Text.

Regel: MENSCHLICHES_AUGE B5 („Tür, die nirgends hinführt“). Ein Mensch tippt jede Tür an; geschieht
nichts und kommt kein Hinweis („verschlossen“), wirkt die Welt wie Pappe. Das Spiel kennt zwei
Wege: Die Tür führt auf eine andere Karte (Übergang mit Ziel in ``orte.json``) oder ein Auslöser
neben ihr spricht (Gegenstand oder Dialog, etwa „Die Tür ist verschlossen.“).

Geprüft wird jedes Türmöbel einer Szene (Name enthält Tür, Tor, Luke oder Seiteneingang) mit Feld:
Gibt es in der Nähe (``spieltest_daten.ausloeser_nahe``) keinen wirksamen Auslöser, ist das ein Fund.
Nicht geprüft werden Dachluken und Kellertüren als Bildschmuck auf Gebäuden (kein Feld, ``auf``),
Türstöcke im Stollen (Stützrahmen) und Eingangslicht.

Jeder Fund ist behoben oder steht mit Grund in ``tueren_geprueft.GEPRUEFT``. Der Dauertest
(pipeline/tests/test_abenteuer_p3b.py) hält die Obergrenze der offenen Funde, sie darf nur sinken.

Aufruf: ``python -m pipeline.abenteuer.tueren [--alle]``. Rückgabe 1 bei offenen Funden.
Abhängigkeiten: spieltest_daten.py.
"""

import re
import sys

from pipeline.abenteuer.spieltest_daten import (
    Fund,
    Welt,
    ausloeser_nahe,
    lade_welt,
    melde,
    objektfeld,
)
from pipeline.abenteuer.tueren_geprueft import GEPRUEFT

TUER = re.compile(r"tuer|stemmtor|holztor|rangertor|seiteneingang|pavilloneingang|(?<![a-z])luke", re.I)
KEINE_TUER = re.compile(r"tuerstock|daluke|dachluke|eingangslicht", re.I)


def pruefe(welt: Welt) -> list[Fund]:
    """Alle Türmöbel ohne wirksamen Auslöser in der Nähe, je Karte, Möbel und Feld einmal."""
    funde: dict[str, Fund] = {}
    for karte, fassungen in sorted(welt.szenen.items()):
        for szene in fassungen:
            for objekt in szene["objekte"]:
                name = objekt.get("moebel", "")
                if not TUER.search(name) or KEINE_TUER.search(name) or "feld" not in objekt:
                    continue
                feld = objektfeld(szene, objekt)
                if feld and not ausloeser_nahe(welt, szene, feld):
                    stelle = f"{karte} {name} {feld[0]},{feld[1]}"
                    funde.setdefault(
                        stelle,
                        Fund(
                            "B5",
                            stelle,
                            "Ich tippe die Tür an, aber nichts passiert und es gibt keinen Hinweis.",
                            "hoch" if szene.get("art") == "innen" else "mittel",
                        ),
                    )
    return list(funde.values())


def main(argv: list[str]) -> int:
    offen = melde(pruefe(lade_welt()), GEPRUEFT, "--alle" in argv)
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
