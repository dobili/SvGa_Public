"""Fremde Einstiege einer Ink-Datei für die Anwesenheitsprüfung (anwesenheit.py).

Warum (Bullies, 10.12.2026): Zane, Rae und Kip stehen auf drei Karten, ihre Dialoge liegen in einer
Datei (bullies.ink) und rufen gemeinsame Tunnel (``-> clique ->``). Die Erreichbarkeit rechnet ohne
Rücksprungziel; vom Einstieg ``bullies.zane`` aus käme sie über den Tunnel in Kips Knoten und meldete
Kip in der Bahnhofshalle. Knoten, die zum Einstieg einer anderen Figur derselben Datei gehören
(``kip`` und ``kip_…``) und auf einer anderen Karte stehen, zählen deshalb für ``zane`` nicht.
Einstiege derselben Karte dürfen einander erreichen. Die Regel gilt nur für Dateien in
``GETEILT``: Anderswo führt ein Eingang absichtlich in die Knoten einer Figur (der Eingang der
Glasbrücke spielt die Szene des Testteams von der Raststätte weiter).
"""

# Ink-Dateien, in denen mehrere Figuren auf verschiedenen Karten gemeinsame Tunnel rufen.
GETEILT = {"bullies"}


def fremde_knoten(einstiege: list[tuple[str, str, str]], dialog: str, karte: str) -> set[str]:
    """Die Einstiegsknoten anderer Einstiege derselben Datei auf anderen Karten.

    Beispiel: bullies.zane (Bahnhofshalle), bullies.rae (Hafen), bullies.kip (Vorplatz), Dialog
    bullies.zane in der Bahnhofshalle → {"rae", "kip"}.
    """
    datei, _, knoten = dialog.partition(".")
    if datei not in GETEILT:
        return set()
    fremd = {d.partition(".")[2] for d, k, _ in einstiege if d.partition(".")[0] == datei and k != karte}
    return fremd - {knoten}


def gehoert_fremd(knoten: str, fremd: set[str], eigen: str) -> bool:
    """Gehört der Knoten zu einem fremden Einstieg (gleich oder mit „_“ dahinter)? Der längste
    passende Einstieg entscheidet, der eigene geht vor: ``testteam_bruecke`` gehört zum Einstieg
    ``testteam_bruecke``, nicht zu ``testteam`` auf der Nachbarkarte."""
    passend = [e for e in (*fremd, eigen) if knoten == e or knoten.startswith(f"{e}_")]
    return bool(passend) and max(passend, key=len) in fremd
