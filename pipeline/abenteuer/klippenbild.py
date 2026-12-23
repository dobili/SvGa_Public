"""Höhen als Gelände zeichnen: die Feinarbeit an den Felskanten einer Szene (braucht Pillow).

Warum: Der Autor ließ alle Karten mit Menschenaugen prüfen (Kartenblick, 24.11.2026). Muster M02:
„Höhen sieht man nicht.“ Felswände waren gerade Bänder aus einer Kachel, jeder Versatz ein eigener
Klotz mit dunklem Umriss, am Wandfuß neben Treppen und linken Ecken saß ein schwarzer Schrägstrich,
und der Grasfuß der Wand stand auch auf Schotter und Sand.

Was dieses Modul am fertigen Hintergrund ändert (nur Szenen mit ``"kante": "klippe"``):
1. Es legt die Wand neu, aus dem geheilten Bogen (``klippenarten``): kein Schrägstrich mehr.
   Gespiegelte Kacheln gibt es bewusst nicht: Nebeneinander ergaben sie Schmetterlingsmuster.
2. Der Fuß richtet sich nach dem Boden darunter: Liegt dort kein Gras, zeigt der Streifen unter dem
   Fels diesen Boden statt Grasbüscheln. Ebenso die Fläche oben auf der Kante und neben dem Ende
   eines Bands: Sie zeigt den Boden darüber oder daneben (Befund des Autors 02.12.2026).
3. Felsvarianten über die Kachelgrenzen hinweg (``klippenfels``).
4. Umriss, wo Fels seitlich an Boden stößt: Ein Versatz der Wand ist eine Ecke im Fels, kein
   Wandende mit Randkachel.
5. Seitenwand: Die Seitenkante einer Hochfläche (eine Spalte „#“ über dem Wandende, Regel 10.74)
   zeigt auf der tiefen Seite einen schmalen, dunkleren Streifen Fels.
6. Schatten am Fuß der Wand und neben der Seitenwand auf dem Boden.
6a. Gewachsener Fels ist plastisch (Befund des Autors 02.12.2026, „wie die Assets eines Waldweges“):
   Abbruchkante, Pfeiler, Licht von oben links (``felsplastik``), Geröll, Brocken, Pflanzen und ein
   weicher Schlagschatten am Fuß (``felsfuss``).
7. Treppen aus demselben Kachelsatz.

Rolle im Gesamtbild: ``kartenbild.zeichne`` ruft ``veredle`` nach der Bodenvariation (die sonst den
Schatten wieder überschriebe) und vor den Straßenlinien. Das Raster und die Kollision bleiben, wie
sie sind; nur das Bild ändert sich.
"""

from pathlib import Path

from PIL import Image

from pipeline.abenteuer import (
    felsbahn,
    felsdecke,
    felsfuss,
    felsplastik,
    felstextur,
    klippenfels,
    klippenrolle,
)
from pipeline.abenteuer.bodenraster import randergaenzt, randnachbar
from pipeline.abenteuer.felsbahn import WEICH_REIHEN
from pipeline.abenteuer.kartenbau import GESPERRT, K, raster
from pipeline.abenteuer.klippe import (
    HOEHE_STANDARD,
    REIHE_FUSS,
    REIHE_KANTE,
    REIHE_OBEN,
    REIHE_RAND,
    REIHE_WAND,
    SPALTEN,
    WAND,
    WASSER,
    grasboden,
    hochseite,
    klippenbogen,
    klippenfeld,
    strassenzeichen,
    treppenfelder,
    vorhandene_fassung,
)
from pipeline.abenteuer.klippenarten import Kachelsatz, kachelsatz, zeichne_treppen
from pipeline.abenteuer.seitenkante import bis_zum_plateau, rueckwandluecken, schraege_seitenkanten

