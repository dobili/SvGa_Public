"""Text gegen Bild: Liegt, was eine Zeile erzählt, im Bild, und steht der Sprecher, wo der Satz ihn hinstellt?

Warum: Befunde des Autors (8.12.2026, Spieltest abends): „Am Anleger hängt ein Blechschild“, aber auf der
Karte hängt keines; „An jeder Laterne ein Plakat“, an keiner Laterne eines; die Rivalin spricht „ins
Mikrofon“ und steht unten neben dem Helden; Slick „spielt am Tisch“, ist aber schon zum Helden gelaufen;
die Meisterin sitzt von Anfang an, bevor der Text sie sich setzen lässt; durch die Bühne kann man laufen.
Die Prüfer der Szenenkarten fanden solche Stellen nur einzeln. Dieses Werkzeug sucht sie im ganzen Spiel.

Vorgehen: Jeder Dialog wird wie in sichtbarkeit.py von seinen Einstiegen aus Zeile für Zeile durchlaufen
(Held vor der Figur, am Auslöser oder an der Ankunft; ``#gehe``, ``#stelle``, ``#schwenk`` verändern die
Lage). Fünf Prüfungen (Regel: MENSCHLICHES_AUGE X2, G2, B12, B7):

- **fehlt_auf_karte:** Eine Erzählzeile nennt ein Ding (Schild, Plakat, Mikrofon, Tafel, Uhr, Kiste,
  Laterne, Bus, Auto, Boot, Bühne, Zelt, Fass, Leiter, Brunnen, Fernrohr; textgegenstand_muster.py),
  und auf keiner Fassung der Karte steht ein Möbel dieser Art.
- **fehlt_im_bild:** Es steht eines auf der Karte, aber in keiner Lage dieser Zeile im Ausschnitt
  (Hochformat 390 × 844, wie die App).
- **menge:** „An jeder Laterne ein Plakat“: Auf der Karte stehen weniger Dinge als Träger.
- **handlung_ort:** Die Zeile lässt die handelnde Figur „ins Mikrofon“ sprechen, „auf der Bühne“
  stehen, „am Tisch spielen“, „die Uhr drücken“, „hinter dem Tresen“ stehen, und sie steht in dieser
  Zeile (nach ihren ``#gehe``) nicht beim passenden Möbel.
- **haltung:** Die Figur sitzt auf der Karte von Anfang an (``sitzt``), der Text lässt sie sich erst
  setzen, ohne dass sie vorher aufsteht.
- **begleiter_fort:** Die feste Begleitung aus anwesenheit.BEGLEITUNG (Juno in Akt 1) spricht in einem
  Knoten, der erst nach dem Ende von Akt 1 läuft (``begleiter`` ist dann leer), und steht nicht auf der
  Karte (Befund des Autors: Juno spricht auf der Holzbrücke in Cedar Creek und ist nicht im Bild;
  sichtbarkeit.py nimmt Begleiter aus).
- **buehne_kollision:** Eine Bühne oder ein Podest der Karte hat ``kollision: false`` (man läuft
  hindurch), außer Möbel, die ausdrücklich begehbar heißen.

Verneinte, erinnerte oder ferne Dinge zählen nicht. Jeder Fund ist behoben oder steht mit Grund in
``textgegenstand_geprueft``; der Dauertest hält die offenen unter einer Obergrenze, die nur sinkt.

Aufruf: ``python -m pipeline.abenteuer.textgegenstand [--alle] [--bericht DATEI]``.
Abhängigkeiten: sichtbarkeit.py (Durchlauf, Kamera), sichtbarkeit_karte.py, figurenort.py,
textgegenstand_muster.py, textgegenstand_geprueft.py.
"""

import json
import re
import sys
from collections import deque
from dataclasses import dataclass, field, replace
from pathlib import Path

