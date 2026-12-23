"""Tests für ``pipeline/abenteuer/winter.py`` und die Winterbefunde in ``kartenbild``.

Warum: Entscheidung Winter (10.11.2026). Dieselben Farben prüft app/src/abenteuer/oberwelt/winter.test.ts.
"""

import pytest

pytest.importorskip("PIL.Image")

from PIL import Image  # noqa: E402

from pipeline.abenteuer.winter import (  # noqa: E402
    winterbefunde,  # noqa: E402
    winterfarbe,
    winterlich,
)


def test_farben():
    assert winterfarbe(106, 170, 72) == (222, 221, 219)
    assert winterfarbe(150, 110, 70) == (130, 110, 90)
    assert winterfarbe(60, 120, 200) == (42, 96, 180)
    assert winterfarbe(60, 120, 200, wasser=False) == (60, 120, 200)
    assert winterfarbe(200, 40, 40) == (200, 40, 40)


def test_bild_behaelt_transparenz():
    bild = Image.new("RGBA", (2, 1))
    bild.putdata([(106, 170, 72, 128), (200, 40, 40, 255)])
    assert list(winterlich(bild).getdata()) == [(222, 221, 219, 128), (200, 40, 40, 255)]


def test_blumen_und_pilze_in_winterszenen():
    szene = {"objekte": [{"moebel": "wg4BlumeBlau"}, {"moebel": "n6Pilzkiosk"}, {"moebel": "wg4Pilze"}]}
    assert winterbefunde(szene) == []
    befunde = winterbefunde({**szene, "jahreszeit": "winter"})
    assert [b.split(":")[0] for b in befunde] == ["wg4BlumeBlau", "wg4Pilze"]


def test_baeume_bekommen_schneekappen_statt_schneebaellen():
    """Regel 10.67: dunkler Rand und 10 hellgrüne Pixel (Strecke 11, Kappe 4): Rand bleibt, 3 Schnee,
    7 Wintergrün."""
    from pipeline.abenteuer.winter import schneekappen, winterlaub

    rand, hell = (20, 50, 25, 255), (90, 170, 70, 255)
    aus = schneekappen(1, 11, [rand] + [hell] * 10)
    assert aus[0] == rand
    schnee = (*winterfarbe(*hell[:3]), 255)
    gruen = (*winterlaub(*hell[:3]), 255)
    assert aus[1:] == [schnee] * 3 + [gruen] * 7
    assert schneekappen(1, 10, [hell] * 10) == [schnee] * 4 + [gruen] * 6


# Winter ohne Schnee, kahle Bäume, Dachschnee (RO53.5, 24.11.2026). Die Prüfsummen stehen gleich in
# app/src/abenteuer/oberwelt/kahlbaum.test.ts: App und Pipeline färben Pixel für Pixel gleich.
def _probebaum(farbe=(70, 150, 60)):
    """Runde Krone (Radius 10) über einem braunen Stamm, darunter ein halbdurchsichtiger Schatten."""
    breite, hoehe, pixel = 24, 32, []
    for y in range(hoehe):
        for x in range(breite):
            if (x - 12) ** 2 + (y - 11) ** 2 <= 100:
                pixel.append((*farbe, 255) if (x + y) % 5 else (30, 60, 40, 255))
            elif 10 <= x <= 13 and y < 30:
                pixel.append((110, 75, 45, 255))
            elif y >= 29 and 6 <= x <= 18:
                pixel.append((60, 110, 60, 160))
            else:
                pixel.append((0, 0, 0, 0))
    return breite, hoehe, pixel


def _pruefsumme(pixel):
    summe = sum((i + 1) * (r * 3 + g * 5 + b * 7 + a * 11) for i, (r, g, b, a) in enumerate(pixel))
    return summe % 1_000_000_007


