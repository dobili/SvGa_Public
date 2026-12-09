"""Geprüfte Ausnahmen der Z-Prüfung (konturkollision_tiefe.py): Bilder, deren Lage zum Helden mit
Grund richtig ist, obwohl die Regel „dahinter, aber darunter“ oder „flach, aber darüber“ anschlägt.

Warum eine eigene Datei: Die Liste wächst mit den Karten, die Prüfung bleibt kurz (Regel 4).
Rolle im Gesamtbild: gelesen von konturkollision_tiefe.py (pruefe_szene).
"""

# Bilder, deren Lage geprüft ist (Name → Grund), für den Befund „dahinter, aber darunter“.
# Schlüssel: Name des Bildes oder „Szene:Name“ für eine einzelne Szene.
GLASBRUECKE = "liegt unter der Glasbrücke, der Held geht auf dem Glas darüber (begehbar_grund im Katalog)"
GEPRUEFT: dict[str, str] = {
    "fz9Bug": "Bug der Fähre: das Deck, auf dem der Held steht, liegt richtig unter ihm",
    **{
        f"weg-ironwood-silicon-glasbruecke:{n}": GLASBRUECKE
        for n in (
            "wsgPlanke8",
            "wsgAutoAb1",
            "wsgAutoAb10",
            "wsgAutoAb14",
            "wsgAutoAb17",
            "wsgAutoAb21",
            "wsgAutoAuf2",
            "wsgAutoAuf11",
            "wsgAutoAuf15",
            "wsgAutoAuf19",
            "wsgAutoAuf22",
        )
    },
}
