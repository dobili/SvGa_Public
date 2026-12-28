"""Natur der Außenkarten: Passen Bäume, Büsche und Boden zur Landschaft? (Befund des Autors, 2.12.2026)

Warum: Der Autor sah im ganzen Spiel nur Laubbäume, auch dort, wo Nadelwald hingehört (Zedernpfad,
Zedernwald, Pinewood Camp, Berge), und unter jedem gekauften Baum einen grünen Graskreis, der zum
Baumbild gehört: Auf der braunen Nadelstreu im Pinewood Camp sieht man ihn als Fleck. Diese Prüfung
legt je Außenkarte die Landschaft fest und vergleicht Bäume, Pflanzen und Boden damit.

Regeln (nur Außenkarten):
- ``graskreis``: Ein Teil mit Grasfuß (Katalog ``untergrund`` gras oder ``graskreis`` true) steht
  mehrheitlich auf anderem Boden. Anders als in untergrund.py zählt Nadelstreu nicht als Gras.
- ``nadelanteil``: In Nadelwald und Gebirge sind mindestens ``REGELN[…][0]`` der Bäume Nadelbäume.
- ``klima``: Pflanzen, die nicht in die Landschaft gehören (Kaktus im Wald, Sumpfzypresse außerhalb
  des Bayou, Palme im Norden), Liste ``REGELN[…][1]``.
- ``kegel``: gekaufte Kegelbäume (runde Kegel ohne Zweigspitzen, ``KEGEL``) in Nadelwald, Gebirge
  und am Waldrand; sie wirken wie Büsche, Ersatz sind die Gemini-Nadelbäume (``natur.json``, Einträge
  mit ``flora``).
- ``imwasser``: Der Stamm eines Baums steht auf einem Wasserfeld (Kartenblick 27.12.2026, zwei Fichten
  im Bach des Zedernwalds); Sumpfbäume dürfen das.
Art einer Pflanze: Katalogfeld ``flora`` (nadelbaum, laubbaum, sumpfbaum, palme, kaktus, totholz),
sonst aus dem Namen (``art_von``). Landschaft: ``LANDSCHAFT`` je Karte, sonst je Ort.
Aufruf: ``python -m pipeline.abenteuer.natur [--alle] [--bericht ORDNER] [--messen PRIVAT]``;
``--bericht`` schreibt den Bestand je Karte (bestand.md), ``--messen`` setzt ``graskreis`` im Katalog
aus dem Bild (grüner Fuß in den unteren ``FUSSREIHEN`` Reihen). Dauertest mit Obergrenze in
``pipeline/tests/test_abenteuer_querschnitt.py`` (darf nur sinken). Ausnahmen mit Grund in ``AUSNAHMEN``.
"""

import argparse
import colorsys
import json
import re
import sys
from collections import Counter
from pathlib import Path

