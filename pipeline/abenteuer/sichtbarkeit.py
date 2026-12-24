"""Sichtbarkeit im Gespräch: Wer spricht oder handelt, steht im Bild; wer dich berührt, steht bei dir.

Warum: Befunde des Autors (28.11.2026): „Nach dem Sieg gegen den Coach kommt der Dialog, dass Juno
einen umarmt, sie ist aber nicht einmal im Bild.“ Die Prüfung anwesenheit.py fragt nur, ob eine
Figur auf der Karte steht, nicht, ob sie im Bild oder dem Helden nahe ist.

Was sie tut: Jeder Dialog wird von seinem Einstieg aus durchlaufen (Figur, Auslöser, Eingang einer
Karte; sichtbarkeit_karte.py), Zeile für Zeile entlang des Ink-Flusses (inkfluss.py, Breitensuche:
Jede Zeile bekommt den Stand des ersten Wegs, der sie erreicht). Der Stand hält fest, wo der Held
steht (vor der Figur, auf dem Auslöser, am Übergang der Ankunft; ``#gehe:held>…``, ``#stelle``),
wo die Figuren stehen (Felder aller Kartenfassungen; ``#gehe:FIGUR>held`` stellt sie neben ihn,
``#gehe`` in einen Übergang führt sie hinaus) und wohin die Kamera geschwenkt ist (``#schwenk`` bis
``#schwenk:held``). Den Ausschnitt rechnet sichtbarkeit_kamera.py wie die App. Wer handelt: der
Sprecher (``#sprecher``), in Erzählzeilen die Figur, deren Name am Satzanfang steht, oder bei
„Er“, „Sie“, „Der Mann“ … die zuletzt genannte. Begleiter (sie folgen dem Helden), Ambrose, Held
und Erzähler sind ausgenommen, Erinnerungen ebenso. In Erzählzeilen
zählt auch, wer in einem späteren Satz am Anfang steht (sichtbarkeit_namen.py). Befunde:

- **ausser_sicht** (hoch, 390 × 844) und **ausser_sicht_quer** (844 × 390): Die Figur spricht oder
  handelt, steht aber in keiner möglichen Lage im Ausschnitt.
- **teils_ausser_sicht** (Erzählzeilen, hoch): nicht aus jeder Lage zu sehen (sichtbarkeit_anteil.py).
- **naehe**: Eine Erzählzeile beschreibt Körperkontakt oder Nähe (umarmt, gibt die Hand, klopft auf
  die Schulter, flüstert, steckt dir … an, reicht dir, zeigt dir …), und die Figur steht mehr als
  NAEHE_FELDER Felder vom Helden entfernt.
- **zuruf**: Der Held spricht jemanden aus der Ferne an (sichtbarkeit_zuruf.py, 23.12.2026).
- **fahrzeug**: Ein haltender Bus steht davor (sichtbarkeit_fahrzeug.py, 24.12.2026).
Die übrigen Funde gelten in jeder Lage. Tagesabläufe (die Geschichte geht vor) und Variablenwerte kennt
die Prüfung nicht. Ausnahmen mit Grund in ``sichtbarkeit_geprueft``; Dauertest „0 offen“.

Aufruf: ``python -m pipeline.abenteuer.sichtbarkeit [--alle] [--bericht DATEI]``.
Abhängigkeiten: sichtbarkeit_karte.py, sichtbarkeit_kamera.py, anwesenheit.py, inkfluss.py.
"""

import re
import sys
from collections import deque
from dataclasses import dataclass, field, replace
from pathlib import Path

from pipeline.abenteuer import sichtbarkeit_fahrzeug as fahrzeug
from pipeline.abenteuer import sichtbarkeit_kamera as kamera
from pipeline.abenteuer.anwesenheit import BEGLEITUNG, OHNE_PLATZ, SPRECHER_ALS_FIGUR, lade_welt
from pipeline.abenteuer.begleitende import nach_akt1
from pipeline.abenteuer.figurenort import DATEN, _fluss
from pipeline.abenteuer.sichtbarkeit_anteil import sichtanteil, weitester_abstand
from pipeline.abenteuer.sichtbarkeit_geprueft import GEMELDET, GEPRUEFT
from pipeline.abenteuer.sichtbarkeit_karte import Einstieg, Feld, Karte, heldfelder, lade_karten
from pipeline.abenteuer.sichtbarkeit_namen import lesetext, satzanfaenge
from pipeline.abenteuer.sichtbarkeit_zuruf import pruefe_zuruf
from pipeline.abenteuer.szenenbild import unter_szenenbild

