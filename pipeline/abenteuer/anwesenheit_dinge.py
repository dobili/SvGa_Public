"""Szenen an Dingen: Braucht der Dialog eines Auslösers eine Person, die zeitweise fehlt?

Warum: Seit nachts alle zu Hause sind (23.12.2026), sprach Mrs. Albescu um drei Uhr am Fahrrad im
Schuppen, stand aber nicht da; in Lockport fehlte der Schiffer am Kai schon vorher ab 19 Uhr.
anwesenheit.py zählt als anwesend, wer irgendwann auf der Karte steht, und sah das nicht.

Regel: Jeder Dialog eines Auslösers (Ding, Fläche, Übergang) mit Zeilen einer Person, die nach Uhr oder
Nachtruhe zeitweise nicht auf dieser Karte steht, nennt sie in ``braucht`` (orte.json; dann kommt statt der
Szene der Satz, wer fehlt und ab wann sie wieder da ist, app/src/abenteuer/regeln/brauchtfigur.ts) oder
steht mit Grund in ``GEPRUEFT``. Zeitweise fehlt, wer nachts heimgeht (``nachtszenen`` am Ort,
``nachts_heim``; ausgenommen ``nachtszene`` true) oder ohne ``wenn`` nach dem Tagesablauf woanders ist, dazu
Statisten mit ``wann`` (Henrik im Gasthaus, 6 bis 22 Uhr). Nicht gezählt: Begleiter, Zeilen unter einem
Szenenbild, Erinnerungen, abseits erzählte Fassungen (``…_unterwegs``).

Aufruf: ``python -m pipeline.abenteuer.anwesenheit_dinge [--alle]``. Dauertest:
pipeline/tests/test_abenteuer_anwesenheit_dinge.py. Abhängigkeiten: anwesenheit.py, tagesablauf.py.
"""

import sys
from dataclasses import dataclass

from pipeline.abenteuer.anwesenheit import (
    BEGLEITUNG,
    OHNE_PLATZ,
    SPRECHER,
    STATIST_ALS_FIGUR,
    _akte,
    _objekte,
    _sprecher_der_figur,
)
from pipeline.abenteuer.anwesenheit_dinge_geprueft import GEPRUEFT
from pipeline.abenteuer.begleitende import feste_begleitung
from pipeline.abenteuer.figurenort import DATEN, _fluss, lade_orte
from pipeline.abenteuer.inkfluss import erreichbar
from pipeline.abenteuer.ortstreue_ink import ist_abseits
from pipeline.abenteuer.szenenbild import unter_szenenbild
from pipeline.abenteuer.tagesablauf import lade, person_der_figur, stunden

STUNDEN = 24
# Ruhe der Erwachsenen und der Kinder (app/src/abenteuer/regeln/nachtsheim.ts).
NACHT = frozenset(stunden(23, 7))
NACHT_KIND = frozenset(stunden(21, 7))


@dataclass(frozen=True)
class Fund:
    """Eine Person, die im Dialog eines Auslösers spricht und zeitweise fehlt."""

    karte: str
    ausloeser: str
    wer: str
    knoten: str
    text: str
    akt: int

    @property
    def schluessel(self) -> str:
        return f"{self.karte}.{self.ausloeser}:{self.wer}"


def fehlt_zeitweise(figur: dict, ort: dict, karte: str, ablauf: dict | None) -> bool:
    """Steht die Figur nicht rund um die Uhr auf der Karte, solange ihr ``wenn`` gilt?

    Beispiel: Ruben in Lockport (ohne ``wenn``, Kai 7 bis 12 und 13 bis 19 Uhr) → True; Mama am
    Bahnhof (``nachtszene`` true) → False.
    """
    if figur.get("nachtszene") is True:
        return False
    bloecke = [b for b in (ablauf or {}).get("bloecke") or [] if "wenn" not in b]
    nach_uhr = {h for b in bloecke if b.get("karte") == karte for h in stunden(b["von"], b["bis"])}
    gehalten = not bloecke or bool(figur.get("wenn") and not figur.get("uhr"))
    ruht = ort.get("nachtszenen", True) is not True or bool(figur.get("nachts_heim"))
    nacht = NACHT_KIND if (ablauf or {}).get("kind") else NACHT
    return any(h not in nach_uhr and (not gehalten or (ruht and h in nacht)) for h in range(STUNDEN))


