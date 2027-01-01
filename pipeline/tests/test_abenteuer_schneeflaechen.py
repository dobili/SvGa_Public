"""Dauertest Schneeflächen (Fotos des Autors 9.12.2026): Schnee nur auf Flächen, die zum Himmel zeigen.

Jedes Gebäude auf einer Karte mit Winter hat die Katalogangabe ``dach`` (Zeile, Stützstellen oder
Schneeflächen); ohne sie liefe die alte Suche nach der dunklen Linie wieder als Schleier über die Fassade.
Die Flächen liegen im Bild, und das Giebeldreieck wird richtig ausgeschnitten.
"""

import json

from pipeline.abenteuer import schneeflaechen_bau as B
from pipeline.abenteuer.schneeflaechen_bau import (
    gebaeude_ohne_dach,
    katalog,
    ohne,
    ohne_giebel,
    winterkarten,
)


def test_jedes_gebaeude_im_winter_hat_dach_oder_schneeflaechen():
    assert gebaeude_ohne_dach() == []


def test_winterkarten_kommen_aus_orte_json():
    """Fund D11 (22.12.2026): Eine feste Liste kannte Summit City und die Hochebene nicht. Jede Fassung einer
    Karte mit Schnee zählt, Karten mit mildem Winter nicht."""
    karten = winterkarten()
    for szene in ("summit-city-aussen", "hochebene-schule-vor-diplom", "riverton-aussen-nachspiel"):
        assert szene in karten
    assert "weg-cedar-riverton-bahndamm" not in karten


def test_schneeflaechen_liegen_im_bild():
    befunde = []
    for name, angabe in katalog().items():
        dach = angabe.get("dach")
        if not isinstance(dach, list) or (dach and not isinstance(dach[0], list)):
            continue
        for x0, y0, x1, y1 in dach:
            if not (0 <= x0 < x1 <= angabe["breite"] and 0 <= y0 < y1 <= angabe["hoehe"]):
                befunde.append(f"{name}: {[x0, y0, x1, y1]}")
    assert befunde == []


def test_rechteck_ohne_loch_und_giebel():
    assert ohne([0, 0, 10, 10], [20, 20, 30, 30]) == [[0, 0, 10, 10]]
    assert sorted(ohne([0, 0, 10, 10], [4, 4, 6, 6])) == [
        [0, 0, 10, 4],
        [0, 4, 4, 6],
        [0, 6, 10, 10],
        [6, 4, 10, 6],
    ]
    flaechen = ohne_giebel([[0, 0, 48, 36]], (24, 26, 0, 48, 36))
    innen = (24, 33)  # unter der Spitze in der Giebelfront: kein Schnee
    assert not any(x0 <= innen[0] < x1 and y0 <= innen[1] < y1 for x0, y0, x1, y1 in flaechen)
    assert any(x0 <= 2 < x1 and y0 <= 10 < y1 for x0, y0, x1, y1 in flaechen)  # Dach daneben bleibt


def test_katalog_folgt_bauteilen_und_giebeln():
    """Befund des Autors 10.12.2026, Nr. 42: Schnee lag auf Giebelfronten und Schildern. Jede Schneefläche
    im Katalog muss der Ableitung aus Bauteilen, Giebeln (GIEBEL, FARMHAUS1) und HAND entsprechen, damit
    eine Korrektur dort nicht an einem alten Katalogwert vorbeigeht (neu schreiben: --schreiben)."""
    from pipeline.abenteuer.schneeflaechen import ist_flaechenliste

    bauteile = json.loads((B.INHALTE / "katalog_korrekturen" / "bauteile.json").read_text(encoding="utf-8"))
    abweichend = []
    for name, angabe in B.katalog().items():
        dach = angabe.get("dach")
        abgeleitet = name in bauteile or name in B.HAND or name in B.FARMHAUS1
        if dach is None or not ist_flaechenliste(dach) or not abgeleitet:
            continue
        if sorted(map(tuple, B.schneeflaechen(name, bauteile))) != sorted(map(tuple, dach)):
            abweichend.append(name)
    assert abweichend == []


