"""Z-Prüfung der Karten: Bilder, die über dem Helden liegen, obwohl er darauf steht, und Bilder, die
unter ihm liegen, obwohl er dahinter steht (KARTENREGELN 10.95, Phase 2C).

Warum (Auftrag des Autors, 28.11.2026): „Z-Ebenen prüfen, z. B. lag eine Treppe über dem Helden.“
Die Saloontreppe in Ghost Town (gt27SaloonTreppe) sperrt mit Handlauf und Wange, ihre Tiefe war
deshalb die Bildunterkante; wer auf dem Lauf stand, stand im Bild über dieser Linie und wurde von der
Treppe zugedeckt. Die Prüfung sucht solche Stellen über alle Szenen, ohne Bilder (läuft in Actions).

Gerechnet wird wie die App (oberwelt/zeichentiefe.ts, heldtiefe.ts) auf Zellen von 4 Pixeln:

- **Stellen des Helden:** jede Lage des Fußkörpers (3 × 1 Zellen, 12 × 4 px, heldkoerper.ts), die vom
  Start aus erreichbar ist (``durchlass.gesperrte_zellen``, ``engstelle.stellplaetze``); der Fußpunkt
  ist der Punkt des Helden dazu (``engstelle.punkt_der_lage``) wie in heldtiefe.ts.
- **Tiefe des Bildes:** die Tiefe der Karte (an der Wand 0, flach 1, Ebene des Editors), sonst wie
  ``zeichentiefe``: Bodenebene 1, Sortierlinie des Katalogs, Regel der Maske, Bildunterkante.
- **Bildteile und Tiefe des Helden** (seit 28.11.2026 wie die App, heldtiefe.py als Kopie von
  teilbereiche.ts und heldtiefe.ts): Ein Bild mit ``teilbereiche`` zählt in Teilen mit eigener
  Tiefe; der Held hat die Tiefe, die ``heldtiefe`` der App aus allen Bildteilen der Szene rechnet
  (Fuß in einem ``boden_bereich`` hebt ihn über das Bild). Gleichheit: feste Fälle in
  app/src/abenteuer/oberwelt/heldtiefe.faelle.json, die pytest und Vitest beide rechnen.
- **Darauf, aber darüber** (Befund): Der Fußpunkt liegt im deckenden Rahmen (deckrahmen.json) eines
  Bildes, das man betritt (Treppe, Steg, Brücke, Matte, Teppich, Bühne, Rampe), und das Teil unter
  dem Fuß ist tiefer als der Held; oder der Fuß steht in einem ``boden_bereich`` und ein Teil, das
  sein Bild schneidet, ist tiefer als er (die App hebt ihn nur über Teile mit Sperrzellen).
- **Dahinter, aber darunter** (Befund): Ein aufrechtes Bild (kein Boden, keine Markierung) liegt mit
  Tiefe 0 oder 1 (an der Wand, flach, Bodenebene) unter dem Helden, und sein deckender Rahmen reicht
  in seinen Spalten mehr als eine Körperhöhe unter seinen Fuß: Er steht hinter dem Bild und wird
  darüber gezeichnet. Ausnahmen mit Grund in ``GEPRUEFT`` (Glasbrücke, Deck der Fähre) und flache
  Bilder mit ``aufsaetze`` (Spielfeld: die Körbe liegen als eigene Bilder darüber, aufsaetze.py).
- **Geländer darunter** (Befund, seit 2.12.2026, gelaendertiefe.py): Der Held steht auf einem Bild, das
  man betritt, und ein Geländer südlich seiner Füße liegt unter ihm (Brücke, Steg, Bühne).
- **Flach, aber darüber** (Befund, seit 9.12.2026, Befund des Autors: Bahnsteig Ironwood im Winter,
  die Figuren lagen unter den Schienen): Ein flaches Bild (Art in ``FLACHE_ARTEN``, etwa ein Gleis),
  das man nicht betritt, liegt über dem Helden, der in seinem deckenden Rahmen steht. Flaches liegt
  am Boden und gehört unter jede Figur (``ebene: "boden"`` im Katalog); flachtiefe.py.
- **Aufsatz fehlt** (Befund, seit 2.12.2026): Ein flaches Bild nennt Aufsätze, die Szene setzt einen
  davon nicht genau auf seine Stelle (aufsaetze.py).

Aufruf: ``python -m pipeline.abenteuer.konturkollision_tiefe [--ort KENNUNG] [--widersprueche] [SZENE …]``
druckt je Szene und Bild die Zahl der Stellen (Rückgabe 1 bei Befund). Dauertest „0 Befunde“ in
pipeline/tests/test_abenteuer_konturkollision.py.
"""

