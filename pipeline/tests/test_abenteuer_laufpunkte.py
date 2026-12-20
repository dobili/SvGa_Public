"""Tests der gemeinsamen Lesart von Statistenwegen (laufpunkte.py, Freigabe des Autors 20.12.2026).

Mehrpunktwege (``weg``, ``wegart``, ``halt``) und das alte Paar ``von``/``bis`` ergeben dieselbe
Darstellung; statistenweg.py und laufbahn.py prüfen damit alle Abschnitte. Ohne privates Paket.
"""

from pipeline.abenteuer import laufbahn as LB
from pipeline.abenteuer import laufpunkte as L
from pipeline.abenteuer.statistenweg import befunde_der_szene


def statist(**eig: str) -> dict:
    return {"name": "jogger", "typ": "statist", "feld": [1, 1], "eigenschaften": eig}


def test_von_bis_und_weg_ergeben_dieselben_punkte():
    alt = L.laufweg(statist(von="1,1", bis="4,1"))
    neu = L.laufweg(statist(weg="1,1 4,1"))
    assert alt and neu and alt.punkte == neu.punkte == ((1, 1), (4, 1))
    assert alt.art == neu.art == "hin_zurueck" and neu.mehrpunkt and not alt.mehrpunkt


def test_weg_geht_vor_von_bis_und_steht_ohne_bewegung():
    w = L.laufweg(statist(weg="1,1 4,1 4,3", wegart="runde", halt="4,1:5", von="9,9", bis="9,8"))
    assert w and w.punkte == ((1, 1), (4, 1), (4, 3)) and w.halte == {(4, 1): 5.0}
    assert L.laufweg(statist(von="2,2", bis="2,2")) is None
    assert L.laufweg({"typ": "tier", "eigenschaften": {"weg": "1,1 2,1"}}) is None


def test_abschnitte_je_wegart():
    w = L.laufweg(statist(weg="0,0 2,0 2,2"))
    assert w and L.abschnitte(w) == [((0, 0), (2, 0)), ((2, 0), (2, 2)), ((2, 2), (2, 0)), ((2, 0), (0, 0))]
    r = L.laufweg(statist(weg="0,0 2,0 2,2", wegart="runde"))
    assert r and L.abschnitte(r)[-1] == ((2, 2), (0, 0))
    d = L.laufweg(statist(weg="0,0 2,0 2,2", wegart="durch"))
    assert d and len(L.abschnitte(d)) == 2
    # Rückweg der Runde: erst waagerecht (2,2) → (0,2), dann hoch; die Ecke liegt anders als hin.
    assert (0, 2) in L.kacheln(r) and (0, 2) not in L.kacheln(w)


def test_formatbefunde():
    assert L.formatbefunde(statist(weg="1,1 4,1", wegart="runde", halt="4,1:3")) == []
    assert len(L.formatbefunde(statist(weg="1,1"))) == 1
    assert len(L.formatbefunde(statist(weg="1,1 2,1", wegart="kreis"))) == 1
    assert len(L.formatbefunde(statist(von="1,1", bis="2,1", wegart="runde"))) == 1
    assert len(L.formatbefunde(statist(weg="1,1 2,1", halt="7,7:3"))) == 1


SZENE = {
    "karte": "probe.karte",
    "raster": ["#######", "#.....#", "#.###.#", "#.....#", "#######"],
    "objekte": [],
    "ausloeser": [{"name": "tuer", "feld": [5, 3], "eigenschaften": {"durchgang": "unten"}}],
}


def test_statistenweg_prueft_jeden_abschnitt_und_den_ausgang():
    um_die_wand = {**SZENE, "belebung": [statist(weg="1,1 5,1 5,3 1,3", wegart="runde")]}
    assert befunde_der_szene("probe", um_die_wand, {}) == []
    quer_durch = {**SZENE, "belebung": [statist(weg="1,1 1,3 5,3 3,1")]}
    assert len(befunde_der_szene("probe", quer_durch, {})) == 1
    an_der_tuer = {**SZENE, "belebung": [statist(weg="1,1 5,1 5,2", wegart="durch")]}
    assert befunde_der_szene("probe", an_der_tuer, {}) == []
    mitten = {**SZENE, "belebung": [statist(weg="5,3 1,3 1,1", wegart="durch")]}
    assert ["fort" in t for t in befunde_der_szene("probe", mitten, {})] == [True]


def test_laufbahn_misst_jeden_abschnitt_quer():
    # Senkrechter Pfad x 16 bis 19, dann ein waagrechter Pfad y 21 bis 24 nach rechts.
    frei = {(x, y) for x in range(16, 20) for y in range(25)} | {
        (x, y) for x in range(16, 40) for y in range(21, 25)
    }
    w = L.laufweg(statist(weg="17,0 17,22 35,22"))
    assert w and len(LB.mitten_im_weg(w, frei)) > LB.MINDEST
    rand = L.laufweg(statist(weg="16,0 16,24 35,24"))
    assert rand and LB.mitten_im_weg(rand, frei) == []


def test_laufbahn_teilt_schraege_abschnitte_eines_mehrpunktwegs():
    # Waagrechter Pfad y 10 bis 13 (4 breit), darüber und darunter zu; ein schräger Abschnitt von
    # (2, 13) nach (30, 10) läuft in der App erst auf y 13 (Rand), dann senkrecht bei x 30 hinauf.
    frei = {(x, y) for x in range(40) for y in range(10, 14)}
    schraeg = L.laufweg(statist(weg="2,13 30,10"))
    assert schraeg and LB.mitten_im_weg(schraeg, frei) == []
    # Als altes Paar von/bis bleibt es die gerade Linie (quer durch die Mitte).
    alt = L.laufweg(statist(von="2,13", bis="30,10"))
    assert alt and len(LB.mitten_im_weg(alt, frei)) >= LB.MINDEST
