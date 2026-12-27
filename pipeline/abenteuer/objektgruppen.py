"""Zusammengesetzte Objekte: Steht die Auflage auf der Platte, und liegt sie in der Tiefe richtig?

Warum (Wunsch des Autors, 3.12.2026): „Eventuell sollte man noch einmal aus mehreren Assets
zusammengesetzte Objekte (hier Spüle mit Unterschrank) generell prüfen, ob alles stimmig aussieht.
Z-Ebene und Kollision der Einzelassets noch einmal prüfen?“ Viele Dinge der Karten sind zwei Bilder
übereinander: Lampe auf der Kommode, Kasse auf der Theke, Vase auf dem Tisch, Spüle auf dem
Unterschrank. Gesetzt werden sie mit ``auf`` (kartenbau.platziere: mittig, Fuß bei drei Fünfteln der
Unterlage, Tiefe über ihr) oder frei mit ``feld`` und ``versatz`` übereinander.

Paare: jede Auflage ``auf`` einer Unterlage der Arten ``UNTERLAGEN`` (oder mit Katalogfeld
``platte``), dazu frei gesetzte Gegenstände der Arten ``AUFLAGEN``, deren deckende Fläche (deckrahmen)
zu mindestens ``UEBERDECKUNG`` in der deckenden Fläche einer solchen Unterlage liegt, mit dem Fuß über
deren Unterkante (ohne Bodenebene, ohne Drehung oder Spiegelung der Unterlage).

Befunde je Paar (Feld der Auflage, beide Katalognamen):

1. ``haengt``: Der Fuß der Auflage (Unterkante der deckenden Pixel) liegt mehr als ``SPIEL`` Pixel
   unter der Vorderkante der Platte, sie hängt über Türen und Schubladen hinunter; ``schwebt``: der
   Fuß liegt über der Hinterkante der Platte. Die Platte kommt aus dem Katalogfeld ``platte``, sonst
   aus ``katalog_korrekturen/platten.json`` (``[oben, unten]`` in Bildpixeln, von Claude am
   vergrößerten Bild abgelesen, Regel 7a; eine Messung nach Farben traf Holzmaserung statt Kante).
   Regale und Vitrinen (``INNEN``) zählen nicht: Dort steht die Auflage im Fach, vor der Rückwand.
2. ``vorn``: Eine Figur, die direkt vor der Unterlage steht (Fußkörper an ihrer Sperre, auf freien
   Zellen), wird wie in der App über die Unterlage gehoben (heldtiefe.py, ``ueber + KNAPP``), liegt
   aber unter der Auflage, deren Bild ihr Bild schneidet: Die Auflage deckt den Kopf der Figur.
   ``verdeckt``: Die Auflage hat eine kleinere Zeichentiefe als die Unterlage und liegt unter ihr.

3. ``rand``, ``flach``, ``gross`` (objektgruppen_rand.py, 27.12.2026): seitlich über die Tischreihe
   hinaus, flache Dinge über Hinter- oder Vorderkante, Deko höher als die halbe Figur.

Behoben wird allgemein (heldtiefe.auflagetiefe, Kartenbau) oder an der Stelle (``versatz``); was
stimmt, steht mit Grund in ``GEPRUEFT``. Aufruf: ``python -m pipeline.abenteuer.objektgruppen
[--alle]``. Dauertest mit Obergrenze, die nur sinkt (pipeline/tests/test_abenteuer_objektgruppen.py).
"""

import argparse
import json
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.deckrahmen import rahmen_von
from pipeline.abenteuer.engstelle import KOERPER_HALB, KOERPER_OBEN, KOERPER_UNTEN
from pipeline.abenteuer.heldtiefe import app_tiefe, heldbild, heldtiefe, schneiden, tiefenmoebel
from pipeline.abenteuer.kartenbau import platziere, raster
from pipeline.abenteuer.kollisionfein import ZP, sperrzellen, stueckzellen, zellen_im_rechteck
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.objektform import hat_form
from pipeline.abenteuer.objektgruppen_rand import randbefunde, reihe
from pipeline.abenteuer.objektgruppen_spuele import daneben, ohne_auf, zu_hoch