from pipeline.abenteuer import sichtbarkeit as sv
from pipeline.abenteuer.anwesenheit import BEGLEITUNG, lade_welt
from pipeline.abenteuer.festesverkehrsmittel import faehrt_dort
from pipeline.abenteuer.figurenort import DATEN, _fluss, lade_orte
from pipeline.abenteuer.sichtbarkeit_karte import Einstieg, Feld, heldfelder, lade_karten
from pipeline.abenteuer.szenenbild import unter_szenenbild
from pipeline.abenteuer.textgegenstand_geprueft import GEPRUEFT
from pipeline.abenteuer.textgegenstand_muster import (
    ABWESEND,
    AKT,
    BUEHNE,
    BUEHNE_BEGEHBAR,
    FERNE,
    GEGENSTAENDE,
    GROSS,
    HANDLUNGEN,
    JEDE,
    SETZT_SICH,
    STEHT_AUF,
    UEBERGABE,
)

KACHEL = 16
# Die feste Begleitung aus anwesenheit.BEGLEITUNG (Juno in Akt 1) gilt nur bis zum Aktende: `begleiter`
# leert riverton-aussen.ink (ankunft), danach regelt orte.json, wo sie mitgeht. Knoten, die erst
# danach laufen, nennen eine dieser Variablen in ihrer Bedingung; dort folgt die Figur nicht mehr.
NACH_AKT1 = ("endeAkt1Gesehen", "aufbruchRivertonGesehen")


@dataclass
class Moebel:
    """Ein Möbel der Karte (alle Fassungen): Name, Felder, Kollision."""

    name: str
    felder: frozenset[Feld]
    kollision: bool


@dataclass
class Fund:
    """Ein Fund: Prüfung, Gegenstand oder Figur, Fundstelle, Karte, Text."""

    pruefung: str
    was: str
    datei: str
    zeile: int
    knoten: str
    karte: str
    text: str

    @property
    def schluessel(self) -> str:
        """Kennung für GEPRUEFT: „Prüfung:Was:Datei.Knoten@Karte“."""
        return f"{self.pruefung}:{self.was}:{self.datei}.{self.knoten}@{self.karte}"


@dataclass
class Welt:
    """Möbel und Sitzende je Karte."""

    moebel: dict[str, list[Moebel]] = field(default_factory=dict)
    sitzend: dict[str, set[str]] = field(default_factory=dict)  # Karte → Objektnamen, die sitzen


def _felder(objekt: dict) -> frozenset[Feld]:
    """Die Felder, die ein Rechteck der Karte bedeckt."""
    x0, y0 = int(objekt["x"]) // KACHEL, int(objekt["y"]) // KACHEL
    breite = max(1, round(objekt.get("width", KACHEL) / KACHEL))
    hoehe = max(1, round(objekt.get("height", KACHEL) / KACHEL))
    return frozenset((x0 + dx, y0 + dy) for dx in range(breite) for dy in range(hoehe))


def _eigenschaft(objekt: dict, name: str):
    return next((p.get("value") for p in objekt.get("properties") or [] if p.get("name") == name), None)


def lade_moebel(daten: Path = DATEN) -> Welt:
    """Möbel (mit Kollision) und sitzende Figuren je Karte aus allen Fassungen."""
    welt = Welt()
    for ort in lade_orte(daten):
        for angabe in ort["karten"]:
            liste = welt.moebel.setdefault(angabe["kennung"], [])
            sitzend = welt.sitzend.setdefault(angabe["kennung"], set())
            for datei in [angabe["datei"], *(angabe.get("zustaende") or {}).values()]:
                pfad = daten / datei
                if not pfad.exists():
                    continue
                roh = json.loads(pfad.read_text(encoding="utf-8"))
                for objekt in (o for ebene in roh.get("layers", []) for o in ebene.get("objects") or []):
                    if objekt.get("type") == "moebel":
                        liste.append(
                            Moebel(objekt["name"], _felder(objekt), _eigenschaft(objekt, "kollision") is True)
                        )
                    elif objekt.get("type") == "figur" and _eigenschaft(objekt, "sitzt"):
                        sitzend.add(objekt["name"])
    return welt


def _satz_um(text: str, start: int) -> str:
    """Der Satz, in dem eine Fundstelle steht."""
    anfang = max(text.rfind(z, 0, start) for z in ".!?") + 1
    ende = min((i for i in (text.find(z, start) for z in ".!?") if i >= 0), default=len(text))
    return text[anfang:ende]


