"""Gleisnähte: Ein Gleis, das am Kartenrand hinausführt, geht auf der Nachbarkarte weiter (11.12.2026).

Warum: Befund des Autors zur Wüstenstrecke (11.12.2026): „Das Gleis verbindet nichts.“ Auf dem
Canyonpfad endete das Bahnhofsgleis an Prellböcken, im Felsbogen am Prellbock vor dem Felsriegel,
und in Desert Springs kam ein Gleisstück vom Rand, das nach drei Feldern endete. Die Strecke soll
durchgehen: Port Delacroix → Canyonpfad → Felsbogen → Desert Springs. ``zusammenhang_enden.py``
prüft je Karte, dass ein Gleis nicht frei endet (Rand, Prellbock, Bahnhof, Tunnel); ob der Rand dann
wirklich auf ein Gleis der Nachbarkarte trifft, sieht nur, wer die Karten aneinanderlegt. Das tut
das Weltpuzzle (``weltpuzzle.py``): Es kennt je Übergang über den Rand die Lage der Nachbarkarte.

Regel: Für jede Gleisspur, die den Ost- oder Westrand erreicht (Gleiskachel in der Randspalte und
in der Spalte daneben, waagrecht), muss die Nachbarkarte an der gegenüberliegenden Randspalte in
derselben Weltreihe auch Gleis haben; Nord- und Südrand ebenso mit senkrechten Spuren. Liegt an
dieser Seite keine Naht oder trifft die Reihe neben die Nachbarkarte, ist das ein Befund.
Ausnahmen in ``GEPRUEFT`` (Schlüssel „karte:seite:stelle“) mit Grund.

Aufruf: ``python -m pipeline.abenteuer.gleisnaht`` (Rückgabe 1 bei Befunden).
Dauertest: ``pipeline/tests/test_abenteuer_gleisnaht.py`` (Obergrenze, die nur sinkt; Ziel 0).
"""

import sys
from dataclasses import dataclass

from pipeline.abenteuer.kartenbau import platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.uebergaenge import GEGENUEBER, szenen, uebergaenge
from pipeline.abenteuer.weltpuzzle import Naht, aussenkarten, groesse, naehte
from pipeline.abenteuer.zusammenhang_enden import felder_von

Feld = tuple[int, int]
_NACH_WESTEN = (
    "Die Bahnlinie am Nordrand von Desert Springs läuft nach Westen aus dem Bild; die Wegkarte am "
    "Highway zeigt nur den Streifen an der Straße, ihr Nordrand ist die Felskante, hinter der die "
    "Strecke ungezeichnet weiterführt (wie die Ausnahme „highway“ in weltpuzzle.json)."
)
_NACH_DELACROIX = (
    "Wüstenstrecke 11.12.2026: Hauptgleis (Reihe 6) und Abstellgleis (Reihe 4) des Bahnhofs "
    "Canyonpfad führen nach Osten Richtung Port Delacroix. Port Delacroix liegt nicht als Randkarte "
    "an (Übergang „zurueckDelacroix“ über den Bahnsteig), die Strecke dazwischen ist ungezeichnet."
)
_WELTRAND = (
    "Gleisnaht 11.12.2026: Jenseits dieses Randes liegt keine Karte (Rand der Spielwelt); die "
    "Strecke führt ungezeichnet weiter wie eine Straße, die aus der Welt hinausläuft."
)
_WEICHE_OST = (
    "Wunsch des Autors 12.12.2026: Das Bahnhofsgleis von Desert Springs läuft gerade an den Ostrand; "
    "hinter dem Rand liegt gedacht eine Weiche, über die der Wüstenzug vom senkrechten Gleis "
    "(Bogen aus dem Bild auf Reihe 8) kommt. Auf der Karte keine Kurve mehr, der Zug fährt nur gerade."
)
_TUNNEL_ALTSTADT = (
    "Gleisnaht 11.12.2026: Das Gleis verschwindet am Westrand von Silicon Bay in einem "
    "Tunnelportal; unter der Altstadt fährt die Bahn im Tunnel, dort ist kein Gleis zu sehen."
)
GEPRUEFT: dict[str, str] = {
    "desertSprings.aussen:west:3": _NACH_WESTEN,
    "desertSprings.aussen:west:4": _NACH_WESTEN,
    "desertSprings.aussen:ost:3": _WEICHE_OST,
    "desertSprings.aussen:ost:4": _WEICHE_OST,
    **{f"wegDelacroixDesert.canyonpfad:ost:{y}": _NACH_DELACROIX for y in (4, 5, 6, 7)},
    # Ironwood nach Westen, Steinbruch nach Osten: die Hauptstrecke durch Ironwood und am Nordrand
    # der Grube entlang.
    "ironwood.aussen:west:50": _WELTRAND,
    "ironwood.aussen:west:51": _WELTRAND,
    "steinbruch.grube:ost:0": _WELTRAND,
    "steinbruch.grube:ost:1": _WELTRAND,
    "portDelacroix.aussen:sued:1": _WELTRAND,
    "portDelacroix.aussen:sued:2": _WELTRAND,
    "riverton.aussen:ost:1": _WELTRAND,
    "riverton.aussen:ost:2": _WELTRAND,
    "siliconBay.aussen:west:34": _TUNNEL_ALTSTADT,
    "siliconBay.aussen:west:35": _TUNNEL_ALTSTADT,
}