ROLLEN = {REIHE_KANTE: "kante", REIHE_WAND: "wand", REIHE_FUSS: "fuss"}
# So viele Pixelzeilen am unteren Rand der Fußkachel können Grasfuß sein.
FUSSSTREIFEN = 5
# Schatten am Wandfuß: Zeilen mit vollem Schatten, Helligkeit dort und in der gerasterten Zeile danach.
SCHATTEN_ZEILEN, SCHATTEN, HALBSCHATTEN = 2, 0.74, 0.86
# Seitenwand: Breite des Felsstreifens in Pixeln, seine Helligkeit, erste Zeile in der Randkachel
# (darüber schaut der Boden hinter der Hochfläche durch).
SEITENWAND, SEITENTON, RAND_AB = 4, 0.76, 7
# Gesteinsarten mit trockenen Pflanzen am Fuß (Wüste, Canyon); sonst Farn und Gras.
TROCKENE_GESTEINE = ("rot", "canyon")


def gezeichnetes_raster(szene: dict) -> list[str]:
    """Das Raster, wie ``kartenbild.hintergrund`` es zeichnet: Brückenfelder sind Wasser."""
    bruecken = set(szene.get("bruecken", []))
    return ["".join(WASSER if z in bruecken else z for z in zeile) for zeile in raster(szene)]


def wandfelder(szene: dict, zeilen: list[str], satz: Kachelsatz) -> dict[tuple[int, int], tuple[int, int]]:
    """Je Feld der Felswand (Kante, Wand, Fuß) die Kachel des Bogens.

    Wie in ``kartenbild.hintergrund``: Randwände neben Boden zeigen draußen den Boden (Regel 10.2)
    und zählen nicht; fehlt dem Bogen eine Fassung, gilt die vorhandene.
    Beispiel: Band aus drei Reihen „#“ → je Spalte drei Einträge mit den Reihen 44, 45, 46.
    """
    gras, hoehe = grasboden(szene), int(szene.get("klippenhoehe", HOEHE_STANDARD))
    felder = {}
    for y, zeile in enumerate(zeilen):
        for x, z in enumerate(zeile):
            if z != WAND or (szene.get("wandart") and randnachbar(zeilen, x, y) is not None):
                continue
            feld = klippenfeld(zeilen, x, y, gras, hoehe)
            if feld is not None and feld[1] in ROLLEN:
                felder[(x, y)] = vorhandene_fassung(feld, satz.hat)
    schraeg = schraege_seitenkanten(zeilen)  # Seitenkante mit schrägem Fuß: kein Klotz (seitenkante.py)
    felder = {f: k for f, k in felder.items() if f not in schraeg}
    return felder | rueckwandluecken(zeilen, felder, satz.hat)


def _wandschicht(
    groesse: tuple[int, int], felder: dict[tuple[int, int], tuple[int, int]], satz: Kachelsatz
) -> tuple[Image.Image, Image.Image]:
    """Die Wand als eigene Schicht mit ihrer Maske."""
    schicht, maske = Image.new("RGBA", groesse, (0, 0, 0, 0)), Image.new("L", groesse, 0)
    for (x, y), feld in felder.items():
        schicht.paste(satz.kachel(feld), (x * K, y * K))
        maske.paste(satz.maske(feld), (x * K, y * K))
    return schicht, maske


def _fuss_nach_boden(
    schicht: Image.Image, maske: Image.Image, grund: Image.Image, zeilen: list[str], szene: dict, felder: dict
) -> None:
    """Der Streifen unter dem Fels zeigt den Boden darunter, wenn dort kein Gras liegt.

    Beispiel: Felswand über dem Schotter der Steinbruchsohle → Schotter bis an den Fels statt eines
    grünen Saums. Sonderfälle: Gras, Wasser, Wand oder Kartenrand darunter → der Grasfuß bleibt.
    """
    gras = grasboden(szene) | {WAND, WASSER}
    px, wand, boden = schicht.load(), maske.load(), grund.load()
    for (x, y), feld in felder.items():
        if feld[1] != REIHE_FUSS or y + 1 >= len(zeilen) or zeilen[y + 1][x] in gras:
            continue
        for b in range(y * K + K - FUSSSTREIFEN, y * K + K):
            for a in range(x * K, x * K + K):
                if not wand[a, b]:
                    px[a, b] = boden[a, b + K]