def _dinge(text: str) -> list[str]:
    """Die Gegenstände, die die Zeile als da erzählt (nicht verneint, nicht fern)."""
    dinge = []
    for name, (wort, _) in GEGENSTAENDE.items():
        for treffer in wort.finditer(text):
            satz = _satz_um(text, treffer.start())
            uebergeben = UEBERGABE.search(satz) and name not in GROSS
            if (
                not ABWESEND.search(satz)
                and not uebergeben
                and not FERNE.search(satz)
                and "?" not in text[treffer.start() :][:80]
            ):
                dinge.append(name)
                break
    return dinge


@dataclass
class Lauf:
    """Was ein Einstieg zum Prüfen braucht (sichtbarkeit.Lauf plus Möbel)."""

    sv: sv.Lauf
    moebel: list[Moebel]
    sitzend: set[str]
    funde: list[Fund] = field(default_factory=list)
    gesetzt: set[str] = field(default_factory=set)  # Figuren, die im Text schon aufgestanden sind
    ortsbegleiter: set[str] = field(default_factory=set)  # orte.json, Feld begleiter


def _passende(lauf: Lauf, muster) -> list[Moebel]:
    return [m for m in lauf.moebel if muster.search(m.name)]


def _pruefe_dinge(lauf: Lauf, stand: sv.Stand, zeile, datei: str, text: str) -> None:
    """fehlt_auf_karte, fehlt_im_bild und menge für eine Erzählzeile."""
    karte = lauf.sv.karte

    def fund(pruefung: str, was: str) -> None:
        lauf.funde.append(Fund(pruefung, was, datei, zeile.nummer, zeile.knoten, karte.kennung, text))

    for ding in _dinge(text):
        if faehrt_dort(ding, karte.kennung):
            continue  # Bus oder Zug des Verkehrs (festesverkehrsmittel.py, 19.12.2026)
        passende = _passende(lauf, GEGENSTAENDE[ding][1])
        if not passende:
            fund("fehlt_auf_karte", ding)
        elif sv._anteil(lauf.sv, stand, {f for m in passende for f in m.felder}, "hoch")[0] == 0:
            fund("fehlt_im_bild", ding)
    if treffer := JEDE.search(text):
        traeger, ding = treffer.group(1), treffer.group(2)
        muster_t = next((m for n, (w, m) in GEGENSTAENDE.items() if w.search(traeger)), None)
        muster_d = next((m for n, (w, m) in GEGENSTAENDE.items() if w.search(ding)), None)
        if muster_t and muster_d and len(_passende(lauf, muster_d)) < len(_passende(lauf, muster_t)):
            fund("menge", f"{ding} an {traeger}")


def _abstand(a: frozenset[Feld], b: frozenset[Feld]) -> int:
    return min(max(abs(x[0] - y[0]), abs(x[1] - y[1])) for x in a for y in b)


def _pruefe_handlung(lauf: Lauf, stand: sv.Stand, zeile, datei: str, text: str, sprecher: str) -> None:
    """handlung_ort und haltung für die handelnde Figur der Zeile."""
    karte = lauf.sv.karte
    wer = sv._handelnde(lauf.sv, stand, text, sprecher)
    if wer is None and any(m.search(text) for m, _, _ in HANDLUNGEN.values()):
        wer = stand.letzte  # „Ins Mikrofon sagt er drei Sätze“: die zuletzt genannte Figur
    if not wer or wer in ("held", "erzaehler", "ambrose"):
        return
    objekte = [o for o in karte.objekte_von(wer) if sv._lage(karte, stand, o)]
    if not objekte:
        return
    lage = frozenset(f for o in objekte for f in sv._lage(karte, stand, o))
    for name, (muster, moebel, weite) in HANDLUNGEN.items():
        treffer = muster.search(text)
        satz_h = _satz_um(text, treffer.start()) if treffer else ""
        if not treffer or ABWESEND.search(satz_h) or UEBERGABE.search(satz_h):
            continue
        # „Hinter ihr zieht Slick.“: Wer im Satz der Handlung mit Namen steht, ist gemeint.
        satz = _satz_um(text, treffer.start())
        genannt = next((w for n, w in lauf.sv.namen if n in satz and karte.objekte_von(w)), None)
        if genannt and genannt != wer:
            felder = [f for o in karte.objekte_von(genannt) for f in sv._lage(karte, stand, o)]
            if not felder:
                continue
            lage, wer = frozenset(felder), genannt
        passende = _passende(lauf, moebel)
        if passende and min(_abstand(lage, m.felder) for m in passende) > weite:
            lauf.funde.append(
                Fund("handlung_ort", f"{wer}:{name}", datei, zeile.nummer, zeile.knoten, karte.kennung, text)
            )
    if STEHT_AUF.search(text):
        lauf.gesetzt.add(wer)
    elif SETZT_SICH.search(text) and wer not in lauf.gesetzt and any(o in lauf.sitzend for o in objekte):
        # Setzt die Zeile sie selbst (`#stelle:wer>x,y>sitzt`, stellschicht.ts, 9.12.2026), passt es.
        if any(re.search(rf"#stelle:{re.escape(o)}>[^\s#]*>sitzt", zeile.text) for o in objekte):
            return
        lauf.funde.append(Fund("haltung", wer, datei, zeile.nummer, zeile.knoten, karte.kennung, text))


