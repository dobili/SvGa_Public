"""Dauertest der Prüfung „Ansehen oder Person“ (pipeline/abenteuer/ansehenperson.py, Befund 37).

Seit S2 die 30 Fälle durchgegangen ist (10.12.2026: Ruben und Imogen in Lockport als Figuren mit
ihrem Dialog, die übrigen mit Grund in GEPRUEFT), gilt „0 Befunde“: Ein neuer Auslöser, dessen
Dialog eine Person meint, wird behoben oder mit Grund eingetragen.
"""

from pipeline.abenteuer import ansehenperson


def test_knotentext_liest_einen_knoten():
    text = ansehenperson.knotentext("lockport-aussen.kai")
    assert "#sprecher:ruben" in text
    assert "=== kai_auswahl" not in text


def test_befunde_laufen_und_nennen_art_und_dialog():
    zeilen = ansehenperson.befunde()
    assert all(any(a in z for a in ("spricht", "genannt", "ohne_figur")) for z in zeilen)
    assert zeilen == [], "\n".join(zeilen)


def test_geprueft_hat_nur_gruende_und_keine_toten_eintraege():
    """Jeder Eintrag in GEPRUEFT hat einen Grund und trifft noch einen Auslöser seiner Karte."""
    gepruefte = dict(ansehenperson.GEPRUEFT)
    ansehenperson.GEPRUEFT.clear()
    try:
        offen = ansehenperson.befunde()
    finally:
        ansehenperson.GEPRUEFT.update(gepruefte)
    for (karte, ausloeser, figur), grund in gepruefte.items():
        assert grund.strip(), (karte, ausloeser, figur)
        treffer = [z for z in offen if z.startswith(f"{karte} {ausloeser} (") and f" {figur} " in z]
        assert treffer, f"toter Eintrag: {karte} {ausloeser} {figur}"
