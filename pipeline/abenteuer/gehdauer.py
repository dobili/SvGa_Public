"""Gehdauer im Gespräch: Ein ``#gehe`` ohne ``>nebenbei`` sperrt „Weiter“ höchstens zwölf Sekunden.

Warum: Befund aus dem Spieler-Durchlauf (2.12.2026): Lässt eine Dialogzeile eine Figur mit
``#gehe:FIGUR>ZIEL`` laufen, wartet der Dialog, bis alle Wege der Zeile angekommen sind
(useBuehne.ts, gefuehrterweg.ts). {rivale} kam in Silicon Bay gut 30 Felder über den Platz, „Weiter“
blieb 9 s gesperrt; der Wirt in der Kantine Ironwood, Mr. Pruitt und Mama brauchten je 8 s. Das
fühlt sich wie ein Hänger an (Messgrenze des Spieler-Durchlaufs: 8 s ohne Fortschritt).

Was sie tut: Jeder Dialog wird wie in sichtbarkeit.py von seinem Einstieg aus Zeile für Zeile
durchlaufen (Lage des Helden und der Figuren, ``#gehe`` und ``#stelle`` verschieben sie). Für jedes
``#gehe`` ohne ``nebenbei`` schätzt sie die Weglänge in Feldern: kürzester Weg in vier Richtungen
über die gesperrten Kacheln der gebauten Karte (karten.py, ohne andere Figuren), vom nächsten
möglichen Startfeld zum nächsten Zielfeld (Feld, neben Figur oder Held, Auslöser, Übergang); ohne
Weg die Manhattan-Strecke. Sie zählt mit dem Tempo der App:

- Figuren: FIGUR_MS_JE_KACHEL = 260 ms je Feld, rennend 130 ms (fuehrungsschicht.ts).
- Held: 56 Kartenpixel je Sekunde auf Kacheln von 16 Pixeln, also gut 286 ms je Feld (szene.ts).
- Dazu UMWEGFAKTOR 1,25: Die App geht pixelgenau um Ecken, Möbel und Figuren (geeicht am
  Spieler-Durchlauf, siehe unten).

Eine Figur, die mit ``auftritt.wartet`` unsichtbar in einem Übergang wartet (orte.json,
auftrittsbild.ts), beginnt ihren Weg dort (Mama in der Kantine Ironwood).

Rückweg nach Partien (seit 11.12.2026, Lauf S4 zum Spielende): Die App öffnet nach einer Partie,
Runde oder einem Simultan den Dialog ``danach`` (begegnungen.json, runden.json, letztes Brett eines
Simultans) dort, wo der Held beim Start saß. Ein zweiter Durchgang geht diese Dialoge von jeder
solchen Lage aus ab (Finale Capital Arena: von Tisch vier oder sechs zu Tisch eins).

Nachwirkung (seit 23.12.2026, Probelauf Akt 2): Eine Figur bleibt nach einem Gespräch dort stehen, wo
es sie hingestellt hat. Ein dritter Durchgang geht ihren Dialog auch von diesen Feldern aus ab
(_nachwirkung).

Aussteigen (seit 23.12.2026, Probelauf Akt 3): ``#fahrzeug:ROUTE>ankunft>aus:X`` führt X danach vom Halt
der Route (Szenenfeld ``verkehr``) zum Helden; auch dieser Weg zählt, dazu EINFAHRT_MS für die Anfahrt.

Seit dem Vorschlag des Autors (3.12.2026) begleitet die Kamera eine Figur, auf die „Weiter“ wartet
(begleitkamera.ts); man sieht, dass noch etwas läuft. Deshalb ist Warten bis zwölf Sekunden
erträglich: Die Zeile sperrt so lange wie ihr längster Weg, Befund ab GRENZE_MS (12 s), Hinweis ab
HINWEIS_MS (8 s, Messgrenze des Spieler-Durchlaufs, nur in der Liste). Gemeldet wird nur, was
in jeder möglichen Lage gilt (kürzester Weg über alle Fassungen und Felder des Helden), damit eine
Behebung eindeutig ist. Abhilfe: Startplatz näher (Szene), Weg ``>nebenbei`` und erst sprechen,
wenn die Figur da ist (Zeilen dazwischen), oder ein näheres Ziel. Ausnahmen mit Grund in GEPRUEFT.
Dauertest: pipeline/tests/test_abenteuer_gehdauer.py („0 Befunde“).

Aufruf: ``python -m pipeline.abenteuer.gehdauer [--alle]`` (Befunde und Hinweise; mit ``--alle`` auch Wege ab
fünf Sekunden und Geprüftes).
Abhängigkeiten: sichtbarkeit.py (Durchlauf und Lage), sichtbarkeit_karte.py, figurenort.py.
"""

