"""Fahrbahnquerschnitte für den Verkehr (Wunsch des Autors 12.12.2026: Autos nie halb auf dem Bordstein).

Je geradem Abschnitt einer Route (waagrecht oder senkrecht) misst der Kartenbau im Raster der Szene
den Querschnitt der Straße: von der Routenreihe aus nach oben und unten (senkrecht: links und rechts),
solange das Feld dasselbe Zeichen trägt wie die Route selbst oder ein Boden mit „Mitte“ ist
(asphaltMitte, Mittelstrich). Daraus ergeben sich die Bordsteinkanten und der Mittelstrich: die Reihe
mit dem Mitte-Boden, sonst die Mitte des Querschnitts. Die App (oberwelt/fahrbahn.ts) legt damit jedes
Fahrzeug in seine Spur, auch auf der Gegenspur: hintere Spur mit den Rädern knapp über dem
Mittelstrich, vordere Spur knapp über dem unteren Bordstein.

Geschrieben als Karteneigenschaft ``fahrbahnen`` (JSON-Liste, Pixel):
``{"a": "w", "von": 0, "bis": 36, "oben": 288, "unten": 336, "linie": 312}`` (waagrecht, von/bis in
Feldern) oder ``{"a": "s", "von": 14, "bis": 17, "links": 608, "rechts": 656, "linie": 632}``.
Breiter als ``BREITESTE`` Felder (Vorplatz, Parkplatz) zählt nicht als Straße.
"""

from __future__ import annotations

import json

K = 16  # Kachelgröße in Pixeln (wie kartentiled.K)
BREITESTE = 6  # mehr Reihen quer ist ein Platz, keine Straße
MITTE = "Mitte"  # Bodennamen mit Mittelstrich (asphaltMitte, asphaltMitteSenkrecht)


def _zeichen(zeilen: list[str], x: int, y: int) -> str:
    return zeilen[y][x] if 0 <= y < len(zeilen) and 0 <= x < len(zeilen[0]) else ""


def _querschnitt(zeilen: list[str], boeden: dict, x: int, y: int, quer: tuple[int, int]) -> dict | None:
    """Rand und Mittelstrich quer zur Fahrtrichtung ab Feld (x, y); quer = (0, 1) waagrecht."""
    eigen = _zeichen(zeilen, x, y)
    if eigen in ("", "#"):
        return None  # außerhalb der Karte ("" passte sonst ewig zu "") oder in einer Wand
    mitte = {z for z, b in boeden.items() if MITTE in str(b)}
    passt = {eigen} | mitte
    dx, dy = quer
    vor, nach, linie = 0, 0, None
    while _zeichen(zeilen, x - dx * (vor + 1), y - dy * (vor + 1)) in passt:
        vor += 1
    while _zeichen(zeilen, x + dx * (nach + 1), y + dy * (nach + 1)) in passt:
        nach += 1
    if vor + nach + 1 > BREITESTE:
        return None
    for i in range(-vor, nach + 1):
        if _zeichen(zeilen, x + dx * i, y + dy * i) in mitte:
            linie = ((y if dy else x) + i + 0.5) * K
    anfang = (y if dy else x) - vor
    ende = (y if dy else x) + nach + 1
    return {"anfang": anfang * K, "ende": ende * K, "linie": linie if linie else (anfang + ende) * K / 2}


def _messpunkt(zeilen: list[str], x1: int, y1: int, x2: int, y2: int) -> tuple[int, int] | None:
    """Mitte des sichtbaren Teils (Routen enden seit 12.12.2026 jenseits des Rands), None ganz draußen."""
    breite, hoehe = len(zeilen[0]) if zeilen else 0, len(zeilen)
    sichtbar_von = (max(min(x1, x2), 0), max(min(y1, y2), 0))
    sichtbar_bis = (min(max(x1, x2), breite - 1), min(max(y1, y2), hoehe - 1))
    if sichtbar_von[0] > sichtbar_bis[0] or sichtbar_von[1] > sichtbar_bis[1]:
        return None
    return (sichtbar_von[0] + sichtbar_bis[0]) // 2, (sichtbar_von[1] + sichtbar_bis[1]) // 2


def fahrbahnen(szene: dict, zeilen: list[str]) -> list[dict]:
    """Querschnitte aller geraden Abschnitte aller Straßenrouten (gemessen in der Mitte des Abschnitts)."""
    ergebnis = []
    boeden = szene.get("boeden", {})
    for r in szene.get("verkehr", []):
        if r.get("art") == "zug":
            continue  # Züge liegen auf dem Gleis (fahrzeugbogen.ts gleislage)
        punkte = [p[:2] for p in r.get("route", [])]
        for (x1, y1), (x2, y2) in zip(punkte, punkte[1:], strict=False):
            if x1 != x2 and y1 != y2:
                continue
            waagrecht = y1 == y2
            punkt = _messpunkt(zeilen, x1, y1, x2, y2)
            q = punkt and _querschnitt(zeilen, boeden, *punkt, (0, 1) if waagrecht else (1, 0))
            if not q:
                continue
            von, bis = sorted((x1, x2) if waagrecht else (y1, y2))
            seiten = ("oben", "unten") if waagrecht else ("links", "rechts")
            eintrag = {"a": "w" if waagrecht else "s", "von": von, "bis": bis}
            eintrag |= {seiten[0]: q["anfang"], seiten[1]: q["ende"], "linie": q["linie"]}
            if eintrag not in ergebnis:
                ergebnis.append(eintrag)
    return ergebnis


def fahrbahneigenschaften(szene: dict, zeilen: list[str]) -> list[dict]:
    """Die Karteneigenschaft ``fahrbahnen`` (leer ohne Routen oder ohne Straßenabschnitt)."""
    liste = fahrbahnen(szene, zeilen)
    if not liste:
        return []
    return [{"name": "fahrbahnen", "type": "string", "value": json.dumps(liste, separators=(",", ":"))}]
