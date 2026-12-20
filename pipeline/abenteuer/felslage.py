"""Die Lage einer Szene beim Umlegen der Felswände: Raster, Geschütztes, bewegliche und feste Dinge.

Warum: ``felsumlegen`` legt Felsbänder schräg und in Wellen (Befund des Autors 2.12.2026). Damit dabei
nichts Spielbares verloren geht, sammelt dieses Modul, was die Wand nie betreten darf (Auslöser,
Figuren, Laufwege, Sperren, Möbelfüße), welche Dinge an die Wand gebunden sind (Seil, Gleis,
Wasserfall) und welche ein paar Felder weiterrücken dürfen (Bäume, Farn, Äste). Die Szenendatei wird
nur an den Rasterzeilen und an den Feldern verschobener Dinge geändert (Textersatz), damit
gleichzeitige Änderungen anderer an Möbeln und Böden sauber zusammengehen.

Rolle im Gesamtbild: reine Logik ohne Bilder, von ``felsumlegen_regeln`` und ``felsumlegen`` benutzt.
"""

import re
from dataclasses import dataclass, field
from typing import NamedTuple

from pipeline.abenteuer.kartenbau import GESPERRT, K, platziere, raster, sperrfelder
from pipeline.abenteuer.klippenrolle import WAND
from pipeline.abenteuer.laufpunkte import lies_punkte
from pipeline.abenteuer.moebelliste import lade_moebel

# Umkreis (Felder) um Figuren, um Auslöser (man muss sie erreichen, oft an der Kante: Aussicht)
# und um Laufwege von Statisten (Pfade bleiben breit genug, Prüfung laufbahn), den die Wand meidet.
ABSTAND_PERSON, ABSTAND_AUSLOESER, ABSTAND_LAUFWEG = 1, 3, 2
# So weit sucht ein bewegliches Ding ein neues Feld.
SUCHWEITE = 6
# Bodenarten, die Wege und Straßen sind: Die Wand deckt sie nie zu (Schotter nicht: Grubensohle).
WEGE = frozenset({"erde", "erdeRot", "pflaster", "pflasterWeich", "asphalt", "pisteRot"})


def wegzeichen(szene: dict) -> set[str]:
    """Rasterzeichen, die in der Szene Wege oder Straßen sind (siehe ``WEGE``)."""
    zeichen = {z for z, art in szene.get("boeden", {}).items() if art in WEGE}
    return zeichen | ({"."} if szene.get("boden") in WEGE else set())


def _feld(text: str) -> tuple[int, int]:
    x, y = text.split(",")
    return int(x), int(y)


def _umkreis(x: int, y: int, abstand: int) -> set[tuple[int, int]]:
    return {(x + dx, y + dy) for dx in range(-abstand, abstand + 1) for dy in range(-abstand, abstand + 1)}


def _geschuetzt(szene: dict) -> set[tuple[int, int]]:
    """Felder, die nie Wand werden: Auslöser, Figuren (mit Umkreis), Laufwege, Sperren, Möbelfüße."""
    felder: set[tuple[int, int]] = set()
    for art, abstand in (("figuren", ABSTAND_PERSON), ("ausloeser", ABSTAND_AUSLOESER)):
        for eintrag in szene.get(art, []):
            felder |= _umkreis(*eintrag["feld"], abstand)
    for eintrag in szene.get("belebung", []):
        x, y = eintrag["feld"]
        felder.add((x, y))
        eigen = eintrag.get("eigenschaften", {})
        punkte = lies_punkte(eigen.get("weg"))  # Mehrpunktweg (laufpunkte.py), sonst von und bis
        if not punkte and "von" in eigen and "bis" in eigen:
            punkte = (_feld(eigen["von"]), _feld(eigen["bis"]))
        if punkte:
            xs, ys = [p[0] for p in punkte], [p[1] for p in punkte]
            felder |= {
                (a, b)
                for a in range(min(xs) - ABSTAND_LAUFWEG, max(xs) + ABSTAND_LAUFWEG + 1)
                for b in range(min(ys) - ABSTAND_LAUFWEG, max(ys) + ABSTAND_LAUFWEG + 1)
            }
    felder |= {tuple(f) for f in szene.get("sperren", [])}
    moebel = lade_moebel()
    for eintrag in szene.get("objekte", []):
        angabe = moebel.get(eintrag["moebel"]) or {}
        if "feld" not in eintrag or _beweglich(angabe, eintrag["moebel"]):
            continue
        x, y = eintrag["feld"]
        breite, hoehe = _masse(angabe)
        felder |= {(x + a, y + hoehe - 1) for a in range(breite)}
    return felder