# Mehr Felder Abstand (waagrecht oder senkrecht) verträgt eine Berührung nicht.
NAEHE_FELDER = 2
TAG = re.compile(r"#(\w+)(?::([^#]*))?")
FELD = re.compile(r"^\s*(\d+)\s*,\s*(\d+)\s*$")
# Wendungen für Körperkontakt und Nähe (Erzählzeilen).
DIR = r"(?:sie |ihn |es )?dir"  # „steckt dir“, „steckt sie dir an“ (Miss Odiles Nadel, 23.12.2026)
NAEHE = re.compile(
    r"\bumarm|\bdrückt dich|\bgibt (?:dir|jedem|allen|euch|uns)\b[^.]*\bdie Hand|schüttelt\b[^.]*\bHand|"
    rf"\breicht {DIR}|\bsteckt {DIR}|\bklopft dir|\blegt {DIR}|\bflüstert|\bzeigt dir|\bdrückt {DIR}|"
    r"\bnimmt deine Hand|\bnimmt dich|\bküsst|\bhält dir|\bzupft dich|\bstupst dich|\bzieht dich|"
    rf"\bpackt dich|\bwuschelt|\bknufft|\bgibt {DIR}\b|\bschiebt {DIR}"
)
# Am Satzanfang: verweist auf die zuletzt genannte Figur.
VERWEIS = re.compile(r"^(?:Er|Sie|Der Mann|Die Frau|Der Junge|Das Mädchen|Die Alte|Der Alte)\b")
# Ink-Text lesbar machen: Platzhalter des Rivalen, Pronomen, Bedingungsköpfe am Anfang.
RIVALENPRONOMEN = re.compile(r"^\{rv_[A-Z]\w*\}")
SAMMLERKOPF = re.compile(r"^(?:-\s*)+(?:\(\w+\)\s*)?(?:[^:{}\"]*:\s*)?")


@dataclass
class Stand:
    """Stand im Gespräch: Felder des Helden, abweichende Felder der Figuren, Schwenk, zuletzt genannt."""

    held: frozenset[Feld]
    lagen: dict[str, frozenset[Feld]] = field(default_factory=dict)  # Objekt → Felder (leer: fort)
    schwenk: tuple[float, float] | None = None
    letzte: str | None = None
    # Nur für die Zeile selbst: Punkt, bei dem die begleitende Kamera ankommt (begleitkamera.ts).
    begleitet: tuple[float, float] | None = None
    hinter: frozenset[Feld] = frozenset()  # Felder hinter einem haltenden Fahrzeug


@dataclass
class Fund:
    """Ein Fund: Prüfung, Figur (Sprecher), Fundstelle, Karte, Text, Abstand in Feldern."""

    pruefung: str
    wer: str
    datei: str
    zeile: int
    knoten: str
    karte: str
    text: str
    abstand: int
    zahl: int = 1
    einstieg: str = ""

    @property
    def schluessel(self) -> str:
        """Kennung für GEPRUEFT und GEMELDET: „Prüfung:Figur:Datei.Knoten@Karte“."""
        return f"{self.pruefung}:{self.wer}:{self.datei}.{self.knoten}@{self.karte}"

    def geprueft(self) -> str | None:
        """Der Grund aus GEPRUEFT oder GEMELDET, sonst None."""
        return GEPRUEFT.get(self.schluessel) or GEMELDET.get(self.schluessel)

    def vorschlag(self, objekt: str) -> str:
        """Abhilfe für den Bericht."""
        if self.pruefung == "naehe":
            return f"#gehe:{objekt}>held in dieser Zeile (die Figur kommt her)"
        if self.pruefung == "fahrzeug":
            return "#fahrzeug:…>ankunft erst nach dieser Zeile, oder die Figur steht neben dem Halt"
        return f"#schwenk:{objekt} in dieser Zeile (bis #schwenk:held), #gehe:{objekt}>held, näher stellen"


