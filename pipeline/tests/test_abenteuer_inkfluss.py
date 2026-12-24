"""Zweige mehrzeiliger Bedingungsblöcke im Ink-Leser (pipeline/abenteuer/inkfluss.py).

Warum: Der Leser ließ jeden Zweig in den nächsten weiterlaufen (``- else:`` war für ihn eine
gewöhnliche Zeile) und führte immer auch am Block vorbei. Die Werkzeuge rechneten so Wege beider
Zweige zusammen (gehdauer.py: Pruitt am Grab, ghost-town-aussen.ink, 3.12.2026). Ink nimmt genau
einen Zweig; jeder Test hält eine Form an einem kleinen Beispiel fest.
"""

import pytest

from pipeline.abenteuer.inkfluss import Fluss, erreichbar, lies


def _zeile(fluss: Fluss, text: str) -> int:
    """Index der Zeile, die mit diesem Text beginnt (nach Einrückung)."""
    return next(i for i, z in enumerate(fluss.zeilen) if z.text.strip().startswith(text))


def _wege(quelle: str, start: str = "start") -> set[str]:
    """Die Texte der Zeilen, die vom Knoten ``start`` aus erreichbar sind."""
    fluss = lies(quelle)
    return {fluss.zeilen[i].text.strip() for i in erreichbar(fluss, fluss.namen[(start,)])}


def _folgt(quelle: str, von: str, nach: str) -> bool:
    """Wahr, wenn ``nach`` von der Zeile ``von`` aus erreichbar ist."""
    fluss = lies(quelle)
    return _zeile(fluss, nach) in erreichbar(fluss, _zeile(fluss, von))


# Form wie in ghost-town-aussen.ink, grab_erstes: erster Zweig ohne Strich, dann „- else:“.
WENN_SONST = """
=== start ===
{not bekannt:
    Erster Zweig.
- else:
    Zweiter Zweig.
}
Danach.
-> END
"""


def test_erster_zweig_laeuft_nicht_ins_else() -> None:
    assert not _folgt(WENN_SONST, "Erster Zweig.", "Zweiter Zweig.")
    assert _folgt(WENN_SONST, "Erster Zweig.", "Danach.")
    assert _folgt(WENN_SONST, "Zweiter Zweig.", "Danach.")


def test_mit_else_kein_weg_am_block_vorbei() -> None:
    fluss = lies(WENN_SONST)
    ohne_zweige = erreichbar(fluss, fluss.namen[("start",)], ohne=_zeile(fluss, "Erster Zweig."))
    assert _zeile(fluss, "Danach.") in ohne_zweige  # über den Zweig „- else:“
    kopf = _zeile(fluss, "{not bekannt:")
    assert _zeile(fluss, "}") not in fluss.nachfolger[kopf]


def test_ohne_else_auch_am_block_vorbei() -> None:
    quelle = "=== start ===\n{bekannt:\n    Nur bekannt.\n}\nDanach.\n-> END\n"
    fluss = lies(quelle)
    assert _zeile(fluss, "}") in fluss.nachfolger[_zeile(fluss, "{bekannt:")]
    assert _wege(quelle) >= {"Nur bekannt.", "Danach."}


# Form „{ - a: … - b: … }“ mit mehreren Bedingungen.
FAELLE = """
=== start ===
{
- a:
    Fall A.
- b:
    Fall B.
- else:
    Sonst.
}
Danach.
-> END
"""


def test_faelle_getrennt() -> None:
    assert not _folgt(FAELLE, "Fall A.", "Fall B.")
    assert not _folgt(FAELLE, "Fall B.", "Sonst.")
    assert _folgt(FAELLE, "Fall A.", "Danach.")
    assert _wege(FAELLE) >= {"Fall A.", "Fall B.", "Sonst.", "Danach."}


# Switch-Form „{ x: - 1: … - 2: … }“, ohne else: auch kein Fall ist möglich.
SWITCH = """
=== start ===
{x:
- 1:
    Eins.
- 2: Zwei auf der Zeile. -> weg
}
Danach.
-> END
=== weg ===
Weg.
-> END
"""


def test_switch_getrennt_und_vorbei() -> None:
    assert not _folgt(SWITCH, "Eins.", "- 2:")
    assert _folgt(SWITCH, "Eins.", "Danach.")
    assert not _folgt(SWITCH, "- 2:", "Danach.")  # die Umleitung beendet den Zweig
    fluss = lies(SWITCH)
    assert _zeile(fluss, "}") in fluss.nachfolger[_zeile(fluss, "{x:")]


# Verschachtelt: Der innere Block endet, dann endet der äußere Zweig.
VERSCHACHTELT = """
=== start ===
{aussen:
    {innen:
        Innen ja.
    - else:
        Innen nein.
    }
    Außen weiter.
- else:
    Außen nein.
}
Danach.
-> END
"""


def test_verschachtelt() -> None:
    assert not _folgt(VERSCHACHTELT, "Innen ja.", "Innen nein.")
    assert _folgt(VERSCHACHTELT, "Innen ja.", "Außen weiter.")
    assert not _folgt(VERSCHACHTELT, "Außen weiter.", "Außen nein.")
    assert not _folgt(VERSCHACHTELT, "Innen nein.", "Außen nein.")
    assert _folgt(VERSCHACHTELT, "Innen nein.", "Danach.")


def test_innerer_block_am_zweigende() -> None:
    quelle = "=== start ===\n{a:\n    {b:\n        B.\n    }\n- else:\n    Nicht A.\n}\nDanach.\n-> END\n"
    assert not _folgt(quelle, "B.", "Nicht A.")
    assert _folgt(quelle, "B.", "Danach.")


def test_derselbe_text_wird_einmal_zerlegt_und_bleibt_fest():
    """Alle Prüfer teilen sich das Ergebnis (24.12.2026): Keiner darf es für die anderen verändern."""
    text = "== a ==\nHallo.\n-> b\n== b ==\nTschüss.\n-> END\n"
    fluss = lies(text)
    assert lies(text) is fluss
    assert lies(text + "Mehr.\n") is not fluss
    with pytest.raises(AttributeError):
        fluss.zeilen.append(fluss.zeilen[0])
    with pytest.raises(AttributeError):
        fluss.nachfolger[0].add(5)
    with pytest.raises(TypeError):
        fluss.nachfolger[0] = set()