# Arten, die als Natur gelten und ein paar Felder weiter stehen dürfen (Bäume, Büsche, Steine).
NATUR = frozenset({"baum", "busch", "stein", "pflanze", "blume"})
# Kleinkram am Boden, der ohne eigene Art im Katalog steht (Äste, Laub, Zapfen …).
KLEINKRAM = re.compile(r"Aeste|Gras|Farn|Pilz|Saemling|Heidelbeere|Laub|Zapfen")


def _beweglich(angabe: dict, name: str = "") -> bool:
    """Darf das Möbel versetzt werden, wenn die Wand kommt? Natur und Kleinkram am Boden.

    Alles andere an der Wand (Seil, Kletterwand, Wasserfall, Gleis, Schild, Stolleneingang) ist an
    sie gebunden: Dort bleibt die Wand, wo sie ist (``gebundene_spalten``).
    """
    return angabe.get("art") in NATUR or bool(KLEINKRAM.search(name))


def gebundene_spalten(szene: dict, zeilen: list[str]) -> tuple[set[int], set[tuple[int, int]]]:
    """Spalten, in denen die Wand bleiben muss: an ihr hängende oder auf ihr stehende Dinge.

    Ein Ding ist an die Wand gebunden, wenn es nicht beweglich ist und sein Bild ein Wandfeld
    berührt oder sein Fuß direkt über oder unter der Wand steht; gebunden sind seine Spalten und
    je eine daneben. Beispiel: Seilhaken an der Canyonkante → die Kante bleibt dort, wo das Seil hängt.
    Ausgabe: gebundene Spalten und die Felder, die die Bilder aller festen Dinge bedecken.
    """
    moebel, spalten, felder = lade_moebel(), set(), set()

    def wand(a: int, b: int) -> bool:
        return 0 <= b < len(zeilen) and 0 <= a < len(zeilen[0]) and zeilen[b][a] == WAND

    for eintrag in szene.get("objekte", []):
        angabe = moebel.get(eintrag["moebel"]) or {}
        if "feld" not in eintrag or _beweglich(angabe, eintrag["moebel"]):
            continue
        x, y = eintrag["feld"]
        breite, hoehe = _masse(angabe)
        bild = [(x + a, y + b) for a in range(breite) for b in range(hoehe)]
        fuss = [(x + a, y + hoehe - 1 + d) for a in range(breite) for d in (-1, 1)]
        felder |= set(bild)
        if any(wand(a, b) for a, b in bild + fuss):
            spalten |= set(range(x - 1, x + breite + 1))
    return spalten, felder


