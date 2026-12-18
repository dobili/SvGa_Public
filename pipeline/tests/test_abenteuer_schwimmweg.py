"""Dauertest: Schwimmer bleiben im Wasser (pipeline/abenteuer/schwimmweg.py, Befund 25.11.2026 abends)."""

import pytest

# Das Raster kommt aus klippenbild.py und braucht Pillow; der Pipeline-Job in Actions hat es nicht
# (Sammelfehler am 25.11.2026). Ohne Pillow wird die Prüfung übersprungen wie die anderen Bildtests.
pytest.importorskip("PIL.Image")

from pipeline.abenteuer import schwimmweg as S  # noqa: E402
from pipeline.abenteuer.schwimmweg import alle_befunde, befunde, laufweg, moebelfelder  # noqa: E402


def test_laufweg_erst_waagerecht_dann_senkrecht():
    assert laufweg((1, 1), (3, 2)) == [(1, 1), (2, 1), (3, 1), (3, 2)]


def test_l_weg_an_land_wird_gefunden():
    # Hinweg über Wasser, Rückweg (erst waagerecht) über Land: Befund.
    szene = {
        "raster": ["~~~", "~..", "~~~"],
        "belebung": [
            {
                "name": "ente",
                "typ": "tier",
                "feld": [0, 0],
                "eigenschaften": {"von": "0,0", "bis": "2,2", "verhalten": "schwimmen"},
            }
        ],
    }
    assert befunde(szene)


def test_weg_unter_einem_boot_wird_gefunden():
    # Befund des Autors 29.11.2026: Enten schwimmen über ein Boot. Alles Wasser, aber auf (1, 0)
    # liegt ein Ruderboot.
    szene = {
        "raster": ["~~~"],
        "belebung": [
            {
                "name": "enten",
                "typ": "tier",
                "feld": [0, 0],
                "eigenschaften": {"von": "0,0", "bis": "2,0", "verhalten": "schwimmen"},
            }
        ],
    }
    assert befunde(szene, moebel={}) == []
    assert befunde(szene, moebel={(1, 0): "ld5Ruderboot"}) == ["enten: (1, 0) unter ld5Ruderboot (1 Felder)"]


def test_seerosen_sind_durchschwimmbar():
    # Möbel der Art „pflanze“ (Seerosen, Schilf) zählen nicht: Die Ente im Park schwimmt hindurch.
    felder = moebelfelder({"datei": "karten/maple-falls-park.json", "raster": [], "belebung": []})
    assert "mf27Seerose1" not in felder.values()
    assert felder  # Bänke, Bäume und Steg der Karte zählen


def test_alle_szenen_ohne_befund():
    assert alle_befunde() == {}


def test_landverhalten_im_wasser_wird_gefunden():
    # Befund des Autors 9.12.2026 (Ente pickte im Wasser): grasen gehört an Land.
    from pipeline.abenteuer.schwimmweg import landtiere_im_wasser

    szene = {
        "raster": ["~~.", "~~."],
        "belebung": [
            {"name": "ente", "typ": "tier", "feld": [0, 0], "eigenschaften": {"verhalten": "grasen"}},
            {"name": "gans", "typ": "tier", "feld": [2, 0], "eigenschaften": {"verhalten": "grasen"}},
        ],
    }
    assert landtiere_im_wasser(szene) == ["ente: grasen auf Wasser (0, 0) (1 Felder)"]


def test_schwimmer_ohne_schwimmbild_wird_gefunden():
    """Befund des Autors 10.12.2026, Nr. 35: Gans und Möwe haben kein Schwimmbild, die Ente schon."""
    szene = {
        "belebung": [
            {"name": "gans1", "typ": "tier", "feld": [1, 1], "eigenschaften": {"verhalten": "schwimmen"}},
            {"name": "moewe", "typ": "tier", "feld": [2, 1], "eigenschaften": {"verhalten": "schwimmen"}},
            {"name": "enten", "typ": "tier", "feld": [3, 1], "eigenschaften": {"verhalten": "schwimmen"}},
        ]
    }
    assert [b.split(":")[0] for b in S.schwimmer_ohne_schwimmbild(szene)] == ["gans1", "moewe"]


def test_rast_auf_wasser_mit_scharfeldern():
    """Befund des Autors 10.12.2026, Nr. 35: Möwen rasteten über dem Wasser und standen darauf. Seit B22
    (18.12.2026) zählen die Nachbarfelder einer Schar mit, wie die App sie setzt (tiere.ts)."""
    szene = {
        "raster": ["~~..", "~~.."],
        "belebung": [
            {
                "name": "moewen",
                "typ": "tier",
                "feld": [2, 0],
                "eigenschaften": {"verhalten": "fliegen", "von": "0,0", "bis": "3,1"},
            },
            {"name": "libellen", "typ": "tier", "feld": [0, 1], "eigenschaften": {"verhalten": "fliegen"}},
        ],
    }
    assert S.rast_auf_wasser(szene) == ["moewen: Rast auf Wasser (1, 0)", "moewen: Rast auf Wasser (0, 0)"]


def test_rast_auf_wasser_auch_mit_schwimmbild():
    """Befund B22 (18.12.2026): Pelikane mit verhalten fliegen standen im Wasser, obwohl die Art ein
    Schwimmbild hat; die App zeichnet rastende Tiere stehend. Watvögel (Reiher) dürfen im Wasser stehen."""
    szene = {
        "raster": ["~~~~", "~~~~"],
        "belebung": [
            {"name": "pelikan", "typ": "tier", "feld": [0, 0], "eigenschaften": {"verhalten": "fliegen"}},
            {"name": "reiher", "typ": "tier", "feld": [2, 0], "eigenschaften": {"verhalten": "fliegen"}},
        ],
    }
    assert S.rast_auf_wasser(szene) == ["pelikan: Rast auf Wasser (0, 0)"]
