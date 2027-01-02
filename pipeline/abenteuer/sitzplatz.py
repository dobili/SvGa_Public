"""Sitzende Figuren und Statisten auf ihrem Sitzmöbel, für die Vorschaubilder (kartenbild.py).

Warum: Dieselbe Regel wie in der App (``app/src/abenteuer/oberwelt/sitzplatz.ts``), damit Vorschau
und Spiel gleich aussehen. Ein Stuhl von LimeZu ist 16 × 32 groß, zeichnet aber nur die oberen
22 Pixel; dazu tragen Stühle oft einen Feinschub (``versatz``). Sitzende standen deshalb neben
oder unter ihrem Stuhl (Spieltest Variante B, 16.11.2026, F2: Sam im Clubraum, Calloway auf der
Terrasse). Jetzt rückt die Figur mit den Füßen an die sichtbare Unterkante ihres Sitzmöbels,
waagerecht auf seine sichtbare Mitte, und liegt in der Tiefe knapp darüber, auch von hinten
gesehen (Schüler der Akademie in Silicon Bay vor Stühlen mit hoher Lehne).
Lange Bänke und Sofas (breiter als eine Kachel oder höher als zwei) tragen mehrere Leute: Ihre
sichtbare Sitzfläche teilt sich in Plätze von etwa einer Kachel (``bankplatz``, seit 1.12.2026;
vorher zählte nur der Feinschub, und auf verkleinerten Bänken saß man 8 Pixel daneben).
Ohne Sitzmöbel sitzt man am Boden (Lily auf dem Bordstein, wie BODENSITZ in sitzplatz.ts):
``sitzlage_auf`` gibt None, die Vorschau rückt dann nicht und hebt nicht an (``am_boden``).

Abhängigkeiten: Pillow nur über die gemessenen Bilder (kartenbild.py).
"""

import math

from pipeline.abenteuer.tischbank import tischbank

K = 16
# Arten im Möbelkatalog, auf denen man sitzt (wie SITZMOEBEL in kartenregeln.py).
SITZARTEN = ("stuhl", "bank", "sessel", "sofa", "hocker", "couch")
# Arten für genau eine Person: Die Sitzende rückt auf die sichtbare Mitte, auch wenn das Bild
# breiter als eine Kachel ist (Ohrensessel 32 px; wie EINZELSITZE in sitzplatz.ts).
EINZELSITZE = ("stuhl", "sessel", "hocker")
# So weit liegt eine Sitzende in der Tiefe über (oder hinter) ihrem Möbel.
SITZ_TIEFENABSTAND = 0.004  # wie die App (sitzplatz.ts): unter dem Heben der Gehenden davor (0,01)
# Ab dieser Deckkraft (0–255) zählt ein Pixel als sichtbar (wie SICHTBAR_AB in sitzumriss.ts).
SICHTBAR_AB = 40


def ist_sitzmoebel(name: str, art: str | None) -> bool:
    """Ist ein Möbel ein Sitzplatz? Nach der Art im Katalog, ohne Art nach dem Namen.

    Beispiel: art „stuhl“ → ja; „cc4StuhlVorn“ ohne Art → ja; art „gebaeude“ → nein.
    """
    if art is not None:
        return art in SITZARTEN
    return any(w in name.lower() for w in SITZARTEN)


def _art(name: str, art: str | None) -> str | None:
    """Art im Katalog, ohne Art die erste Sitzart im Namen (wie ist_sitzmoebel)."""
    return art or next((w for w in SITZARTEN if w in name.lower()), None)


def sichtbarer_umriss(bild) -> tuple[int, int, int, int] | None:
    """Rechteck (links, oben, Breite, Höhe) der Pixel ab SICHTBAR_AB Deckkraft, sonst None."""
    maske = bild.getchannel("A").point(lambda a: 255 if a >= SICHTBAR_AB else 0)
    rand = maske.getbbox()
    return None if rand is None else (rand[0], rand[1], rand[2] - rand[0], rand[3] - rand[1])


# Sitzfläche ohne Lehne und Armlehnen (wie sitzplatz.ts, Befund 25.11.2026 abends, Park Maple Falls).
LEHNENANTEIL = 0.3
PLATZBREITE = 14  # Breite eines Platzes auf einer langen Bank in Pixeln: Sitzende (12) und Luft
ARMLEHNE_OBEN, ARMLEHNE_UNTEN = 1.5 * K, 0.5 * K
# Knie an der Sitzkante (Befund des Autors 8.12.2026, sitzkante.ts): Das Knie eines Sitzbilds liegt
# 8 Figurenpixel über der Fußsohle (PixelLab-Sitzbilder), im Maßstab 2/3 KNIE_UEBER_FUSS Kartenpixel;
# die Füße stehen höchstens FUSS_UNTER_MOEBEL unter der Unterkante; ohne Katalogangabe gilt SITZKANTE_VORGABE.
KNIE_UEBER_FUSS, FUSS_UNTER_MOEBEL, SITZKANTE_VORGABE = 5, 2, 0.7
# Tiefe flacher Möbel und der Bodenebene (kartenbau.py, zeichentiefe.ts BODENTIEFE).
BODENTIEFE = 1
RINGSUM = ("rechts", "oben", "links", "unten")  # gegen den Uhrzeigersinn
VIERTEL = 90