def _quelle(zeilen: list[str], x: int, y: int, reihe: int) -> tuple[int, int] | None:
    """Woher der Boden für die Nicht-Fels-Pixel eines Wandfelds kommt (Versatz in Feldern) oder None.

    Kante: nur von oben (die Fläche über der Wand; seitlich läge dort oft die Hochfläche neben einer
    Seitenwand, Gipfel Summit City); Wandreihen: vom Nachbarn links oder rechts, wenn dort Boden
    liegt (das Ende eines Bands). Wand, Wasser, Leere und Kartenrand liefern keinen Boden.
    """
    richtungen = ((0, -1),) if reihe == REIHE_KANTE else ((-1, 0), (1, 0))
    if reihe == REIHE_KANTE and y > 0 and zeilen[y - 1][x] == WAND and (hoch := hochseite(zeilen, x, y - 1)):
        # Kante unter einer Seitenkante (Ende eines Plateaus, Summit City): Boden der Hochfläche daneben.
        richtungen = ((-1 if hoch == "links" else 1, 0),)
    for dx, dy in richtungen:
        nx, ny = x + dx, y + dy
        if 0 <= ny < len(zeilen) and 0 <= nx < len(zeilen[ny]) and zeilen[ny][nx] not in GESPERRT:
            return dx, dy
    return None


def _flaeche_nach_boden(
    schicht: Image.Image, maske: Image.Image, grund: Image.Image, zeilen: list[str], felder: dict
) -> None:
    """Die Fläche oben auf der Kante und neben dem Bandende zeigt den Boden daneben (Befund 02.12.2026).

    Warum: Die Kantenkachel bringt oberhalb ihrer gewellten Felskante ein Stück Gras oder Erde mit.
    Liegt über der Wand Nadelstreu, Felsboden oder Sand, stand dort ein gerader Streifen fremden
    Bodens mit scharfer Kante (Zedernpfad, Gipfelplateau Summit City). Jetzt setzt sich der Boden
    darüber bis an die Felskante fort; die Kante selbst (Wandmaske mit Umriss) bleibt.
    Beispiel: Wand unter Nadelstreu → über der gewellten Kante Nadelstreu statt eines Erdstreifens.
    Sonderfall: Fußreihen regelt ``_fuss_nach_boden`` (Boden darunter).
    Gespiegelt an der Feldgrenze: Ein Pixel d Zeilen unter der Grenze zeigt den Boden d Zeilen
    darüber. So kommt der ferne Rand des Nachbarfelds (Grasfransen eines Sandsaums, Canyonrand) nicht
    an die Felskante.
    """
    px, wand, boden = schicht.load(), maske.load(), grund.load()
    for (x, y), feld in felder.items():
        if feld[1] == REIHE_FUSS or (quelle := _quelle(zeilen, x, y, feld[1])) is None:
            continue
        for b in range(y * K, y * K + K):
            for a in range(x * K, x * K + K):
                if not wand[a, b] and px[a, b][3]:
                    px[a, b] = boden[_gespiegelt(a, x, quelle[0]), _gespiegelt(b, y, quelle[1])]


def _gespiegelt(wert: int, feld: int, richtung: int) -> int:
    """Pixel im Nachbarfeld (Richtung -1, 0, 1), an der gemeinsamen Feldgrenze gespiegelt."""
    if richtung < 0:
        return feld * K - 1 - (wert - feld * K)
    if richtung > 0:
        return (feld + 1) * K + (feld * K + K - 1 - wert)
    return wert


def _umrisse(schicht: Image.Image, maske: Image.Image, felder: dict, umriss: tuple[int, ...]) -> None:
    """Dunkler Umriss an jeder Kachelseite, an der Fels neben Nicht-Fels liegt (Versatz der Wand)."""
    px, wand = schicht.load(), maske.load()
    for x, y in felder:
        for innen, aussen in ((x * K, x * K - 1), (x * K + K - 1, x * K + K)):
            if not 0 <= aussen < schicht.width:
                continue  # am Bildrand läuft die Wand weiter
            for b in range(y * K, y * K + K):
                if wand[innen, b] and not wand[aussen, b]:
                    px[innen, b] = umriss


def _dunkle(bild: Image.Image, x: int, y: int, faktor: float) -> None:
    if 0 <= x < bild.width and 0 <= y < bild.height:
        bild.putpixel((x, y), klippenfels.getoent(bild.getpixel((x, y)), faktor))