def _nach_akt1(datei: str, nummer: int) -> bool:
    """Steht die Zeile in einem Knoten, dessen Kopf eine Variable nach dem Ende von Akt 1 prüft?"""
    zeilen = (DATEN / "dialoge" / "de" / f"{datei}.ink").read_text(encoding="utf-8").splitlines()[:nummer]
    kopf = max((i for i, z in enumerate(zeilen) if z.startswith("===")), default=0)
    return any(v in z for z in zeilen[kopf:] for v in NACH_AKT1)


def _pruefe_begleiter(lauf: Lauf, zeile, datei: str, text: str, sprecher: str) -> None:
    """begleiter_fort: Die feste Begleitung spricht nach ihrem Ende und steht nicht auf der Karte."""
    karte = lauf.sv.karte
    if karte.ort not in BEGLEITUNG.get(sprecher, ()) or karte.objekte_von(sprecher):
        return
    if sprecher in lauf.ortsbegleiter:  # Begleiterregel des Orts in orte.json (mit Bedingung) gilt dort
        return
    if _nach_akt1(datei, zeile.nummer):
        lauf.funde.append(
            Fund("begleiter_fort", sprecher, datei, zeile.nummer, zeile.knoten, karte.kennung, text)
        )


def _schritt(lauf: Lauf, stand: sv.Stand, zeile, datei: str) -> sv.Stand:
    """Eine Zeile: Lage fortschreiben (wie sichtbarkeit.py), dann prüfen."""
    gelesen = sv._zeile_lesen(zeile)
    if gelesen is None:
        return stand
    text, marken = gelesen
    tags = sv._tags(marken)
    stand = sv._bewege(lauf.sv, stand, tags)
    if (
        not text
        or "#erinnerung" in marken
        or unter_szenenbild(DATEN / "dialoge" / "de" / f"{datei}.ink", zeile.nummer)
    ):
        return stand
    sprecher = next((w for n, w in tags if n == "sprecher"), "erzaehler")
    lesbar = sv.lesetext(text)
    if sprecher == "erzaehler":
        _pruefe_dinge(lauf, stand, zeile, datei, lesbar)
    _pruefe_handlung(lauf, stand, zeile, datei, lesbar, sprecher)
    _pruefe_begleiter(lauf, zeile, datei, lesbar, sprecher)
    wer = sv._handelnde(lauf.sv, stand, lesbar, sprecher)
    return replace(stand, letzte=wer) if wer and wer not in ("held", "erzaehler") else stand


def durchlaufe(lauf: Lauf, einstieg: Einstieg, daten: Path = DATEN) -> None:
    """Alle Zeilen eines Einstiegs (Breitensuche wie sichtbarkeit.durchlaufe)."""
    datei, _, knoten = einstieg.dialog.partition(".")
    fluss = _fluss(daten, datei)
    start = fluss.namen.get((knoten,)) if fluss else None
    if start is None:
        return
    karte = lauf.sv.karte
    erster = karte.sprecher.get(einstieg.name) if einstieg.art == "figur" else None
    schlange = deque([(start, sv.Stand(frozenset(heldfelder(karte, einstieg)), letzte=erster))])
    besucht = {start}
    while schlange:
        index, stand = schlange.popleft()
        stand = _schritt(lauf, stand, fluss.zeilen[index], datei)
        for weiter in sorted(fluss.nachfolger.get(index, ())):
            if weiter not in besucht:
                besucht.add(weiter)
                schlange.append((weiter, stand))