import json
import re
import sys
from collections import deque
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from pipeline.abenteuer import sichtbarkeit as sicht
from pipeline.abenteuer.anwesenheit import lade_welt
from pipeline.abenteuer.figurenort import DATEN, _fluss, lade_orte
from pipeline.abenteuer.sichtbarkeit_karte import NACHBARN, Einstieg, Feld, Karte, heldfelder, lade_karten

# Tempo der App (fuehrungsschicht.ts FIGUR_MS_JE_KACHEL, RENN_MS_JE_KACHEL; szene.ts TEMPO, KACHEL).
FIGUR_MS_JE_FELD = 260
RENN_MS_JE_FELD = 130
HELD_PIXEL_JE_SEKUNDE = 56
KACHEL_PIXEL = 16
HELD_MS_JE_FELD = KACHEL_PIXEL * 1000 / HELD_PIXEL_JE_SEKUNDE
# Die App geht pixelgenau um Möbel, Ecken und Figuren; die Kachelsuche hier ist kürzer. Geeicht am
# Spieler-Durchlauf (2.12.2026): {rivale} in Silicon Bay, hier 28 Felder (7,3 s), gemessen 9 s.
UMWEGFAKTOR = 1.25
# Ab dieser Sperrzeit ist die Zeile ein Befund (mit begleitender Kamera, Vorschlag 3.12.2026).
GRENZE_MS = 12000
# Ab hier ein Hinweis (Messgrenze des Spieler-Durchlaufs: 8 s ohne Fortschritt).
HINWEIS_MS = 8000
# Mit --alle zeigt die Liste auch Wege ab dieser Dauer (zur Übersicht).
UEBERSICHT_MS = 5000
# Einfahrt eines Fahrzeugs der Geschichte bis zum Halt (fahrzeugregie.ts, gemessen am Morgenzug: 4 s).
EINFAHRT_MS = 4000
AUSSTEIGEN = re.compile(r"(\w+)>ankunft>aus:([\w,]+)(?:>zu:(\d+),(\d+))?")

# Start einer Partie, Runde oder eines Simultans in einer Ink-Zeile.
START = re.compile(r'beginne(?:Partie|Aufgaben|Simultan)\("([^"]+)"\)')

# Figur → Felder, auf denen ein Gespräch sie stehen lässt.
Endlagen = dict[str, set[Feld]]

# Schlüssel „Datei.Knoten:wer>ziel@Karte“ → Grund.
# Der frühere Eintrag zu Pruitt am Grab (ghost-town-aussen.grab_erstes) entfiel am 3.12.2026: Der
# Ink-Leser trennt die Zweige von {… - else: …} und führt nicht mehr am Block vorbei.
GEPRUEFT: dict[str, str] = {}