def _masse(angabe: dict) -> tuple[int, int]:
    """Breite und Höhe des Bilds in Feldern (aufgerundet)."""
    breite = max(1, -(-int(angabe.get("breite", K)) // K))
    return breite, max(1, -(-int(angabe.get("hoehe", K)) // K))


class Teil(NamedTuple):
    """Ein bewegliches Möbel: Name, Feld (links oben), Breite und Höhe in Feldern, Kollision."""

    name: str
    feld: tuple[int, int]
    breite: int
    hoehe: int
    kollision: bool

    def fuss(self, feld: tuple[int, int] | None = None) -> list[tuple[int, int]]:
        """Die Felder der untersten Bildreihe (dort steht es), am eigenen oder einem anderen Feld."""
        x, y = feld or self.feld
        return [(x + a, y + self.hoehe - 1) for a in range(self.breite)]


def _kleinteile(szene: dict) -> list[Teil]:
    """Die beweglichen Möbel mit eigenem Feld (siehe ``_beweglich``)."""
    moebel = lade_moebel()
    teile = []
    for e in szene.get("objekte", []):
        angabe = moebel.get(e["moebel"]) or {}
        if "feld" in e and _beweglich(angabe, e["moebel"]):
            breite, hoehe = _masse(angabe)
            teile.append(
                Teil(e["moebel"], tuple(e["feld"]), breite, hoehe, angabe.get("kollision") is not False)
            )
    return teile


@dataclass
class Lage:
    """Das veränderliche Raster einer Szene mit geschützten Feldern und Kleinteilen."""

    zeilen: list[list[str]]
    geschuetzt: set[tuple[int, int]]
    kleinteile: list[Teil]
    alt: list[str] = field(default_factory=list)
    gebunden: set[int] = field(default_factory=set)
    fest: set[tuple[int, int]] = field(default_factory=set)
    wandart: bool = False
    wege: set[str] = field(default_factory=set)

    @classmethod
    def aus_szene(cls, szene: dict) -> "Lage":
        zeilen = raster(szene)
        gebunden, fest = gebundene_spalten(szene, zeilen)
        felder = [list(z) for z in zeilen]
        wandart = bool(szene.get("wandart"))
        return cls(
            felder, _geschuetzt(szene), _kleinteile(szene), zeilen, gebunden, fest, wandart, wegzeichen(szene)
        )

    def zeichen(self, x: int, y: int) -> str:
        """Zeichen am Feld, ``WAND`` außerhalb des Rasters."""
        if 0 <= y < len(self.zeilen) and 0 <= x < len(self.zeilen[0]):
            return self.zeilen[y][x]
        return WAND

    def uebernimm(self, szene: dict, text: str) -> tuple[str, list[str]]:
        """Neues Raster und verschobene Kleinteile in den Dateitext (nur diese Stellen); Meldungen."""
        meldungen = []
        zeilen = text.split("\n")
        start = next(i for i, z in enumerate(zeilen) if z.strip().startswith('"raster": ['))
        for y, (vorher, nachher) in enumerate(zip(self.alt, ("".join(z) for z in self.zeilen), strict=False)):
            if vorher != nachher:
                alt_zeile = szene["raster"][y]
                zeile = zeilen[start + 1 + y]
                if f'"{alt_zeile}"' not in zeile:
                    raise ValueError(f"Rasterzeile {y} steht nicht an ihrer Stelle in der Datei")
                zeilen[start + 1 + y] = zeile.replace(f'"{alt_zeile}"', f'"{nachher[: len(alt_zeile)]}"')
        text = "\n".join(zeilen)
        belegt = {f for t in self.kleinteile for f in t.fuss()}
        for teil in self.kleinteile:
            schon = self._stoert(teil, teil.feld, vorher=True)
            if not self._stoert(teil, teil.feld) or (
                schon and (teil.kollision or self._in_wand_vorher(teil))
            ):
                continue
            (x, y), boden = teil.feld, self._boden_vorher(*teil.fuss()[0])
            belegt -= set(teil.fuss())
            ziel = self._freies_feld(teil, boden, belegt)
            muster = rf'("moebel": "{re.escape(teil.name)}",\s*"feld": )\[{x}, {y}\]'
            if ziel is None or len(re.findall(muster, text)) != 1:
                belegt |= set(teil.fuss())
                meldungen.append(f"{teil.name} bei ({x}, {y}) steht an der Wand: von Hand versetzen")
                continue
            text = re.sub(muster, rf"\g<1>[{ziel[0]}, {ziel[1]}]", text)
            belegt |= set(teil.fuss(ziel))
            meldungen.append(f"{teil.name} von ({x}, {y}) nach {ziel} versetzt (stand sonst an der Wand)")
        return text, meldungen

    def _stoert(self, teil: Teil, feld: tuple[int, int], vorher: bool = False) -> bool:
        """Möbel mit Kollision stören, wo ihr Fuß in der Wand steht; Kleinteile auch direkt über
        oder unter ihr (dort reicht das Bild der schrägen Wand bis zu einer halben Kachel hinein).
        ``vorher``: im Raster vor dem Umlegen (was dort schon so stand, bleibt stehen)."""
        zeichen = self.zeichen_vorher if vorher else self.zeichen
        if teil.kollision:
            return any(zeichen(x, y) == WAND for x, y in teil.fuss(feld))
        return any(self.an_wand(x, y, zeichen) for x, y in teil.fuss(feld))

    def _freies_feld(self, teil: Teil, boden: str, belegt: set) -> tuple[int, int] | None:
        """Nächstes Feld, an dem der Fuß auf derselben Bodenart steht, frei von Wand, Schutz und
        anderen beweglichen Möbeln."""
        x, y = teil.feld
        kandidaten = sorted(
            (abs(dx) + abs(dy), (x + dx, y + dy))
            for dx in range(-SUCHWEITE, SUCHWEITE + 1)
            for dy in range(-SUCHWEITE, SUCHWEITE + 1)
        )
        for _, ziel in kandidaten:
            fuss = teil.fuss(ziel)
            frei = all(
                self.zeichen(a, b) == boden and (a, b) not in belegt | self.geschuetzt for a, b in fuss
            )
            if frei and not self._stoert(teil, ziel) and (ziel[1] >= 0 or y < 0):
                return ziel
        return None

    def an_wand(self, x: int, y: int, zeichen=None) -> bool:
        """Ob das Feld Wand ist oder direkt über oder unter der Wand liegt."""
        zeichen = zeichen or self.zeichen
        return any(zeichen(x, y + d) == WAND for d in (-1, 0, 1) if 0 < y + d < len(self.zeilen) - 1)

    def _in_wand_vorher(self, teil: Teil) -> bool:
        """Ob das Teil schon vor dem Umlegen im Fels stand (so gewollt, etwa Moos auf der Kante)."""
        return any(self.zeichen_vorher(x, y) == WAND for x, y in teil.fuss())

    def _boden_vorher(self, x: int, y: int) -> str:
        """Boden am Feld vor dem Umlegen; stand das Teil schon im Fels, der nächste Boden darunter."""
        while self.zeichen_vorher(x, y) == WAND and y < len(self.alt) - 1:
            y += 1
        return self.zeichen_vorher(x, y)

    def zeichen_vorher(self, x: int, y: int) -> str:
        """Zeichen am Feld im Raster vor dem Umlegen."""
        if 0 <= y < len(self.alt) and 0 <= x < len(self.alt[0]):
            return self.alt[y][x]
        return WAND


def _steht_auf_fels(eintrag: dict, szene: dict, moebel: dict, alt: list[str] | None, belegt: set) -> bool:
    """Ob ein Möbel mit Kollision mit der untersten Reihe seiner Sperre auf einem Feld steht, das
    erst durch das Umlegen Fels wurde (Rechnung wie ``kartenbau``: Maßstab, Versatz, Maske; was
    vorher schon auf dem Rand stand, bleibt). Ohne ``alt`` zählt jedes Wandfeld und jedes Feld in
    ``belegt`` (Sperren anderer Möbel): so wird ein neuer Platz geprüft."""
    gesetzt, _ = platziere({**szene, "objekte": [eintrag]}, moebel)
    if not gesetzt:
        return False
    stueck = gesetzt[0]
    unten = (stueck["y"] + stueck["hoehe"] - 1) // K
    zeilen = raster(szene)
    felder = sperrfelder(stueck)
    if alt is None and felder & belegt:
        return True
    return any(
        0 <= b < len(zeilen)
        and 0 <= a < len(zeilen[0])
        and zeilen[b][a] in GESPERRT
        and b == unten
        and (alt is None or alt[b][a] not in GESPERRT)
        for a, b in felder
    )


def nachbessern(szene: dict, text: str, alt: list[str]) -> tuple[str, list[str]]:
    """Bewegliche Möbel, die nach dem Umlegen mit dem Fuß im Fels stehen, auf das nächste Feld
    rücken, auf dem sie frei stehen (Rechnung wie ``kartenbau``). Ausgabe: neuer Text, Meldungen.

    Warum: ``Lage`` rechnet mit dem Bildrahmen aus dem Katalog; Maßstab, Versatz und Maske können
    den Fuß eine Reihe weiter legen (Geröll im Canyonpfad, 2.12.2026).
    """
    moebel, meldungen = lade_moebel(), []
    nahe = sorted((abs(a) + abs(b), (a, b)) for a in range(-3, 4) for b in range(-3, 4))
    for eintrag in szene.get("objekte", []):
        angabe = moebel.get(eintrag["moebel"]) or {}
        if "feld" not in eintrag or not _beweglich(angabe, eintrag["moebel"]):
            continue
        if not _steht_auf_fels(eintrag, szene, moebel, alt, set()):
            continue
        andere = {f for st in platziere(szene, moebel)[0] for f in sperrfelder(st)}
        andere -= sperrfelder(platziere({**szene, "objekte": [eintrag]}, moebel)[0][0])
        x, y = eintrag["feld"]
        ziel = next(
            (
                (x + dx, y + dy)
                for _, (dx, dy) in nahe[1:]
                if not _steht_auf_fels({**eintrag, "feld": [x + dx, y + dy]}, szene, moebel, None, andere)
            ),
            None,
        )
        muster = rf'("moebel": "{re.escape(eintrag["moebel"])}",\s*"feld": )\[{x}, {y}\]'
        if ziel is None or len(re.findall(muster, text)) != 1:
            meldungen.append(f"{eintrag['moebel']} bei ({x}, {y}) steht im Fels: von Hand versetzen")
            continue
        text = re.sub(muster, rf"\g<1>[{ziel[0]}, {ziel[1]}]", text)
        eintrag["feld"] = list(ziel)
        meldungen.append(f"{eintrag['moebel']} von ({x}, {y}) nach {ziel} (Fuß im Fels)")
    return text, meldungen