def blick_in_lage(blick: str | None, stueck: dict) -> str | None:
    """Blick des Möbels, wie es liegt: gespiegelt tauschen links und rechts, dann dreht die Drehung.

    Beispiel: ``links`` mit ``spiegeln`` → ``rechts`` (Seitenbank im Park, Jo); wie sitzplatz.ts.
    """
    if blick not in RINGSUM:
        return None
    if stueck.get("spiegeln") and blick in ("links", "rechts"):
        blick = "rechts" if blick == "links" else "links"
    schritte = round(stueck.get("drehung", 0) / VIERTEL)
    return RINGSUM[(RINGSUM.index(blick) - schritte) % len(RINGSUM)]


def sitzmoebel(gesetzt: list[dict], katalog: dict, bilder: list) -> list[dict]:
    """Die Sitzmöbel einer Karte mit ganzem Rechteck, sichtbarem Teil, Tiefe und Blick.

    Eingaben: gesetzte Stücke (kartenbau.platziere), Möbelkatalog, je Stück sein fertig geformtes
    Bild (gleiche Reihenfolge wie ``gesetzt``). Beispiel: Schulstuhl bei (85, 117), 16 × 32 →
    sichtbar (88, 118, 12, 21).
    """
    sitze = []
    for stueck, bild in zip(gesetzt, bilder, strict=True):
        angabe = katalog.get(stueck["name"], {})
        if bank := tischbank(stueck, angabe, stueck.get("tiefe", 0)):
            sitze.append(bank)
        if not ist_sitzmoebel(stueck["name"], angabe.get("art")):
            continue
        x, y = stueck["x"], stueck["y"]
        innen = sichtbarer_umriss(bild)
        sitze.append(
            {
                "x": x,
                "y": y,
                "breite": bild.width,
                "hoehe": bild.height,
                "tiefe": stueck["tiefe"],
                "einzeln": _art(stueck["name"], angabe.get("art")) in EINZELSITZE,
                **{k: angabe[k] for k in ("sitzkante", "sitzlinie") if k in angabe},
                **({"blick": blick} if (blick := blick_in_lage(angabe.get("blick"), stueck)) else {}),
                "sichtbar": None if innen is None else (x + innen[0], y + innen[1], innen[2], innen[3]),
            }
        )
    return sitze


def finde_sitz(sitze: list[dict], feld: tuple[int, int]) -> dict | None:
    """Das kleinste Sitzmöbel, dessen ganzes Rechteck die Mitte des Feldes enthält, sonst None."""
    mx, my = feld[0] * K + K / 2, feld[1] * K + K / 2
    treffer = [s for s in sitze if s["x"] <= mx < s["x"] + s["breite"] and s["y"] <= my < s["y"] + s["hoehe"]]
    return min(treffer, key=lambda s: s["breite"] * s["hoehe"], default=None)


def _rasterrest(wert: float) -> float:
    """Rest einer Lage gegen das Kachelraster, zwischen −K/2 (ausschließlich) und K/2."""
    rest = wert - _runde(wert / K) * K
    return rest + K if rest <= -K / 2 else rest


def _runde(wert: float) -> int:
    """Runden wie Math.round in JavaScript (halbe Werte nach oben)."""
    return math.floor(wert + 0.5)