@dataclass
class Fund:
    """Ein langer Weg: Fundstelle, Karte, wer, Ziel, Felder, Sperrzeit in ms, Text der Zeile."""

    datei: str
    zeile: int
    knoten: str
    karte: str
    wer: str
    ziel: str
    felder: int
    ms: int
    text: str
    einstieg: str = ""

    @property
    def schluessel(self) -> str:
        """Kennung für GEPRUEFT: „Datei.Knoten:wer>ziel@Karte“."""
        return f"{self.datei}.{self.knoten}:{self.wer}>{self.ziel}@{self.karte}"

    def geprueft(self) -> str | None:
        """Der Grund aus GEPRUEFT, sonst None."""
        return GEPRUEFT.get(self.schluessel)


def weglaenge(karte: Karte, starts: frozenset[Feld], ziele: frozenset[Feld]) -> int:
    """Kürzester Weg (Felder) von einem der Starts zu einem der Ziele über freie Kacheln.

    Wie gefuehrterweg.ts (wegZu): vier Richtungen, Start darf gesperrt sein. Ohne Weg (die Karte
    sperrt gröber als die App) die kleinste Manhattan-Strecke.
    Beispiel: Start (3,4), Ziel (3,9), dazwischen frei → 5.
    """
    if not starts or not ziele:
        return 0
    if starts & ziele:
        return 0
    breite, hoehe = karte.groesse
    abstand = {s: 0 for s in starts}
    schlange = deque(starts)
    while schlange:
        jetzt = schlange.popleft()
        for dx, dy in NACHBARN:
            n = (jetzt[0] + dx, jetzt[1] + dy)
            if n in abstand or not (0 <= n[0] < breite and 0 <= n[1] < hoehe):
                continue
            if n in ziele:
                return abstand[jetzt] + 1
            if n in karte.gesperrt:
                continue
            abstand[n] = abstand[jetzt] + 1
            schlange.append(n)
    return min(abs(s[0] - z[0]) + abs(s[1] - z[1]) for s in starts for z in ziele)


def _ms_je_feld(wer: str, zusatz: list[str]) -> float:
    if wer == "held":
        return HELD_MS_JE_FELD
    return RENN_MS_JE_FELD if "rennt" in zusatz else FIGUR_MS_JE_FELD


@lru_cache(maxsize=1)
def haltepunkte(daten: Path = DATEN) -> dict[tuple[str, str], Feld]:
    """(Karte, Route) → Halt aus dem Szenenfeld ``verkehr``, erste Fassung mit dieser Route zuerst."""
    punkte: dict[tuple[str, str], Feld] = {}
    for ort in lade_orte(daten):
        for karte in ort["karten"]:
            for datei in [karte.get("datei"), *(karte.get("zustaende") or {}).values()]:
                pfad = daten / "szenen" / Path(datei or "").name
                if not datei or not pfad.exists():
                    continue
                for r in json.loads(pfad.read_text(encoding="utf-8")).get("verkehr") or []:
                    if r.get("halt"):
                        x, y = r["halt"][:2]
                        punkte.setdefault((karte["kennung"], r["name"]), (round(x), round(y)))
    return punkte


def aussteigewege(lauf: sicht.Lauf, stand: sicht.Stand, wert: str):
    """Wie wege_der_zeile für ``#fahrzeug:ROUTE>ankunft>aus:…``: vom Halt zum Helden (oder ``>zu:x,y``)."""
    treffer = AUSSTEIGEN.fullmatch(wert)
    halt = haltepunkte().get((lauf.karte.kennung, treffer[1])) if treffer else None
    if halt is None or "held" in treffer[2].split(","):
        return []
    ziel = frozenset({(int(treffer[3]), int(treffer[4]))} if treffer[3] else stand.held)
    felder = weglaenge(lauf.karte, frozenset({halt}), ziel)
    ms = EINFAHRT_MS + round(felder * FIGUR_MS_JE_FELD * UMWEGFAKTOR)
    return [(wer, "held", felder, ms) for wer in treffer[2].split(",")]


