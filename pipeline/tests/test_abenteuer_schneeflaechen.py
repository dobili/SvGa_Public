"""Dauertest Schneeflächen (Fotos des Autors 9.12.2026): Schnee nur auf Flächen, die zum Himmel zeigen.

Jedes Gebäude auf einer Karte mit Winter hat die Katalogangabe ``dach`` (Zeile, Stützstellen oder
Schneeflächen); ohne sie liefe die alte Suche nach der dunklen Linie wieder als Schleier über die Fassade.
Die Flächen liegen im Bild, und das Giebeldreieck wird richtig ausgeschnitten.
"""

from pipeline.abenteuer.schneeflaechen_bau import gebaeude_ohne_dach, katalog, ohne, ohne_giebel


def test_jedes_gebaeude_im_winter_hat_dach_oder_schneeflaechen():
    assert gebaeude_ohne_dach() == []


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