@dataclass
class Lauf:
    """Was ein Einstieg zum Prüfen braucht."""

    karte: Karte
    namen: list[tuple[str, str]]  # (Name im Text, Sprecher), lange Namen zuerst
    begleiter: set[str]
    ansichten: dict[str, kamera.Ansicht]
    funde: list[tuple[Fund, str]] = field(default_factory=list)  # (Fund, Objekt)


def _tags(marken: str) -> list[tuple[str, str]]:
    return [(t.group(1), (t.group(2) or "").strip()) for t in TAG.finditer(marken)]


def _ziel(lauf: Lauf, stand: Stand, wer: str, ziel: str) -> frozenset[Feld] | None:
    """Felder eines ``#gehe``-Ziels: held (daneben), Feld, Figur (daneben), Auslöser; None: hinaus.

    Wie gefuehrterweg.ts (endfelder): Neben dem Helden oder einer Figur zählen nur freie Nachbarn
    (keine Wand, kein Möbel, keine andere Figur). Ist keiner frei, bleibt die Figur stehen.
    """
    karte = lauf.karte
    if treffer := FELD.match(ziel):
        return frozenset({(int(treffer.group(1)), int(treffer.group(2)))})
    if ziel in karte.uebergaenge:
        return None
    if ziel == "held" or ziel in karte.figuren:
        mitte = set(stand.held) if ziel == "held" else set(_lage(karte, stand, ziel))
        frei = karte.nachbarn(mitte) - karte.gesperrt - _belegt(lauf, stand, wer)
        bisher = stand.held if wer == "held" else _lage(karte, stand, wer)
        if len(mitte) == 1 and len(bisher) == 1 and frei:
            # Eine Lage: das nächste freie Feld (kürzester Weg), wie die App nur eines.
            (x, y) = next(iter(bisher))
            return frozenset({min(sorted(frei), key=lambda f: abs(f[0] - x) + abs(f[1] - y))})
        return frozenset(frei) or bisher
    return frozenset(karte.felder.get(ziel, set())) or frozenset(stand.held)


def _belegt(lauf: Lauf, stand: Stand, ausser: str) -> set[Feld]:
    """Felder, auf denen sicher jemand steht (Figuren mit nur einer Lage, der Held), ohne ``ausser``."""
    belegt = set(stand.held) if ausser != "held" and len(stand.held) == 1 else set()
    for objekt in lauf.karte.figuren - {ausser}:
        lage = _lage(lauf.karte, stand, objekt)
        if len(lage) == 1:
            belegt |= lage
    return belegt


def _lage(karte: Karte, stand: Stand, objekt: str) -> frozenset[Feld]:
    return stand.lagen.get(objekt, frozenset(karte.felder.get(objekt, set())))


def _bewege(lauf: Lauf, stand: Stand, tags: list[tuple[str, str]]) -> Stand:
    """Wirkung von ``#gehe``, ``#stelle`` und ``#schwenk`` auf den Stand (vor der Prüfung der Zeile).

    Wie useBuehne.ts: Eine Zeile mit Weg und ohne eigenes ``#schwenk`` holt die Kamera zum Helden;
    wartet sie auf eine Figur, begleitet die Kamera diese bis an ihr Ziel (``begleitet``).
    """
    namen = {n for n, _ in tags}
    stand = replace(stand, begleitet=None)
    if namen & {"gehe", "stelle"} and "schwenk" not in namen:
        stand = replace(stand, schwenk=None)
    begleiter = kamera.begleitfigur(tags, lambda w: _lage(lauf.karte, stand, w), stand.held)
    vorher = _lage(lauf.karte, stand, begleiter) if begleiter else frozenset()
    for name, wert in tags:
        if name not in ("gehe", "stelle"):
            continue
        for teil in wert.split(";"):
            wer, _, rest = teil.partition(">")
            ziel = _ziel(lauf, stand, wer.strip(), rest.split(">")[0].strip())
            if wer.strip() == "held":
                stand = replace(stand, held=ziel or stand.held, schwenk=None)
            elif wer.strip():
                stand = replace(stand, lagen={**stand.lagen, wer.strip(): ziel or frozenset()})
                stand.letzte = lauf.karte.sprecher.get(wer.strip(), stand.letzte)
    for name, wert in tags:
        if name == "schwenk":
            stand = replace(stand, schwenk=_schwenkpunkt(lauf, stand, wert))
    # Wer schon am Ziel steht, geht nicht; dann begleitet die Kamera auch niemanden (Pavillon Riverton).
    ziel = _lage(lauf.karte, stand, begleiter) if begleiter else frozenset()
    if ziel and ziel != vorher:
        stand = replace(stand, begleitet=kamera.kachelmitte(kamera.mitte(ziel)))
    return stand


