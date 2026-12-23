"""Ufer nachrunden und Weg ohne Flicken (Szenenfelder ``ufer_rund`` und ``boden_glatt``, 23.12.2026).

Anlass: In Cedar Creek stand am Bootsschuppen eine eckige Bucht, im Zedernwald eine Stufe im Ufer, und im
Weg am Bach lagen rechteckige Flicken. Geprüft wird ohne Pillow und ohne das private Paket: die Linie selbst,
und dass die Rechtecke der Szenen dort liegen, wo sie wirken.
"""

import json
import math

from pipeline.abenteuer import randzug as rz
from pipeline.abenteuer import uferweg as uw
from pipeline.abenteuer.kartenbau import INHALTE, WAND, WASSER, raster

SZENEN = INHALTE / "szenen"
# Knick über je ARM Pixel Uferlinie davor und danach, ab dem ein natürliches Ufer eckig wirkt (Grad).
KNICK_HOECHSTENS = 45.0
ARM = 4.0


def _wasser(szene: dict) -> set[tuple[int, int]]:
    return {(x, y) for y, z in enumerate(raster(szene)) for x, c in enumerate(z) if c == WASSER}


def _mit(feld: str) -> dict[str, dict]:
    alle = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted(SZENEN.glob("*.json"))}
    return {name: szene for name, szene in alle.items() if szene.get(feld)}


def _entlang(zug: list, i: int, richtung: int) -> tuple[float, float]:
    """Der Punkt des Zugs, der ``ARM`` Pixel Linie von Punkt ``i`` entfernt liegt."""
    weg = 0.0
    while weg < ARM:
        k = (i + richtung) % len(zug)
        weg += math.dist(zug[i % len(zug)], zug[k])
        i = k
    return zug[i]


def _knick(zug: list, i: int) -> float:
    a, m, b = _entlang(zug, i, -1), zug[i], _entlang(zug, i, 1)
    w = math.atan2(b[1] - m[1], b[0] - m[0]) - math.atan2(m[1] - a[1], m[0] - a[0])
    return abs(math.degrees((w + math.pi) % (2 * math.pi) - math.pi))


def _groesster_knick(wasser: set, stellen: list, rund) -> float:
    drin = rz.in_rechtecken(stellen)
    zuege = rz.randzuege(wasser, lambda f, r: False, rund)
    return max(_knick(z, i) for z in zuege for i, p in enumerate(z) if drin(p))


def test_nachrunden_wirkt_nur_im_rechteck_und_hoechstens_bis_zur_schranke():
    """Bucht zwei mal zwei Felder: Außerhalb bleibt jeder Punkt gleich, innen kein Punkt zu weit weg."""
    see = {(x, y) for x in range(4, 14) for y in range(12)} | {(x, y) for x in (2, 3) for y in (5, 6)}
    zug = rz.stuetzpunkte(rz.umrisse(see, lambda f, r: False)[0])
    glatt = rz.glaette(zug)
    drin = rz.in_rechtecken([[1, 3, 4, 6]])
    neu = rz.nachgerundet(glatt, zug, drin)
    assert all(n == g for n, g, h in zip(neu, glatt, zug[0], strict=True) if not drin(h))
    assert any(n != g for n, g in zip(neu, glatt, strict=True))
    weiten = [math.dist(n, h) for n, h in zip(neu, zug[0], strict=True) if drin(h)]
    assert max(weiten) <= rz.RUND_AUSSCHLAG + 1e-6
    assert rz.in_rechtecken(None) is None


def test_ufer_der_szenen_ohne_ecken():
    """Jede Stelle aus ``ufer_rund``: vorher eine Ecke, nachher keine über ``KNICK_HOECHSTENS``."""
    szenen = _mit("ufer_rund")
    assert {"cedar-creek-aussen", "cedar-creek-aussen-samstag", "weg-cedar-riverton-zedernwald"} <= set(
        szenen
    )
    for name, szene in szenen.items():
        wasser, stellen = _wasser(szene), szene["ufer_rund"]
        vorher = _groesster_knick(wasser, stellen, None)
        nachher = _groesster_knick(wasser, stellen, rz.in_rechtecken(stellen))
        assert nachher <= KNICK_HOECHSTENS < vorher, (name, vorher, nachher)


def test_rechtecke_liegen_auf_der_karte():
    """``ufer_rund`` und ``boden_glatt``: auf der Karte; geglättet wird nur Boden (oder Kartenrand)."""
    for feld in ("ufer_rund", "boden_glatt"):
        for name, szene in _mit(feld).items():
            zeilen = raster(szene)
            for x, y, b, h in szene[feld]:
                assert x >= 0 and y >= 0 and x + b <= len(zeilen[0]) and y + h <= len(zeilen), (name, feld)
                if feld == "boden_glatt":
                    zeichen = {zeilen[j][i] for i in range(x, x + b) for j in range(y, y + h)}
                    assert zeichen <= {".", WAND} | set(szene["boeden"]), (name, zeichen)


def test_erdzacke_wird_gemeldet_und_mit_rundem_ufer_zum_grasstreifen():
    """Cedar Creek, Bucht am Bootsschuppen: ohne ``ufer_rund`` ein Befund, mit ``ufer_rund`` Wiese am Weg."""
    boeden = json.loads((INHALTE / "materialien.json").read_text(encoding="utf-8"))["boeden"]
    szene = _mit("ufer_rund")["cedar-creek-aussen"]
    ohne = {k: v for k, v in szene.items() if k != "ufer_rund"}
    assert any("(50, 31), 2 Felder" in b for b in uw.erdzacken("cedar-creek-aussen", ohne, boeden))
    assert uw.erdzacken("cedar-creek-aussen", szene, boeden) == []
    assert uw.gruenes_ufer(szene, boeden) == {(50, 31), (50, 32)}


def test_geprueft_ausnahmen_der_erdzacken_gelten_noch():
    boeden = json.loads((INHALTE / "materialien.json").read_text(encoding="utf-8"))["boeden"]
    for name, feld in uw.GEPRUEFT:
        szene = json.loads((SZENEN / f"{name}.json").read_text(encoding="utf-8"))
        assert feld in [s[0] for s in uw.zackenstuecke(szene, boeden)], (name, feld)