def test_farmhaus_ohne_fluegelwand_und_holzgiebel():
    flaechen = B.farmhaus1()
    assert not any(x0 <= 88 < x1 and y0 <= 90 < y1 for x0, y0, x1, y1 in flaechen), "Holzgiebel frei"
    assert not any(x0 <= 50 < x1 and y0 <= 114 < y1 for x0, y0, x1, y1 in flaechen), "Flügelwand frei"
    assert any(x0 <= 4 < x1 and y0 <= 126 < y1 for x0, y0, x1, y1 in flaechen), "linke Traufe mit Schnee"


def test_umriss_scheint_im_schnee_durch_nur_mit_dach_umriss():
    """Fund D6 (22.12.2026): Der Wasserturm in Riverton verlor vor Schnee seine Form. Mit ``dach_umriss``
    scheint der dunkle Rand grau durch den Schnee (Wunsch des Autors), neben dem Dach bleibt er dunkel;
    gleiche Farben wie in winterumriss.test.ts."""
    from pipeline.abenteuer.schneeflaechen import flaechenschnee, umriss_bewahrt

    dunkel, braun = (58, 58, 80, 255), (123, 91, 58, 255)
    alt = [dunkel] * 3 + [dunkel, braun, dunkel] * 2 + [dunkel] * 3
    neu = flaechenschnee(3, 4, alt, [[0, 0, 3, 4]])
    assert neu[0] != dunkel
    fertig = umriss_bewahrt(3, 4, alt, neu, [[0, 0, 3, 4]])
    assert fertig[0] == fertig[3] == (134, 133, 143, 255)
    assert fertig[4] == (214, 213, 211, 255)
    wand = umriss_bewahrt(3, 4, alt, flaechenschnee(3, 4, alt, [[0, 0, 3, 2]]), [[0, 0, 3, 2]])
    assert wand[0] == (134, 133, 143, 255) and wand[9] == dunkel
    assert B.katalog()["rv5Wasserturm"]["dach_umriss"] is True


def test_heller_dachstreifen_unterbricht_den_umriss_nicht():
    """Wohnwagen Riverton (22.12.2026): Der helle Dachstreifen reicht bis an den Rand, dort riss der dunkle
    Umriss ab. Zwischen zwei dunklen Randpixeln schließt er sich, das helle Ende unten bleibt Schnee;
    gleiche Farben wie in winterumriss.test.ts."""
    from pipeline.abenteuer.schneeflaechen import flaechenschnee, umriss_bewahrt

    dunkel, spaeter, hell = (58, 58, 80, 255), (40, 40, 60, 255), (200, 200, 210, 255)
    alt = [dunkel, hell, hell, spaeter, hell, hell]
    neu = flaechenschnee(1, 6, alt, [[0, 0, 1, 6]])
    fertig = umriss_bewahrt(1, 6, alt, neu, [[0, 0, 1, 6]])
    assert fertig[:4] == [(134, 133, 143, 255)] * 2 + [(122, 122, 130, 255)] * 2
    assert fertig[4:] == neu[4:]


def test_jedes_verschneite_dach_zeigt_seinen_rand():
    """Wunsch des Autors 22.12.2026: Der Dachrand scheint durch den Schnee, bei allen Häusern gleich. Ein
    neues Gebäude auf einer Schneekarte braucht ``dach_umriss`` (ohne Dach, etwa die Fabrikruine, nicht)."""
    katalog = B.katalog()
    namen = {
        o.get("moebel")
        for szene in winterkarten()
        for o in json.loads((B.INHALTE / "szenen" / f"{szene}.json").read_text(encoding="utf-8"))["objekte"]
    }
    haeuser = [n for n in namen if katalog.get(n, {}).get("art") in ("gebaeude", "haus")]
    assert sorted(n for n in haeuser if katalog[n].get("dach") and not katalog[n].get("dach_umriss")) == []


def test_bruecke_mit_leerer_dachliste_traegt_keine_kappe():
    # Kanalweg, 2.1.2027: Die Bohlen trugen oben eine Kappe wie ein Baum (gleicher Fall in der App).
    from pipeline.abenteuer.winter import faerbe

    bohlen = [(214, 160, 86, 255)] * 10
    mit_kappe = faerbe("sonst", "winter", 1, 10, bohlen)
    ohne = faerbe("sonst", "winter", 1, 10, bohlen, [])
    assert mit_kappe[0] != mit_kappe[9]
    assert set(ohne) == {ohne[0]}
