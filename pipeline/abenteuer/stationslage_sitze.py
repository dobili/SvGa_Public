"""Sitzmöbel einer Karte ohne Bilder, für die Stationsprüfung (stationslage.py).

Warum: Die App misst den sichtbaren Umriss jedes Sitzmöbels am Bild (sitzumriss.ts), die Vorschau
(sitzplatz.sitzmoebel) ebenso mit Pillow. Die Dauerprüfung soll ohne privates Paket laufen; der
deckende Rahmen je Katalogeintrag steht in katalog_korrekturen/deckrahmen.json (deckrahmen.py,
gleiche Schwelle 40 wie sitzumriss.ts). Die Tiefe ist die der App (heldtiefe.app_tiefe wie
moebeltiefe in zeichentiefe.ts), nicht die rohe Tiefe der Karte.
Abhängigkeiten ohne Pillow.
"""

from pipeline.abenteuer.deckrahmen import rahmen_von
from pipeline.abenteuer.heldtiefe import app_tiefe
from pipeline.abenteuer.sitzplatz import EINZELSITZE, blick_in_lage, ist_sitzmoebel
from pipeline.abenteuer.tischbank import tischbank

Umriss = tuple[float, float, float, float]  # x, y, Breite, Höhe


def sichtbar_in_welt(stueck: dict, angabe: dict, rahmen: dict) -> Umriss:
    """Sichtbarer Umriss eines gesetzten Stücks in Kartenpixeln (wie umrissInWelt in sitzplatz.ts).

    Maßstab und Spiegelung um die Bildmitte; gedreht oder zugeschnitten das ganze Rechteck.
    Beispiel: Schulstuhl 16 × 32 bei (85, 117), Rahmen (3, 1, 15, 22) → (88, 118, 12, 21).
    """
    if stueck.get("drehung", 0) % 360 or stueck.get("zuschnitt"):
        return stueck["x"], stueck["y"], stueck["breite"], stueck["hoehe"]
    x0, y0, x1, y1 = rahmen_von(stueck["name"], angabe, rahmen)
    m = stueck["breite"] / angabe["breite"] if angabe.get("breite") else 1
    if stueck.get("spiegeln"):
        x0, x1 = angabe["breite"] - x1, angabe["breite"] - x0
    return stueck["x"] + x0 * m, stueck["y"] + y0 * m, (x1 - x0) * m, (y1 - y0) * m


def sitzmoebel_der_karte(gesetzt: list[dict], katalog: dict, rahmen: dict) -> list[dict]:
    """Die Sitzmöbel einer Karte wie sitzplatz.sitzmoebel, mit Name und Tiefe der App."""
    sitze = []
    for stueck in gesetzt:
        angabe = katalog.get(stueck["name"], {})
        if bank := tischbank(stueck, angabe, app_tiefe(stueck, angabe)):
            sitze.append(bank)
        if not angabe or not ist_sitzmoebel(stueck["name"], angabe.get("art")):
            continue
        art = angabe.get("art") or next((w for w in EINZELSITZE if w in stueck["name"].lower()), None)
        blick = blick_in_lage(angabe.get("blick"), stueck)
        sitze.append(
            {
                "name": stueck["name"],
                "x": stueck["x"],
                "y": stueck["y"],
                "breite": stueck["breite"],
                "hoehe": stueck["hoehe"],
                "tiefe": app_tiefe(stueck, angabe),
                "einzeln": art in EINZELSITZE,
                # Maßstab des Bilds auf der Karte (sitzflaechen.json zählt in voller Größe).
                "massstab": stueck["breite"] / angabe["breite"] if angabe.get("breite") else 1,
                **({"blick": blick} if blick else {}),
                **{k: angabe[k] for k in ("sitzkante", "sitzlinie") if k in angabe},  # Knie, Gesäß
                # Ab hier verdeckt das Möbel eine Sitzende (Anteil der sichtbaren Höhe, vordergrund.ts).
                "vordergrund": angabe.get("vordergrund", {}),
                "sichtbar": sichtbar_in_welt(stueck, angabe, rahmen),
            }
        )
    return sitze
