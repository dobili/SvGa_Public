"""Ink-Fassungen nach dem Platz der Figur: welche Zeilen ein Dialog sagt, wenn ``amplatz``, ``ablauf``
und ``tageszeit`` bekannt sind (Prüfung pipeline/abenteuer/ortstreue.py).

Warum: Befund des Autors (28.11.2026). Figuren mit Tagesablauf stehen je nach Uhr woanders, ihr
Dialog erzählt aber den Szenenplatz. Die App setzt beim Ansprechen die Dialogvariablen ``amplatz``
(true am Szenenplatz), ``ablauf`` (szene, arbeit, freizeit, nacht, schlaf) und ``tageszeit``
(morgen, tag, abend, nacht; app/src/abenteuer/regeln/ortstreue.ts). Ink wählt damit die Fassung:

- Umleitung am Anfang eines Knotens: ``{not amplatz: -> dunmore_unterwegs}``
- Zeile mit zwei Fassungen: ``{amplatz: Späne auf dem Boden …|Mr. Dunmore sitzt auf der Bank …}``
- Block: ``{ablauf == "nacht":`` … ``- else:`` … ``}``

Dieser Leser rechnet die Bedingungen mit drei Werten (wahr, falsch, unbekannt): Was nur von den
drei Variablen abhängt, entscheidet er; alles andere (Questvariablen) kann beides sein. Er baut auf
dem Fluss aus inkfluss.py auf (Zeilen, Nachfolger, Blockköpfe).

Abhängigkeiten: inkfluss.py, Standardbibliothek.
"""

import re

from pipeline.abenteuer.inkfluss import Fluss, ziel

# Namensregel der Fassungen abseits vom Szenenplatz: ``{not amplatz: -> dunmore_unterwegs}``. Solche
# Knoten prüft allein ortstreue.py (gegen die Plätze des Tagesablaufs); lageangabe.py, sprecherort.py,
# figurenort.py, anwesenheit.py und ansprechzeile.py vergleichen mit dem Szenenplatz und überspringen
# sie (ist_abseits).
ABSEITS = "_unterwegs"
TOKEN = re.compile(r'\s*("[^"]*"|==|!=|>=|<=|&&|\|\||[!()<>]|-?\d+|\w+)')
VERGLEICH = ("==", "!=", ">=", "<=", "<", ">")
WAHR_FALSCH = {"true": True, "false": False}
UMLEITUNG = re.compile(r"^\s*\{\s*(?P<bedingung>[^{}:]+):\s*->\s*(?P<ziel>[\w.]+)\s*\}\s*$")
BLOCKKOPF = re.compile(r"^\s*\{\s*(?P<bedingung>[^{}:|]+):\s*$")
SONST = "- else:"


class Bedingung:
    """Eine Ink-Bedingung, ausgewertet mit drei Werten gegen bekannte Variablen.

    Beispiel: ``Bedingung('not amplatz and nadelCedarCreek > 0', {"amplatz": True}).wert()`` → False
    (falsch, egal was die Quest sagt); mit ``amplatz = False`` → None (unbekannt).
    """

    def __init__(self, text: str, werte: dict[str, object]):
        self.teile = [t for t in TOKEN.findall(text) if t]
        self.werte = werte
        self.stelle = 0
        self.lesbar = "".join(self.teile).replace(" ", "") == re.sub(r"\s+", "", text)

    def wert(self) -> bool | None:
        """True, False oder None (unbekannt oder nicht lesbar)."""
        if not self.lesbar or not self.teile:
            return None
        ergebnis = self._oder()
        return ergebnis if self.stelle == len(self.teile) and isinstance(ergebnis, bool | None) else None

    def _nimm(self, *erwartet: str) -> str | None:
        if self.stelle < len(self.teile) and self.teile[self.stelle] in erwartet:
            self.stelle += 1
            return self.teile[self.stelle - 1]
        return None

    def _oder(self):
        links = self._und()
        while self._nimm("or", "||"):
            rechts = self._und()
            links = True if True in (links, rechts) else None if None in (links, rechts) else False
        return links

    def _und(self):
        links = self._nicht()
        while self._nimm("and", "&&"):
            rechts = self._nicht()
            links = False if False in (links, rechts) else None if None in (links, rechts) else True
        return links

    def _nicht(self):
        if self._nimm("not", "!"):
            innen = self._nicht()
            return None if innen is None else not innen
        return self._vergleich()

    def _vergleich(self):
        links = self._atom()
        zeichen = self._nimm(*VERGLEICH)
        if not zeichen:
            return links if isinstance(links, bool) or links is None else None
        rechts = self._atom()
        if links is None or rechts is None:
            return None
        if zeichen in ("==", "!="):
            return (links == rechts) == (zeichen == "==")
        return None

    def _atom(self):
        if self._nimm("("):
            innen = self._oder()
            self._nimm(")")
            return innen
        if self.stelle >= len(self.teile):
            return None
        teil = self.teile[self.stelle]
        self.stelle += 1
        if teil.startswith('"'):
            return teil.strip('"')
        if teil in WAHR_FALSCH:
            return WAHR_FALSCH[teil]
        return self.werte.get(teil)


