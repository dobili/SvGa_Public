"""Wandstreifen: Der Grasstreifen zwischen Weg und Mauerfuß läuft bis an die Wiese durch (braucht Pillow).

Warum (Prüfplan Karten Akt 2, 1.1.2027): Ein Erdweg unter einer Böschung oder Mauer trägt in seiner
Randkachel oben einen Grasstreifen. An den Wegenden malt weichrand.py die Felder neu und lässt den
Streifen dort weg: Er brach mitten im Weg mit einer senkrechten Kante ab (Bahndamm 33 und 70, 13).

Wie: Nachlauf über das fertige Bodenbild. Zeigt die Randkachel eines Wegfelds oben Gras und steht
darüber eine Wand, der Streifen fehlt aber, kommen die grünen Pixel vom nächsten heilen Feld der Reihe.
Felder, deren Streifen schon steht, ändern sich nicht.

Rolle im Gesamtbild: ``kartenbild.zeichne`` ruft ``wandstreifen`` gleich nach ``weiche_raender`` auf.
"""

from PIL import Image

from pipeline.abenteuer.baumkrone import ist_gruen
from pipeline.abenteuer.kartenbau import WAND, K, raster

# Spalten der Randkacheln (ab ``rand``) in der obersten Reihe, die oben Gras zeigen: Ecke, Kante, Ecke
# und die beiden schrägen Ecken; 3 und 4 sind Innenecken.
SPALTEN_OBEN = frozenset({0, 1, 2, 5, 6})
# So viele Pixelreihen ist der Streifen höchstens tief.
TIEFE = 7


def streifenfelder(szene: dict, gezeichnet: dict, boeden: dict) -> set[tuple[int, int]]:
    """Wegfelder, deren Randkachel oben Gras zeigt und über denen eine Wand steht.

    Eingaben: ``gezeichnet`` ist Feld → (Bodenart, Kachel), Böden aus materialien.json. Beispiel:
    Bahndamm, Erdweg (32 bis 71, 13) unter der Böschung. Sonderfälle: Innenkarten → leer; Wasser nie;
    eine Treppe über dem Weg ist keine Wand, dort bleibt der Weg offen.
    """
    if szene.get("art") != "aussen":
        return set()
    zeilen, felder = raster(szene), set()
    for (x, y), (art, kachel) in gezeichnet.items():
        rand = boeden.get(art, {}).get("rand")
        if not rand or art.startswith("wasser") or y == 0:
            continue
        if (x, y - 1) in gezeichnet or zeilen[y - 1][x] != WAND:
            continue
        if kachel[1] == rand[1] and kachel[0] - rand[0] in SPALTEN_OBEN:
            felder.add((x, y))
    return felder


def _quelle(feld: tuple[int, int], heil: set[tuple[int, int]]) -> tuple[int, int] | None:
    """Das nächste heile Streifenfeld derselben Reihe, oder None."""
    reihe = [f for f in heil if f[1] == feld[1]]
    return min(reihe, key=lambda f: (abs(f[0] - feld[0]), f[0]), default=None)


def wandstreifen(bild: Image.Image, szene: dict, gezeichnet: dict, boeden: dict) -> int:
    """Setzt fehlende Streifen ein (``bild`` wird verändert); Ausgabe: Zahl der geänderten Felder.

    Die Pixel kommen vom nächsten heilen Streifenfeld der Reihe, samt Wandschatten. Beispiel: Bahndamm →
    der Streifen reicht links und rechts bis an die Wiese. Sonderfall: Hat die Reihe kein heiles Feld,
    bleibt der Weg dort, wie er ist (ein ganz übermalter Streifen bricht nirgends ab).
    """
    px = bild.load()
    felder = streifenfelder(szene, gezeichnet, boeden)
    heil = {
        (x, y)
        for x, y in felder
        if all(any(ist_gruen(px[x * K + u, y * K + v]) for v in range(TIEFE)) for u in range(K))
    }
    for feld in sorted(felder - heil):
        quelle = _quelle(feld, heil)
        if quelle is None:
            continue
        for u in range(K):
            for v in range(TIEFE):
                ort, woher = (feld[0] * K + u, feld[1] * K + v), (quelle[0] * K + u, quelle[1] * K + v)
                if ist_gruen(px[woher]) and not ist_gruen(px[ort]):
                    px[ort] = px[woher]
    return len(felder - heil)
