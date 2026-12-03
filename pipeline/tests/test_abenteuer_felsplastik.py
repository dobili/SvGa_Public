"""Tests: plastische Felswände (``felsplastik``, ``felsfuss``), Befund des Autors 2.12.2026.

„Geht die Felswand etwas plastischer? Jetzt ist sie zwar nicht mehr gerade, sieht aber fast so aus
wie die Assets eines Waldweges statt tatsächlicher Felsen.“ Geprüft wird: helle Abbruchkante mit
Schatten darunter, Helligkeit nach unten abnehmend, wechselnde sichtbare Wandhöhe durch Geröll,
Farben aus der Palette des Bogens, gleiches Bild bei jedem Bau.
"""

from pathlib import Path

import pytest

from pipeline.tests.test_abenteuer_klippenband import FELS, SAND, WIESE, _bogen, _grund, _szene

K = 16
# Lange Wand: drei Reihen Fels über Sand, 40 Felder breit.
LANG = ["." * 40, "#" * 40, "#" * 40, "#" * 40, "s" * 40, "s" * 40, "s" * 40]


@pytest.fixture
def privat(tmp_path: Path) -> Path:
    """Privates Paket mit dem Testbogen aus ``test_abenteuer_klippenband``."""
    pytest.importorskip("PIL")
    from pipeline.abenteuer.kartenbau import INHALTE, lade

    pfad = tmp_path / lade(INHALTE / "materialien.json")["boegen"]["gelaende"]
    pfad.parent.mkdir(parents=True)
    _bogen().save(pfad)
    return tmp_path


def _hell(p) -> int:
    return p[0] * 3 + p[1] * 6 + p[2]


def _wand(privat: Path):
    from pipeline.abenteuer.klippenbild import veredle

    szene = _szene(LANG, boeden={"s": "sand"})
    return veredle(szene, _grund(szene, {".": WIESE, "s": SAND}), privat)


def _felsspalte(bild, x: int) -> list[int]:
    """Zeilen der Spalte x im Wandbereich, die nicht Wiese oder Sand sind (Fels, Geröll)."""
    return [y for y in range(K // 2, 4 * K) if bild.getpixel((x, y)) not in (WIESE, SAND)]


def test_rampe_bleibt_in_der_palette_und_steigt():
    pytest.importorskip("PIL")  # felsplastik zeichnet mit Pillow
    from pipeline.abenteuer.felsplastik import rampe

    leiter = ((60, 40, 30, 255), (90, 122, 58, 255), (120, 80, 60, 255), (180, 130, 90, 255))
    r = rampe(leiter, (40, 40, 60, 255))
    assert (90, 122, 58, 255) not in r  # Moos gehört nicht zur Felsleiter
    assert [_hell(f) for f in r] == sorted(_hell(f) for f in r)
    assert set(leiter) - {(90, 122, 58, 255)} <= set(r)


def test_abbruchkante_hell_mit_schatten_darunter(privat: Path):
    """Die oberste Felszeile ist heller als die Wand, direkt darunter liegt ein dunkler Überhang."""
    bild = _wand(privat)
    hell, dunkel, mitte = 0, 0, 0
    for x in range(2 * K, 38 * K, 3):
        zeilen = _felsspalte(bild, x)
        oben = zeilen[0]
        lippe = _hell(bild.getpixel((x, oben)))
        schatten = min(_hell(bild.getpixel((x, oben + d))) for d in range(2, 6))
        koerper = _hell(bild.getpixel((x, oben + 10)))
        hell += lippe > koerper
        dunkel += schatten < koerper
        mitte += 1
    # Der Testbogen hat nur einen Felston (Leiter aus drei Tönen): oft gleich hell, nie dunkler.
    assert hell > 0.6 * mitte and dunkel > 0.8 * mitte


def test_helligkeit_nimmt_nach_unten_ab(privat: Path):
    bild = _wand(privat)
    oben = unten = 0
    for x in range(2 * K, 38 * K):
        zeilen = _felsspalte(bild, x)
        oben += _hell(bild.getpixel((x, zeilen[0] + 8)))
        unten += _hell(bild.getpixel((x, zeilen[0] + 22)))
    assert oben > unten


def test_geroell_laesst_die_wand_verschieden_hoch_erscheinen(privat: Path):
    """Geröllkegel verdecken die Wand unten verschieden hoch: Die Berührungslinie Fels–Geröll
    (dunkelste Zeile über dem Geröll) liegt nicht überall gleich hoch."""
    from pipeline.abenteuer import felsfuss

    stuecke_hoehen = {round(felsfuss._deckung(a, "probe.aussen")) for a in range(0, 40 * K)}
    assert max(stuecke_hoehen) - min(stuecke_hoehen) >= 6
    bild = _wand(privat)
    assert any(bild.getpixel((x, 4 * K - 3)) not in (WIESE, SAND, FELS) for x in range(K, 39 * K))


def test_gleiches_bild_bei_jedem_bau(privat: Path):
    pytest.importorskip("PIL")
    a, b = _wand(privat), _wand(privat)
    assert list(a.get_flattened_data()) == list(b.get_flattened_data())