def wege_der_zeile(lauf: sicht.Lauf, stand: sicht.Stand, tags: list[tuple[str, str]]):
    """(wer, Ziel, Felder, ms) für jeden wartenden Weg einer Zeile (``#gehe`` ohne ``nebenbei``)."""
    ergebnis = []
    # Der Held steht nach ``#stelle`` derselben Zeile schon dort, bevor das Fahrzeug einfährt.
    danach = sicht._bewege(lauf, stand, [t for t in tags if t[0] == "stelle"])
    for name, wert in tags:
        if name == "fahrzeug":
            ergebnis += aussteigewege(lauf, danach, wert)
        if name != "gehe":
            continue
        for teil in wert.split(";"):
            wer, ziel, *zusatz = [s.strip() for s in teil.split(">")]
            if not wer or not ziel or "nebenbei" in zusatz:
                continue
            start = stand.held if wer == "held" else sicht._lage(lauf.karte, stand, wer)
            felder = sicht._ziel(lauf, stand, wer, ziel)
            if felder is None:  # in einen Übergang: hinaus
                felder = frozenset(lauf.karte.felder.get(ziel, set()))
            laenge = weglaenge(lauf.karte, frozenset(start), frozenset(felder))
            ergebnis.append((wer, ziel, laenge, round(laenge * _ms_je_feld(wer, zusatz) * UMWEGFAKTOR)))
    return ergebnis


def wartende(daten: Path = DATEN) -> dict[str, str]:
    """Objektname → Übergang, in dem die Figur mit ``auftritt.wartet`` wartet (``von``)."""
    return {
        f["kennung"].split(".", 1)[1]: f["auftritt"]["von"]
        for ort in lade_orte(daten)
        for f in ort["figuren"]
        if (f.get("auftritt") or {}).get("wartet") and f["auftritt"].get("von")
    }


def _anfang(karte: Karte, einstieg: Einstieg, warten: dict[str, str]) -> sicht.Stand:
    """Stand zu Beginn: Held nach dem Einstieg, wartende Figuren in ihrem Übergang."""
    lagen = {
        name: frozenset(karte.felder[von])
        for name, von in warten.items()
        if name in karte.felder and karte.felder.get(von)
    }
    return sicht.Stand(frozenset(heldfelder(karte, einstieg)), lagen)


def _durchlaufe(
    lauf: sicht.Lauf,
    einstieg: Einstieg,
    funde: list[Fund],
    warten: dict[str, str],
    anfang: sicht.Stand | None = None,
    partien: dict[str, set[frozenset[Feld]]] | None = None,
    enden: Endlagen | None = None,
) -> None:
    """Geht die Zeilen eines Einstiegs ab (Breitensuche wie sichtbarkeit.py) und misst die Wege.

    ``anfang`` ersetzt die Lage zu Beginn (Rückweg nach einer Partie, siehe _nach_partien); in
    ``partien`` landen je gestarteter Partie, Runde oder Simultan die Felder des Helden beim Start,
    in ``enden`` die Felder, auf denen Figuren am Ende des Gesprächs stehen (siehe _nachwirkung).
    """
    datei, _, knoten = einstieg.dialog.partition(".")
    fluss = _fluss(DATEN, datei)
    start = fluss.namen.get((knoten,)) if fluss else None
    if start is None:
        return
    schlange = deque([(start, anfang or _anfang(lauf.karte, einstieg, warten))])
    besucht = {start}
    while schlange:
        index, stand = schlange.popleft()
        zeile = fluss.zeilen[index]
        gelesen = sicht._zeile_lesen(zeile)
        if gelesen is not None:
            text, marken = gelesen
            tags = sicht._tags(marken)
            for wer, ziel, laenge, ms in wege_der_zeile(lauf, stand, tags):
                if ms >= UEBERSICHT_MS:
                    stelle = (datei, zeile.nummer, zeile.knoten, lauf.karte.kennung)
                    funde.append(Fund(*stelle, wer, ziel, laenge, ms, text))
            stand = sicht._bewege(lauf, stand, tags)
        if partien is not None:
            for kennung in START.findall(zeile.text):
                partien.setdefault(kennung, set()).add(stand.held)
        folger = sorted(fluss.nachfolger.get(index, ()))
        if enden is not None and not folger:
            for wer, lage in stand.lagen.items():
                if len(lage) == 1:
                    enden.setdefault(wer, set()).update(lage)
        for weiter in folger:
            if weiter not in besucht:
                besucht.add(weiter)
                schlange.append((weiter, stand))


