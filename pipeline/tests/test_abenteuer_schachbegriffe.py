"""Dauertest für pipeline/abenteuer/schachbegriffe.py (Spieltest P3, MENSCHLICHES_AUGE S7)."""

from pipeline.abenteuer import schachbegriffe as sb


def _regeln(text: str) -> set[str]:
    return {f.regel for f in sb.pruefe_zeile("probe", text, sb.kleine_fachwoerter())}


def test_dauertest_keine_falschen_schachbegriffe_in_den_spieltexten():
    funde = sb.alle_funde()
    assert funde == [], "\n".join(str(f) for f in funde)


def test_englische_begriffe_und_notation_fallen_auf():
    assert "englisch" in _regeln("Der Bishop zieht schräg.")
    assert "notation" in _regeln("Spiel Qh5, dann Nf3.")
    assert "notation" not in _regeln("Spiel Dh5, dann Sf3.")


def test_buchbegriffe_und_synonyme():
    assert "synonym" in _regeln("Ein Bischof schlägt den Bauern.")
    assert "kleinschreibung" in _regeln("Das ist eine klassische fesselung.")
    assert "kleinschreibung" not in _regeln("Du lässt die Figur hängen.")


def test_bewegung_der_figuren_nach_dem_buch():
    assert "bewegung" in _regeln("Der Läufer zieht geradeaus.")
    assert "bewegung" not in _regeln("Der Läufer zieht nicht geradeaus.")
    # zwei Teilsätze: der Springer springt, der Läufer gibt Schach
    assert "bewegung" not in _regeln("Der Springer springt weg, der Läufer gibt Schach.")


def test_figurwerte_und_feldnamen():
    assert "wert" in _regeln("Die Dame ist 8 Punkte wert.")
    assert "wert" not in _regeln("Die Dame ist 9 Punkte wert.")
    assert "feld" in _regeln("Zieh nach e9, dann weiter.")