WURZEL = Path(__file__).resolve().parents[2]
SZENEN = WURZEL / "inhalte" / "abenteuer" / "szenen"
PLATTEN = WURZEL / "inhalte" / "abenteuer" / "katalog_korrekturen" / "platten.json"
# Arten, auf denen etwas stehen kann (Möbel mit Platte oder Sitzfläche).
UNTERLAGEN = {
    "tisch", "schreibtisch", "tresen", "theke", "schrank", "regal", "kommode", "vitrine",
    "buecherregal", "kuechenzeile", "stand", "fensterbank", "kiste", "bank", "bett", "karton", "fels",
}  # fmt: skip
# Arten, die frei gesetzt als Auflage zählen (ohne Art: alte Einträge, meist Kleinkram).
AUFLAGEN = {
    "deko", "geraet", "lampe", "pflanze", "fernseher", "pokal", "ware", "globus", "kerze", "spiel",
    "behaelter", "karton", "blume", "waage", "spuele", "herd", "schmuck", "koffer", "material", None,
}  # fmt: skip
# Unterlagen, in deren Fächern die Auflage steht (Fuß vor der Rückwand, nicht auf einer Platte).
INNEN = {"regal", "buecherregal", "vitrine"}
# Auflagen, die an der Unterlage hängen statt auf ihr zu stehen (Schild am Kiosk).
HAENGEND = {"schild"}
UEBERDECKUNG = 0.7  # Anteil der deckenden Fläche der Auflage in der Unterlage (frei gesetzt)
SPIEL = 1  # (bis 27.12.2026: 2) so viele Pixel Fuß unter der Vorderkante fallen nicht auf (Schatten, Rand)
ABTASTUNG = 2  # Schritt der Figurenstellen vor der Unterlage (Pixel)

# (Szenenanfang, Auflage, Unterlage, Befundart) → Grund. Nur mit Grund und nach Ansicht am Bild.
_KISTE = "Das Brett ist größer als der Kistendeckel und liegt als Spielplatte darüber"
GEPRUEFT: dict[tuple[str, str, str, str], str] = {
    ("cedar-creek-aussen", "ccSchachbrettKlein", "wc5Kiste", "flach"): _KISTE,
    ("weg-cedar-riverton-bahndamm", "ccSchachbrettKlein", "wc5Kiste", "flach"): _KISTE,
    ("weg-ghost-capital-leuchtturm", "ccSchachbrettKlein", "gc7LinsenKiste", "flach"): _KISTE,
    ("cedar-creek-archiv", "cc12Programmheft", "mf14SchreibtischLeer", "flach"): (
        "Stapel Hefte, der an der Hinterkante steht; der Fuß steht auf der Platte"
    ),
    ("maple-falls-dachboden", "mf12BrettDecke", "mf7Rundtisch", "flach"): (
        "Ein Tuch über dem Brett, es fällt hinten über die Tischkante"
    ),
}

Rechteck = tuple[float, float, float, float]


@dataclass
class Paar:
    """Eine Auflage und ihre Unterlage in einer Szene (gesetzte Stücke aus kartenbau.platziere)."""

    szene: str
    auflage: dict
    unterlage: dict
    feld: object
    frei: bool
    nummer: int  # Stelle der Auflage in ``objekte`` der Szene


@dataclass
class Befund:
    """Ein Befund an einem Paar."""

    szene: str
    art: str
    auflage: str
    unterlage: str
    feld: object
    text: str

    def zeile(self) -> str:
        wie = "frei" if self.feld is not None else "auf"
        return f"{self.szene}: {self.art} {self.auflage} {wie} {self.feld} auf {self.unterlage}: {self.text}"