import argparse
import json
import re
import sys
from dataclasses import dataclass

from pipeline.abenteuer.aufsaetze import aufsaetze, fehlende
from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.deckrahmen import rahmen_von
from pipeline.abenteuer.durchlass import erreichbare_stellen, gesperrte_zellen
from pipeline.abenteuer.engstelle import (
    HELD,
    KOERPER_HALB,
    KOERPER_MITTE,
    KOERPER_UNTEN,
    an_sperre_darueber,
    stellplaetze,
)
from pipeline.abenteuer.flachtiefe import flach_falsch, ist_flach
from pipeline.abenteuer.fusspunkte import Stellen
from pipeline.abenteuer.gelaendertiefe import gelaender_befund
from pipeline.abenteuer.heldtiefe import (
    BILD_HALB,
    BILD_OBEN,
    BILD_UNTEN,
    Tiefenmoebel,
    app_tiefe,  # noqa: F401 (für die Tests: Tiefe des Bildes wie die App)
    bildteile,
    bodenbereiche,
    heldbild,
    heldtiefe,
    in_welt,
    schneiden,
    tiefenmoebel,
    widersprueche,
)
from pipeline.abenteuer.heldtiefe import steht_dahinter_zellen as steht_dahinter  # noqa: F401 (für die Tests)
from pipeline.abenteuer.kartenbau import INHALTE, platziere
from pipeline.abenteuer.kollisionfein import K, Z
from pipeline.abenteuer.konturkollision_tiefe_geprueft import GEPRUEFT
from pipeline.abenteuer.moebelliste import lade_moebel

Zelle = tuple[int, int]
INF = float("inf")
# Arten und Namensteile, die man betritt (Bodenebene richtig, Tiefe über dem Fuß falsch).
BETRETBAR_ARTEN = {"treppe", "steg", "bruecke", "boden", "teppich", "fussmatte", "matte", "buehne"}
BETRETBAR_NAMEN = ("treppe", "stufen", "steg", "bruecke", "rampe", "podest")
# Diese Namen gehören zu keinem Boden (Geländer an der Treppe, Poller am Steg, Treppenhaus).
KEIN_BODEN = ("loch", "gelaender", "schacht", "haus", "turm", "poller", "laterne", "lampe", "pfahl", "kiste")
# Aufrechte Arten: liegen sie unter dem Helden, der dahinter steht, ist die Reihenfolge falsch.
# Nicht dabei: Deko ohne Art (Pfützen, Spuren, nasse Dielen), Boden, Markierung, Wandbilder.
AUFRECHTE_ARTEN = {
    "haus",
    "gebaeude",
    "kiosk",
    "turm",
    "zaun",
    "baum",
    "laterne",
    "lampe",
    "stehlampe",
    "mast",
    "schrank",
    "regal",
    "buecherregal",
    "vitrine",
    "tisch",
    "stuhl",
    "bank",
    "sessel",
    "sofa",
    "kiste",
    "fahrzeug",
    "schild",
    "saeule",
    "stuetze",
    "fahne",
    "automat",
    "geraet",
    "kamin",
    "garderobe",
    "sport",
    "denkmal",
    "brunnen",
    "fels",
    "stand",
    "theke",
    "tresen",
    "trennwand",
    "spind",
    "kuehlschrank",
    "herd",
    "ofen",
    "boot",
    "tor",
    "windrad",
    "zelt",
    "strassenmoebel",
}


@dataclass(frozen=True)
class Zbefund:
    """Ein Bild in einer Szene mit Stellen, an denen die Zeichenreihenfolge falsch ist."""

    szene: str
    name: str
    art: str  # „darauf“, „dahinter“, „gelaender“ (unter ihm), „deckt“ (zu viel), „aufsatz“ (fehlt)
    stellen: int
    beispiel: tuple[int, int]

    def text(self) -> str:
        """Eine Zeile für den Bericht."""
        was = {
            "darauf": "liegt über dem Helden, der darauf steht",
            "dahinter": "liegt unter dem Helden, der dahinter steht",
            "gelaender": "hat ein Geländer vor dem Helden auf dem Deck, das unter ihm liegt",
            "deckt": "hat ein Geländer vor dem Helden auf dem Deck, das mehr als seine Füße deckt",
            "flach": "liegt flach am Boden und doch über dem Helden in seinem Rahmen",
        }.get(self.art, "ohne seinen Aufsatz an der Stelle (Katalog aufsaetze, aufsaetze.py)")
        return f"{self.szene}: {self.name} {was} ({self.stellen} Stellen, etwa bei {self.beispiel})"


