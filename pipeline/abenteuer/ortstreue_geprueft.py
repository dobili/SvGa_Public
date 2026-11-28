"""Angesehene Funde des Werkzeugs pipeline/abenteuer/ortstreue.py, jeder mit Grund.

Schlüssel: „Prüfung:Person:Datei.Knoten“ (Prüfungen ort, zeit, schwenk). Ein Eintrag sagt, warum die
Stelle passt, obwohl das Werkzeug sie meldet (anderer Ort gemeint, Rückblick, Questschritt hält die
Figur nach Regel 1 am Platz). Neue Funde erst beheben (Fassung mit ``amplatz``, ``ablauf``,
``tageszeit`` in Ink, ``fest_wenn`` im Ablauf), sonst hier mit Grund eintragen.
"""

GEPRUEFT: dict[str, str] = {}