def sitzlage(sitz: dict, feld: tuple[int, int], richtung: str | None = None) -> tuple[int, int, float]:
    """Verschiebung (dx, dy) des Bildes in Kartenpixeln und Tiefe einer Sitzenden.

    Beispiel: Sam (5, 8) auf dem Schulstuhl, sichtbar 88–100 × 118–139, Tiefe 141 →
    (6, −5, 141,5). Wie ``sitzlage`` in sitzplatz.ts; ``richtung`` ist der Blick der Sitzenden.
    """
    sx, sy, sb, sh = sitz["sichtbar"] or (sitz["x"], sitz["y"], sitz["breite"], sitz["hoehe"])
    mitte, fuss = feld[0] * K + K / 2, (feld[1] + 1) * K
    einzeln = sitz["breite"] <= K or sitz.get("einzeln", False)
    blick = sitz.get("blick")
    # Bänke von der Seite: ohne die Lehne hinter dem Rücken; Stühle und Sessel bleiben mittig.
    lehne = sb * LEHNENANTEIL if blick in ("links", "rechts") and not sitz.get("einzeln") else 0
    links = sx + (lehne if blick == "rechts" else 0)
    wunsch = mitte + _rasterrest(sitz["x"])
    waagerecht = links + (sb - lehne) / 2 - mitte if einzeln else bankplatz((sx, sb), blick, wunsch) - mitte
    if sitz["hoehe"] <= 2 * K and (richtung or blick) == "unten":
        # Knie an der vorderen Sitzkante (Befund des Autors 8.12.2026, sitzkante.ts).
        senkrecht = fusslinie_vorn(sy, sh, sitz.get("sitzkante")) - fuss
    elif sitz["hoehe"] <= 2 * K:
        senkrecht = sy + sh - fuss
    else:
        roh = fuss + _rasterrest(sitz["y"])
        senkrecht = max(sy + ARMLEHNE_OBEN, min(sy + sh - ARMLEHNE_UNTEN, roh)) - fuss
    # Flacher Hocker (Tiefe der Bodenebene): die Kachel der Sitzenden zählt (wie sitzplatz.ts).
    grund = feld[1] * K + K / 2 if sitz["tiefe"] <= BODENTIEFE else sitz["tiefe"]
    return _begrenzt(waagerecht), _begrenzt(senkrecht), grund + SITZ_TIEFENABSTAND


def gesaesslinie(sitz: dict, richtung: str | None = None) -> float | None:
    """Kartenzeile, auf der das Gesäß von der Seite und von hinten aufliegt, sonst None.

    Katalogfeld ``sitzlinie`` (Anteil der sichtbaren Höhe), wie ``gesaesslinie`` in sitzkante.ts (Befund
    des Autors 2.1.2027: Sohlen an der Unterkante setzten das Gesäß auf die Vorderkante).
    Beispiel: Schulstuhl sichtbar 118 bis 139, ``sitzlinie`` 0,62 → 131.
    """
    if "sitzlinie" not in sitz or (richtung or sitz.get("blick") or "unten") == "unten":
        return None
    _, sy, _, sh = sitz["sichtbar"] or (sitz["x"], sitz["y"], sitz["breite"], sitz["hoehe"])
    return sy + sh * sitz["sitzlinie"]


def fusslinie_vorn(sy: float, sh: float, sitzkante: float | None) -> float:
    """Fußlinie einer Sitzenden mit Blick zum Betrachter: Knie an der vorderen Sitzkante.

    Beispiel: Holzhocker sichtbar 100 bis 110, Sitzkante 0,5 → Kante 105, Füße 110. Wie
    ``fusslinieVorn`` in sitzkante.ts.
    """
    anteil = max(0.0, min(1.0, SITZKANTE_VORGABE if sitzkante is None else sitzkante))
    kante = sy + _runde(sh * anteil)
    return min(kante + KNIE_UEBER_FUSS, sy + sh + FUSS_UNTER_MOEBEL)


def bankplatz(flaeche: tuple[float, float], blick: str | None, wunsch: float) -> float:
    """Mitte des Platzes auf einer langen Bank, auf den ``wunsch`` zeigt (wie bankplatz in sitzplatz.ts).

    ``flaeche`` ist (links, Breite) des sichtbaren Teils; seitlich gesehen ohne die Lehne, dann
    gleich breite Plätze von etwa PLATZBREITE Pixeln, mindestens einer.
    Beispiel: Parkbank sichtbar (52, 24), Wunsch 76 → 70; mfBank (134,25, 19,5), Wunsch 156 → 144.
    """
    sx, sb = flaeche
    lehne = sb * LEHNENANTEIL if blick in ("links", "rechts") else 0
    links, breite = sx + (lehne if blick == "rechts" else 0), sb - lehne
    plaetze = max(1, _runde(breite / PLATZBREITE))
    platz = breite / plaetze
    index = max(0, min(plaetze - 1, math.floor((wunsch - links) / platz)))
    return links + platz * (index + 0.5)


def _begrenzt(wert: float) -> int:
    """Auf ±K begrenzt und gerundet: Eine Sitzende rückt höchstens eine Kachel weg."""
    return _runde(max(-K, min(K, wert)))


def am_boden(sitze: list[dict], feld: tuple[int, int]) -> bool:
    """Sitzt eine Sitzende auf ``feld`` am Boden (kein Sitzmöbel)? Dann ohne Hub und Verschiebung.

    Beispiel: Lily auf dem Bordstein in Maple Falls (14, 24) → True; Sam im Clubraum → False.
    """
    return finde_sitz(sitze, feld) is None


def sitzlage_auf(
    sitze: list[dict], feld: tuple[int, int], richtung: str | None = None
) -> tuple[int, int, float] | None:
    """Lage auf dem Sitzmöbel unter ``feld``; ohne Möbel None (Kachelmitte, Tiefe der Fußlinie)."""
    sitz = finde_sitz(sitze, feld)
    return None if sitz is None else sitzlage(sitz, feld, richtung)
