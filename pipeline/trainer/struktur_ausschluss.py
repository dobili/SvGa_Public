"""Strukturaufgaben, die keine Planfrage tragen (Ausschlussliste für alle Quellen).

Wozu diese Datei da ist:
    Der Strukturerkenner fragt nach dem Plan, der aus der Bauernstruktur folgt (Kapitel 5). In
    manchen Stellungen entscheidet aber die Taktik: ein erzwungenes Matt, ein Schlag, der sofort
    gewinnt, oder ein Zurückschlagen, das Pflicht ist. Dort ist der Plan-Satz die falsche Antwort
    (Prüfrunde vom 24.12.2026, Funde F3 und S3). Die Pipeline rechnet ohne Engine; deshalb stehen
    die mit Stockfish nachgerechneten Stellungen hier einzeln mit Grund und Wert.

    Unterschied zu ``NICHT_ALS_AUFGABE`` in struktur.py: Jene Liste gilt nur für die Abbildungen
    aus Kapitel 5 (Prüfung gegen den Buchtext). Diese gilt für Abbildungen aller Kapitel und für
    Stellungen aus Zugfolgen und nennt die Kennung der Aufgabe ohne den Vorsatz ``struktur-b-``.

    Maßstab (Hauptchat, 24.12.2026): Matt in höchstens fünf Zügen oder Vorteil über fünf Bauern;
    dazu Stellungen knapp darunter, in denen genau ein Schlag entscheidet oder erzwungen ist.
    Werte aus Sicht der Seite am Zug, Stockfish 16 mit 1,5 und 5 Millionen Knoten.

    Die Stellung bleibt als „gesehen“ gezählt: Für eine ausgeschlossene Aufgabe rückt keine
    andere Stellung mit demselben Skelett oder aus derselben Zugfolge nach.
"""

from __future__ import annotations

VORSATZ = "struktur-b-"

OHNE_PLANFRAGE: dict[str, str] = {
    "11.18": "Erzwungenes Matt in 4: Der Plan ist das Matt, nicht „Mehrheit vorstoßen“.",
    "11.19": "Erzwungenes Matt in 2: Der Plan ist das Matt, nicht „Mehrheit vorstoßen“.",
    "k11-a16-15w": "Erzwungenes Matt in 3 (dieselbe Partie wie Abb. 11.18 und 11.19).",
    "11.13": "Es läuft ein Mattangriff (+6,8); „Isolani blockieren, ins Endspiel“ passt nicht.",
    "11.14": "Es läuft ein Mattangriff (+7,8); „Isolani blockieren, ins Endspiel“ passt nicht.",
    "k11-a1-11w": "Lxb5+ entscheidet sofort (+5,3); eine Planfrage führt daran vorbei.",
    "6.15": "Die Seite am Zug steht auf Verlust (−4,8); ein Strukturplan trägt nicht.",
    "11.40": "Nur Dxh7+ hält den Angriff fest: ein Zug entscheidet, kein Plan.",
    "k11-a32-27w": "Nur Dh8+ gewinnt: ein Zug entscheidet, kein Plan.",
    "k11-a32-25b": "Nur exf6 hält die Stellung: ein Zug ist Pflicht, kein Plan.",
    "3.51": "Kxf1 ist erzwungen (der Läufer f1 hat gerade geschlagen): Zurückschlagen ist Pflicht.",
    "k11-a85-11b": "Dxe7 ist erzwungen (der Läufer e7 hat gerade geschlagen): Zurückschlagen ist Pflicht.",
}


def ohne_planfrage(kennung: str) -> bool:
    """Steht die Aufgabe (Kennung mit oder ohne Vorsatz ``struktur-b-``) auf der Ausschlussliste?

    Beispiel: ``ohne_planfrage("struktur-b-11.19")`` → True (Matt in 2).
    """
    return kennung.removeprefix(VORSATZ) in OHNE_PLANFRAGE
