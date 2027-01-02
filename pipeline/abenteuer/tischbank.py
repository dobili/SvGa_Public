"""Bank an einem Tisch (Katalog ``sitzbank``), wie app/src/abenteuer/oberwelt/tischbank.ts.

Warum: Bildschirmtisch und Picknicktisch von Riverton zeigen Tisch und Bank in einem Bild. Der Katalog
führt sie als Tisch; wer dort sitzt, braucht die Bankfläche als Sitzmöbel (Eli, Hauptchat 24.12.2026).
Abhängigkeiten: keine; benutzt von sitzplatz.py (Vorschau) und stationslage_sitze.py (Dauertest).
"""

# Tische mit angebauter Bank (Entscheidung des Hauptchats, 24.12.2026): eine Berichtigung der Einordnung,
# nur für diese Bilder. Auf jedem anderen Möbel ohne Sitzart bleibt eine Sitzende ein Befund.
TISCHE_MIT_BANK: dict[str, str] = {
    "rv27Bildschirmtisch": "unten steht eine Bank ohne Lehne im Bild (Zeilen 38 bis 46)",
    "rvPicknicktisch": "unten ist eine Bank ohne Lehne angebaut (Zeilen 21 bis 29)",
}


def bankflaeche(stueck: dict, angabe: dict) -> tuple[float, float, float, float] | None:
    """Bankfläche (x, y, Breite, Höhe) eines gesetzten Tischs in Kartenpixeln, sonst None.

    ``stueck`` ist schon verkleinert (kartenbau.platziere). Beispiel: Picknicktisch 26 × 26 bei (803, 758),
    Bank [0, 21, 32, 8] → (803, 775,1, 26, 6,5). Gedreht oder ohne ``sitzbank`` → None.
    """
    bank = angabe.get("sitzbank")
    if not bank or stueck.get("drehung", 0) % 360:
        return None
    x, y, breite, hoehe = bank
    m = stueck["breite"] / angabe["breite"]
    links = angabe["breite"] - x - breite if stueck.get("spiegeln") else x
    return stueck["x"] + links * m, stueck["y"] + y * m, breite * m, hoehe * m


def tischbank(stueck: dict, angabe: dict, tiefe: float) -> dict | None:
    """Die Bank eines Tischs als Sitzmöbel (Format wie sitzplatz.sitzmoebel), sonst None."""
    flaeche = bankflaeche(stueck, angabe)
    if flaeche is None:
        return None
    x, y, breite, hoehe = flaeche
    lage = {"x": x, "y": y, "breite": breite, "hoehe": hoehe, "tiefe": tiefe}
    return {"name": stueck["name"], **lage, "einzeln": False, "sichtbar": flaeche, "tischbank": True}
