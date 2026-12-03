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

import sys
from collections import deque
from dataclasses import dataclass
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

# Schlüssel „Datei.Knoten:wer>ziel@Karte“ → Grund.
GEPRUEFT: dict[str, str] = {
    "ghost-town-aussen.grab_erstes:pruittAussen>held@ghostTown.aussen": (
        "Beide Zweige von {not pruittGetroffen: … - else: …} bringen Pruitt rennend her (je 6 s); "
        "der Ink-Leser (inkfluss.py) kennt kein „- else:“ und rechnet auch den Weg an beiden vorbei"
    ),
}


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


def wege_der_zeile(lauf: sicht.Lauf, stand: sicht.Stand, tags: list[tuple[str, str]]):
    """(wer, Ziel, Felder, ms) für jeden wartenden Weg einer Zeile (``#gehe`` ohne ``nebenbei``)."""
    ergebnis = []
    for name, wert in tags:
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


def _durchlaufe(lauf: sicht.Lauf, einstieg: Einstieg, funde: list[Fund], warten: dict[str, str]) -> None:
    """Geht die Zeilen eines Einstiegs ab (Breitensuche wie sichtbarkeit.py) und misst die Wege."""
    datei, _, knoten = einstieg.dialog.partition(".")
    fluss = _fluss(DATEN, datei)
    start = fluss.namen.get((knoten,)) if fluss else None
    if start is None:
        return
    schlange = deque([(start, _anfang(lauf.karte, einstieg, warten))])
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
        for weiter in sorted(fluss.nachfolger.get(index, ())):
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
    for einstieg in sorted(set(einstiege), key=lambda e: (e.karte, e.dialog, e.art, e.name)):
        karte = karten[einstieg.karte]
        if karte.ort in welt.erinnerungsorte:
            continue
        lauf = sicht.Lauf(karte, [], set(), {})
        gefunden: list[Fund] = []
        _durchlaufe(lauf, einstieg, gefunden, warten)
        for fund in gefunden:
            fund.einstieg = f"{einstieg.dialog} ({einstieg.art} {einstieg.name})".replace(" )", ")")
            bekannt = einmal.get((fund.schluessel, fund.zeile))
            if bekannt is None or fund.ms > bekannt.ms:
                einmal[(fund.schluessel, fund.zeile)] = fund
    return sorted(einmal.values(), key=lambda f: (f.datei, f.zeile, f.wer))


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
