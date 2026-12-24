"""Verkehr der Szenen (Wunsch des Autors 11.12.2026: Autos, Busse und Züge fahren über die Karten).

Eine Szene nennt Routen unter ``verkehr``::

    "verkehr": [{"name": "hauptstrasse", "art": "auto", "route": [[0, 21], [30, 21], [30, 10]],
                 "dichte": "stadt", "tempo": 4, "bilder": ["autoRot"], "halt": [30, 15],
                 "gegen": 2, "wenn": "…", "takt": [40, 120], "enden": ["rand", "station"],
                 "story": false}]

Der Kartenbau schreibt sie als eigene Objektebene ``verkehr`` (nicht in ``ausloeser``, die viele
Werkzeuge als Auslöser lesen); die App liest sie in oberwelt/verkehrsroute.ts. ``enden`` sagt je
Ende, ob die Route am Kartenrand (Vorgabe) oder an einer Station (Bahnhof, Depot) beginnt oder endet.
Ein Eckpunkt darf als dritten Wert einen Bogenhalbmesser in Feldern tragen (``[56, 4, 3.5]``): Die
App fährt dort einen Kreisbogen (oberwelt/verkehrsbogen.ts), damit Züge dem gezeichneten Gleisbogen
folgen (Wunsch des Autors 11.12.2026).
Punkte jenseits des Kartenrands sind erlaubt: Dort ist das Fahrzeug unsichtbar (Vorschlag des Autors
12.12.2026, Wüstenzug Desert Springs: rechts aus dem Bild zu einem gedachten Stellwerk und oben von
rechts gerade wieder herein, statt durch den engen Bogen).
``verkehrsbefunde`` prüft: jeder Abschnitt waagrecht, senkrecht oder schräg
(45°), kein Feld in einer Wand, Enden am Rand oder als Station markiert, Namen eindeutig, Dichte
bekannt.
"""

from __future__ import annotations

K = 16  # Kachelgröße in Pixeln (wie kartentiled.K)
DICHTEN = ("stadt", "land", "highway")
WAND = "#"
# klang: Geräusch jedes Fahrzeugs der Route beim Vorbeifahren (oberwelt/vorbeifahrt.ts, 23.12.2026).
# steht: Bedingung, unter der ein Story-Fahrzeug beim Betreten schon am Halt steht (verkehrsroute.ts).
TEXTFELDER = ("art", "dichte", "tempo", "wenn", "steht", "klang")


def _ohne_halbmesser(route: list[list[float]]) -> list[list[int]]:
    """Eckpunkte ohne den Bogenhalbmesser (dritter Wert „x, y, r“; App: verkehrsbogen.ts)."""
    return [p[:2] for p in route]


def _punkttext(p: list[float]) -> str:
    """Ein Punkt als Text für die App: „x,y“ oder mit Halbmesser „x,y,r“."""
    return ",".join(f"{v:g}" for v in p[:3])