def lade_platten() -> dict[str, tuple[int, int]]:
    """Die abgelesenen Platten ``{Name: (oben, unten)}`` (leer ohne Datei)."""
    if not PLATTEN.exists():
        return {}
    return {k: tuple(v) for k, v in json.loads(PLATTEN.read_text(encoding="utf-8")).items()}


def deckend(stueck: dict, katalog: dict, rahmen: dict) -> Rechteck:
    """Deckende Fläche eines gesetzten Stücks in Kartenpixeln (mit Maßstab)."""
    angabe = katalog[stueck["name"]]
    links, oben, rechts, unten = rahmen_von(stueck["name"], angabe, rahmen)
    sx, sy = stueck["breite"] / angabe["breite"], stueck["hoehe"] / angabe["hoehe"]
    x, y = stueck["x"], stueck["y"]
    return (x + links * sx, y + oben * sy, x + rechts * sx, y + unten * sy)


def ist_unterlage(angabe: dict) -> bool:
    """Kann etwas auf dem Eintrag stehen? Art in UNTERLAGEN oder Katalogfeld ``platte``."""
    return angabe.get("art") in UNTERLAGEN or bool(angabe.get("platte"))


def flaeche(r: Rechteck) -> float:
    """Fläche eines Rechtecks (0, wenn leer)."""
    return max(0.0, r[2] - r[0]) * max(0.0, r[3] - r[1])


def _schnitt(a: Rechteck, b: Rechteck) -> Rechteck:
    return (max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3]))


def _frei_darauf(a: dict, b: dict, katalog: dict, rahmen: dict) -> bool:
    """Liegt das frei gesetzte Stück ``a`` als Auflage auf ``b``?"""
    if b is a or b.get("an_wand") or hat_form(b) or not ist_unterlage(katalog[b["name"]]):
        return False
    ra, rb = deckend(a, katalog, rahmen), deckend(b, katalog, rahmen)
    if flaeche(rb) <= flaeche(ra) or ra[3] > rb[3] - SPIEL:
        return False
    return flaeche(_schnitt(ra, rb)) >= UEBERDECKUNG * flaeche(ra)


def paare_der_szene(name: str, szene: dict, katalog: dict, rahmen: dict) -> list[Paar]:
    """Alle Paare einer Szene: ``auf`` gesetzte und frei übereinander gestellte."""
    gesetzt, _ = platziere(szene, katalog)
    eintraege, nummern = {}, {}
    for nummer, eintrag in enumerate(szene.get("objekte", [])):
        kennung = eintrag.get("id", f"{eintrag['moebel']}@{nummer}")
        eintraege[kennung], nummern[kennung] = eintrag, nummer
    nach_id = {s["id"]: s for s in gesetzt}
    for stueck in gesetzt:
        stueck["an_wand"] = bool(eintraege.get(stueck["id"], {}).get("an_wand"))
    paare = []
    for stueck in gesetzt:
        eintrag = eintraege.get(stueck["id"], {})
        if "auf" in eintrag:
            basis = nach_id.get(eintrag["auf"])
            if basis and ist_unterlage(katalog[basis["name"]]):
                paare.append(Paar(name, stueck, basis, None, False, nummern[stueck["id"]]))
            continue
        angabe = katalog[stueck["name"]]
        # Flach am Boden (Ball, Kreidebild: ``begehbar``, Bodenebene) ist keine Auflage.
        flach = angabe.get("ebene") == "boden" or angabe.get("begehbar")
        if stueck["an_wand"] or angabe.get("art") not in AUFLAGEN or flach:
            continue
        for basis in gesetzt:
            if "auf" not in eintraege.get(basis["id"], {}) and _frei_darauf(stueck, basis, katalog, rahmen):
                paare.append(Paar(name, stueck, basis, eintrag.get("feld"), True, nummern[stueck["id"]]))
    return paare


