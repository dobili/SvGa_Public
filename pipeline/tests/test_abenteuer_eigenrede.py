"""Tests für die Prüfung „Erzählung in der eigenen Rede“ (pipeline/abenteuer/eigenrede.py)."""

from pipeline.abenteuer.eigenrede import GEPRUEFT, alle, offene, pruefe_text

NAMEN = {"omaRuth": {"Ruth"}, "sol": {"Sol"}, "ambrose": {"Ambrose"}}


def _arten(zeile: str, sprache: str = "de") -> list[str]:
    return [b.art for b in pruefe_text(sprache, "probe", zeile, NAMEN)]


def test_dauertest_null_befunde():
    assert [b.zeile() for b in offene()] == []


def test_jede_ausnahme_wird_gebraucht():
    assert set(GEPRUEFT) <= {b.schluessel for b in alle()}


def test_oma_ruth_uebergibt_das_heft_in_ihrer_eigenen_rede():
    assert _arten("Sie legt es dir in die Hände. Nimm es mit. #sprecher:omaRuth") == ["fuerwort"]
    assert _arten("She puts it in your hands. Take it. #sprecher:omaRuth", "en") == ["fuerwort"]
    assert _arten("Sie legt es dir in die Hände. #sprecher:erzaehler") == []


def test_eigener_name_mit_handlung_auch_mitten_in_der_zeile():
    assert _arten("Sol zieht den Drachen aus der Jackentasche. #sprecher:sol") == ["name"]
    assert _arten("    - Remis. Sol nickt. Richtig gut. #sprecher:sol") == ["name"]


def test_rede_ueber_andere_ist_in_ordnung():
    assert _arten("Sie wartet auf deinen Fehler. #sprecher:ambrose") == []
    assert _arten("Er sitzt bei seinem Roboter. #sprecher:sol") == []
