"""Stimmungsregel der Hintergrundmusik (Wunsch des Autors, 14.12.2026; Klangplan A0.13).

Warum: Musik, die lange läuft, soll nicht runterziehen. Jede Schleife von Akt 1 bis 3 trägt eine
Stimmung aus stimmung.py (spätere Akte folgen bei ihrer Umstellung); eine negative Stimmung darf
eine Schleife nur haben, wenn sie keine Kartenmusik eines Orts ist, an dem man lange bleibt (Wege
dürfen, Dialogmusik mit ``#musik:`` darf, weil sie kurz ist).
"""

from pipeline.abenteuer.ton.musikbau import stamm
from pipeline.abenteuer.ton.stimmung import NEGATIV, POSITIV, karten_je_musik, lange_karten
from pipeline.abenteuer.ton.stuecke import alle


def test_jede_schleife_von_akt_1_bis_3_hat_eine_stimmung():
    ohne = [s.kennung for s in alle() if s.akt in (1, 2, 3) and s.schleife and not s.stimmung]
    assert ohne == []


def test_stimmungen_stammen_aus_der_liste():
    fremd = [
        f"{s.kennung}: {s.stimmung}" for s in alle() if s.stimmung and s.stimmung not in POSITIV | NEGATIV
    ]
    assert fremd == []


def test_negative_stimmung_nur_wo_man_kurz_bleibt():
    karten = karten_je_musik()
    befunde = []
    for s in alle():
        if s.stimmung in NEGATIV and s.schleife:
            lange = lange_karten(karten.get(stamm(s.kennung), set()))
            if lange:
                befunde.append(f"{s.kennung} ({s.stimmung}) läuft auf {', '.join(lange)}")
    assert befunde == []


def test_regel_greift():
    # Beispiel der Regel: Cedar Creek (Ort) wäre mit „duester“ ein Befund, ein Weg nicht.
    karten = karten_je_musik()
    assert lange_karten(karten["cedar-creek"]) and not lange_karten(karten["weg.zedern"])