def _schwenkpunkt(lauf: Lauf, stand: Stand, wert: str) -> tuple[float, float] | None:
    """Punkt eines ``#schwenk`` wie schwenk.ts (held → None, Feld, Figur, Auslöser, Möbel)."""
    karte = lauf.karte
    if wert in ("", "held"):
        return None
    if treffer := FELD.match(wert):
        return kamera.kachelmitte((int(treffer.group(1)), int(treffer.group(2))))
    felder = _lage(karte, stand, wert) if wert in karte.figuren else karte.felder.get(wert)
    if felder:
        xs, ys = [f[0] for f in felder], [f[1] for f in felder]
        return kamera.kachelmitte(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2))
    return karte.moebel.get(wert, stand.schwenk)


def _handelnde(lauf: Lauf, stand: Stand, text: str, sprecher: str) -> str | None:
    """Wer in dieser Zeile spricht oder (Erzählzeile) am Satzanfang handelt, als Sprecher."""
    if sprecher != "erzaehler":
        return SPRECHER_ALS_FIGUR.get(sprecher, sprecher)
    lesbar = lesetext(text)
    if lesbar.startswith("§rivale") or RIVALENPRONOMEN.match(text.strip()):
        return "victor"
    for name, wer in lauf.namen:
        if re.match(re.escape(name) + r"\b", lesbar):
            return wer
    return stand.letzte if VERWEIS.match(lesbar) else None


def _pruefe(lauf: Lauf, stand: Stand, zeile, datei: str, text: str, sprecher: str) -> None:
    """Befunde einer Zeile (außer Sicht, Fahrzeug, Nähe) für jede sprechende oder handelnde Figur."""
    wer = _handelnde(lauf, stand, text, sprecher)
    weitere = satzanfaenge(lesetext(text), lauf.namen) if sprecher == "erzaehler" else []
    for einer in dict.fromkeys([wer, *weitere]):
        _pruefe_figur(lauf, stand, zeile, datei, text, sprecher, einer)


def _pruefe_figur(lauf: Lauf, stand: Stand, zeile, datei: str, text: str, sprecher: str, wer) -> None:
    """Die Befunde einer Zeile für eine Figur (Sprecher ``wer``; None: niemand)."""
    if wer is None or wer in OHNE_PLATZ or (wer in lauf.begleiter and not _fort(wer, datei, zeile.nummer)):
        return
    objekte = [o for o in lauf.karte.objekte_von(wer) if _lage(lauf.karte, stand, o)]
    if not objekte:
        return
    felder = {f for o in objekte for f in _lage(lauf.karte, stand, o)}
    objekt = objekte[0]

    def fund(pruefung: str) -> Fund:
        return Fund(pruefung, wer, datei, zeile.nummer, zeile.knoten, lauf.karte.kennung, text, abstand)

    abstand = min(max(abs(h[0] - f[0]), abs(h[1] - f[1])) for h in stand.held for f in felder)
    for format_, pruefung in (("hoch", "ausser_sicht"), ("quer", "ausser_sicht_quer")):
        gut, alle = _anteil(lauf, stand, felder, format_)
        if gut == 0:
            lauf.funde.append((fund(pruefung), objekt))
        elif gut < alle and sprecher == "erzaehler" and format_ == "hoch":
            lauf.funde.append((fund("teils_ausser_sicht"), objekt))
    if fahrzeug.verdeckt(felder, stand.hinter) and not set(objekte) & fahrzeug.einsteigende(zeile.text):
        lauf.funde.append((fund("fahrzeug"), objekt))
    # Berührung (23.12.2026, Miss Odiles Nadel): aus jeder Lage des Helden, nicht nur aus der nächsten.
    kommt_her = any(f"{o}>held" in zeile.text for o in objekte)
    weit = 0 if kommt_her else weitester_abstand(stand.held, felder)
    if sprecher == "erzaehler" and _naehe(text) and weit > NAEHE_FELDER:
        lauf.funde.append((fund("naehe"), objekt))


