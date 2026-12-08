"""Dauertest der Spieluhr-Stellen (pipeline/abenteuer/uhrstellen.py): Wo die Geschichte eine
Tageszeit erzählt, setzt sie die Uhr (``#uhr``), außer an geprüften Stellen mit Grund."""

import re
from pathlib import Path

from pipeline.abenteuer import uhrstellen
from pipeline.abenteuer.uhrstellen_mehr import weitere_befunde

ANGABE = re.compile(r"#uhr:(morgen|mittag|tag|abend|nacht|\d{1,2})\b")


def test_keine_tageszeit_ohne_uhr():
    assert uhrstellen.befunde() == []


def test_uhrangaben_sind_gueltig():
    falsch = [s for s in uhrstellen.gesetzt() if not ANGABE.search(s)]
    assert falsch == [] and len(uhrstellen.gesetzt()) >= 30


def test_geprueft_gibt_es_noch():
    """Jede Ausnahme zeigt auf eine vorhandene Zeile (sonst ist sie überflüssig)."""
    fehlt = []
    for datei, anfang in uhrstellen.GEPRUEFT:
        text = (uhrstellen.DIALOGE / datei).read_text(encoding="utf-8")
        if not any(z.strip().lstrip("- ").startswith(anfang) for z in text.splitlines()):
            fehlt.append((datei, anfang))
    assert fehlt == []


def test_glocke_zufall_und_ruecksprung_werden_erkannt(tmp_path: Path):
    """Spieltest Akt 1 (7.12.2026, Bündel 3): die alten Fassungen der Funde werden gemeldet."""
    (tmp_path / "probe.ink").write_text(
        "=== ankunft ===\n"
        "Zwischen den Bäumen schlägt eine Uhr. Viermal, langsam. #sprecher:erzaehler #klang:turmuhr4\n"
        "Über euch schlägt die Uhr. Zwölf Schläge. #sprecher:erzaehler\n"
        "Zwischen den Bäumen schlägt eine Uhr, langsam. #sprecher:erzaehler #klang:turmuhr\n"
        "{~Ich hab gleich Nachtschicht.|Pizza.} #sprecher:mutter\n"
        '{~{tageszeit == "abend":Ich hab gleich Nachtschicht.|Pizza.}|Hallo.} #sprecher:mutter\n'
        "=== sterne ===\n"
        "Mae hat ein Teleskop aufgebaut. #sprecher:erzaehler #uhr:nacht\n"
        "Ihr bleibt am Bach, bis der Nachmittag vergeht. #sprecher:erzaehler #uhr:abend\n"
        "Am Morgen steht ihr davor. #sprecher:erzaehler #uhr:morgen\n",
        encoding="utf-8",
    )
    arten = [re.search(r"\[(\w+)\]", b).group(1) + b.split(":")[1] for b in weitere_befunde(tmp_path)]
    assert arten == ["glocke2", "glocke3", "zufall5", "ruecksprung9"]
