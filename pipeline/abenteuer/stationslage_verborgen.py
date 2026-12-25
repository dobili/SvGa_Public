"""Stationsprüfung, Art ``verborgen``: Ist eine Figur an ihrem Platz fast ganz verdeckt?

Warum (Prüfrunde 24.12.2026): In der Schlussszene setzte sich Lily auf (9,7) und verschwand hinter der
Truhe. Die Zeichentiefe stimmte (sie saß dahinter), deshalb meldete ``zeichentiefe`` nichts. Hier
zählt, welcher Anteil ihres Bildes unter Bildern mit größerer Tiefe liegt, nach den Bildrahmen
(durchsichtige Stellen im Rahmen zählen mit; solche Fälle nach einem Foto in GEPRUEFT).
Rolle im Gesamtbild: ein Schritt von stationslage.py. Abhängigkeiten: keine.
"""

# Ab diesem Anteil gilt eine Figur als verborgen. Hinter Tisch und Theke sind es höchstens 0,55.
VERBORGEN_AB = 0.6


def verdeckter_anteil(bild: tuple, darueber: list[tuple]) -> float:
    """Anteil der Pixel eines Bildes (links, oben, rechts, unten) unter den Rechtecken ``darueber``.

    Beispiel: Bild 12 × 20, Rechteck über den unteren 16 Reihen → 0,8.
    """
    links, oben, rechts, unten = (int(w) for w in bild)
    punkte = [(x, y) for x in range(links, rechts) for y in range(oben, unten)]
    verdeckt = sum(any(a <= x < c and b <= y < d for a, b, c, d in darueber) for x, y in punkte)
    return verdeckt / max(1, len(punkte))


def verborgen(bild: tuple, tiefe: float, moebel: list) -> list[tuple[str, str]]:
    """Befund ``verborgen``, wenn Bilder mit größerer Tiefe die Figur zum größten Teil verdecken."""
    darueber = [m for m in moebel if m.tiefe > tiefe]
    anteil = verdeckter_anteil(bild, [m.bild for m in darueber])
    if anteil < VERBORGEN_AB:
        return []
    links, oben, rechts, unten = bild
    namen = sorted(
        m.name
        for m in darueber
        if m.bild[0] < rechts and m.bild[2] > links and m.bild[1] < unten and m.bild[3] > oben
    )
    return [("verborgen", f"zu {anteil:.0%} hinter {', '.join(namen)}")]