def _fort(wer: str, datei: str, nummer: int) -> bool:
    """Folgt die feste Begleitung (BEGLEITUNG, Juno in Akt 1) in dieser Zeile nicht mehr? begleitende.py."""
    return wer in BEGLEITUNG and nach_akt1(datei, nummer)


def _naehe(text: str) -> bool:
    """Beschreibt die Zeile Nähe? Verneint („gibt dir nicht die Hand“) zählt nicht."""
    for treffer in NAEHE.finditer(text):
        satz = text[treffer.start() :].split(".")[0]
        if not re.search(r"\bnicht\b", satz):
            return True
    return False


def _anteil(lauf: Lauf, stand: Stand, felder: set[Feld], format_: str) -> tuple[int, int]:
    """In wie vielen Lagen des Helden steht die Figur im Ausschnitt? (sichtbarkeit_anteil.py)"""
    # Mit begleitender Kamera ist die Zeile auch bei der Figur an ihrem Ziel zu sehen.
    schwenks = [stand.schwenk] + ([stand.begleitet] if stand.begleitet else [])
    return sichtanteil(lauf.ansichten[format_], lauf.karte.groesse, stand.held, schwenks, felder)


def _zeile_lesen(zeile) -> tuple[str, str] | None:
    """Text und Marken einer Inhaltszeile, oder None (Knoten, Wahl, Code, Blockgrenzen)."""
    if zeile.art in ("knoten", "stitch", "deklaration", "wahl"):
        return None
    roh = zeile.text.strip()
    if zeile.art == "sammler" or (zeile.kopf is not None and roh.startswith("-")):
        roh = SAMMLERKOPF.sub("", roh, count=1)
    text, _, marken = roh.partition("#")
    text = text.strip()
    if text.startswith(("~", "->", "<-", "}", "//")) or (text.startswith("{") and text.endswith(":")):
        return "", "#" + marken if marken else ""
    return text, "#" + marken if marken else ""


def durchlaufe(lauf: Lauf, einstieg: Einstieg, daten: Path = DATEN) -> None:
    """Geht alle Zeilen eines Einstiegs ab (Breitensuche über den Fluss) und sammelt die Funde."""
    datei, _, knoten = einstieg.dialog.partition(".")
    fluss = _fluss(daten, datei)
    start = fluss.namen.get((knoten,)) if fluss else None
    if start is None:
        return
    erster = lauf.karte.sprecher.get(einstieg.name) if einstieg.art == "figur" else None
    schlange = deque([(start, Stand(frozenset(heldfelder(lauf.karte, einstieg)), letzte=erster))])
    besucht = {start}
    while schlange:
        index, stand = schlange.popleft()
        stand = _schritt(lauf, stand, fluss.zeilen[index], datei)
        for weiter in sorted(fluss.nachfolger.get(index, ())):
            if weiter not in besucht:
                besucht.add(weiter)
                schlange.append((weiter, stand))


def _schritt(lauf: Lauf, stand: Stand, zeile, datei: str) -> Stand:
    """Eine Zeile: Wege und Schwenk anwenden, prüfen, den Stand für die Nachfolger zurückgeben."""
    gelesen = _zeile_lesen(zeile)
    if gelesen is None:
        pruefe_zuruf(lauf, stand, zeile, datei)
        return stand
    text, marken = gelesen
    tags = _tags(marken)
    stand = _bewege(lauf, stand, tags)
    # Unter einem Szenenbild (#szenenbild, szenenbild.py) ist die Karte verdeckt: nichts zu sehen.
    if (
        not text
        or "#erinnerung" in marken
        or unter_szenenbild(DATEN / "dialoge" / "de" / f"{datei}.ink", zeile.nummer)
    ):
        return stand
    sprecher = next((w for n, w in tags if n == "sprecher"), "erzaehler")
    _pruefe(lauf, stand, zeile, datei, text, sprecher)
    # Auch Ambrose kann gemeint sein („Er steht mit dem Rücken zu dir“); nur der Held nicht.
    wer = _handelnde(lauf, stand, text, sprecher)
    if wer and wer not in ("held", "erzaehler"):
        stand = replace(stand, letzte=wer)
    return replace(stand, hinter=fahrzeug.nach_zeile(lauf.karte.kennung, marken, stand.hinter))


