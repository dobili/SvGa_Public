"""Ausnahmen der Prüfung unsichtbar.py: (Szene, Bild, Feld) → Grund.

``GEPRUEFT`` ist gewollt; ``OFFEN`` ist im Spiel nicht zu sehen, aber kein Text nennt es: Ob es gezeigt
oder entfernt wird, entscheidet der Autor. ``OFFEN`` ist seit dem 23.12.2026 leer und bleibt es.
"""

Schluessel = tuple[str, str, tuple[int, int]]

GEPRUEFT: dict[Schluessel, str] = {
    ("port-delacroix-turnhalle", "pd6Ball", (20, 13)): "der Ball ist unter die Bank gerollt",
    ("summit-city-aussen", "scFelsKlein", (1, 22)): "kleiner Fels im Wald, ohne Art im Katalog",
}

OFFEN: dict[Schluessel, str] = {}
