"""Spülen und Auflagen auf Tresen: gesetzt mit ``auf``, Becken bis an die Vorderkante der Platte.

Warum (Befund des Autors, Spieltest 9.12.2026, Sammlung Nr. 1, „Spüle zu hoch, steht nicht ganz auf
dem Tresen, in mehreren Gebäuden“): Die Spüle mf5Spuele stand mit ``auf`` und ``versatz [0, -8]``
zwei Pixel hinter der Vorderkante; ihr Becken (gut 9 px tief) ragte dadurch über die Hinterkante der
Platte an die Wand, sie sah hochgestellt aus. In der Raststätte Crossroads stand sie frei mit ``feld``
und ``versatz`` über dem Stahltisch und lag in der Tiefe unter ihm. Regeln für objektgruppen.py:

1. ``ohne_auf``: Eine Spüle oder eine Auflage über einem Tresen, einer Theke oder Küchenzeile, die
   frei gesetzt ist statt mit ``auf`` (nur ``auf`` hebt sie in der Tiefe über die Unterlage und
   stellt sie auf deren Platte, kartenbau.platziere).
2. ``zu_hoch``: Ein eingelassenes Gerät (Spüle, Becken, Kochfeld) steht mit dem Fuß mehr als
   ``EINGELASSEN`` Pixel hinter der Vorderkante der Platte. Es gehört an die Vorderkante: Dann liegt
   das Becken ganz auf der Platte, nur der Hahn steht vor der Wand.
3. ``daneben`` (Befund B25 des Autors 18.12.2026, Jahrmarkt: Teddy und Kleinteile hingen neben der
   Losbude in der Luft, seit sie kleiner ist): Die deckende Fläche der Auflage ragt seitlich mehr als
   ``DANEBEN_ANTEIL`` ihrer Breite über die deckende Fläche der Unterlage hinaus. Wer eine Unterlage
   umskaliert, muss die Auflagen mitziehen (``versatz``, ``massstab``).
"""

import re

# Unterlagen, auf denen alles mit ``auf`` gesetzt wird (Tresen, Theken, Küchenzeilen).
TRESEN = {"tresen", "theke", "kuechenzeile"}
# Eingelassene Geräte nach Namen (ohne eigene Art im Katalog, mf5Spuele hat Art „geraet“).
EINGELASSEN_NAME = re.compile(r"Spuele|Waschbecken|Kochfeld")
EINGELASSEN = 1  # so viele Pixel Fuß vor der Vorderkante fallen nicht auf (Rand der Platte)
DANEBEN_ANTEIL = 0.5  # mehr als die Hälfte der Breite daneben (Nähte langer Tische: bis zur Hälfte gewollt)


def ist_eingelassen(name: str, angabe: dict) -> bool:
    """Ist die Auflage ein eingelassenes Gerät (Spüle, Becken, Kochfeld)?

    Beispiel: mf5Spuele (Art „geraet“) → True; mf5Kaffeemaschine → False.
    """
    return angabe.get("art") == "spuele" or bool(EINGELASSEN_NAME.search(name))


def ohne_auf(auflage: str, angabe_auflage: dict, angabe_unterlage: dict) -> list[tuple[str, str]]:
    """Regel 1 für ein frei gesetztes Paar: Befund ``ohne_auf`` oder nichts.

    Beispiel: mf5Spuele frei über mf5Stahltisch → [("ohne_auf", …)] (Spüle); Kaffeetasse frei auf
    dem Rundtisch → [] (kein Tresen, keine Spüle).
    """
    if angabe_unterlage.get("art") in TRESEN or ist_eingelassen(auflage, angabe_auflage):
        return [("ohne_auf", "frei gesetzt, gehört mit „auf“ auf die Unterlage")]
    return []


def zu_hoch(auflage: str, angabe: dict, fuss: float, vorderkante: float) -> list[tuple[str, str]]:
    """Regel 2: Befund ``zu_hoch`` für ein eingelassenes Gerät hinter der Vorderkante, sonst nichts.

    Beispiel: Spüle mit Fuß 42, Vorderkante 44 → [("zu_hoch", "Fuß 2 px …")].
    """
    if ist_eingelassen(auflage, angabe) and fuss < vorderkante - EINGELASSEN:
        return [
            ("zu_hoch", f"Fuß {vorderkante - fuss:.0f} px hinter der Vorderkante, Becken ragt an die Wand")
        ]
    return []


def daneben(auflage: tuple, unterlage: tuple) -> list[tuple[str, str]]:
    """Befund 3: Ragt die Auflage seitlich über die Unterlage hinaus? Rechtecke (links, oben, rechts, unten).

    Beispiel: Teddy 57 bis 72 auf der Losbude 67 bis 109 → 10 von 15 px daneben → ("daneben", …);
    Pokal 94 bis 105 auf derselben Bude → [].
    """
    breite = max(1.0, auflage[2] - auflage[0])
    draussen = max(0.0, unterlage[0] - auflage[0]) + max(0.0, auflage[2] - unterlage[2])
    if draussen > DANEBEN_ANTEIL * breite:
        return [("daneben", f"{draussen:.0f} von {breite:.0f} px neben der Unterlage")]
    return []