def funde(daten: Path = DATEN) -> list[tuple[Fund, str]]:
    """Alle Funde, je Schlüssel einmal (mit Zahl der Einstiege), mit dem Objektnamen der Figur."""
    karten, einstiege = lade_karten(daten)
    welt = lade_welt(daten)
    namen = sorted(((n, sorted(w)[0]) for n, w in welt.namen.items()), key=lambda p: -len(p[0]))
    ansichten = {f: kamera.ansicht(f) for f in kamera.FORMATE}
    einmal: dict[str, tuple[Fund, str]] = {}
    for einstieg in sorted(set(einstiege), key=lambda e: (e.karte, e.dialog, e.art, e.name)):
        karte = karten[einstieg.karte]
        if karte.ort in welt.erinnerungsorte:
            continue
        mit = {n for n, orte in BEGLEITUNG.items() if karte.ort in orte}
        mit |= welt.begleitung.get(karte.ort, set())
        lauf = Lauf(karte, namen, mit - karte.ohne_begleiter, ansichten)
        durchlaufe(lauf, einstieg, daten)
        for fund, objekt in lauf.funde:
            fund.einstieg = f"{einstieg.dialog} ({einstieg.art} {einstieg.name})".replace(" )", ")")
            if bekannt := einmal.get(fund.schluessel):
                bekannt[0].zahl += 1
            else:
                einmal[fund.schluessel] = (fund, objekt)
    return sorted(einmal.values(), key=lambda p: (p[0].datei, p[0].zeile, p[0].pruefung))


def offene(alle: list[tuple[Fund, str]], quer: bool = False) -> list[tuple[Fund, str]]:
    """Offene Funde ohne Grund; das Querformat zählt nur mit ``quer``."""
    return [(f, o) for f, o in alle if f.geprueft() is None and (quer or f.pruefung != "ausser_sicht_quer")]


def zeile_fuer(fund: Fund, objekt: str) -> str:
    """Eine Zeile der Liste."""
    return (
        f"{fund.datei}.ink:{fund.zeile} {fund.pruefung} {fund.wer} ({objekt}) auf {fund.karte}, "
        f"{fund.abstand} Felder: „{fund.text[:70]}“ → {fund.vorschlag(objekt)} [Einstieg {fund.einstieg}]"
    )


def main(argumente: list[str] | None = None) -> int:
    """Druckt die offenen Funde (mit ``--alle`` auch geprüfte und quer), schreibt den Bericht."""
    argumente = sys.argv[1:] if argumente is None else argumente
    alle = funde()
    alles = "--alle" in argumente
    liste = [(f, o) for f, o in alle if alles or (f, o) in offene(alle)]
    for fund, objekt in liste:
        print(("geprüft  " if fund.geprueft() else "offen    ") + zeile_fuer(fund, objekt))
    if "--bericht" in argumente:
        ziel = Path(argumente[argumente.index("--bericht") + 1])
        ziel.parent.mkdir(parents=True, exist_ok=True)
        kopf = f"# Sichtbarkeit im Gespräch\n\n{len(alle)} Funde, {len(offene(alle))} offen (hoch, Nähe).\n\n"
        ziel.write_text(kopf + "\n".join("- " + zeile_fuer(f, o) for f, o in alle) + "\n", encoding="utf-8")
    print(f"{len(alle)} Funde, {len(offene(alle))} offen (hoch und Nähe), {len(offene(alle, True))} mit quer")
    return 1 if offene(alle) else 0


if __name__ == "__main__":
    sys.exit(main())
