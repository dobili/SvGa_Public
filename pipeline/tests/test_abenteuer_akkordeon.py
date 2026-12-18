"""Akkordeon aus SFZ-Proben (akkordeon.py, Hörprobe Akt 2, 15.12.2026).

Warum: Die kurzen Proben werden lang gemacht und gestimmt; Namen, Schleife und Stimmung müssen zum
Namensmuster des Instruments und zum Sampler passen.
"""

import pytest

# Die Proben liest scipy; in Actions ist es nicht installiert (wie test_abenteuer_lautheit.py).
pytest.importorskip("scipy")

from pipeline.abenteuer.ton.akkordeon import LAENGE, NAHT, regionen, tonname  # noqa: E402
from pipeline.abenteuer.ton.instrumente import INSTRUMENTE, tonhoehe_aus_namen  # noqa: E402

SFZ = """<region> sample=Button Accordion HN B3.wav pitch_keycenter=47 lokey=0 hikey=49 tune=-34
 loop_start=36018 loop_end=62654
<region> sample=Button Accordion HN C5.wav pitch_keycenter=60 lokey=60 hikey=61 tune=-28
 loop_start=72926 loop_end=86200"""


def test_regionen_aus_der_sfz():
    erste, zweite = regionen(SFZ)
    assert erste == {
        "datei": "Button Accordion HN B3.wav",
        "ton": "47",
        "cent": "-34",
        "von": "36018",
        "bis": "62654",
    }
    assert zweite["ton"] == "60" and zweite["cent"] == "-28"


def test_tonname_passt_zum_instrument():
    # Die Datei für MIDI 60 heißt akk_C4.wav und wird vom Muster des Instruments wieder als 60 gelesen.
    assert tonname(60) == "akk_C4.wav" and tonname(47) == "akk_B2.wav" and tonname(66) == "akk_F#4.wav"
    assert tonhoehe_aus_namen(tonname(66), INSTRUMENTE["akkordeon"])[0] == 66


def test_schleife_macht_den_ton_lang():
    np = pytest.importorskip("numpy")
    from pipeline.abenteuer.ton.akkordeon import stimme, verlaengere

    rate = 3000
    ton = np.ones((rate, 2), dtype=np.float32)
    # Die Schleife (1500 Werte) ist länger als zwei Nähte; der Ton wird auf LAENGE Sekunden gebracht.
    lang = verlaengere(ton, 1000, 2500, int(LAENGE * rate))
    assert lang.shape == (int(LAENGE * rate), 2) and 2 * NAHT < 1500
    # 1200 Cent tiefer: doppelt so viele Abtastwerte (eine Oktave tiefer).
    assert abs(len(stimme(ton, -1200)) - 2 * len(ton)) <= 2
