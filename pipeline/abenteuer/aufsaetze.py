"""Aufsätze flacher Bilder: aufrechte Teile eines Bodenbilds als eigene Bilder darüber (KARTENREGELN 10.95).

Warum (Befund des Autors, 2.12.2026, Foto: der Held stand auf Mast und Brett des Basketballkorbs
und wurde darüber gezeichnet): LimeZus Basketballplatz (mf6Basketballplatz) zeigt die Körbe im Bild
des Spielfelds. Das Spielfeld liegt flach unter allen Figuren, also lagen auch Mast und Korb unter
dem Helden, und nichts sperrte den Fuß des Masts. Die Z-Prüfung (konturkollision_tiefe.py) nahm das
ganze Bild als „Spielfeld am Boden“ aus und fand den Fall deshalb nicht. Teilbereiche
(teilbereiche.ts) helfen hier nicht: Ein Rechteck um den Korb nähme den deckenden Belag mit.

Regel: Aufrechte Teile eines flachen Bildes liegen als eigene, freigestellte Bilder genau auf
ihren Pixeln darüber, mit Sortierlinie und Sperre am Fuß (wie eine Laterne). Das flache Bild nennt
sie im Katalogfeld ``aufsaetze``: ``[{"moebel": NAME, "versatz": [dx, dy]}]``, Versatz in Pixeln ab
der linken oberen Ecke des flachen Bildes. Jede Szene, die das flache Bild setzt, setzt auch jeden
Aufsatz genau dorthin (Feld und ``versatz`` des Szeneneintrags). Ein flaches aufrechtes Bild mit
Aufsätzen gilt in der Z-Prüfung als geprüft; fehlt ein Aufsatz oder ist er verrutscht, meldet sie
die Szene (Dauertest „0 Befunde“ in test_abenteuer_konturkollision.py).
Beispiel: mf6Basketballplatz auf (16, 320) mit Aufsatz mf6BasketballkorbLinks, Versatz [0, 40] →
der Korb gehört auf (16, 360), in der Szene Feld [1, 22] mit Versatz [0, 8].
"""

from pipeline.abenteuer.kollisionfein import K


def aufsaetze(angabe: dict) -> list[dict]:
    """Die Aufsätze eines Katalogeintrags (leer ohne Feld). Beispiel: Spielfeld → zwei Körbe."""
    return list(angabe.get("aufsaetze") or [])


def fehlende(gesetzt: list[dict], moebel: dict) -> list[tuple[str, str, tuple[int, int]]]:
    """(Bild, fehlender Aufsatz, Feld des Aufsatzes) je Aufsatz, der nicht an seiner Stelle steht.

    Eingaben: gesetzte Stücke einer Szene (kartenbau.platziere) und der Katalog. Ein Aufsatz steht an
    seiner Stelle, wenn ein Stück dieses Namens genau auf Lage des Bildes plus Versatz liegt.
    Sonderfall: Bei einem geformten Bild (Drehung, Spiegeln, Maßstab, Zuschnitt) stimmt die Stelle
    nicht mehr; Aufsätze mitformen gibt es noch nicht, die Prüfung meldet sie dann als fehlend.
    """
    lagen = {(s["name"], s["x"], s["y"]) for s in gesetzt}
    funde = []
    for stueck in gesetzt:
        for a in aufsaetze(moebel.get(stueck["name"], {})):
            x, y = stueck["x"] + a["versatz"][0], stueck["y"] + a["versatz"][1]
            if (a["moebel"], x, y) not in lagen:
                funde.append((stueck["name"], a["moebel"], (int(x // K), int(y // K))))
    return funde