def _fussschatten(grund: Image.Image, zeilen: list[str], felder: dict) -> None:
    """Schatten der Wand auf dem Boden vor ihrem Fuß: zwei Zeilen dunkel, eine dritte gerastert."""
    for (x, y), feld in felder.items():
        if feld[1] != REIHE_FUSS or y + 1 >= len(zeilen) or zeilen[y + 1][x] in (WAND, WASSER):
            continue
        for a in range(x * K, x * K + K):
            for zeile in range(SCHATTEN_ZEILEN):
                _dunkle(grund, a, (y + 1) * K + zeile, SCHATTEN)
            if a % 2 == 0:
                _dunkle(grund, a, (y + 1) * K + SCHATTEN_ZEILEN, HALBSCHATTEN)


def _seitenwaende(grund: Image.Image, zeilen: list[str], szene: dict, satz: Kachelsatz) -> None:
    """Seitenkanten der Hochfläche bekommen auf der tiefen Seite einen Streifen Fels mit Schatten.

    Beispiel (Stadtpark Maple Falls): Über dem linken Ende der Felswand läuft eine Spalte „#“ zum
    Nordrand; links davon liegt die Wiese tiefer. Dort steht jetzt ein vier Pixel breiter, dunkler
    Felsstreifen statt nur einer Linie, und zwei Pixel Schatten fallen auf die Wiese.
    """
    gras, hoehe = grasboden(szene), int(szene.get("klippenhoehe", HOEHE_STANDARD))
    schraeg = schraege_seitenkanten(zeilen)  # schräger Fuß (seitenkante.py)
    for y, zeile in enumerate(zeilen):
        for x, z in enumerate(zeile):
            # Die Randspalten sind Kollision, keine Seitenkante im Bild.
            seite = z == WAND and 0 < x < len(zeile) - 1 and not _weiche_stufe(zeilen, x, y)
            hoch = (hochseite(zeilen, x, y) or schraeg.get((x, y))) if seite else None
            feld = klippenfeld(zeilen, x, y, gras, hoehe) if hoch else None
            feld = (feld[0], REIHE_OBEN) if feld and (x, y) in schraeg else feld
            if feld is None or feld[1] not in (REIHE_OBEN, REIHE_RAND):
                continue
            variante = "gras" if feld[0] in SPALTEN["gras"] else "erde"
            fels = satz.kachel(vorhandene_fassung((SPALTEN[variante][1], REIHE_WAND), satz.hat))
            oben = RAND_AB if feld[1] == REIHE_RAND else 0
            if oben and zeilen[y - 1][x + (1 if hoch == "links" else -1)] == WAND:
                # Ecke unter einer Wand (Summit City, Plateau bei (25, 6)): Neben dem Bodenfeld über
                # der Kante steht tief die Wand; die Seitenwand läuft bis an deren Fuß hinauf.
                oben = 0
                _seitenstreifen(grund, fels, (x, y - 1), hoch == "links", 0, satz.umriss)
            _hochboden(grund, (x, y), -1 if hoch == "links" else 1, oben)
            _seitenstreifen(grund, fels, (x, y), hoch == "links", oben, satz.umriss)
            # Neben einer oberen Felswand läuft die Kante bis aufs Plateau (Foto 19, 13.12.2026).
            for weiter in bis_zum_plateau(zeilen, x, y, hoch) if (x, y - 1) not in schraeg else []:
                _seitenstreifen(grund, fels, weiter, hoch == "links", 0, satz.umriss)


def _weiche_stufe(zeilen: list[str], x: int, y: int) -> bool:
    """Ob (x, y) eine weiche Stufe der Hinterkante eines Blocks ist, keine Seitenkante.

    Weich: Boden darüber, daneben Wand, deren Hinterkante höchstens ``felsbahn.WEICH_REIHEN`` Reihen
    höher liegt. ``felsdecke`` zeichnet dort eine schräge Kante; ein Felsstreifen stand sonst als
    Strich an jeder Stufe (Diner-Riegel, Restbefund 2.12.2026). Höhere Sprünge bleiben Ecken.
    """
    if y == 0 or zeilen[y - 1][x] == WAND:
        return False
    for n in (x - 1, x + 1):
        hoehe = 0
        while y - hoehe >= 0 and zeilen[y - hoehe][n] == WAND:
            hoehe += 1
        if 0 < hoehe <= WEICH_REIHEN and y - hoehe >= 0:
            return True
    return False