def alle_wege(daten: Path = DATEN) -> list[Fund]:
    """Alle Wege ab UEBERSICHT_MS, je Zeile und Weg der längste über alle Einstiege (wie
    sichtbarkeit.py: ein Fund zählt, wenn ein Einstieg ihn hat)."""
    karten, einstiege = lade_karten(daten)
    welt = lade_welt(daten)
    warten = wartende(daten)
    einmal: dict[tuple[str, int], Fund] = {}
    reihe = [
        e
        for e in sorted(set(einstiege), key=lambda e: (e.karte, e.dialog, e.art, e.name))
        if karten[e.karte].ort not in welt.erinnerungsorte
    ]
    gestartet: dict[str, dict[str, set[frozenset[Feld]]]] = {}
    enden: dict[str, Endlagen] = {}
    for einstieg in reihe:
        lauf = sicht.Lauf(karten[einstieg.karte], [], set(), {})
        gefunden: list[Fund] = []
        partien = gestartet.setdefault(einstieg.karte, {})
        _durchlaufe(
            lauf, einstieg, gefunden, warten, partien=partien, enden=enden.setdefault(einstieg.karte, {})
        )
        _merke(einmal, gefunden, f"{einstieg.dialog} ({einstieg.art} {einstieg.name})".replace(" )", ")"))
    _nach_partien(daten, karten, warten, gestartet, einmal)
    _nachwirkung(karten, reihe, warten, enden, einmal)
    return sorted(einmal.values(), key=lambda f: (f.datei, f.zeile, f.wer))


def _merke(einmal: dict[tuple[str, int], Fund], gefunden: list[Fund], herkunft: str) -> None:
    """Je Zeile und Weg den längsten Fund behalten."""
    for fund in gefunden:
        fund.einstieg = herkunft
        bekannt = einmal.get((fund.schluessel, fund.zeile))
        if bekannt is None or fund.ms > bekannt.ms:
            einmal[(fund.schluessel, fund.zeile)] = fund


def danach_dialoge(daten: Path = DATEN) -> dict[str, str]:
    """Kennung einer Begegnung, Runde oder eines Simultans → Dialog, den die App danach öffnet."""
    begegnungen = json.loads((daten / "begegnungen.json").read_text(encoding="utf-8"))["begegnungen"]
    runden = json.loads((daten / "runden.json").read_text(encoding="utf-8"))["runden"]
    simultane = json.loads((daten / "partieformen.json").read_text(encoding="utf-8"))["simultan"]
    danach = {e["kennung"]: e["danach"] for e in begegnungen + runden if e.get("danach")}
    for s in simultane:
        if s["begegnungen"] and s["begegnungen"][-1] in danach:
            danach[s["kennung"]] = danach[s["begegnungen"][-1]]
    return danach


