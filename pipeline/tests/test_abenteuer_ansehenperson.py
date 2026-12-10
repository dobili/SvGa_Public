"""Dauertest der Prüfung „Ansehen oder Person“ (pipeline/abenteuer/ansehenperson.py, Befund 37).

Die Prüfung ist eine Liste für S2 (Szenen), keine Hürde: Sie muss laufen und den Fall des Autors
finden, solange er offen ist (Kai in Lockport: Ruben spricht über den Auslöser, steht aber nicht
auf der Karte).
"""

from pipeline.abenteuer import ansehenperson


def test_knotentext_liest_einen_knoten():
    text = ansehenperson.knotentext("lockport-aussen.kai")
    assert "#sprecher:ruben" in text
    assert "=== kai_auswahl" not in text


def test_befunde_laufen_und_nennen_art_und_dialog():
    zeilen = ansehenperson.befunde()
    assert all(any(a in z for a in ("spricht", "genannt", "ohne_figur")) for z in zeilen)
    kai = [z for z in zeilen if z.startswith("lockport.aussen kai ")]
    # Ist der Kai behoben (Ruben als Figur am Kai), darf der Eintrag fehlen.
    assert all("ruben" in z for z in kai)