def _hochboden(grund: Image.Image, feld: tuple[int, int], richtung: int, oben: int) -> None:
    """Die Seitenkante zeigt oben den Boden der Hochfläche daneben, gespiegelt an der Feldgrenze.

    Warum (Restbefund 2.12.2026, Summit City): Die Seitenkante zeigte die Hochfläche der Szene
    (Wiese), auch wenn das Plateau daneben Felsboden ist; das Plateau ging so ohne Felswand in die
    Wiese über. Jetzt reicht der Boden des Plateaus bis an den Felsstreifen der Seitenwand.
    """
    x0, y0, px = feld[0] * K, feld[1] * K, grund.load()
    for b in range(y0 + oben, y0 + K):
        for a in range(x0, x0 + K):
            quelle = x0 - 1 - (a - x0) if richtung < 0 else x0 + K + (x0 + K - 1 - a)
            if 0 <= quelle < grund.width:
                px[a, b] = px[quelle, b]


def _seitenstreifen(
    grund: Image.Image, fels: Image.Image, feld: tuple[int, int], tief_rechts: bool, oben: int, umriss: tuple
) -> None:
    """Der Felsstreifen einer Seitenwand im Feld und sein Schatten auf dem Boden daneben."""
    x0, y0 = feld[0] * K, feld[1] * K
    for b in range(oben, K):
        for i in range(SEITENWAND):
            a = K - 1 - i if tief_rechts else i
            farbe = (
                umriss if i in (0, SEITENWAND - 1) else klippenfels.getoent(fels.getpixel((a, b)), SEITENTON)
            )
            grund.putpixel((x0 + a, y0 + b), farbe)
        for i in range(SCHATTEN_ZEILEN):
            _dunkle(grund, x0 + K + i if tief_rechts else x0 - 1 - i, y0 + b, SCHATTEN)


def _gewachsener_fels(
    szene: dict,
    grund: Image.Image,
    ebenen: tuple,
    zeilen: list[str],
    felder_rollen: tuple,
    satz,
    privat: Path,
) -> None:
    """Gewachsener Fels als Bahn: schräge Abschnitte, unruhige Kanten, Felsbild (Befund 2.12.2026).

    Die Wandschicht aus Kacheln wird spaltenweise verschoben (``felsbahn.ziehe``), ihr Körper mit
    dem Felsbild der Gesteinsart gefüllt (``felstextur``); Umriss nur an harten Enden, Schatten
    unter der wirklichen Fußlinie.
    """
    schicht, maske = ebenen
    felder, rollen = felder_rollen
    hoehe = int(szene.get("klippenhoehe", HOEHE_STANDARD))
    baender = [
        tuple(s for s in band if all((s.x, y) in felder for y in range(s.oben, s.unten + 1)))
        for band in klippenrolle.baender(tuple(zeilen), hoehe)
    ]
    liste = felsbahn.bahnspalten([b for b in baender if b], szene["karte"])
    felsbahn.ziehe(schicht, maske, grund, liste, zeilen)
    wand = vorhandene_fassung((SPALTEN["erde"][1], REIHE_WAND), satz.hat)
    gestein = felstextur.GESTEIN_JE_BOGEN.get(klippenbogen(szene, privat), "erde")
    fels = felstextur.felsbild(gestein, szene["karte"], satz.kachel(wand), satz.umriss)
    felsbahn.fuelle(schicht, maske, liste, fels, szene["karte"])
    # Auch die Nachbarfelder, in die eine schräge Wand hineinreicht, bekommen Flecken und Simse.
    erweitert = {(x, y + d): "wand" for (x, y) in rollen for d in (-1, 1)} | rollen
    klippenfels.variiere(schicht, maske, erweitert, szene["karte"], satz.art, satz.umriss)
    # Plastik (Befund des Autors 2.12.2026): Lippe, Pfeiler, Licht von oben links, Geröll am Fuß.
    saat = szene["karte"]
    leiter = felsplastik.rampe(felstextur.tonleiter(satz.kachel(wand)), satz.umriss)
    stuecke = felsplastik.wandspalten(maske, liste)
    pfeiler = felsplastik.pfeilerplan(grund.width, saat, gestein)
    plan = felsfuss.fussplan(stuecke, pfeiler, saat)
    felsplastik.male(schicht, stuecke, plan, leiter, saat, gestein)
    _harte_umrisse(schicht, maske, liste, satz.umriss)
    grund.alpha_composite(schicht)
    _seitenwaende(grund, zeilen, szene, satz)
    felsfuss.geroell(grund, maske, stuecke, plan, leiter, saat)
    felsfuss.schatten(grund, maske, stuecke, saat)
    felsfuss.brocken(grund, stuecke, leiter, saat)
    felsfuss.pflanzen(grund, stuecke, plan, pfeiler, saat, gestein in TROCKENE_GESTEINE)