def platte_in_welt(stueck: dict, angabe: dict, platten: dict) -> tuple[float, float] | None:
    """Hinter- und Vorderkante der Platte in Kartenpixeln, oder None (unbekannt)."""
    if angabe.get("platte"):
        oben, unten = angabe["platte"][1], angabe["platte"][3]
    elif stueck["name"] in platten:
        oben, unten = platten[stueck["name"]]
    else:
        return None
    sy = stueck["hoehe"] / angabe["hoehe"]
    return stueck["y"] + oben * sy, stueck["y"] + unten * sy


def fussbefunde(paar: Paar, katalog: dict, rahmen: dict, platten: dict) -> list[tuple[str, str]]:
    """Befund 1: Fuß der Auflage auf der Platte? Ausgabe [(Art, Text)]; ohne Platte ein Hinweis.

    Beispiel: Spüle mit Fuß auf y 60, Platte des Unterschranks 40 bis 52 → ("haengt", "8 px …").
    """
    angabe = katalog[paar.unterlage["name"]]
    if angabe.get("art") in INNEN or katalog[paar.auflage["name"]].get("art") in HAENGEND:
        return []
    platte = platte_in_welt(paar.unterlage, angabe, platten)
    if platte is None:
        return [("platte", "Platte der Unterlage unbekannt (platten.json ergänzen)")]
    fuss = deckend(paar.auflage, katalog, rahmen)[3]
    name = paar.auflage["name"]
    if fuss > platte[1] + SPIEL:
        return [("haengt", f"Fuß {fuss - platte[1]:.0f} px unter der Vorderkante der Platte")]
    if fuss >= platte[0] and zu_hoch(name, katalog[name], fuss, platte[1]):
        return zu_hoch(name, katalog[name], fuss, platte[1])
    if fuss < platte[0]:
        return [("schwebt", f"Fuß {platte[0] - fuss:.0f} px über der Hinterkante der Platte")]
    return []


def _frei(zellen: set, x: float, y: float) -> bool:
    """Ob der Fußkörper einer Figur mit Punkt (x, y) auf freien Zellen steht."""
    breite = 2 * KOERPER_HALB
    koerper = zellen_im_rechteck(
        int(x - KOERPER_HALB), int(y + KOERPER_OBEN), breite, KOERPER_UNTEN - KOERPER_OBEN
    )
    return not koerper & zellen