def ist_abseits(knoten: str) -> bool:
    """Ist der Knoten eine Fassung abseits vom Szenenplatz (Namensregel ``…_unterwegs``)?"""
    return knoten.endswith(ABSEITS)


def entscheide(bedingung: str, werte: dict[str, object]) -> bool | None:
    """Kurzform: Wert der Bedingung (None, wenn er von anderen Variablen abhängt)."""
    return Bedingung(bedingung, werte).wert()


def _klammer_ende(text: str, anfang: int) -> int:
    """Index der schließenden Klammer zur öffnenden bei ``anfang`` (-1, wenn sie fehlt)."""
    tiefe = 0
    for i in range(anfang, len(text)):
        tiefe += {"{": 1, "}": -1}.get(text[i], 0)
        if tiefe == 0:
            return i
    return -1


def _oberste_teilung(innen: str, zeichen: str) -> int:
    """Erstes ``zeichen`` außerhalb innerer Klammern (-1, wenn es keins gibt)."""
    tiefe = 0
    for i, z in enumerate(innen):
        tiefe += {"{": 1, "}": -1}.get(z, 0)
        if z == zeichen and tiefe == 0:
            return i
    return -1


def fassung(text: str, werte: dict[str, object]) -> str:
    """Der Text einer Zeile mit entschiedenen Inline-Bedingungen; Unentschiedenes bleibt stehen.

    Beispiel: ``fassung("Hallo {amplatz: hier|dort}.", {"amplatz": False})`` → „Hallo dort.“
    """
    ergebnis, i = [], 0
    while i < len(text):
        ende = _klammer_ende(text, i) if text[i] == "{" else -1
        if ende < 0:
            ergebnis.append(text[i])
            i += 1
            continue
        innen = text[i + 1 : ende]
        doppelpunkt = _oberste_teilung(innen, ":")
        wert = entscheide(innen[:doppelpunkt], werte) if doppelpunkt > 0 else None
        if wert is None:
            ergebnis.append("{" + fassung(innen, werte) + "}")
        else:
            rest = innen[doppelpunkt + 1 :]
            strich = _oberste_teilung(rest, "|")
            ja, nein = (rest[:strich], rest[strich + 1 :]) if strich >= 0 else (rest, "")
            ergebnis.append(fassung((ja if wert else nein).strip(), werte))
        i = ende + 1
    return "".join(ergebnis)


def _zweig_gilt(fluss: Fluss, kopf: int, unten: int, werte: dict[str, object]) -> bool | None:
    """Gilt der Zweig, in dem Zeile ``unten`` im Block ab ``kopf`` steht? None: unbekannt."""
    treffer = BLOCKKOPF.match(fluss.zeilen[kopf].text)
    if treffer:
        wert = entscheide(treffer["bedingung"], werte)
        if wert is None:
            return None
        im_sonst = any(
            fluss.zeilen[j].text.strip() == SONST and fluss.zeilen[j].kopf == kopf
            for j in range(kopf + 1, unten + 1)
        )
        return wert != im_sonst
    if fluss.zeilen[kopf].text.strip() != "{":
        return None
    return _switch_gilt(fluss, kopf, unten, werte)


def _switch_gilt(fluss: Fluss, kopf: int, unten: int, werte: dict[str, object]) -> bool | None:
    """Ink-Switch ``{`` mit Zweigen ``- Bedingung:``: Der erste wahre Zweig gilt."""
    koepfe = [
        j for j in range(kopf + 1, unten + 1) if fluss.zeilen[j].kopf == kopf and ist_zweigkopf(fluss, j)
    ]
    if not koepfe:
        return None
    unbekannt = False
    for j in koepfe[:-1]:
        wert = _zweigwert(fluss.zeilen[j].text, werte)
        if wert is True and not unbekannt:
            return False
        unbekannt |= wert is None
    eigener = _zweigwert(fluss.zeilen[koepfe[-1]].text, werte)
    if eigener is False:
        return False
    return None if unbekannt or eigener is None else True


