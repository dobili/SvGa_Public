"""Dauertest „Tunnelportale“ (pipeline/abenteuer/tunnelportal.py, Befund des Autors 11.12.2026).

Warum: Die Portale der Wüstenstrecke standen frei auf Sand und auf der Kante eines Felsbands, und ein
waagrechtes Gleis fuhr seitlich in ein Portal, das von vorn gezeichnet ist. Die Zahl der offenen
Befunde darf nur sinken (Ziel 0); die übrigen Tests prüfen die Regeln an kleinen Rastern.
"""

from pipeline.abenteuer.tunnelportal import GEPRUEFT, alle_befunde, befunde, offene_felsfelder, pruefe_portal

# Stand 12.12.2026: 0 offen. Das Betonportal am Westrand von Silicon Bay stand mitten auf der Straße
# (Straßenbahn im Asphalt); es ist weg, die Straßenbahn läuft am Rand aus der Karte.
OBERGRENZE = 0


def test_offene_befunde_werden_nicht_mehr():
    offen = befunde()
    assert len(offen) <= OBERGRENZE, "\n".join(str(b) for b in offen)


def test_gepruefte_gibt_es_noch():
    schluessel = {b.schluessel for b in alle_befunde()}
    assert [k for k in GEPRUEFT if k not in schluessel] == []


def test_wuestenstrecke_ohne_befund():
    offen = [b for b in befunde() if b.szene.startswith("weg-delacroix-desert")]
    assert offen == [], "\n".join(str(b) for b in offen)


def test_fels_ueber_und_neben_dem_bild():
    """Portal auf (1,3) bis (2,4): darüber 3 Reihen Fels, daneben Fels, nur der Fuß ist offen."""
    zeilen = ["####", "####", "####", "####", "...."]
    assert offene_felsfelder(zeilen, (1, 2, 3, 4)) == []
    zeilen[1] = "#..#"
    assert offene_felsfelder(zeilen, (1, 2, 3, 4)) == [(1, 1), (2, 1)]
    assert offene_felsfelder(["#..#", "#..#"], (1, 2, 0, 1)) == []  # Rand oben zählt als Fels


def test_fahrtrichtung():
    zeilen = ["#####"] * 4 + ["....."]
    rechteck = (1, 3, 2, 3)
    senkrecht = {(2, 4)}
    assert pruefe_portal("front", rechteck, zeilen, senkrecht, set()) == []
    arten = [a for a, _ in pruefe_portal("front", rechteck, zeilen, {(4, 3)}, {(4, 3)})]
    assert arten == ["front_ohne_senkrecht", "front_quer"]
    assert [a for a, _ in pruefe_portal("seite", rechteck, zeilen, {(4, 3)}, {(4, 3)})] == []
