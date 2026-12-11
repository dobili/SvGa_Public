"""Zielfläche der Hauptschritte: Ist ein Ding als Ziel groß genug, dass man es nicht suchen muss?

Warum: Teil des Grundsatzes vom 11.12.2026 (``hauptweg.py``): „Am Ort muss deutlich sein, wo ich
stehen muss, oder es ist ein größerer Bereich, sodass es nicht vom Zufall abhängt. Schlechtes
Beispiel: Bahnsteig Desert Springs, wo ‚Ansehen‘ nur an einer bestimmten Stelle aufploppt.“

Türen und Durchgänge (Übergänge) und Auslöser, die im Vorbeigehen kommen (``vorbei``), zählen nicht.

Regel: Ist das Ziel eines Hauptschritts (``ziel.objekt`` oder der Auslöser, dessen Dialog der Knoten
des Schritts ist) keine Figur, braucht sein Auslöser auf der Karte mindestens ``FLAECHE_MINDESTENS``
Felder, oder eine Figur steht höchstens ein Feld daneben und führt denselben Dialog. Die App löst
Dinge seit 10.12.2026 auch im Umkreis eines Feldes aus (ausloeserebene.ts); das Feld selbst zählt
trotzdem als eins, weil man es treffen muss.

Ausgabe: (Quest, Schritt, Angabe) je Befund; ``hauptweg.py`` macht daraus „zielflaeche_klein“.
"""

import json

from pipeline.abenteuer.naechsterschritt import DATEN, Welt

FLAECHE_MINDESTENS = 3
NACHBAR = 1


def _szene(datei: str) -> dict:
    """Die Szene zu ``karten/xyz.json`` aus inhalte/abenteuer/szenen (gleicher Name)."""
    pfad = DATEN / "szenen" / datei.split("/")[-1]
    return json.loads(pfad.read_text(encoding="utf-8")) if pfad.exists() else {}


def _karten(welt: Welt) -> dict[str, dict]:
    """Kennung der Karte → Szene der Grundkarte."""
    return {k["kennung"]: _szene(k["datei"]) for o in welt.orte for k in o["karten"]}


def _ziele(welt: Welt, schritt: dict) -> list[tuple[str, str]]:
    """(Karte, Auslösername) der Dinge, an denen ein Schritt hängt."""
    ziele = []
    if "ziel" in schritt:
        ziele.append((schritt["ziel"]["karte"], schritt["ziel"]["objekt"]))
    knoten = schritt.get("ereignis", {}).get("knoten")
    for ort in welt.orte:
        for a in ort.get("ausloeser", []):
            if knoten and a.get("dialog") == knoten and a.get("karte"):
                ziele.append((a["karte"], a["name"]))
    return list(dict.fromkeys(ziele))


def flaeche(szene: dict, name: str) -> tuple[int, bool]:
    """Felder des Auslösers ``name`` und ob dort eine Figur steht (dann ist es kein Ding)."""
    felder: set[tuple[int, int]] = set()
    for a in szene.get("ausloeser", []):
        if a.get("name") != name:
            continue
        felder.add(tuple(a["feld"]))
        if "bereich" in a:  # Rechteck in Feldern, Ränder eingeschlossen (S4, kartentiled.bereichsfelder)
            x1, y1, x2, y2 = a["bereich"]
            felder |= {(x, y) for x in range(x1, x2 + 1) for y in range(y1, y2 + 1)}
    figur = any(f.get("name") == name for f in szene.get("figuren", []))
    return len(felder), figur


def figur_daneben(szene: dict, name: str, welt: Welt, karte: str) -> bool:
    """Steht eine Figur höchstens ``NACHBAR`` Felder neben dem Auslöser und führt seinen Dialog?"""
    ort = karte.split(".")[0]
    dialog = next((a.get("dialog") for o in welt.orte for a in o.get("ausloeser", [])
                   if a.get("name") == name and a.get("karte") == karte), None)  # fmt: skip
    felder = [tuple(a["feld"]) for a in szene.get("ausloeser", []) if a.get("name") == name]
    for f in szene.get("figuren", []):
        _, figur = welt.figuren.get(f"{ort}.{f['name']}", ({}, {}))
        nah = any(max(abs(f["feld"][0] - x), abs(f["feld"][1] - y)) <= NACHBAR for x, y in felder)
        # Eine Figur, die bis zu ihrem Auftritt unsichtbar in der Tür wartet, zeigt den Ort nicht
        # (Mama am Bahnsteig Desert Springs, das Negativbeispiel des Autors).
        wartet = "wartet" in figur.get("auftritt", {}) if figur else True
        if nah and figur and not wartet and dialog and figur.get("dialog") == dialog:
            return True
    return False


def offensichtlich(welt: Welt, karte: str, name: str, szene: dict) -> bool:
    """Türen und Durchgänge (Übergang, ``durchgang``) und Auslöser, die im Vorbeigehen kommen
    (``vorbei`` mit Radius, Steg Cedar Creek), braucht man nicht zu suchen."""
    for o in welt.orte:
        for a in o.get("ausloeser", []):
            if (
                a.get("name") == name
                and a.get("karte", karte) == karte
                and o["kennung"] == karte.split(".")[0]
            ):
                if a.get("art") == "uebergang" or "vorbei" in a:
                    return True
    return any(
        a.get("name") == name and "durchgang" in a.get("eigenschaften", {})
        for a in szene.get("ausloeser", [])
    )


def zielflaechen(welt: Welt, folge: dict[str, int]) -> list[tuple[str, int, str]]:
    """Befunde aller Hauptschritte der Quests in ``folge``: (Quest, Schritt ab 1, Angabe)."""
    karten = _karten(welt)
    quests = {q["kennung"]: q for q in welt.quests}
    befunde = []
    for kennung in folge:
        for nr, schritt in enumerate(quests[kennung]["schritte"], start=1):
            for karte, name in _ziele(welt, schritt):
                szene = karten.get(karte, {})
                zahl, ist_figur = flaeche(szene, name)
                if (
                    ist_figur
                    or zahl == 0
                    or zahl >= FLAECHE_MINDESTENS
                    or offensichtlich(welt, karte, name, szene)
                ):
                    continue
                if not figur_daneben(szene, name, welt, karte):
                    befunde.append(
                        (kennung, nr, f"{karte} „{name}“: {zahl} Feld(er), mindestens {FLAECHE_MINDESTENS}")
                    )
    return befunde