def betretbar(name: str, angabe: dict) -> bool:
    """Ob man das Bild betritt. Beispiel: gt27SaloonTreppe (Art treppe) → True; Treppengeländer → False."""
    klein = name.lower()
    if any(t in klein for t in KEIN_BODEN) or angabe.get("art") in {"gebaeude", "haus", "kiosk"}:
        return False
    return angabe.get("art") in BETRETBAR_ARTEN or any(t in klein for t in BETRETBAR_NAMEN)


def _rahmen_in_welt(stueck: dict, angabe: dict, rahmen: dict) -> tuple[float, float, float, float]:
    """Deckender Rahmen des Bildes in Kartenpixeln (Maßstab und Zuschnitt grob, gedreht ganz)."""
    if stueck.get("drehung", 0) % 360 or stueck.get("zuschnitt"):
        return stueck["x"], stueck["y"], stueck["x"] + stueck["breite"], stueck["y"] + stueck["hoehe"]
    m = float(stueck.get("massstab", 1))
    x0, y0, x1, y1 = rahmen_von(stueck["name"], angabe, rahmen)
    return stueck["x"] + x0 * m, stueck["y"] + y0 * m, stueck["x"] + x1 * m, stueck["y"] + y1 * m


class Heldtiefen:
    """Zeichentiefe des Helden an jeder Stelle einer Szene wie die App (heldtiefe.py, heldtiefe.ts):
    alle Bildteile mit Sperre, nach Kacheln vorsortiert, Ergebnis je Fußpunkt zwischengespeichert."""

    def __init__(self, gesetzt: list[dict], moebel: dict):
        self.fach: dict[tuple[int, int], list[Tiefenmoebel]] = {}
        self.merk: dict[tuple[float, float], float] = {}
        for stueck in gesetzt:
            for m in tiefenmoebel(stueck, moebel.get(stueck["name"], {})):
                self._lege(m)

    def _lege(self, m: Tiefenmoebel) -> None:
        """Legt das Möbel in jede Kachel, aus der ein Fuß sein Bild (oder einen Bodenbereich) trifft."""
        x0, y0, x1, y1 = m.bild
        for r in m.boden:
            x0, y0, x1, y1 = min(x0, r[0]), min(y0, r[1]), max(x1, r[2]), max(y1, r[3])
        for ky in range(int((y0 - BILD_UNTEN) // K), int((y1 + BILD_OBEN) // K) + 1):
            for kx in range(int((x0 - BILD_HALB) // K), int((x1 + BILD_HALB) // K) + 1):
                self.fach.setdefault((kx, ky), []).append(m)

    def tiefe(self, x: float, y: float) -> float:
        """Die Tiefe des Helden mit dem Fuß auf (x, y)."""
        if (x, y) not in self.merk:
            nahe = self.fach.get((int(x // K), int(y // K)), [])
            self.merk[(x, y)] = heldtiefe(x, y, heldbild(x, y), nahe)[0]
        return self.merk[(x, y)]


def _innen(stellen: list, r: tuple) -> list:
    """Die Fußpunkte im Rechteck (x0, y0, x1, y1)."""
    if isinstance(stellen, Stellen):
        return stellen.innen(r)
    return [(x, y) for x, y in stellen if r[0] <= x < r[2] and r[1] <= y < r[3]]


def _schnitt(a: tuple, b: tuple) -> tuple:
    """Schnitt zweier Rechtecke (kann leer sein)."""
    return (max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3]))


def _darauf(r: tuple, x: float, y: float, unterkante: float) -> bool:
    """Steht der Held mit Punkt und Fuß (Mitte des Fußkörpers, ``KOERPER_MITTE`` unter dem Punkt) auf
    dem Teil, der Fuß über der Unterkante des deckenden Rahmens? Seit dem Fußkörper (30.11.2026) kommt
    er von unten bis 4 px an eine Sperre heran; sein Punkt liegt dann schon im Bild eines Stegs am Ufer,
    sein Fuß noch im Gras davor (Park Maple Falls, mf14StegMorsch)."""
    return r[0] <= x < r[2] and r[1] <= y < r[3] and y + KOERPER_MITTE < min(r[3], unterkante)


def darauf_falsch(
    stueck: dict, angabe: dict, innen: list, held: Heldtiefen, betreten: bool, unterkante: float = INF
) -> list:
    """Stellen, an denen der Held auf dem Bild steht und ein Teil davon über ihm liegt: Bild, das
    man betritt (Teil unter dem Fuß tiefer als der Held), oder Fuß in einem ``boden_bereich`` (ein
    Teil, das sein Bild schneidet, tiefer als der Held; die App hebt ihn nur über Teile mit Sperre)."""
    alle = bildteile(stueck, angabe)
    # Teilbereiche mit eigener Linie sind aufrechte Teile (Geländer, Kante): wer darin steht, steht dahinter.
    boden_teile = [(in_welt(stueck, t), t.tiefe) for t in alle if not t.linie]
    boden = bodenbereiche(stueck, angabe)
    falsch = []
    for x, y in innen:
        h = held.tiefe(x, y)
        if any(r[0] <= x < r[2] and r[1] <= y < r[3] for r in boden):
            if any(t > h and schneiden(r, heldbild(x, y)) for r, t in boden_teile):
                falsch.append((x, y))
        elif betreten and not boden and any(t > h for r, t in boden_teile if _darauf(r, x, y, unterkante)):
            # Mit ``boden_bereiche`` (Bauteile, 10.95) steht man nur dort auf dem Bild; dahinter (etwa
            # hinter der Festbühne in Summit City, 28.11.2026) liegt man zu Recht darunter.
            falsch.append((x, y))
    return falsch


def dahinter_falsch(stueck: dict, angabe: dict, rahmen: tuple, stellen: list) -> list:
    """Stellen hinter einem aufrechten Bildteil mit Tiefe 0 oder 1 (an der Wand, flach, Bodenebene):
    der deckende Rahmen des Teils reicht mehr als eine Körperhöhe unter den Fuß. Teilbereiche mit
    ``ebene: boden`` betritt man (Veranda, Stufen) und zählen nicht."""
    falsch = []
    for teil in bildteile(stueck, angabe):
        if teil.tiefe > 1 or teil.boden:
            continue
        x0, y0, x1, y1 = _schnitt(in_welt(stueck, teil), rahmen)
        if x1 <= x0 or y1 <= y0:
            continue
        innen = _innen(stellen, (x0, y0, x1, y1))
        falsch += [(x, y) for x, y in innen if y1 > y + KOERPER_UNTEN + K // 2 and y > y0 + KOERPER_HALB]
    return falsch


def pruefe_stueck(
    stueck: dict,
    angabe: dict,
    stellen: list,
    rahmen: dict,
    held: Heldtiefen,
    vorn: bool = False,
    geprueft: bool = False,
    an_sperre: frozenset = frozenset(),
) -> tuple[str, list] | None:
    """(Art, Stellen) des Befunds für ein gesetztes Bild oder None. Mit ``vorn`` (Szene: Überführung,
    Eisenbahnbrücke über dem Pfad) liegt ein Bild, das man sonst betritt, gewollt über dem Helden."""
    deck = _rahmen_in_welt(stueck, angabe, rahmen)
    innen = _innen(stellen, deck)
    if not innen:
        return None
    betreten = betretbar(stueck["name"], angabe)
    if ist_flach(stueck, angabe) and not betreten and not geprueft and not vorn:
        falsch = flach_falsch(stueck, angabe, innen, held.tiefe)
        return ("flach", falsch) if falsch else None
    if not vorn:
        falsch = darauf_falsch(stueck, angabe, innen, held, betreten, deck[3])
        if falsch:
            return ("darauf", falsch)
        befund = gelaender_befund(stueck, angabe, innen, held.tiefe) if betreten else None
        if befund:
            return befund  # gelaendertiefe.py: Geländer darunter oder deckt mehr als die Füße
    if betreten or angabe.get("art") not in AUFRECHTE_ARTEN or geprueft:
        return None
    # Wer mit dem Fuß an einer Sperre direkt darüber steht (an der Wand, unter der Bank), steht davor.
    falsch = dahinter_falsch(stueck, angabe, deck, [p for p in innen if p not in an_sperre])
    return ("dahinter", falsch) if falsch else None


def pruefe_szene(name: str, szene: dict, moebel: dict, rahmen: dict) -> list[Zbefund]:
    """Alle Befunde einer Szene (je Bild einer)."""
    gesetzt, _ = platziere(szene, moebel)
    stellen = Stellen(erreichbare_stellen(szene, moebel))
    held = Heldtiefen(gesetzt, moebel)
    an_sperre = an_sperre_darueber(gesperrte_zellen(szene, moebel)[0], stellen)
    vorn = {e.get("id", f"{e['moebel']}@{n}") for n, e in enumerate(szene["objekte"]) if e.get("vorn")}
    befunde = []
    for stueck in gesetzt:
        angabe = moebel.get(stueck["name"], {})
        if "auf" in stueck or not angabe:
            continue
        geprueft = stueck["name"] in GEPRUEFT or f"{name}:{stueck['name']}" in GEPRUEFT
        geprueft = geprueft or bool(aufsaetze(angabe))  # aufrechte Teile liegen darüber
        treffer = pruefe_stueck(
            stueck, angabe, stellen, rahmen, held, stueck["id"] in vorn, geprueft, an_sperre
        )
        if treffer:
            art, falsch = treffer
            x, y = min(falsch, key=lambda p: (p[1], p[0]))
            befunde.append(Zbefund(name, stueck["name"], art, len(falsch), (int(x // K), int(y // K))))
    return befunde + [Zbefund(name, f"{b} ({a})", "aufsatz", 1, f) for b, a, f in fehlende(gesetzt, moebel)]


def szenen(orte: list[str], namen: list[str]) -> list:
    """Die Szenendateien: genannte, sonst die der Orte (Kennung wie „ghostTown“), sonst alle."""
    alle = sorted((INHALTE / "szenen").glob("*.json"))
    if namen:
        return [p for p in alle if p.stem in namen]
    if orte:
        muster = [re.sub(r"([A-Z])", r"-\1", o).lower() + "-" for o in orte]
        return [p for p in alle if any(p.stem.startswith(m) for m in muster)]
    return alle


def pruefe(orte: list[str] | None = None, namen: list[str] | None = None) -> list[Zbefund]:
    """Befunde aller (oder der gewählten) Szenen."""
    moebel, rahmen = lade_moebel(), lade_rahmen()
    befunde: list[Zbefund] = []
    for pfad in szenen(orte or [], namen or []):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if "objekte" in szene and "raster" in szene:
            befunde += pruefe_szene(pfad.stem, szene, moebel, rahmen)
    return befunde


def widersprueche_der_szenen(orte: list[str], namen: list[str]) -> dict[str, int]:
    """Zahl der Widersprüche der Heldtiefe je Szene wie der App-Dauertest (heldtiefe.karten.test.ts,
    Obergrenzen in heldtiefe.obergrenzen.json); nur Szenen mit Widersprüchen."""
    moebel, zahl = lade_moebel(), {}
    for pfad in szenen(orte, namen):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if "objekte" not in szene or "raster" not in szene:
            continue
        gesetzt, _ = platziere(szene, moebel)
        gesperrt, (kb, kh) = gesperrte_zellen(szene, moebel)
        frei = stellplaetze(gesperrt, kb * Z, kh * Z, HELD)
        teile = [m for s in gesetzt for m in tiefenmoebel(s, moebel.get(s["name"], {}))]
        funde = widersprueche(teile, frei, kb * Z, kh * Z)
        if funde:
            zahl[pfad.stem] = len(funde)
    return zahl


def main(argv: list[str] | None = None) -> int:
    """Befehlszeile; Aufruf und Zweck im Dateikopf."""
    teil = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teil.add_argument("--ort", action="append", default=[], help="nur Szenen dieser Orte (Kennung)")
    teil.add_argument("szenen", nargs="*", help="Szenen (Dateiname ohne Endung)")
    teil.add_argument("--widersprueche", action="store_true", help="Widersprüche je Szene wie die App zählen")
    args = teil.parse_args(argv)
    if args.widersprueche:
        for name, zahl in widersprueche_der_szenen(args.ort, args.szenen).items():
            print(f"{name}: {zahl} Widersprüche")
        return 0
    befunde = pruefe(args.ort, args.szenen)
    for b in befunde:
        print(b.text())
    print(f"{len(befunde)} Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