def _nach_partien(daten, karten, warten, gestartet, einmal) -> None:
    """Zweiter Durchgang: Rückweg nach einer Partie (Wunsch des Hauptchats, 11.12.2026). Die App
    öffnet den Dialog ``danach`` dort, wo der Held beim Start der Partie stand oder saß; im Finale
    der Capital Arena saß er nach Runde 2 noch an Tisch vier, als die Turnierleiterin ihn an Tisch
    eins schickte. Je Karte und Startlage wird dieser Dialog von dort aus abgegangen."""
    danach = danach_dialoge(daten)
    for kennung_karte, partien in sorted(gestartet.items()):
        karte = karten[kennung_karte]
        for kennung, lagen in sorted(partien.items()):
            dialog = danach.get(kennung)
            if not dialog:
                continue
            einstieg = Einstieg(dialog=dialog, karte=kennung_karte, art="danach", name=kennung)
            for held in sorted(lagen, key=sorted):
                lauf = sicht.Lauf(karte, [], set(), {})
                anfang = sicht.Stand(held, _anfang(karte, einstieg, warten).lagen)
                gefunden: list[Fund] = []
                _durchlaufe(lauf, einstieg, gefunden, warten, anfang=anfang)
                _merke(einmal, gefunden, f"{dialog} (nach {kennung})")


def _nachwirkung(karten, reihe, warten, enden, einmal) -> None:
    """Dritter Durchgang (Probelauf Akt 2, 23.12.2026): Wo ein Gespräch eine Figur stehen lässt
    (``#gehe``, ``#stelle``), bleibt sie, bis die Karte neu lädt. {rivale} stand nach dem Kauf am
    Werkstor statt an der Stahlbrücke; die Einladung ließ den Helden von dort 20 Sekunden rennen.
    Jeder Dialog einer Figur wird deshalb auch von diesen Feldern aus abgegangen."""
    for einstieg in reihe:
        if einstieg.art != "figur":
            continue
        karte = karten[einstieg.karte]
        for feld in sorted(enden.get(einstieg.karte, {}).get(einstieg.name, ())):
            held = frozenset(karte.nachbarn({feld}) - karte.gesperrt) or frozenset({feld})
            lagen = {**_anfang(karte, einstieg, warten).lagen, einstieg.name: frozenset({feld})}
            gefunden: list[Fund] = []
            lauf = sicht.Lauf(karte, [], set(), {})
            _durchlaufe(lauf, einstieg, gefunden, warten, anfang=sicht.Stand(held, lagen))
            _merke(einmal, gefunden, f"{einstieg.dialog} ({einstieg.name} steht noch auf {feld})")


def befunde(wege: list[Fund] | None = None) -> list[Fund]:
    """Wege ab GRENZE_MS ohne Grund in GEPRUEFT."""
    wege = alle_wege() if wege is None else wege
    return [f for f in wege if f.ms >= GRENZE_MS and f.geprueft() is None]


def hinweise(wege: list[Fund] | None = None) -> list[Fund]:
    """Wege zwischen HINWEIS_MS und GRENZE_MS: erträglich mit begleitender Kamera, aber lang."""
    wege = alle_wege() if wege is None else wege
    return [f for f in wege if HINWEIS_MS <= f.ms < GRENZE_MS]


def zeile_fuer(fund: Fund) -> str:
    """Eine Zeile der Liste: Datei:Zeile, Weg, Felder, Sekunden, Text."""
    return (
        f"{fund.datei}.ink:{fund.zeile} #gehe:{fund.wer}>{fund.ziel} auf {fund.karte}: {fund.felder} Felder, "
        f"{fund.ms / 1000:.1f} s „{fund.text[:60]}“ [Einstieg {fund.einstieg}]"
    )


def main(argumente: list[str] | None = None) -> int:
    """Druckt Befunde und Hinweise (mit ``--alle`` auch Wege ab fünf Sekunden und Geprüftes)."""
    argumente = sys.argv[1:] if argumente is None else argumente
    wege = alle_wege()
    offen, lang = befunde(wege), hinweise(wege)
    liste = wege if "--alle" in argumente else offen + lang
    for fund in liste:
        marke = "Befund   " if fund in offen else "Hinweis  " if fund in lang else "kurz     "
        print(("geprüft  " if fund.geprueft() else marke) + zeile_fuer(fund))
    print(
        f"{len(offen)} Befunde (ab {GRENZE_MS // 1000} s), {len(lang)} Hinweise (ab {HINWEIS_MS // 1000} s)"
    )
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main())
