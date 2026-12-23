"""Aus wie vielen Lagen des Helden ist eine Figur im Bild? Zu sichtbarkeit.py.

Warum (Spieltest Akt 4, 23.12.2026, Hütte in Summit City): „Mama setzt sich in den zweiten
Ohrensessel“, und im Bild fehlte sie. Sie saß dort, aber die Kamera war zum Helden zurückgekehrt, und
der Sessel lag links außerhalb. Die Prüfung hatte geschwiegen, weil Mama aus einer von vier Lagen des
Helden zu sehen ist. Spricht jemand, trägt das Porträt die Zeile, dort genügt eine Lage weiter. Eine
Erzählzeile zeigt aber nur das Bild: Wer darin handelt, muss aus jeder Lage zu sehen sein
(Befund ``teils_ausser_sicht``); sonst gehört ``#schwenk:FIGUR`` an die Zeile.

Abhängigkeiten: sichtbarkeit_kamera.py.
"""

from pipeline.abenteuer import sichtbarkeit_kamera as kamera

Feld = tuple[int, int]
Punkt = tuple[float, float]


def sichtanteil(ansicht: kamera.Ansicht, groesse: Feld, held, schwenks, felder) -> tuple[int, int]:
    """(Lagen des Helden mit der Figur im Bild, alle Lagen).

    Eingaben: Ansicht des Formats, Kartengröße, mögliche Felder des Helden, mögliche Schwenkpunkte
    (None: Kamera beim Helden), mögliche Felder der Figur. Beispiel: Hütte, Held neben Ward auf vier
    möglichen Feldern, Mama auf (6,6), ohne Schwenk → (1, 4), mit Schwenk auf sie → (4, 4).
    """
    gut = 0
    for lage in held:
        ecken = [kamera.ausschnitt(ansicht, groesse, kamera.kachelmitte(lage), s) for s in schwenks]
        gut += any(kamera.im_bild(ansicht, ecke, f) for ecke in ecken for f in felder)
    return gut, len(held)


def weitester_abstand(held, felder) -> int:
    """Abstand zur Figur in Feldern aus der ungünstigsten Lage des Helden (waagrecht oder senkrecht).

    Beispiel: Musikhaus, Held auf vier möglichen Feldern neben Miss Odiles Platz, sie geht auf (15,6)
    → bis zu vier Felder, obwohl die nächste Lage nur eines entfernt ist.
    """
    return max(min(max(abs(h[0] - f[0]), abs(h[1] - f[1])) for f in felder) for h in held)
