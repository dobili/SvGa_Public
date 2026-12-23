"""Geprüfte Ausnahmen der Stationsprüfung (stationslage.py): (Karte, Feld, Art) → Grund.

Nur mit Grund eintragen, wenn die Lage im Spiel richtig aussieht (Foto) und die Rechnung irrt.
"""

GEPRUEFT: dict[tuple[str, tuple[int, int], str], str] = {
    ("cedarCreek.archiv", (10, 2), "gesperrt"): (
        "Abgang: Okafor geht die Wendeltreppe hinauf (#gehe:okaforArchiv>10,2, „Ihre Schritte auf der "
        "Wendeltreppe. Dann nichts mehr.“); sie steht auf der Treppe, keine Station."
    ),
    ("mapleFalls.wohnzimmer", (16, 6), "kein_sitz"): (
        "Nur die Fassung vom Umzugstag hat noch keinen Esstisch; dort hält fest_wenn Mama bis zum Ende "
        "des ersten Abends, ihr Ablauf gilt nicht (NIE_NACH_UHR in tagesablauf_nacht.py)."
    ),
    ("riverton.pavillon", (21, 7), "verdeckt"): (
        "Nur das Bildrechteck des Schrägzauns (336–416 × 64–160) schneidet den Wettenden auf dem "
        "Stuhl; die Diagonale läuft über seinem Kopf (bei x 342–354 um y 64–92), seine Pixel deckt "
        "sie nicht (Foto 1.12.2026)."
    ),
}
