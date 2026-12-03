"""Durchgänge mittig betretbar: Der Held kann mitten auf der Kachel jedes Durchgangs stehen.

Warum: Im Spieler-Durchlauf nach dem großen Kartenumbau (2.12.2026) kam der Held in Riverton nicht
in den Pavillon. Der Auslöser ``pavillonEingang`` lag auf (41, 53), die Treppe des Pavillons aber
eine halbe Kachel weiter links; der rechte Pfosten der feinen Maske ragte in die Kachel. Mitten auf
der Kachel stieß der Fußkörper an den Pfosten, betreten ließ sie sich nur an zwei Pixeln am linken
Rand. Mit dem Steuerkreuz trifft ein Spieler diese Stelle kaum; die Erreichbarkeitsprüfungen
(``engstelle.py``, ``durchlass.py``) zählen sie als offen, weil der Körper rechnerisch hineinpasst.

Regel (KARTENREGELN 10.92, Fußkörper 12 × 4 Pixel wie ``oberwelt/heldkoerper.ts``): Für jeden
Übergang (Art ``uebergang`` in ``orte.json``) und jeden Auslöser mit der Eigenschaft ``durchgang``
muss der Fußkörper mit Luft (vier freie Zellen nebeneinander, 16 px) auf einer Kachel des
Auslösers stehen können, seine Mitte nicht dichter als ``RAND`` Pixel am Rand der Kachel; ein
Auslöser über mehrere Kacheln (breite Tür, Kellertreppe) zählt als Ganzes. Gerechnet wird mit
denselben gesperrten Zellen wie ``durchlass.py`` (Raster, Möbel mit feinen Masken, feine Felder,
Fußstreifen der Figuren). Auslöser auf ganz gesperrten Kacheln (Tür in der Wand, man drückt von
davor hinein) prüft die Regel nicht: Dort zählt die Kachel davor, und die prüfen andere Werkzeuge.
- Befund: Die Kachel des Durchgangs ist teils gesperrt, mitten darauf passt der Held nicht.
Ausnahmen stehen mit Grund in ``GEPRUEFT``.
Beispiel: Riverton vor der Behebung, ``pavillonEingang`` auf (41, 53) → Befund; auf (40, 53) frei.

Aufruf: ``python -m pipeline.abenteuer.durchgangsmitte [SZENE …]`` druckt die Befunde (Rückgabe 1
bei Befund).
"""

import json
import sys

from pipeline.abenteuer.durchlass import gesperrte_zellen
from pipeline.abenteuer.kartenbau import INHALTE
from pipeline.abenteuer.kollisionfein import ZP, Z
from pipeline.abenteuer.moebelliste import lade_moebel

Feld = tuple[int, int]
K = Z * ZP  # Pixel je Kachel
RAND = 4  # so nah darf die Mitte des Helden dem Rand der Kachel kommen (Pixel)

# „szene:auslöser“ → Grund. Nur für Durchgänge, die mit Absicht seitlich liegen.
GEPRUEFT: dict[str, str] = {}


def mittig_frei(zellen: set[Feld], felder: list[Feld]) -> bool:
    """Ob der Fußkörper auf einer Kachel des Auslösers stehen kann, mit der Mitte höchstens
    RAND Pixel vom Rand der Kachel entfernt.

    Eingaben: gesperrte Zellen (4 px) und die Kacheln eines Auslösers. Ausgabe: True, wenn vier
    freie Zellen nebeneinander (Körper 12 px und je 2 px Luft) in einer Zellreihe einer Kachel
    liegen und ihre Mitte auf einer Kachel des Auslösers, nicht dicht an deren Rand.
    Beispiel: Treppe des Pavillons frei von Zelle 159 bis 165 → Kachel 40 ja (Mitte 648),
    Kachel 41 nein (Mitte höchstens 656, am Rand); Kellertreppe der Bibliothek über zwei Kacheln
    → Mitte 348 auf Kachel 21, 12 px vom Rand.
    """
    menge = set(felder)
    for tx, ty in felder:
        for y in range(ty * Z, ty * Z + Z):
            for x in range(tx * Z - Z, tx * Z + 2 * Z):
                if any((x + i, y) in zellen for i in range(Z)):
                    continue
                mitte = (x + Z // 2) * ZP
                if (mitte // K, ty) in menge and RAND <= mitte % K <= K - RAND:
                    return True
    return False


def ganz_gesperrt(zellen: set[Feld], feld: Feld) -> bool:
    """Ob alle 16 Zellen der Kachel gesperrt sind (Tür in der Wand)."""
    x0, y0 = feld[0] * Z, feld[1] * Z
    return all((x0 + i, y0 + j) in zellen for i in range(Z) for j in range(Z))


def uebergangsnamen() -> dict[str, set[str]]:
    """Kennung der Karte → Namen ihrer Übergänge aus ``orte.json`` (ohne ``karte``: alle Karten)."""
    namen: dict[str, set[str]] = {}
    for ort in json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]:
        for a in ort.get("ausloeser", []):
            if a.get("art") != "uebergang":
                continue
            karten = [a["karte"]] if a.get("karte") else [k["kennung"] for k in ort.get("karten", [])]
            for k in karten:
                namen.setdefault(k, set()).add(a["name"])
    return namen


def pruefe_szene(name: str, szene: dict, moebel: dict, uebergaenge: set[str] | None = None) -> list[str]:
    """Befunde einer Szene (Text je Durchgang, dessen Kachel nicht mittig betretbar ist).

    ``uebergaenge``: Namen der Übergänge dieser Karte (sonst nur Auslöser mit ``durchgang``)."""
    durchgaenge = [
        a
        for a in szene.get("ausloeser", [])
        if (a.get("eigenschaften") or {}).get("durchgang") or a["name"] in (uebergaenge or set())
    ]
    if not durchgaenge:
        return []
    zellen, _ = gesperrte_zellen(szene, moebel)
    # Ein Auslöser über mehrere Kacheln (breite Tür) genügt mit einer mittig betretbaren Kachel.
    gruppen: dict[str, list[Feld]] = {}
    for a in durchgaenge:
        gruppen.setdefault(a["name"], []).append((a["feld"][0], a["feld"][1]))
    befunde = []
    for ausloeser, felder in sorted(gruppen.items()):
        offen = [f for f in felder if not ganz_gesperrt(zellen, f)]
        if f"{name}:{ausloeser}" in GEPRUEFT or not offen or mittig_frei(zellen, offen):
            continue
        orte = " ".join(f"{x},{y}" for x, y in offen)
        befunde.append(
            f"{name}: Durchgang {ausloeser} auf {orte} ist teils gesperrt, mitten auf der Kachel "
            "passt der Held nicht (Auslöser verschieben oder Sperre anpassen)"
        )
    return befunde


def pruefe(namen: list[str] | None = None) -> list[str]:
    """Alle Szenen (oder die genannten, Dateiname ohne Endung) prüfen."""
    moebel, uebergaenge = lade_moebel(), uebergangsnamen()
    befunde = []
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        if namen and pfad.stem not in namen:
            continue
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        befunde += pruefe_szene(pfad.stem, szene, moebel, uebergaenge.get(szene.get("karte", ""), set()))
    return befunde


if __name__ == "__main__":
    befunde = pruefe(sys.argv[1:] or None)
    for zeile in befunde:
        print(zeile)
    print(f"{len(befunde)} Befunde zu Durchgängen, die nicht mittig betretbar sind")
    sys.exit(1 if befunde else 0)