from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.deckrahmen import rahmen_von
from pipeline.abenteuer.kartenbau import platziere, raster
from pipeline.abenteuer.moebelliste import ORDNER, lade_moebel
from pipeline.abenteuer.untergrund import KLASSE, boden_an, fusskacheln, ohne_fuss

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
# Boden → Klasse wie untergrund.py, aber Nadelstreu ist eigener Waldboden (der Graskreis fällt auf).
BODENKLASSE = KLASSE | {"nadelstreu": "nadel", "sandSee": "erde", "dielen": "holz"}
# Landschaft je Ort (Weltbeschreibung, Ortsblätter) und abweichend je Karte.
LANDSCHAFT_ORT = {
    "mapleFalls": "kleinstadt", "cedarCreek": "kleinstadt", "wegMapleCedar": "land",
    "wegCedarRiverton": "land", "riverton": "stadt", "wegRivertonIronwood": "land", "lockport": "land",
    "ironwood": "stadt", "steinbruch": "land", "sternwarte": "wueste", "goldmine": "wueste",
    "erinnerungLondon": "stadt", "wegIronwoodSilicon": "kueste", "siliconBay": "kueste",
    "pelikaninsel": "kueste", "wegSiliconDelacroix": "sueden", "portDelacroix": "sueden",
    "wegDelacroixDesert": "wueste", "desertSprings": "wueste", "wegDesertSummit": "wueste",
    "hochebene": "wueste", "summitCity": "gebirge", "wegSummitCrossroads": "land", "crossroads": "land",
    "jahrmarkt": "land", "wegCrossroadsPinewood": "nadelwald", "pinewoodCamp": "nadelwald",
    "wegPinewoodGhost": "wueste", "ghostTown": "wueste", "erinnerungSiedlung": "wueste",
    "wegGhostCapital": "land", "capitalArena": "stadt", "bayou": "bayou", "kuerbishof": "land",
}  # fmt: skip
LANDSCHAFT = {
    "wegMapleCedar.zedernpfad": "nadelwald",  # „dichter Zedernwald über den Hügel“
    "wegCedarRiverton.zedernwald": "nadelwald",  # „rote Zedern dicht, Birken am Waldrand“
    "wegDesertSummit.bergstrasse": "gebirge",  # oben Bergwald, unten das Ende der Wüste
    "wegSummitCrossroads.geysirbecken": "nadelwald",  # „dichter Kiefernwald“
    "wegPinewoodGhost.canyonrand": "waldrand",  # „aus dem Kiefernwald“ an den Canyon
}
# Weg 5 (Deich, Fähre) liegt im Delta vor Port Delacroix: Sumpfzypressen wie im Bayou passen dort.
# Landschaft → (mindestens Anteil Nadelbäume unter den Bäumen, verbotene Pflanzenarten).
REGELN: dict[str, tuple[float, set[str]]] = {
    "nadelwald": (0.75, {"kaktus", "palme", "sumpfbaum"}),
    "gebirge": (0.6, {"palme", "sumpfbaum"}),
    "waldrand": (0.5, {"palme", "sumpfbaum"}),
    "wueste": (0.0, {"sumpfbaum"}),
    "bayou": (0.0, {"kaktus"}),
    "sueden": (0.0, {"kaktus"}),
    "kueste": (0.0, {"kaktus", "sumpfbaum"}),
    "stadt": (0.0, {"kaktus", "sumpfbaum", "palme"}),
    "kleinstadt": (0.0, {"kaktus", "sumpfbaum", "palme"}),
    "land": (0.0, {"kaktus", "sumpfbaum", "palme"}),
}
NAMENSARTEN = [
    ("totholz", re.compile(r"tot|stumpf|kahl|wurzel", re.I)),
    ("sumpfbaum", re.compile(r"^sd6Zypresse", re.I)),  # Sumpfzypresse mit Moos (Bayou)
    ("kaktus", re.compile(r"kaktus|saguaro|agave|yucca", re.I)),
    ("palme", re.compile(r"palme", re.I)),
    ("nadelbaum", re.compile(r"nadel|kiefer|tanne|fichte|zeder|zypresse|pinie|kegelbaum|mammut", re.I)),
]
# Gekaufte Kegelbäume: runde Kegel ohne Zweigspitzen (Bögen Camping Tree_182, 206, 230, City Tree_5).
KEGEL = re.compile(r"Camping_16x16_Tree_(182|206|230)|City_Props_16x16_Tree_5\.", re.I)
# (Szenenanfang, Möbel) → Grund.
AUSNAHMEN: dict[tuple[str, str], str] = {}
WASSER, STAMMHOEHE = "~", 5  # Rasterzeichen; so viele Pixel über der Bildunterkante steht der Stamm
FUSSREIHEN, GRUEN_ANTEIL, GRUEN_BREIT = 3, 0.5, 0.45
GRUEN_VON, GRUEN_BIS, HELL_AB, SATT_AB, DECKEND_AB = 65, 170, 0.22, 0.15, 40
PFLANZENARTEN = {"baum", "busch", "pflanze", "blume", "hecke", "stein", "fels"}


def art_von(name: str, eintrag: dict) -> str | None:
    """Pflanzenart eines Katalogeintrags oder None (kein Gewächs).

    Beispiel: ``pw7Tanne`` (art baum) → nadelbaum; ``wg4LaubbaumC`` → laubbaum; ``dd6KaktusKlein``
    (art pflanze) → kaktus; ``wc5Stumpf`` → totholz; ``wg4Farn`` (busch) → busch.
    """
    if eintrag.get("flora"):
        return eintrag["flora"]
    if eintrag.get("art") not in PFLANZENARTEN:
        return None
    for art, muster in NAMENSARTEN:
        if muster.search(name):
            return art
    return "laubbaum" if eintrag.get("art") == "baum" else eintrag.get("art")


def landschaft(karte: str) -> str:
    """Landschaft einer Karte. Beispiel: ``pinewoodCamp.aussen`` → nadelwald."""
    return LANDSCHAFT.get(karte) or LANDSCHAFT_ORT.get(karte.split(".")[0], "land")


def grasfuss(eintrag: dict) -> bool:
    """Ob das Bild einen Grasfuß hat (Graskreis oder Grasfleck)."""
    return eintrag.get("untergrund") == "gras" or bool(eintrag.get("graskreis"))