def tiefenbefunde(paar: Paar, katalog: dict, rahmen: dict, gesperrt: set) -> list[tuple[str, str]]:
    """Befund 2: Zeichentiefe der Auflage gegen Unterlage und Figuren davor (wie die App).

    Figurenstellen: je ``ABTASTUNG`` Pixel unter der Auflage die vorderste freie Stelle direkt an
    der Sperre der Unterlage. Beispiel: Tuch (Tiefe 201) auf dem Schachtisch (Tiefe 200), Figur davor
    mit Punkt 196 → Tiefe 200,01 < 201, Bilder schneiden sich → ("vorn", …).
    """
    auflage, unterlage = paar.auflage, paar.unterlage
    t_auf = app_tiefe(auflage, katalog[auflage["name"]])
    t_unter = app_tiefe(unterlage, katalog[unterlage["name"]])
    if t_auf < t_unter:
        return [("verdeckt", f"Tiefe {t_auf:.0f} unter der Unterlage ({t_unter:.0f})")]
    zellen = stueckzellen(unterlage)
    quellen = tiefenmoebel(unterlage, katalog[unterlage["name"]], zellen)
    if not quellen:
        return []
    bild = deckend(auflage, katalog, rahmen)
    x = bild[0] - KOERPER_HALB
    while x <= bild[2] + KOERPER_HALB:
        spalten = range(int((x - KOERPER_HALB) // ZP), int((x + KOERPER_HALB - 1) // ZP) + 1)
        unten = max(((sy + 1) * ZP for sx, sy in zellen if sx in spalten), default=None)
        if unten is not None:
            y = unten - KOERPER_OBEN
            tiefe, _ = heldtiefe(x, y, heldbild(x, y), quellen)
            sichtbar = (*heldbild(x, y)[:3], y + KOERPER_UNTEN)
            if _frei(gesperrt, x, y) and tiefe < t_auf and schneiden(sichtbar, bild):
                return [
                    (
                        "vorn",
                        f"Figur bei ({x:.0f}, {y:.0f}) Tiefe {tiefe:.2f} unter der Auflage ({t_auf:.0f})",
                    )
                ]
        x += ABTASTUNG
    return []


def rand_des_paars(
    paar: Paar, katalog: dict, rahmen: dict, platten: dict, tische: list[Rechteck]
) -> list[tuple[str, str]]:
    """Befund 3: Rand, flache Dinge und Größe (objektgruppen_rand.py), nicht für Fächer."""
    unterlage, name = katalog[paar.unterlage["name"]], paar.auflage["name"]
    if unterlage.get("art") in INNEN:
        return []
    kanten = reihe(deckend(paar.unterlage, katalog, rahmen), tische)
    platte = platte_in_welt(paar.unterlage, unterlage, platten)
    return randbefunde(name, katalog[name], deckend(paar.auflage, katalog, rahmen), kanten, platte)


def geprueft(b: Befund) -> bool:
    """Steht der Befund mit Grund in GEPRUEFT?"""
    return any(
        b.szene.startswith(s) and (a, u, art) == (b.auflage, b.unterlage, b.art) for s, a, u, art in GEPRUEFT
    )


def pruefe_szene(name: str, szene: dict, katalog: dict, rahmen: dict, platten: dict) -> list[Befund]:
    """Die Befunde einer Szene."""
    paare = paare_der_szene(name, szene, katalog, rahmen)
    if not paare:
        return []
    gesetzt, _ = platziere(szene, katalog)
    gesperrt = sperrzellen(raster(szene), gesetzt, szene)
    tische = [deckend(s, katalog, rahmen) for s in gesetzt if ist_unterlage(katalog[s["name"]])]
    befunde = []
    for paar in paare:
        roh = fussbefunde(paar, katalog, rahmen, platten) + tiefenbefunde(paar, katalog, rahmen, gesperrt)
        roh += rand_des_paars(paar, katalog, rahmen, platten, tische)
        roh += daneben(deckend(paar.auflage, katalog, rahmen), deckend(paar.unterlage, katalog, rahmen))
        if paar.frei:
            auflage = paar.auflage["name"]
            roh += ohne_auf(auflage, katalog[auflage], katalog[paar.unterlage["name"]])
        for art, text in roh:
            b = Befund(name, art, paar.auflage["name"], paar.unterlage["name"], paar.feld, text)
            if not geprueft(b):
                befunde.append(b)
    return befunde


def pruefe() -> list[Befund]:
    """Alle Befunde über alle Grundszenen (ohne Varianten und Archiv)."""
    katalog, rahmen, platten = lade_moebel(), lade_rahmen(), lade_platten()
    befunde: list[Befund] = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        befunde += pruefe_szene(pfad.stem, szene, katalog, rahmen, platten)
    return befunde


def zaehle(befunde: list[Befund]) -> dict[str, int]:
    """Befunde je Art, für den Dauertest."""
    zahlen: dict[str, int] = {}
    for b in befunde:
        zahlen[b.art] = zahlen.get(b.art, 0) + 1
    return zahlen


def main() -> int:
    """Befunde drucken (``--alle``: ohne Kürzung)."""
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("--alle", action="store_true", help="alle Befunde drucken")
    teile.add_argument("--beheben", action="store_true", help="Auflagen auf die Platte schieben")
    args = teile.parse_args()
    if args.beheben:
        from pipeline.abenteuer.objektgruppen_beheben import behebe

        print(f"{behebe()} Auflagen verschoben")
    befunde = pruefe()
    for b in befunde if args.alle else befunde[:60]:
        print(b.zeile())
    print(f"{len(befunde)} Befunde {zaehle(befunde)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
