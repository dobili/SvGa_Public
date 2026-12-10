"""Schneeflächen der Gebäude aus ihren Bauteilen ableiten und prüfen (Fotos des Autors 9.12.2026).

Warum: Ohne Katalogangabe ``dach`` suchte winter.py den Dachschnee je Spalte bis zur ersten dunklen Linie;
auf hellen Fassaden lief er als Schleier über Wand, Türme und Portal. Die Regel des Autors: Schnee nur auf
Flächen, die zum Himmel zeigen. Die Bauteile (katalog_korrekturen/bauteile.json, von Claude am
vergrößerten Bild bestimmt, Regel 7a) kennen die Dachflächen schon; daraus werden Schneeflächen
[x0, y0, x1, y1] in Spielpixeln: jedes ``dach``-Rechteck ohne die Rechtecke von Schild, Fenster, Tür und
Sonstigem (Uhr, Werbefigur), die im Dach sitzen. Wo das nicht reicht (Giebelfront der Kirche), stehen die
Flächen von Hand in ``HAND``; Markisen bleiben ohne Schnee.

Aufruf:
  python -m pipeline.abenteuer.schneeflaechen_bau            # Gebäude der Winterkarten ohne ``dach``
  python -m pipeline.abenteuer.schneeflaechen_bau NAME … --schreiben   # Flächen in den Katalog schreiben
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[2]
INHALTE = WURZEL / "inhalte" / "abenteuer"
SCHNEE_TYPEN = ("dach",)
AUSSPAREN = ("schild", "fenster", "tuer", "sonstiges", "schornstein")
# Winterkarten nach orte.json (jahreszeit_zustaende „winter“) und Szenen mit eigener Jahreszeit
WINTERKARTEN = (
    "riverton-aussen",
    "weg-riverton-ironwood-1",
    "weg-riverton-ironwood-2",
    "lockport-aussen",
    "ironwood-aussen",
    "steinbruch-grube",
)
# Von Claude am vergrößerten Bild bestimmt, wo die Bauteile nicht reichen
HAND: dict[str, list[list[int]]] = {
    # Kirche Ironwood: braune Dachflächen links und rechts des Giebels bis zur Giebelkante (gestuft je
    # 4 Pixel), ohne Turmspitze mit Kreuz (x 36 bis 44) und ohne die senkrechte Giebelfront mit Rosette
    # Farmhaus 1 (Bauernhaus, Lockport blau, Port Delacroix grün): Hauptdach bis zur Traufe, Seitenflügel
    # bis über die Fenster; die Bauteile reichten bis an die Fensteroberkanten
    "mf4Bauernhaus": [[52, 12, 126, 92], [2, 56, 58, 118]],
    "ld14HausBlau": [[52, 12, 126, 92], [2, 56, 58, 118]],
    "pd10HausGruen": [[52, 12, 126, 92], [2, 56, 58, 118]],
    # Wärterhaus am Kanal: Dachfirst, links und rechts die Dachschrägen, nicht die Giebelfront mit Fenster
    "wr12WaerterhausVernagelt": [[16, 1, 32, 14], [6, 8, 16, 22], [32, 8, 42, 22]],
    # Fabrikruine: kein Dach mehr, also kein Dachschnee (Leerliste: keine Fläche)
    "wr12Fabrikruine": [],
    "iw5Kirche": [
        [8, 4, 36, 56],
        [44, 4, 72, 56],
        [8, 56, 34, 60],
        [46, 56, 72, 60],
        [8, 60, 31, 64],
        [49, 60, 72, 64],
        [8, 64, 27, 68],
        [53, 64, 72, 68],
        [8, 68, 24, 72],
        [56, 68, 72, 72],
        [8, 72, 21, 76],
        [59, 72, 72, 76],
        [8, 76, 17, 80],
        [63, 76, 72, 80],
        [8, 80, 14, 84],
        [66, 80, 72, 84],
    ],
}

# Giebel zur Kamera (Spitze x, Spitze y, links, rechts, unten): die senkrechte Giebelfront im Dachrechteck
# bekommt keinen Schnee. Von Claude am vergrößerten Bild bestimmt; Häuser mit gleichem Bild teilen ihn.
SCHUPPENGIEBEL = (24, 26, 0, 48, 36)
FARMHAUS2 = (52, 74, 10, 96, 112)
SCHEUNE = (64, 92, 0, 128, 112)
GIEBEL: dict[str, tuple[int, int, int, int, int]] = {
    "ld14BlockhuetteGruen": (40, 28, 4, 76, 56),
    "ld14BlockhuetteKamin": (34, 26, 4, 64, 54),
    "ld20Dorfbaeckerei": (56, 36, 8, 104, 88),
    "iw5Kesselhaus": (40, 104, -4, 84, 124),
    "iw8SchuppenRot": SCHUPPENGIEBEL,
    "iw5Schuppen": SCHUPPENGIEBEL,
    "wc5Gartenhaus": SCHUPPENGIEBEL,
    "wc5GartenhausB": SCHUPPENGIEBEL,
    "ld14HausGruen": FARMHAUS2,
    "mf4BauernhausBreit": FARMHAUS2,
    "mf8FlohmarktHof": FARMHAUS2,
    "pd10WerkGruen": FARMHAUS2,
    "wr5Scheune": SCHEUNE,
    "rv5Gueterschuppen": SCHEUNE,
}
GIEBEL_STUFE = 2  # Höhe der Stufen, mit denen das Dreieck aus den Rechtecken geschnitten wird

Rechteck = list[int]


def ohne_giebel(flaechen: list[Rechteck], giebel: tuple[int, int, int, int, int]) -> list[Rechteck]:
    """Das Giebeldreieck in Stufen aus den Flächen schneiden. Beispiel Schuppen: unter der Spitze (24, 26)
    wird jede Stufe breiter, bis sie bei y 36 von x 0 bis 48 reicht."""
    sx, sy, links, rechts, unten = giebel
    for y in range(sy, unten, GIEBEL_STUFE):
        anteil = (y + GIEBEL_STUFE - sy) / (unten - sy)
        loch = [round(sx - (sx - links) * anteil), y, round(sx + (rechts - sx) * anteil), y + GIEBEL_STUFE]
        flaechen = [teil for f in flaechen for teil in ohne(f, loch)]
    return flaechen


def ohne(rechteck: Rechteck, loch: Rechteck) -> list[Rechteck]:
    """Rechteck ohne ein anderes, als bis zu vier Teile. Beispiel: [0,0,10,10] ohne [4,4,6,6] → 4 Teile."""
    x0, y0, x1, y1 = rechteck
    a0, b0, a1, b1 = loch
    if a1 <= x0 or a0 >= x1 or b1 <= y0 or b0 >= y1:
        return [rechteck]
    teile = [
        [x0, y0, x1, b0],
        [x0, b1, x1, y1],
        [x0, max(y0, b0), a0, min(y1, b1)],
        [a1, max(y0, b0), x1, min(y1, b1)],
    ]
    return [t for t in teile if t[2] > t[0] and t[3] > t[1]]


def flaechen_aus_bauteilen(teile: list[dict]) -> list[Rechteck]:
    """Dachrechtecke ohne Schilder, Fenster, Türen und Sonstiges darin."""
    flaechen = [list(t["rahmen"]) for t in teile if t["typ"] in SCHNEE_TYPEN]
    for loch in (t["rahmen"] for t in teile if t["typ"] in AUSSPAREN):
        flaechen = [teil for f in flaechen for teil in ohne(f, loch)]
    return flaechen


WANDANTEIL = 0.8  # die häufigsten Wandfarben, die zusammen so viel der Wandfläche ausmachen
WAND_TYPEN = ("wand",)


def wandfarben(bild, teile: list[dict]) -> set[tuple[int, int, int]]:
    """Die häufigsten Farben der Wandflächen: Pixel in diesen Farben liegen im Dachrechteck auf einer
    senkrechten Giebelfront (Blockhütte: Holz im Giebel wie an der Wand) und bekommen keinen Schnee."""
    zaehlung: dict[tuple[int, int, int], int] = {}
    p = bild.load()
    for t in teile:
        if t["typ"] not in WAND_TYPEN:
            continue
        x0, y0, x1, y1 = t["rahmen"]
        for y in range(max(0, y0), min(bild.height, y1)):
            for x in range(max(0, x0), min(bild.width, x1)):
                if p[x, y][3]:
                    zaehlung[p[x, y][:3]] = zaehlung.get(p[x, y][:3], 0) + 1
    gesamt, farben, summe = sum(zaehlung.values()), set(), 0
    for farbe, n in sorted(zaehlung.items(), key=lambda e: -e[1]):
        if summe >= WANDANTEIL * gesamt:
            break
        farben.add(farbe)
        summe += n
    return farben


def zu_rechtecken(maske: list[list[bool]]) -> list[Rechteck]:
    """Maske (Zeilen) als Rechtecke: Läufe je Zeile, gleiche Läufe untereinander zusammengefasst."""
    offen: dict[tuple[int, int], list[int]] = {}
    fertig: list[Rechteck] = []
    for y, zeile in enumerate(maske + [[]]):
        laeufe, x = set(), 0
        while x < len(zeile):
            if zeile[x]:
                anfang = x
                while x < len(zeile) and zeile[x]:
                    x += 1
                laeufe.add((anfang, x))
            x += 1
        for lauf in list(offen):
            if lauf not in laeufe:
                fertig.append(offen.pop(lauf))
        for lauf in laeufe:
            if lauf in offen:
                offen[lauf][3] = y + 1
            else:
                offen[lauf] = [lauf[0], y, lauf[1], y + 1]
    return sorted(fertig, key=lambda r: (r[1], r[0]))


def flaechen_aus_bild(bild, teile: list[dict]) -> list[Rechteck]:
    """Dachrechtecke ohne Aussparungen und ohne Pixel in Wandfarbe, pixelgenau, als Rechtecke."""
    erlaubt = flaechen_aus_bauteilen(teile)
    wand = wandfarben(bild, teile)
    p = bild.load()
    maske = [[False] * bild.width for _ in range(bild.height)]
    for x0, y0, x1, y1 in erlaubt:
        for y in range(max(0, y0), min(bild.height, y1)):
            for x in range(max(0, x0), min(bild.width, x1)):
                maske[y][x] = bool(p[x, y][3]) and p[x, y][:3] not in wand
    return zu_rechtecken(maske)


def schneeflaechen(name: str, bauteile: dict) -> list[Rechteck]:
    """Von Hand (HAND) oder aus den Bauteilen, ohne Giebelfront (GIEBEL)."""
    if name in HAND:
        return HAND[name]
    flaechen = flaechen_aus_bauteilen(bauteile.get(name, {}).get("bauteile", []))
    return ohne_giebel(flaechen, GIEBEL[name]) if name in GIEBEL else flaechen


def katalog() -> dict:
    eintraege: dict = {}
    for datei in sorted((INHALTE / "moebel").glob("*.json")):
        eintraege.update(json.loads(datei.read_text(encoding="utf-8"))["moebel"])
    return eintraege


def gebaeude_ohne_dach() -> list[str]:
    """Gebäude auf Winterkarten ohne Katalogangabe ``dach`` (Dauertest: Obergrenze, die nur sinkt)."""
    kat, namen = katalog(), set()
    for szene in WINTERKARTEN:
        daten = json.loads((INHALTE / "szenen" / f"{szene}.json").read_text(encoding="utf-8"))
        for o in daten["objekte"]:
            angabe = kat.get(o.get("moebel"), {})
            if angabe.get("art") in ("gebaeude", "haus") and "dach" not in angabe:
                namen.add(o["moebel"])
    return sorted(namen)


def schreibe(name: str, flaechen: list[Rechteck]) -> None:
    """``dach`` in den Katalogeintrag setzen (als Text direkt nach ``hoehe``, Formatierung bleibt)."""
    for datei in sorted((INHALTE / "moebel").glob("*.json")):
        text = datei.read_text(encoding="utf-8")
        kopf = f'    "{name}": {{'
        if kopf not in text:
            continue
        anfang = text.index(kopf)
        hoehe = text.index('"hoehe":', anfang)
        zeilenende = text.index("\n", hoehe)
        assert text[:zeilenende].endswith(","), f"{name}: Zeile mit hoehe endet nicht mit Komma"
        text = text[:zeilenende] + f'\n      "dach": {json.dumps(flaechen)},' + text[zeilenende:]
        json.loads(text)
        datei.write_text(text, encoding="utf-8")
        return
    raise SystemExit(f"{name}: kein Katalogeintrag")


def main() -> None:
    namen = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not namen:
        for name in gebaeude_ohne_dach():
            print(name)
        return
    bauteile = json.loads((INHALTE / "katalog_korrekturen" / "bauteile.json").read_text(encoding="utf-8"))
    for name in namen:
        flaechen = schneeflaechen(name, bauteile)
        print(name, flaechen)
        if "--schreiben" in sys.argv:
            schreibe(name, flaechen)


if __name__ == "__main__":
    main()
