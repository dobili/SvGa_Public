"""Ausnahmen der Prüfung unsichtbar.py: (Szene, Bild, Feld) → Grund.

``GEPRUEFT`` ist gewollt; ``OFFEN`` ist im Spiel nicht zu sehen, aber kein Text nennt es: Ob es gezeigt
oder entfernt wird, entscheidet der Autor. ``OFFEN`` wird nur kürzer.
"""

Schluessel = tuple[str, str, tuple[int, int]]

GEPRUEFT: dict[Schluessel, str] = {
    ("port-delacroix-turnhalle", "pd6Ball", (20, 13)): "der Ball ist unter die Bank gerollt",
    ("summit-city-aussen", "scFelsKlein", (1, 22)): "kleiner Fels im Wald, ohne Art im Katalog",
}

LEITER = "Leiter liegt unter dem Regal; im Text steht Mrs. Okafor auf Zehenspitzen"
HOCKER = "Klapphocker liegt unter den Planken; kein Text nennt ihn"
OFFEN: dict[Schluessel, str] = {
    ("cedar-creek-bibliothek", "cc13Bibliotheksleiter", (12, 2)): LEITER,
    ("cedar-creek-bibliothek-clubkampf", "cc13Bibliotheksleiter", (12, 2)): LEITER,
    ("cedar-creek-bibliothek-lesesaal", "cc13Bibliotheksleiter", (12, 2)): LEITER,
    ("cedar-creek-aussen", "ri8Klapphocker", (53, 14)): HOCKER,
    ("cedar-creek-aussen-samstag", "ri8Klapphocker", (53, 14)): HOCKER,
}