def routenfelder(route: list[list[int]]) -> list[tuple[int, int]]:
    """Alle Felder entlang der Route, Abschnitt für Abschnitt (Ecken einmal)."""
    route = _ohne_halbmesser(route)
    felder = [tuple(route[0])]
    for (x1, y1), (x2, y2) in zip(route, route[1:], strict=False):
        schritte = max(abs(x2 - x1), abs(y2 - y1))
        for i in range(1, schritte + 1):
            felder.append((x1 + (x2 - x1) * i // schritte, y1 + (y2 - y1) * i // schritte))
    return felder


def _am_rand(feld: list[int], breite: int, hoehe: int) -> bool:
    """Auf dem Kartenrand oder jenseits davon."""
    return feld[0] <= 0 or feld[0] >= breite - 1 or feld[1] <= 0 or feld[1] >= hoehe - 1


def _routenbefunde(r: dict, zeilen: list[str]) -> list[str]:
    """Befunde zu einer Route."""
    breite, hoehe = len(zeilen[0]), len(zeilen)
    name = f"Verkehr {r.get('name')}"
    route = r.get("route", [])
    if len(route) < 2:
        return [f"{name}: route braucht mindestens zwei Punkte"]
    befunde = []
    halbmesser = [p[2] for p in route if len(p) > 2]
    route = _ohne_halbmesser(route)
    if any(not 0 <= r <= 20 for r in halbmesser):
        befunde.append(f"{name}: Bogenhalbmesser außerhalb 0 bis 20 Felder")
    for (x1, y1), (x2, y2) in zip(route, route[1:], strict=False):
        dx, dy = abs(x2 - x1), abs(y2 - y1)
        if dx and dy and dx != dy:
            befunde.append(f"{name}: Abschnitt {[x1, y1]}→{[x2, y2]} weder gerade noch 45°")
    for x, y in routenfelder(route):
        if not (0 <= x < breite and 0 <= y < hoehe):
            continue  # jenseits des Rands: unsichtbar (Zug fährt zum „Stellwerk“ hinaus und kommt wieder)
        # Die Randwand hält nur den Helden auf der Karte; ein Zug fährt auf seinem Gleis hindurch
        # (Bahndamm, Ostrand, 23.12.2026).
        if zeilen[y][x] == WAND and not (r.get("art") == "zug" and _am_rand([x, y], breite, hoehe)):
            befunde.append(f"{name}: Feld {[x, y]} liegt in einer Wand")
            break
    enden = r.get("enden", ["rand", "rand"])
    for ende, feld in zip(enden, (route[0], route[-1]), strict=False):
        if ende == "rand" and not _am_rand(feld, breite, hoehe):
            befunde.append(f"{name}: Ende {feld} liegt nicht am Kartenrand (sonst enden: station)")
    if r.get("dichte", "stadt") not in DICHTEN:
        befunde.append(f"{name}: dichte {r.get('dichte')!r} unbekannt (erlaubt: {', '.join(DICHTEN)})")
    return befunde


def verkehrsbefunde(szene: dict, zeilen: list[str]) -> list[str]:
    """Befunde zu allen Routen der Szene (leer = in Ordnung)."""
    routen = szene.get("verkehr", [])
    namen = [r.get("name") for r in routen]
    doppelt = sorted({n for n in namen if namen.count(n) > 1})
    befunde = [f"Verkehr: Name {n!r} mehrfach" for n in doppelt]
    for r in routen:
        befunde += _routenbefunde(r, zeilen)
    return befunde


def _eigenschaften(r: dict) -> list[dict]:
    """Die Eigenschaften eines Verkehrsobjekts (als Text, wie die App sie liest)."""
    eig = [{"name": "route", "type": "string", "value": ";".join(_punkttext(p) for p in r["route"])}]
    eig += [{"name": k, "type": "string", "value": str(r[k])} for k in TEXTFELDER if k in r]
    if r.get("bilder"):
        eig.append({"name": "bilder", "type": "string", "value": ",".join(r["bilder"])})
    if r.get("takt"):
        eig.append({"name": "takt", "type": "string", "value": f"{r['takt'][0]},{r['takt'][1]}"})
    if r.get("nur_bei"):
        # Spalten, zwischen denen der Held stehen muss, damit im Takt etwas kommt (verkehrsroute.ts).
        eig.append({"name": "nur_bei", "type": "string", "value": f"{r['nur_bei'][0]},{r['nur_bei'][1]}"})
    if r.get("halt"):
        eig.append({"name": "halt", "type": "string", "value": f"{r['halt'][0]},{r['halt'][1]}"})
    if r.get("story"):
        # Nur Story-Fahrten (#fahrzeug:ROUTE>ankunft|abfahrt), kein Takt; App: verkehr.ts.
        eig.append({"name": "story", "type": "string", "value": "true"})
    if r.get("gegen"):
        # Versatz der Gegenspur in Feldern (true = 1); App: verkehrsroute.ts gegenspur.
        eig.append(
            {"name": "gegen", "type": "string", "value": "1" if r["gegen"] is True else str(r["gegen"])}
        )
    return eig


def verkehrsebene(szene: dict, ebenen_id: int, erste_objekt_id: int) -> dict | None:
    """Die Objektebene ``verkehr`` der Tiled-Karte, oder None ohne Routen (Objekt-IDs ab der ersten)."""
    routen = szene.get("verkehr", [])
    if not routen:
        return None
    objekte = [
        {
            "id": erste_objekt_id + i,
            "name": r["name"],
            "type": "verkehr",
            "x": r["route"][0][0] * K,
            "y": r["route"][0][1] * K,
            "width": K,
            "height": K,
            "rotation": 0,
            "visible": True,
            "properties": _eigenschaften(r),
        }
        for i, r in enumerate(routen)
    ]
    return {
        "id": ebenen_id,
        "name": "verkehr",
        "type": "objectgroup",
        "draworder": "topdown",
        "x": 0,
        "y": 0,
        "opacity": 1,
        "visible": True,
        "objects": objekte,
    }