@dataclass(frozen=True)
class Befund:
    """Eine Gleisspur am Rand ohne Fortsetzung auf der Nachbarkarte."""

    karte: str
    seite: str
    stelle: int  # Reihe (Ost, West) oder Spalte (Nord, Süd) der Spur auf dieser Karte
    grund: str

    @property
    def schluessel(self) -> str:
        return f"{self.karte}:{self.seite}:{self.stelle}"

    def __str__(self) -> str:
        achse = "y" if self.seite in ("ost", "west") else "x"
        return f"gleisnaht   {self.karte} ({self.seite}) {achse} {self.stelle}: {self.grund}"


def gleisfelder(szene: dict, katalog: dict) -> tuple[set[Feld], set[Feld], set[Feld]]:
    """Kacheln aller Gleisstücke (Katalog ``art: "gleis"``, ohne Prellböcke), davon die der geraden
    waagrechten (höher als breit, wie ``cc4Gleis`` 16 × 32) und der geraden senkrechten Stücke
    (breiter als hoch, wie ``wc14GleisSenkrecht`` 32 × 16); Bögen (Name mit „bogen“) in keiner.

    Warum drei Mengen: Ein Bogen deckt sein ganzes Rechteck, die Schienen verlassen es aber nur auf
    zwei Reihen. Als Spur am Rand zählen deshalb nur gerade Stücke in Richtung des Randes; aufnehmen
    darf ein Bogen eine Spur der Nachbarkarte (Desert Springs: der kleine Bogen auf 56,26 reicht bis
    an den Ostrand). Ein waagrechtes Gleis am Nordrand (Steinbruch, Reihe 0) führt nicht nach Norden.
    """
    gesetzt, _ = platziere(szene, katalog)
    alle: set[Feld] = set()
    waagrecht: set[Feld] = set()
    senkrecht: set[Feld] = set()
    for stueck in gesetzt:
        name = stueck["name"]
        if katalog[name].get("art") != "gleis" or "Prellbock" in name:
            continue
        alle |= felder_von(stueck)
        if "bogen" in name.lower():
            continue
        if stueck["hoehe"] > stueck["breite"]:
            waagrecht |= felder_von(stueck)
        elif stueck["breite"] > stueck["hoehe"]:
            senkrecht |= felder_von(stueck)
    return alle, waagrecht, senkrecht


def randspuren(gleis: set[Feld], szene: dict, seite: str) -> set[int]:
    """Stellen, an denen eine Gleisspur den Rand ``seite`` erreicht.

    Beispiel: Felsbogen, Westrand: Gleis in Reihe 16 und 17 auf den Spalten 0 und 1 → {16, 17}.
    Eine Kachel nur in der Randspalte (Bogen, der den Rand streift) zählt nicht.
    """
    breite, hoehe = groesse(szene)
    if seite in ("ost", "west"):
        x, nach_innen = (0, 1) if seite == "west" else (breite - 1, breite - 2)
        return {y for y in range(hoehe) if (x, y) in gleis and (nach_innen, y) in gleis}
    y, nach_innen = (0, 1) if seite == "nord" else (hoehe - 1, hoehe - 2)
    return {x for x in range(breite) if (x, y) in gleis and (x, nach_innen) in gleis}


def befunde_der_karte(karte: str, aussen: dict, gleise: dict, naht_liste: list[Naht]) -> list[Befund]:
    """Befunde für alle Ränder einer Karte."""
    ergebnis = []
    for seite in ("ost", "west", "nord", "sued"):
        gerade = gleise[karte][1] if seite in ("ost", "west") else gleise[karte][2]
        spuren = randspuren(gerade, aussen[karte], seite)
        if not spuren:
            continue
        nachbarn = [n for n in naht_liste if n.von == karte and n.seite == seite]
        for stelle in sorted(spuren):
            grund = _fortsetzung(stelle, nachbarn, aussen, gleise)
            if grund:
                ergebnis.append(Befund(karte, seite, stelle, grund))
    return ergebnis


def _fortsetzung(stelle: int, nachbarn: list[Naht], aussen: dict, gleise: dict) -> str | None:
    """None, wenn eine Nachbarkarte die Spur aufnimmt; sonst der Grund in Worten."""
    if not nachbarn:
        return "keine Nachbarkarte an dieser Seite"
    gruende = []
    for naht in nachbarn:
        laengs = naht.seite in ("ost", "west")
        dort = stelle - (naht.versatz[1] if laengs else naht.versatz[0])
        laenge = groesse(aussen[naht.nach])[1 if laengs else 0]
        if not 0 <= dort < laenge:
            gruende.append(f"trifft neben {naht.nach} (dort {dort})")
        elif dort in randspuren(gleise[naht.nach][0], aussen[naht.nach], GEGENUEBER[naht.seite]):
            return None
        else:
            gruende.append(f"kein Gleis auf {naht.nach} an Stelle {dort}")
    return "; ".join(gruende)


def alle_befunde() -> list[Befund]:
    """Alle Befunde, ohne Filter nach GEPRUEFT."""
    aussen = aussenkarten(szenen())
    katalog = lade_moebel()
    gleise = {k: gleisfelder(s, katalog) for k, s in aussen.items()}
    naht_liste = naehte(aussen, uebergaenge())
    befunde = []
    for karte in sorted(aussen):
        befunde += befunde_der_karte(karte, aussen, gleise, naht_liste)
    return befunde


def befunde() -> list[Befund]:
    """Offene Befunde (ohne die geprüften)."""
    return [b for b in alle_befunde() if b.schluessel not in GEPRUEFT]


def main(argv: list[str]) -> int:
    """Befunde ausgeben; mit ``--alle`` auch die geprüften."""
    liste = alle_befunde()
    offen = [b for b in liste if b.schluessel not in GEPRUEFT]
    for b in liste if "--alle" in argv else offen:
        print(b)
    print(f"{len(offen)} offen, {len(liste) - len(offen)} geprüft")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