def _harte_umrisse(schicht: Image.Image, maske: Image.Image, liste: list, umriss: tuple) -> None:
    """Senkrechter Umriss nur an harten Enden der Bahn (Bandende, großer Vor- oder Rücksprung)."""
    px, wand = schicht.load(), maske.load()
    for sp, links, rechts in liste:
        for hart, aussen in ((links, sp.a - 1), (rechts, sp.a + 1)):
            if not hart or not 0 <= aussen < schicht.width:
                continue
            for y in range(sp.oben, sp.unten):
                if wand[sp.a, y] and not wand[aussen, y]:
                    px[sp.a, y] = umriss


def veredle(szene: dict, grund: Image.Image, privat: Path) -> Image.Image:
    """Der Hintergrund mit Felskanten als Gelände (ändert und liefert ``grund``).

    Eingaben: Szene, Hintergrund aus ``kartenbild.hintergrund`` (nach der Bodenvariation), privates
    Paket. Ausgabe: derselbe Hintergrund, die Felskanten neu gezeichnet (siehe Dateikopf).
    Beispiel: Stadtpark Maple Falls, linkes Wandende am Bach: kein schwarzer Schrägstrich mehr.
    Sonderfall: Szenen ohne ``"kante": "klippe"`` bleiben unverändert.
    """
    if szene.get("kante") != "klippe":
        return grund
    zeilen, satz = gezeichnetes_raster(szene), kachelsatz(szene, privat)
    if satz.art == "fels":  # Hinterkante dicker Blöcke schräg (Restbefund 2.12.2026)
        hoehe = int(szene.get("klippenhoehe", HOEHE_STANDARD))
        felsdecke.glaette(grund, zeilen, grasboden(szene), hoehe, szene["karte"])
    felder = wandfelder(szene, zeilen, satz)
    schicht, maske = _wandschicht(grund.size, felder, satz)
    # Randwände zeigen den Boden ihres Nachbarn: Ohne ihn behielt die Kante am Kartenrand ein Klötzchen
    # fremde Erde und einen grünen Fuß (Zedernpfad, Durchsicht Akt 1, 22.12.2026).
    sicht = randergaenzt(zeilen, aussen=bool(szene.get("wandart")))
    _fuss_nach_boden(schicht, maske, grund, sicht, szene, felder)
    _flaeche_nach_boden(schicht, maske, grund, sicht, felder)
    rollen = {ort: ROLLEN[feld[1]] for ort, feld in felder.items()}
    if satz.art != "fels":  # Deich und Stützmauer sind gebaut: gerade, kachelgenau
        klippenfels.variiere(schicht, maske, rollen, szene["karte"], satz.art, satz.umriss)
        _umrisse(schicht, maske, felder, satz.umriss)
        grund.alpha_composite(schicht)
        _seitenwaende(grund, zeilen, szene, satz)
        _fussschatten(grund, zeilen, felder)
    else:
        _gewachsener_fels(szene, grund, (schicht, maske), zeilen, (felder, rollen), satz, privat)
    stufen = treppenfelder(zeilen, strassenzeichen(szene))
    zeichne_treppen(
        grund, stufen, satz, {(x, y) for x, y, _ in stufen if zeilen[y][x] not in grasboden(szene)}
    )
    return grund