def _zweigwert(text: str, werte: dict[str, object]) -> bool | None:
    """Wert der Bedingung eines Zweigkopfs „- Bedingung: …“ („else“ ist wahr)."""
    bedingung = re.match(r"^\s*-\s*(.+?):", text).group(1)
    return True if bedingung.strip() == "else" else entscheide(bedingung, werte)


def _im_zweig(fluss: Fluss, index: int, werte: dict[str, object]) -> bool:
    """Steht die Zeile in keinem Zweig eines Blocks, dessen Bedingung sie ausschließt?"""
    kopf, unten = fluss.zeilen[index].kopf, index
    while kopf is not None:
        if _zweig_gilt(fluss, kopf, unten, werte) is False:
            return False
        unten, kopf = kopf, fluss.zeilen[kopf].kopf
    return True


def _weiter(fluss: Fluss, index: int, werte: dict[str, object]) -> set[int]:
    """Nachfolger einer Zeile unter den bekannten Werten (Umleitungen auf amplatz entschieden)."""
    zeile = fluss.zeilen[index]
    nachfolger = set(fluss.nachfolger.get(index, set()))
    treffer = UMLEITUNG.match(zeile.text)
    wert = entscheide(treffer["bedingung"], werte) if treffer else None
    if wert is None:
        return nachfolger
    sprung = ziel(fluss, treffer["ziel"], zeile)
    if wert:
        return {sprung} if sprung is not None else set()
    return nachfolger - {sprung} if len(nachfolger) > 1 else nachfolger


def gesagte_zeilen(fluss: Fluss, start: int, werte: dict[str, object]) -> list[int]:
    """Alle Zeilen, die vom Start aus unter den Werten gesagt werden können (Fassung beachtet).

    Zeilen in ausgeschlossenen Zweigen gehören nicht dazu; der Weg führt nur der Reihe nach durch
    sie hindurch bis zum Ende ihres Blocks, ohne ihren Umleitungen zu folgen.
    """
    gesehen, offen, gesagt = set(), [start], []
    while offen:
        index = offen.pop()
        if index in gesehen or index >= len(fluss.zeilen):
            continue
        gesehen.add(index)
        text = fluss.zeilen[index].text.strip()
        if text in ("}", SONST) or _im_zweig(fluss, index, werte):
            gesagt.append(index)
            offen.extend(_weiter(fluss, index, werte))
        else:
            offen.append(index + 1)
    return sorted(gesagt)


INHALT = re.compile(r"^\s*(?:[-*+]\s*)*(?:\(\w+\)\s*)?[^\s{}~\-=/]")


def ist_zweigkopf(fluss: Fluss, index: int) -> bool:
    """Eine Zeile „- Bedingung:“ in einem Block ``{`` mit mehreren Zweigen (Ink-Switch)."""
    zeile = fluss.zeilen[index]
    if zeile.kopf is None or fluss.zeilen[zeile.kopf].text.strip() != "{":
        return False
    return bool(re.match(r"^\s*-\s*[^\[\]]+?:", zeile.text))


def ist_inhalt(fluss: Fluss, index: int) -> bool:
    """Eine Zeile, die der Spieler liest (keine Logik, Umleitung, Deklaration, kein Knoten)."""
    zeile = fluss.zeilen[index]
    text = zeile.text.partition(" #")[0].strip()
    if ist_zweigkopf(fluss, index):
        return False
    return (
        zeile.art not in ("knoten", "stitch", "deklaration")
        and bool(INHALT.match(text))
        and "->" not in text[:2]
    )


def erste_zeilen(fluss: Fluss, start: int, werte: dict[str, object]) -> list[int]:
    """Die erste gelesene Zeile je Weg ab ``start`` unter den Werten (Fassung beachtet).

    Beispiel: Dunmore abseits mit ``{not amplatz: -> dunmore_unterwegs}`` → die erste Zeile von
    dunmore_unterwegs; ohne die Umleitung → „Späne auf dem Boden …“.
    """
    gesehen, offen, erste = set(), [start], []
    while offen:
        index = offen.pop()
        if index in gesehen or index >= len(fluss.zeilen):
            continue
        gesehen.add(index)
        if not _im_zweig(fluss, index, werte) and fluss.zeilen[index].text.strip() not in ("}", SONST):
            offen.append(index + 1)
        elif ist_inhalt(fluss, index) or fluss.zeilen[index].art == "wahl":
            erste.append(index)
        else:
            offen.extend(_weiter(fluss, index, werte))
    return sorted(erste)
