"""Dauertest „Gleishöhen“ (pipeline/abenteuer/gleishoehe.py, Befund des Autors 11.12.2026).

Warum: Im Felsbogen sprang das Gleis zwischen ebenerdig und „oben auf dem Fels“, ohne Brücke oder
Rampe. Die Zahl der offenen Befunde darf nur sinken (Ziel 0); die übrigen Tests prüfen die Regel an
kleinen Rastern.
"""

from pipeline.abenteuer.gleishoehe import GEPRUEFT, alle_befunde, art_der_spalte, befunde, pruefe_szene

# Stand 11.12.2026: 0 offen (Felsbogen: Band in Reihe 18 entfernt, Lücke bei x 78 bis 85 geschlossen).
OBERGRENZE = 0


def test_offene_befunde_werden_nicht_mehr():
    offen = befunde()
    assert len(offen) <= OBERGRENZE, "\n".join(str(b) for b in offen)


def test_gepruefte_gibt_es_noch():
    schluessel = {b.schluessel for b in alle_befunde()}
    assert [k for k in GEPRUEFT if k not in schluessel] == []


def test_arten_der_spalte():
    raster = ["....", "....", "#...", "....", "#..."]
    assert art_der_spalte(raster, 0, 0, set()) == "kante"
    assert art_der_spalte(raster, 1, 0, set()) == "offen"
    assert art_der_spalte(raster, 0, 0, {0}) == "bruecke"
    assert art_der_spalte(raster, 0, 2, set()) == "einschnitt"


def test_sprung_zwischen_kante_und_offen():
    """Felsbogen bis 11.12.2026: x 17 Gleis über einem Band von einer Reihe, x 18 offener Boden."""
    szene = {
        "kante": "klippe",
        "raster": ["....", "....", "##..", "....", "...."],
        "objekte": [{"moebel": "cc4Gleis", "feld": [x, 0]} for x in range(4)],
    }
    assert [b.feld for b in pruefe_szene("probe", szene, {})] == [(2, 0)]
    szene["kante"] = None
    assert pruefe_szene("probe", szene, {}) == []


def test_tunnel_und_randspalte_ohne_sprung():
    """Wüstenstrecke 11.12.2026: Gleis unter einem Tunnelportal und die Randspalte zählen nicht."""
    szene = {
        "kante": "klippe",
        "raster": ["....", "....", "##..", "....", "...."],
        "objekte": [{"moebel": "cc4Gleis", "feld": [x, 0]} for x in range(4)],
    }
    szene["objekte"].append({"moebel": "sb9TunnelportalFlach", "feld": [1, 0]})
    assert pruefe_szene("probe", szene, {"sb9TunnelportalFlach": {"breite": 16}}) == []
    szene["raster"] = ["....", "....", "#...", "....", "...."]
    szene["objekte"].pop()
    assert pruefe_szene("probe", szene, {}) == []
    assert art_der_spalte(szene["raster"], 0, 0, set(), frozenset({0})) == "tunnel"
