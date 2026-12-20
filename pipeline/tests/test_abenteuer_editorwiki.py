"""Die Wiki-Links des Karteneditors zeigen auf Seiten, die es gibt (Vorschlag des App-Nebenchats,
20.12.2026): „Was ist das?“ (werkzeuge/karteneditor/js/wasistdas.js) verlinkt auf Seiten des Wikis
„spiel“. Eine unbekannte Seite bliebe im Dashboard bei „Laden …“ stehen; dieser Test liest die Pfade
aus der Datei und prüft sie gegen baue_spielseiten() (Muster: test_wiki_aufbereiten.py).
"""

import re
from pathlib import Path

from pipeline.wiki_spiel import baue_spielseiten

WASISTDAS = Path(__file__).resolve().parents[2] / "werkzeuge" / "karteneditor" / "js" / "wasistdas.js"
PFAD = re.compile(r'"((?:projekt|code|rezepte|entscheidungen)/[a-z0-9/.-]+)"')


def test_wiki_pfade_des_editors_gibt_es():
    pfade = set(PFAD.findall(WASISTDAS.read_text(encoding="utf-8")))
    assert pfade, "keine Wiki-Pfade in wasistdas.js gefunden"
    vorhanden = {s.pfad for s in baue_spielseiten()}
    assert sorted(pfade - vorhanden) == []
