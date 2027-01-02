"""Dauertest: Jede Tür draußen passt zur Figur, ohne Ausnahmeliste (tuerobergrenze.py, 1.1.2027)."""

from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.tuerobergrenze import GRENZEN, befund, pruefe, pruefe_szene, tuerblaetter


def _befunde(name: str, massstab: float) -> list[str]:
    szene = {"art": "aussen", "objekte": [{"moebel": name, "feld": [7, 17], "massstab": massstab}]}
    return pruefe_szene(szene, lade_moebel())


def test_antiquariat_und_blockhuette_zu_gross_sind_befunde():
    """Die beiden Fälle, die der Autor am 1.1.2027 fotografiert hat."""
    assert _befunde("ds6BahnhofAlt", 1) and not _befunde("ds6BahnhofAlt", 0.8)
    assert _befunde("ld14BlockhuetteKamin", 1.5) and not _befunde("ld14BlockhuetteKamin", 1)


def test_zu_kleine_tuer_und_zu_hohe_fluegeltuer_sind_befunde():
    assert _befunde("ld14BlockhuetteKamin", 0.7)
    assert _befunde("iw18KantineBreit", 1) and not _befunde("iw18KantineBreit", 0.8)
    assert befund({"sorte": "tuer", "blatt": 1.4, "rahmen": 1.4, "breite": 0.5})


def test_kirche_hat_eine_eigene_grenze():
    """Kirchen stehen in voller Größe, aber auch ihr Portal hat eine Grenze."""
    assert not _befunde("iw5Kirche", 1) and not _befunde("iw5Kirche", 1.15)
    assert _befunde("iw5Kirche", 1.2)


def test_jede_andere_sorte_hat_einen_grund():
    for bild, angabe in tuerblaetter()["sorten"].items():
        assert angabe["sorte"] in GRENZEN, bild
        assert len(angabe["grund"]) > 15, bild


def test_kein_haus_zu_gross_oder_zu_klein_fuer_die_figur():
    assert pruefe() == []
