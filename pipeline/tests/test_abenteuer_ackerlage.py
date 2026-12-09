"""Dauertest der Prüfung ackerlage.py: Äcker ohne Überlappung, Gebäude daneben, Pflanzen im Beet.

Warum: Befunde des Autors 9.12.2026 (Fotos vom Kanalweg Riverton–Ironwood): Gartenhaus mit einer
Ecke im Kohlbeet; zweiter Acker als Randstreifen unter dem ersten, Gemüse auf der Leiste dazwischen.
Ziel „0 offen“; Ausnahmen nur mit Grund in GEPRUEFT. Die Beispiele prüfen die drei Regeln an
kleinen Karten, damit sie auch dann greifen, wenn die echten Fälle behoben sind.
Abhängigkeiten: pipeline/abenteuer/ackerlage.py, pytest.
"""

import json

from pipeline.abenteuer import ackerlage as al


def _karte(tmp_path, objekte: list[tuple[str, int, int, int, int]]):
    datei = tmp_path / "probe.json"
    liste = [
        {"type": "moebel", "name": n, "x": x, "y": y, "width": b, "height": h} for n, x, y, b, h in objekte
    ]
    datei.write_text(json.dumps({"layers": [{"objects": liste}]}), encoding="utf-8")
    return datei


def test_keine_offenen_funde():
    offen = al.offene(al.funde())
    assert not offen, "\n".join(f.schluessel for f in offen)


def test_geprueft_ohne_leichen():
    schluessel = {f.schluessel for f in al.funde()}
    assert not set(al.GEPRUEFT) - schluessel


def test_randstreifen_unter_acker_wird_gefunden(tmp_path):
    # Kanalweg vorher: wr8Acker6x5 bei Spalte 0 und noch einer bei Spalte 1.
    datei = _karte(tmp_path, [("wr8Acker6x5", 0, 2368, 96, 80), ("wr8Acker6x5", 16, 2368, 96, 80)])
    assert [f.art for f in al.pruefe_karte(datei)] == ["ueberlappung"]


def test_gartenhaus_im_beet_wird_gefunden(tmp_path):
    # Kanalweg vorher: wc5Gartenhaus (2,68) und wr8Acker4x4 (4,71).
    datei = _karte(tmp_path, [("wc5Gartenhaus", 32, 1088, 48, 64), ("wr8Acker4x4", 64, 1136, 64, 64)])
    assert [f.art for f in al.pruefe_karte(datei)] == ["gebaeude_im_acker"]


def test_dach_ueber_beet_dahinter_ist_kein_fund(tmp_path):
    # Cedar Creek: Das Dach des Bauernhauses ragt von Süden über den Rand des Beets dahinter.
    datei = _karte(
        tmp_path, [("cc8KulisseBauernhaus", 368, 592, 128, 160), ("mf4Gemuesebeet", 448, 560, 32, 48)]
    )
    assert al.pruefe_karte(datei) == []


def test_kohl_auf_der_leiste_wird_gefunden(tmp_path):
    # Ironwood vorher: unterster Kohl mit dem Fuß auf dem unteren Rahmen des Beets.
    datei = _karte(tmp_path, [("mf4Gemuesebeet", 832, 880, 32, 48), ("wr5Kohl", 840, 918, 12, 12)])
    assert [f.art for f in al.pruefe_karte(datei)] == ["pflanze_neben_acker"]


def test_ganze_feldbilder_und_einzelpflanzen_nach_groesse():
    # Kürbishof: n12AckerKuerbis ist das Feld, kh12KuerbisFeld eine einzelne Pflanze.
    feld = {"name": "n12AckerKuerbis", "x": 592, "y": 0, "width": 176, "height": 288}
    pflanze = {"name": "kh12KuerbisFeld", "x": 608, "y": 16, "width": 16, "height": 32}
    assert al._ist_acker(feld) and not al._ist_acker(pflanze) and al._ist_pflanze(pflanze)