def _sprecher(dialog: str, ort: str) -> dict[str, tuple[str, str]]:
    """Wer im Dialog ab seinem Startknoten spricht → (Knoten, erste Zeile)."""
    datei, _, knoten = dialog.partition(".")
    fluss = _fluss(DATEN, datei)
    start = fluss.namen.get((knoten,)) if fluss else None
    gefunden: dict[str, tuple[str, str]] = {}
    for index in sorted(erreichbar(fluss, start)) if start is not None else []:
        zeile = fluss.zeilen[index]
        text, _, marken = zeile.text.partition(" #")
        wer = SPRECHER.search("#" + marken)
        if not wer or wer.group(1) in OHNE_PLATZ or wer.group(1) in gefunden or "#erinnerung" in marken:
            continue
        if ist_abseits(zeile.knoten) or wer.group(1) in feste_begleitung(
            BEGLEITUNG, ort, datei, zeile.nummer
        ):
            continue
        if not unter_szenenbild(DATEN / "dialoge" / "de" / f"{datei}.ink", zeile.nummer):
            gefunden[wer.group(1)] = (zeile.knoten, text.strip())
    return gefunden


def _statisten(karte: str, dateien: list[str]) -> dict[str, str]:
    """Sprecher → Objektname der Statisten, die nur zu bestimmten Zeiten da sind (``wann``).

    Beispiel: Gasthaus in Lockport → {"henrik": "henrik"}, Flussweg → {"silas": "angler"}.
    """
    gefunden = {}
    for o in (o for d in dateien for o in _objekte(DATEN / d) if o.get("type") == "statist"):
        wann = next((p["value"] for p in o.get("properties", []) if p["name"] == "wann"), "immer")
        name = o["name"]
        wer = STATIST_ALS_FIGUR.get((karte, name)) or STATIST_ALS_FIGUR.get((None, name)) or name
        if wann != "immer":
            gefunden[wer] = name
    return gefunden


def funde() -> list[Fund]:
    """Alle Funde, auch geprüfte; ein `braucht` auf die Person gilt als behoben."""
    orte = lade_orte(DATEN)
    akt, ablaeufe = _akte(orte, DATEN), lade()
    personen = person_der_figur(set(ablaeufe))
    ergebnis: dict[str, Fund] = {}
    for ort in (o for o in orte if not o["kennung"].startswith("erinnerung")):
        figuren = {f["kennung"].split(".", 1)[1]: f for f in ort["figuren"]}
        begleiter = {b["name"] for b in ort.get("begleiter", [])}
        for karte in ort["karten"]:
            dateien = [karte["datei"], *(karte.get("zustaende") or {}).values()]
            namen = {o.get("name") for d in dateien for o in _objekte(DATEN / d)}
            hier = {n: figuren[n] for n in namen if n in figuren}
            statisten = _statisten(karte["kennung"], dateien)
            for a in ort.get("ausloeser", []):
                if (
                    not a.get("dialog")
                    or a["name"] not in namen
                    or a.get("karte", karte["kennung"]) != karte["kennung"]
                ):
                    continue
                for wer, (knoten, text) in _sprecher(a["dialog"], ort["kennung"]).items():
                    eigene = {n: f for n, f in hier.items() if _sprecher_der_figur(f) == wer}
                    stelle = (karte["kennung"], a["name"], wer, knoten, text)
                    fund = Fund(*stelle, akt.get(ort["kennung"], 0))
                    if not eigene and wer in statisten and a.get("braucht") != statisten[wer]:
                        ergebnis.setdefault(fund.schluessel, fund)
                    if not eigene or wer in begleiter or a.get("braucht") in eigene:
                        continue
                    ablauf = {n: ablaeufe.get(personen.get(f["kennung"], wer)) for n, f in eigene.items()}
                    if all(fehlt_zeitweise(f, ort, karte["kennung"], ablauf[n]) for n, f in eigene.items()):
                        ergebnis.setdefault(fund.schluessel, fund)
    return sorted(ergebnis.values(), key=lambda f: (f.akt, f.schluessel))


def offene() -> list[Fund]:
    """Funde ohne Grund."""
    return [f for f in funde() if f.schluessel not in GEPRUEFT]


def main() -> int:
    alle = funde()
    offen = [f for f in alle if f.schluessel not in GEPRUEFT]
    for f in alle if "--alle" in sys.argv else offen:
        print(f"Akt {f.akt} {f.schluessel} ({f.knoten}) „{f.text[:90]}“ {GEPRUEFT.get(f.schluessel, '')}")
    print(f"{len(alle)} Funde, {len(offen)} offen")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main())