def test_fahles_gras_im_winter_ohne_schnee():
    from pipeline.abenteuer.winter import fahlfarbe

    assert fahlfarbe(106, 170, 72) == (124, 135, 80)
    assert fahlfarbe(150, 110, 70) == (150, 110, 70)  # Erde bleibt


def test_herbst_wie_in_der_app():
    """Herbst im Epilog (epilogHerbst, 8.12.2026): Krone bunt, Schatten gilbt wie das Gras, Busch halb;
    dieselben Werte und Prüfsummen stehen in jahreszeitfarben.test.ts."""
    from pipeline.abenteuer.herbst import herbstgras, herbstlaub
    from pipeline.abenteuer.winter import faerbe

    assert herbstgras(106, 170, 72) == (114, 155, 75)
    assert herbstgras(150, 110, 70) == (150, 110, 70)  # Erde bleibt
    assert herbstlaub(60, 120, 50) == (187, 84, 33)
    assert herbstlaub(150, 210, 110) == (232, 180, 64)
    assert herbstlaub(20, 50, 20) == (70, 22, 15)  # dunkler Rand
    assert herbstlaub(31, 97, 79) == (31, 97, 79)  # Blaugrün bleibt außerhalb der Krone
    assert herbstlaub(31, 97, 79, 0.5) == (151, 57, 30)  # in der Krone (Schattenseite) bunt
    breite, hoehe, pixel = _probebaum()
    baum = faerbe("laubbaum", "herbst", breite, hoehe, pixel)
    assert _pruefsumme(baum) == 515226902
    assert baum[30 * breite + 12] == (69, 101, 59, 160)  # Schatten nur gegilbt
    assert _pruefsumme(faerbe("busch", "herbst", breite, hoehe, pixel)) == 515554265
    assert faerbe("nadelbaum", "herbst", breite, hoehe, pixel) == pixel


def test_kahler_baum_wie_in_der_app():
    from pipeline.abenteuer.kahlbaum import kahl

    breite, hoehe, pixel = _probebaum()
    neu = kahl(breite, hoehe, pixel)
    assert _pruefsumme(neu) == 225325905
    assert sum(1 for p in neu if p[3] == 255) < sum(1 for p in pixel if p[3] == 255) / 3  # Krone weg
    assert neu[31 * breite + 11] == pixel[31 * breite + 11]  # der Stammfuß bleibt
    assert _pruefsumme(kahl(*_probebaum((200, 90, 40)))) == 227397915  # Herbstbaum


