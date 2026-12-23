"""Geprüfte Ausnahmen der Stationsprüfung (stationslage.py): (Karte, Feld, Art) → Grund.

Nur mit Grund eintragen, wenn die Lage im Spiel richtig aussieht (Foto) und die Rechnung irrt.
"""

GEPRUEFT: dict[tuple[str, tuple[int, int], str], str] = {
    ("mapleFalls.wohnzimmer", (16, 6), "kein_sitz"): (
        "Nur die Fassung vom Umzugstag hat noch keinen Esstisch; dort hält fest_wenn Mama bis zum Ende "
        "des ersten Abends, ihr Ablauf gilt nicht (NIE_NACH_UHR in tagesablauf_nacht.py)."
    ),
}