def fussboden(szene: dict, zeilen: list[str], stueck: dict, angabe: dict, rahmen: dict) -> str | None:
    """Häufigste Bodenklasse unter der unteren Kante eines gesetzten Teils, oder None."""
    felder = [
        (x, y)
        for x, y in fusskacheln(stueck, angabe, rahmen_von(stueck["name"], angabe, rahmen))
        if 0 <= y < len(zeilen) and 0 <= x < len(zeilen[0])
    ]
    klassen = Counter(BODENKLASSE.get(boden_an(szene, zeilen, x, y) or "", "anders") for x, y in felder)
    if not felder:
        return None
    if klassen["gras"] * 2 > len(felder):
        return "gras"
    return klassen.most_common(1)[0][0]


def im_wasser(zeilen: list[str], stueck: dict) -> bool:
    """Ob die Mitte des Stamms auf Wasser steht. Beispiel: Fichte [38, 0] im Zedernwald (alt) → True."""
    x = int(stueck["x"] + stueck["breite"] / 2) // 16
    y = int(stueck["y"] + stueck["hoehe"] - STAMMHOEHE) // 16
    return 0 <= y < len(zeilen) and 0 <= x < len(zeilen[y]) and zeilen[y][x] == WASSER


def gewaechse(szene: dict, katalog: dict, rahmen: dict) -> list[dict]:
    """Alle Gewächse der Szene: Name, Pflanzenart, Feld, Grasfuß, Boden unter dem Fuß."""
    zeilen = raster(szene)
    gesetzt, _ = platziere(szene, katalog)
    ohne = {o.get("id", f"{o['moebel']}@{i}") for i, o in enumerate(szene.get("objekte", [])) if ohne_fuss(o)}
    liste = []
    for s in gesetzt:
        angabe = katalog[s["name"]]
        if (art := art_von(s["name"], angabe)) is None:
            continue
        boden = None if s["id"] in ohne else fussboden(szene, zeilen, s, angabe, rahmen)
        feld = (int(s["x"]) // 16, int(s["y"] + s["hoehe"] - 1) // 16)
        liste.append({"name": s["name"], "art": art, "feld": feld, "gras": grasfuss(angabe), "boden": boden,
                      "wasser": im_wasser(zeilen, s),
                      "kegel": bool(KEGEL.search(angabe.get("quelle", "")))})  # fmt: skip
    return liste


def pruefe_szene(name: str, szene: dict, katalog: dict, rahmen: dict) -> list[str]:
    """Befunde einer Außenkarte (graskreis, klima, imwasser, kegel, nadelanteil)."""
    if szene.get("art") != "aussen":
        return []
    land = landschaft(szene["karte"])
    mindestens, verboten = REGELN[land]
    befunde, liste = [], gewaechse(szene, katalog, rahmen)
    for g in liste:
        if any(name.startswith(a) and g["name"] == m for a, m in AUSNAHMEN):
            continue
        if g["gras"] and g["boden"] not in (None, "gras"):
            befunde.append(f"graskreis: {g['name']} steht mit Graskreis auf {g['boden']} bei {g['feld']}")
        if g["art"] in verboten:
            befunde.append(f"klima: {g['name']} ({g['art']}) gehört nicht in {land} bei {g['feld']}")
        if g["wasser"] and g["art"] in ("nadelbaum", "laubbaum"):
            befunde.append(f"imwasser: {g['name']} steht mit dem Stamm im Wasser bei {g['feld']}")
        if g["kegel"] and mindestens > 0:
            befunde.append(
                f"kegel: {g['name']} ist ein gekaufter Kegelbaum (wirkt wie ein Busch) bei {g['feld']}"
            )
    baeume = [g for g in liste if g["art"] in ("nadelbaum", "laubbaum")]
    nadel = sum(g["art"] == "nadelbaum" for g in baeume)
    if baeume and nadel < mindestens * len(baeume):
        befunde.append(f"nadelanteil: {nadel} von {len(baeume)} Bäumen Nadelbäume in {land} "
                       f"(mindestens {mindestens:.0%})")  # fmt: skip
    return befunde


def lade_szenen() -> dict[str, dict]:
    """Alle Szenen nach Dateiname."""
    return {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted(SZENEN.glob("*.json"))}


def pruefe() -> list[str]:
    """Alle Befunde, je Zeile „Szene: Befund“."""
    katalog, rahmen, befunde = lade_moebel(), lade_rahmen(), []
    for name, szene in lade_szenen().items():
        befunde += [f"{name}: {b}" for b in pruefe_szene(name, szene, katalog, rahmen)]
    return befunde


def bodenzahlen(szene: dict) -> Counter:
    """Kacheln je Boden der Karte (wie im Kartenbild)."""
    zeilen = raster(szene)
    return Counter(
        boden_an(szene, zeilen, x, y) or "-" for y in range(len(zeilen)) for x in range(len(zeilen[0]))
    )


def bestand(ordner: Path) -> Path:
    """Bestand je Außenkarte als Markdown: Landschaft, Böden, Gewächse mit Art, Fuß und Boden."""
    katalog, rahmen, zeilen = lade_moebel(), lade_rahmen(), ["# Natur der Außenkarten (natur.py)", ""]
    for name, szene in lade_szenen().items():
        if szene.get("art") != "aussen":
            continue
        boeden = ", ".join(f"{b} {n}" for b, n in bodenzahlen(szene).most_common())
        zeilen += [f"## {name} ({szene['karte']}, {landschaft(szene['karte'])})", "", f"Böden: {boeden}", ""]
        zaehler = Counter(
            (g["name"], g["art"], g["gras"], g["boden"]) for g in gewaechse(szene, katalog, rahmen)
        )
        zeilen += ["| Teil | Art | Grasfuß | Boden | Anzahl |", "| --- | --- | --- | --- | --- |"]
        zeilen += [
            f"| {n} | {a} | {'ja' if gr else ''} | {b} | {z} |" for (n, a, gr, b), z in zaehler.most_common()
        ]
        zeilen += [""] + [f"- {b}" for b in pruefe_szene(name, szene, katalog, rahmen)] + [""]
    ordner.mkdir(parents=True, exist_ok=True)
    (ordner / "bestand.md").write_text("\n".join(zeilen), encoding="utf-8")
    return ordner / "bestand.md"


def gruener_fuss(bild) -> bool:
    """Ob die unteren ``FUSSREIHEN`` deckenden Bildreihen mehrheitlich grün und breit sind (Graskreis)."""
    box = bild.getchannel("A").point(lambda a: 255 if a > DECKEND_AB else 0).getbbox()
    if not box:
        return False
    punkte, gruen, alle, breite = bild.load(), 0, 0, 0
    for y in range(max(box[1], box[3] - FUSSREIHEN), box[3]):
        reihe = [punkte[x, y] for x in range(bild.width) if punkte[x, y][3] > DECKEND_AB]
        breite = max(breite, len(reihe))
        for r, g, b, _ in reihe:
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            alle += 1
            gruen += v >= HELL_AB and s >= SATT_AB and GRUEN_VON <= h * 360 <= GRUEN_BIS
    return alle > 0 and gruen >= GRUEN_ANTEIL * alle and breite >= GRUEN_BREIT * (box[2] - box[0])


def setze_graskreis(privat: Path) -> list[str]:
    """Misst Bäume ohne ``untergrund``; setzt ``graskreis`` true (oder nimmt es weg)."""
    from pipeline.abenteuer.deckrahmen import _bild
    from pipeline.abenteuer.katalogfeld import setze

    geaendert = []
    for datei in sorted(ORDNER.glob("*.json")):
        text = datei.read_text(encoding="utf-8")
        for name, angabe in json.loads(text).get("moebel", {}).items():
            if angabe.get("art") != "baum" or angabe.get("untergrund") or angabe.get("flora"):
                continue
            bild = _bild(privat, angabe)
            soll = bool(bild is not None and gruener_fuss(bild))
            if soll != bool(angabe.get("graskreis")):
                text = setze(text, name, "graskreis", True if soll else None)
                geaendert.append(name)
        datei.write_text(text, encoding="utf-8")
    return geaendert


def main() -> int:
    """Befunde drucken; ``--bericht`` schreibt den Bestand, ``--messen`` setzt ``graskreis``."""
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("--alle", action="store_true", help="alle Befunde drucken")
    teile.add_argument("--bericht", type=Path, help="Ordner für bestand.md (nur lokal, buch/arbeit/natur)")
    teile.add_argument("--messen", type=Path, help="privates Paket: graskreis im Katalog setzen")
    args = teile.parse_args()
    if args.messen:
        print("graskreis geändert:", ", ".join(setze_graskreis(args.messen)) or "nichts")
    if args.bericht:
        print(f"Bestand: {bestand(args.bericht)}")
    befunde = pruefe()
    for b in befunde if args.alle else befunde[:40]:
        print(b)
    print(f"{len(befunde)} Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