def test_kahler_baum_auf_hellem_belag_mit_halbem_schleier():
    """Durchsicht Glasbrücke 6.12.2026: Auf hellen Platten las sich der Schleier als grauer Fleck;
    mit ``boden_hell`` ist er halb so stark, sonst gleich (Prüfsumme wie in jahreszeitfarben.test.ts)."""
    from pipeline.abenteuer.kahlbaum import SCHLEIER_ALPHA, SCHLEIER_ALPHA_HELL, kahl

    breite, hoehe, pixel = _probebaum()
    normal, hell = kahl(breite, hoehe, pixel), kahl(breite, hoehe, pixel, hell=True)
    assert _pruefsumme(hell) == 223189155
    schleier = [i for i, p in enumerate(normal) if p[3] == SCHLEIER_ALPHA]
    assert schleier and all(hell[i][3] == SCHLEIER_ALPHA_HELL == SCHLEIER_ALPHA // 2 for i in schleier)
    assert all(a == b for i, (a, b) in enumerate(zip(normal, hell, strict=True)) if i not in set(schleier))


def test_dachschnee_wie_in_der_app():
    from pipeline.abenteuer.winter import dachschnee

    breite, hoehe, pixel = _probebaum((180, 60, 50))
    assert _pruefsumme(dachschnee(breite, hoehe, pixel)) == 495197706


def test_giebeldach_mit_stuetzstellen_wie_in_der_app():
    # Durchsicht Riverton 6.12.2026: Auf dunklen Giebel- und Blechdächern blieben im Winter nur weiße
    # Streifen. ``dach`` als Liste: Ende der Haube je Spalte linear zwischen den Stützstellen.
    from pipeline.abenteuer.winter import dachende, dachschnee

    assert [dachende([44, 28, 44], 48, x) for x in (0, 23, 24, 47)] == [44, 28, 28, 44]
    assert dachende([68, 89, 90, 89, 68], 128, 32) == 89
    assert dachende(7, 48, 30) == 7
    breite, hoehe, pixel = _probebaum((180, 60, 50))
    assert _pruefsumme(dachschnee(breite, hoehe, pixel, [20, 6, 20])) == 574946948


def test_sorte_und_jahreszeit():
    from pipeline.abenteuer.winter import jahreszeit, sorte

    assert sorte("pw7Tanne", "baum") == "nadelbaum"
    assert sorte("wg4Laubbaum", "baum") == "laubbaum"
    assert sorte("cc4Hecke", None) == "busch"
    assert sorte("ws5Schilf", "pflanze") == "pflanze"
    assert sorte("sa8Baeckerei", "gebaeude") == "haus"
    # Gezeichneter Grashang am Bahndamm: fahl wie das Gras (22.12.2026), der Feuerlöscher bleibt rot
    assert sorte("wc9BoeschungNord", "boden") == "pflanze"
    assert sorte("fzFeuerloescher", "deko") == "sonst"
    assert jahreszeit({"jahreszeit": "winter_mild"}) == "winter_mild"
    assert jahreszeit({"jahreszeit": "sommer"}) is None
    befunde = winterbefunde({"jahreszeit": "winter_mild", "objekte": [{"moebel": "wg4BlumeBlau"}]})
    assert len(befunde) == 1


def test_gruenes_dach_bekommt_eine_haube_statt_rauschen():
    # Sichtprüfung 30.11.2026: Das grüne Blechdach des Pavillons in Riverton zerfiel im Schnee zu
    # Pixelrauschen. Unter der Haube bleibt Grün jetzt Wintergrün, kein Pixel wird Schnee.
    from pipeline.abenteuer.winter import dachschnee, winterlaub

    gruen, rippe = (110, 160, 120, 255), (40, 60, 45, 255)
    breite, hoehe = 5, 10
    pixel = [rippe if y == 3 else gruen for y in range(hoehe) for _ in range(breite)]
    neu = dachschnee(breite, hoehe, pixel)
    unter = {neu[y * breite + x] for y in range(4, hoehe) for x in range(breite)}
    assert unter == {(*winterlaub(*gruen[:3]), 255)}
    assert len({neu[y * breite + x] for y in range(3) for x in range(breite)}) == 1  # Haube oben


# Paketwasser (LimeZu): die häufigsten Töne im Kanal von Riverton (gemessen 30.11.2026) und der aus
# wasserton.py. (60, 163, 178) wurde mit dem Kanalton Farbton 0,449 und im Winter Schnee.
PAKETWASSER = ((60, 163, 178), (54, 154, 176), (54, 144, 174), (66, 178, 196))


@pytest.mark.parametrize("zeit", ["winter", "winter_mild"])
def test_wasser_bleibt_im_winter_wasser(zeit):
    # Sichtprüfung 30.11.2026: In Riverton (Kanalton, Winter) war alles Wasser Schnee, mit Boot und
    # Enten darauf. Jeder Wasserton bleibt in jeder Jahreszeit Wasser: Farbton blaugrün, gesättigt.
    import colorsys

    from pipeline.abenteuer.kartenbild import jahreszeitlich
    from pipeline.abenteuer.wasserton import TOENE

    bild = Image.new("RGBA", (16, 16))
    bild.putdata([(*PAKETWASSER[i % len(PAKETWASSER)], 255) for i in range(16 * 16)])
    for art in [None, *TOENE]:
        szene = {"jahreszeit": zeit, **({"wasserton": art} if art else {})}
        fertig = jahreszeitlich(bild, szene, {(0, 0): ("wasser", [1, 36])})
        for r, g, b, _ in set(fertig.get_flattened_data()):
            h, _, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            assert 0.38 <= h <= 0.66 and s > 0.1, (art, zeit, (r, g, b))


def test_dach_begrenzt_die_schneehaube():
    # Großkacheln Riverton 6.12.2026: Ohne dunkle Linie unter dem Dach lief der Schnee über die
    # Fassade. Das Katalogfeld ``dach`` begrenzt die Haube auf die Zeilen des Dachs.
    from pipeline.abenteuer.winter import dachschnee

    ziegel = (180, 60, 50, 255)
    breite, hoehe = 4, 10
    pixel = [ziegel] * (breite * hoehe)
    ohne = dachschnee(breite, hoehe, pixel)
    mit = dachschnee(breite, hoehe, pixel, 3)
    assert ohne[5 * breite] != ohne[9 * breite]  # bis 60 % der Höhe Schnee
    assert mit[2 * breite] == ohne[2 * breite]  # das Dach bleibt verschneit
    assert mit[5 * breite] == mit[9 * breite]  # darunter keine Haube mehr


# Helle Beläge, auf denen dunkle Zweigpunkte als Fleck auffallen (Durchsicht 6.12.2026).
HELLE_BELAEGE = {"platten", "stein", "pflaster", "pflasterWeich", "pflasterNass", "sand", "sandSee", "strand"}


def test_laubbaeume_auf_hellem_belag_tragen_boden_hell():
    """Jeder Laubbaum, der in einer Karte mit Winter ohne Schnee meist auf hellem Belag steht (Fuß
    in der untersten Bildreihe), hat im Katalog ``boden_hell``: sonst zeigt die App den vollen
    Schleier als grauen Fleck (wsgBeetBaum in den Beeten der Glasbrücke, sb5Baum in Silicon Bay)."""
    import json
    from collections import Counter

    from pipeline.abenteuer.moebelliste import lade_moebel
    from pipeline.abenteuer.winter import jahreszeit, sorte

    katalog, standorte = lade_moebel(), {}
    from pipeline.abenteuer.kartenbau import INHALTE

    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if jahreszeit(szene) != "winter_mild":
            continue
        arten, raster = {".": szene.get("boden", "gras"), **szene.get("boeden", {})}, szene["raster"]
        for o in szene.get("objekte", []):
            angabe = katalog.get(o.get("moebel"))
            if not angabe or "feld" not in o or sorte(o["moebel"], angabe.get("art")) != "laubbaum":
                continue
            x, y = o["feld"]
            fuss = min(len(raster) - 1, y + angabe["hoehe"] // 16 - 1)
            boden = arten.get(raster[fuss][x], "") if 0 <= x < len(raster[fuss]) else ""
            standorte.setdefault(o["moebel"], Counter())[boden in HELLE_BELAEGE] += 1
    fehlt = [n for n, z in standorte.items() if z[True] > z[False] and not katalog[n].get("boden_hell")]
    assert not fehlt


def test_keine_pfuetzen_und_blumen_in_winterszenen():
    """Dauertest: Keine Szene hat Blumen im Winter oder offene Pfützen im Schnee (winterbefunde;
    Durchsicht Riverton 6.12.2026, Pfützen auf Vorplatz und Promenade im Zustand „tische-kaputt“)."""
    import json

    from pipeline.abenteuer.kartenbau import INHALTE

    befunde = []
    for pfad in sorted((INHALTE / "szenen").rglob("*.json")):
        befunde += [f"{pfad.name}: {b}" for b in winterbefunde(json.loads(pfad.read_text(encoding="utf-8")))]
    assert befunde == []
    assert winterbefunde({"jahreszeit": "winter", "objekte": [{"moebel": "rv9PfuetzeKlein"}]})
    assert not winterbefunde({"jahreszeit": "winter_mild", "objekte": [{"moebel": "pdPfuetze1"}]})


def test_lange_hecke_ganz_weiss_bis_auf_umriss_und_fuss():
    # Fotos des Autors 9.12.2026: Hecke Nord-Süd trug nur oben eine Kappe wie ein Baum.
    # Dieselben Werte prüft app/src/abenteuer/oberwelt/winter.test.ts (heckenschnee).
    from pipeline.abenteuer.schneeflaechen import heckenschnee
    from pipeline.abenteuer.winter import faerbe

    ein = [
        tuple(p)
        for p in [
            [0, 0, 0, 0],
            [30, 90, 40, 255],
            [0, 0, 0, 0],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [30, 90, 40, 255],
            [30, 90, 40, 255],
            [30, 90, 40, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [30, 90, 40, 255],
            [30, 90, 40, 255],
            [30, 90, 40, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [30, 90, 40, 255],
            [30, 90, 40, 255],
            [30, 90, 40, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
            [70, 150, 60, 255],
        ]
    ]
    aus = [
        tuple(p)
        for p in [
            [0, 0, 0, 0],
            [34, 62, 39, 255],
            [0, 0, 0, 0],
            [68, 106, 64, 255],
            [218, 217, 215, 255],
            [68, 106, 64, 255],
            [68, 106, 64, 255],
            [218, 217, 215, 255],
            [68, 106, 64, 255],
            [34, 62, 39, 255],
            [207, 205, 203, 255],
            [34, 62, 39, 255],
            [68, 106, 64, 255],
            [218, 217, 215, 255],
            [68, 106, 64, 255],
            [68, 106, 64, 255],
            [218, 217, 215, 255],
            [68, 106, 64, 255],
            [34, 62, 39, 255],
            [207, 205, 203, 255],
            [34, 62, 39, 255],
            [68, 106, 64, 255],
            [68, 106, 64, 255],
            [68, 106, 64, 255],
            [68, 106, 64, 255],
            [68, 106, 64, 255],
            [68, 106, 64, 255],
            [34, 62, 39, 255],
            [34, 62, 39, 255],
            [34, 62, 39, 255],
            [68, 106, 64, 255],
            [68, 106, 64, 255],
            [68, 106, 64, 255],
            [68, 106, 64, 255],
            [68, 106, 64, 255],
            [68, 106, 64, 255],
        ]
    ]
    assert heckenschnee(3, 12, ein) == aus
    assert faerbe("busch", "winter", 3, 12, ein) == aus  # 12 hoch, 3 breit: lange Hecke


def test_schneeflaechen_nur_im_dach():
    # Fotos des Autors 9.12.2026: kein Schleier über Fassaden; dieselben Werte in winter.test.ts.
    from pipeline.abenteuer.winter import dachschnee

    ein = [
        tuple(p)
        for p in [
            [180, 60, 50, 255],
            [8, 8, 8, 255],
            [180, 60, 50, 255],
            [180, 60, 50, 255],
            [180, 60, 50, 255],
            [180, 60, 50, 255],
            [180, 60, 50, 255],
            [180, 60, 50, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
        ]
    ]
    aus = [
        tuple(p)
        for p in [
            [220, 219, 217, 255],
            [8, 8, 8, 255],
            [220, 219, 217, 255],
            [220, 219, 217, 255],
            [220, 219, 217, 255],
            [220, 219, 217, 255],
            [220, 219, 217, 255],
            [220, 219, 217, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
            [200, 200, 190, 255],
        ]
    ]
    assert dachschnee(4, 4, ein, [[0, 0, 4, 2]]) == aus
    assert aus[0] != ein[0] and aus[1] == (8, 8, 8, 255)  # Dach weiß, dunkle Fuge bleibt
    assert aus[12][:3] != (255, 255, 255)