def _buehnen(welt: Welt) -> list[Fund]:
    """buehne_kollision: Bühnen ohne Kollision (man läuft hindurch)."""
    funde = []
    for karte, liste in sorted(welt.moebel.items()):
        namen = sorted(
            {
                m.name
                for m in liste
                if BUEHNE.search(m.name) and not BUEHNE_BEGEHBAR.search(m.name) and not m.kollision
            }
        )
        funde += [Fund("buehne_kollision", n, "karte", 0, karte, karte, f"{n} ohne Kollision") for n in namen]
    return funde


def funde(daten: Path = DATEN) -> list[Fund]:
    """Alle Funde, je Schlüssel einmal."""
    karten, einstiege = lade_karten(daten)
    welt = lade_welt(daten)
    moebel = lade_moebel(daten)
    namen = sorted(((n, sorted(w)[0]) for n, w in welt.namen.items()), key=lambda p: -len(p[0]))
    ansichten = {f: sv.kamera.ansicht(f) for f in sv.kamera.FORMATE}
    einmal: dict[str, Fund] = {}
    for einstieg in sorted(set(einstiege), key=lambda e: (e.karte, e.dialog, e.art, e.name)):
        karte = karten[einstieg.karte]
        if karte.ort in welt.erinnerungsorte:
            continue
        lauf = Lauf(
            sv.Lauf(karte, namen, set(), ansichten),
            moebel.moebel.get(karte.kennung, []),
            moebel.sitzend.get(karte.kennung, set()),
        )
        lauf.ortsbegleiter = welt.begleitung.get(karte.ort, set())
        durchlaufe(lauf, einstieg, daten)
        for fund in lauf.funde:
            einmal.setdefault(fund.schluessel, fund)
    alle = sorted(einmal.values(), key=lambda f: (f.datei, f.zeile, f.pruefung, f.was))
    return alle + _buehnen(moebel)


def offene(alle: list[Fund]) -> list[Fund]:
    """Funde ohne Grund in GEPRUEFT."""
    return [f for f in alle if f.schluessel not in GEPRUEFT]


def zeile_fuer(fund: Fund) -> str:
    """Eine Zeile der Liste: Datei:Zeile, Prüfung, Was, Karte, Text."""
    return f"{fund.datei}.ink:{fund.zeile} {fund.pruefung} {fund.was} auf {fund.karte}: „{fund.text[:90]}“"


def bericht(alle: list[Fund]) -> str:
    """Markdown nach Akt (Akt 4 umfasst alles ab Summit City und das Nachspiel) und Datei."""
    zeilen = [f"# Text gegen Bild (textgegenstand)\n\n{len(alle)} Funde, {len(offene(alle))} offen.\n"]
    for akt in (1, 2, 3, 4):
        auswahl = [f for f in offene(alle) if AKT.get(f.karte.split(".")[0], 4) == akt]
        zeilen.append(f"\n## Akt {akt} ({len(auswahl)})\n")
        for datei in sorted({f.datei for f in auswahl}):
            zeilen.append(f"\n### {datei}\n")
            zeilen += ["- " + zeile_fuer(f) for f in auswahl if f.datei == datei]
    return "\n".join(zeilen) + "\n"


def main(argumente: list[str] | None = None) -> int:
    """Druckt die offenen Funde (mit ``--alle`` auch geprüfte), schreibt mit ``--bericht`` eine Liste."""
    argumente = sys.argv[1:] if argumente is None else argumente
    alle = funde()
    liste = alle if "--alle" in argumente else offene(alle)
    for fund in liste:
        print(zeile_fuer(fund))
    if "--bericht" in argumente:
        ziel = Path(argumente[argumente.index("--bericht") + 1])
        ziel.parent.mkdir(parents=True, exist_ok=True)
        ziel.write_text(bericht(alle), encoding="utf-8")
    zahlen: dict[str, int] = {}
    for f in offene(alle):
        zahlen[f.pruefung] = zahlen.get(f.pruefung, 0) + 1
    print(f"{len(alle)} Funde, {len(offene(alle))} offen: {zahlen}")
    return 1 if offene(alle) else 0


if __name__ == "__main__":
    sys.exit(main())
