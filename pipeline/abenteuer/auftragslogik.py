"""Auftragslogik: Ergibt der Auftrag jedes Questschritts Sinn, so wie Karte und Tagesablauf stehen?

Warum: Befund des Autors (1.12.2026). Im Stadtpark von Maple Falls sollte der Held für Mr. Abernathy
ein Schachbrett suchen, das direkt neben ihm auf der Bank lag. Früher saß er auf einer anderen Bank;
beim Umbau der Karte ist das Brett zu ihm gewandert, und die Suche ergab keinen Sinn mehr. Wunsch:
prüfen, was der Held tun soll und ob es Sinn ergibt, dass es ihm als Aufgabe gestellt wird.

Das Werkzeug geht alle Schritte aller Quests (Haupt- und Nebenquests) durch. Auftraggeber eines
Schritts ist die Figur, deren Dialog die Quest startet (Schritt 0), sonst die Figur, bei der der
vorige Schritt endete (wie „Mr. Abernathy sein Brett zurückbringen“ nach dem Rätsel). Die Ziele
leitet es wie die App ab (ansprechziel.py, zielsuche.ts). Positionen: Feld in jeder Szene der Karte
(Grundfassung und Zustände) und jedes Feld des Tagesablaufs (alle Tageszeiten).

Befunde (Dauertest „0 Befunde“, Ausnahmen mit Grund in ``GEPRUEFT``):
1. ``suche``: Der Schritt verlangt Suchen, Finden oder Holen (Text des Schritts), das Ziel ist ein
   Gegenstand und liegt auf derselben Karte im Bild des Auftraggebers (Kameraausschnitt am Handy,
   hoch ±4 Spalten und ±8 Reihen, quer ±8 und ±4; sichtbarkeit_kamera.py): Der Auftraggeber sähe es.
2. ``bote``: Der Schritt verlangt Bringen, das Ziel ist eine andere Figur und steht in Reichweite des
   Auftraggebers (höchstens 3 Felder): Er könnte es selbst übergeben.
3. ``fehlt``: Das Ziel ist eine Figur oder ein Gegenstand mit Karte, steht aber in keiner Szene
   dieser Karte und in keinem Tagesablauf dort: Der Hinweis führt ins Leere.

Grenzen: Bedingungen der Szenenobjekte und Umwege werden nicht ausgewertet; jede Fassung zählt.
Sichtlinien durch Wände rechnet das Werkzeug nicht: Innenräume sind eigene Karten.

Aufruf: ``python -m pipeline.abenteuer.auftragslogik [--liste]`` (``--liste`` druckt je Schritt
Auftraggeber, Ziel und Abstand). Rückgabe 1 bei Befunden. Dauertest:
pipeline/tests/test_abenteuer_auftragslogik.py.
"""

import re
import sys
from dataclasses import dataclass

from pipeline.abenteuer.ansprechziel import (
    Ziel,
    dialogangabe,
    ist_figur,
    karten_des_ziels,
    lies,
    schrittziele,
    szenen_je_karte,
)
from pipeline.abenteuer.naechsterschritt import Welt as Dialogwelt

Feld = tuple[int, int]

# Kameraausschnitt in Feldern um den Helden (sichtbarkeit_kamera.py: hoch 130 × 281 Kartenpixel,
# quer 281 × 130, Kachel 16): halbe Breite und Höhe, abgerundet.
SICHT_HOCH = (4, 8)
SICHT_QUER = (8, 4)
# Reichweite eines Boten: Wer so nah steht, gibt es selbst hinüber.
REICHWEITE = 3
SUCHWORTE = re.compile(r"\b(such|find|hol|aufheb)", re.IGNORECASE)
BRINGWORTE = re.compile(r"\b(bring|übergeb|geben\b)", re.IGNORECASE)

# Ausnahmen „quest#schritt“ → Grund (geprüft, passt so).
GEPRUEFT: dict[str, str] = {
    "summitCity.studie#0": "Haraldsen sitzt in Wards Hütte, traut sich aber seit dreißig Jahren nicht "
    "(„nie übers Herz gebracht“, „sag nicht, von wem“); Ward: „Und jetzt schickt er ein Kind.“",
    **dict.fromkeys(
        ("riverton.bullyClique#0", "riverton.bullyClique#1"),
        "Kein Botengang: Zane, Dante und Jojo sind eine Gruppe; der Pfeil zeigt auf die Mitläufer, "
        "die für die Clique noch zu schlagen sind (23.12.2026).",
    ),
}


@dataclass(frozen=True)
class Stelle:
    """Wo etwas steht: Karte und Feld, dazu woher die Angabe kommt (Szene oder Tagesablauf)."""

    karte: str
    feld: Feld
    quelle: str


def figurstellen(name: str, karte: str, szenen: dict, ablaeufe: dict) -> list[Stelle]:
    """Alle Felder einer Figur auf einer Karte: Szenen (alle Fassungen) und Tagesablauf."""
    stellen = [
        Stelle(karte, tuple(f["feld"]), "szene")
        for s in szenen.get(karte, [])
        for f in s.get("figuren", [])
        if f["name"] == name
    ]
    for block in ablaeufe.get(name, {}).get("bloecke", []):
        if block.get("karte") == karte and "feld" in block:
            stellen.append(Stelle(karte, tuple(block["feld"]), f"ablauf {block['von']}–{block['bis']}"))
    return stellen


def ausloeserstellen(name: str, karte: str, szenen: dict) -> list[Stelle]:
    """Alle Felder eines Auslösers (Gegenstand, Ding) auf einer Karte, über alle Fassungen."""
    return [
        Stelle(karte, tuple(a["feld"]), "szene")
        for s in szenen.get(karte, [])
        for a in s.get("ausloeser", [])
        if a["name"] == name
    ]


def karten_der_figur(name: str, szenen: dict, ablaeufe: dict) -> set[str]:
    """Jede Karte, auf der die Figur in einer Szene oder im Tagesablauf steht."""
    karten = {
        k for k, liste in szenen.items() for s in liste for f in s.get("figuren", []) if f["name"] == name
    }
    return karten | {b["karte"] for b in ablaeufe.get(name, {}).get("bloecke", []) if "karte" in b}


def in_sicht(a: Feld, b: Feld) -> bool:
    """Liegt ``b`` im Kameraausschnitt um ``a`` (hoch oder quer)?

    Beispiel: (3, 12) und (4, 12) → True; (3, 12) und (22, 24) → False.
    """
    dx, dy = abs(a[0] - b[0]), abs(a[1] - b[1])
    return any(dx <= bx and dy <= by for bx, by in (SICHT_HOCH, SICHT_QUER))


def abstand(a: Feld, b: Feld) -> int:
    """Schachbrettabstand zweier Felder (Züge eines Königs). Beispiel: (3, 12), (4, 13) → 1."""
    return max(abs(a[0] - b[0]), abs(a[1] - b[1]))


@dataclass
class Welt:
    """Alles, was die Prüfung liest."""

    daten: dict
    szenen: dict
    ablaeufe: dict
    texte: dict
    dialoge: Dialogwelt

    def eigner(self, knoten: str) -> list[Ziel]:
        """Figuren, deren Dialog den Knoten erreicht (auch über Weiterleitungen, naechsterschritt.py)."""
        return [
            Ziel(knoten, k.partition(".")[2], ort=k.partition(".")[0]) for k in self.dialoge.eigner(knoten)
        ]

    def stellen(self, ziel: Ziel) -> list[Stelle]:
        """Alle Stellen eines Ziels: als Figur oder als Auslöser auf jeder seiner Karten."""
        figur = ist_figur(ziel, self.daten["orte"])
        karten = karten_des_ziels(ziel, self.szenen)
        if figur and not ziel.karte:
            karten = sorted(karten_der_figur(ziel.objekt, self.szenen, self.ablaeufe))
        stellen: list[Stelle] = []
        for karte in karten:
            stellen += figurstellen(ziel.objekt, karte, self.szenen, self.ablaeufe) if figur else []
            stellen += ausloeserstellen(ziel.objekt, karte, self.szenen)
        return stellen


def lade_welt() -> Welt:
    """Quests, Orte, Runden, Begegnungen, Szenen, Tagesabläufe und Texte aus inhalte/abenteuer."""
    daten = {n: lies(f"{n}.json")[n] for n in ("quests", "orte", "runden", "begegnungen")}
    ablaeufe = lies("tagesablaeufe.json")["figuren"]
    return Welt(daten, szenen_je_karte(), ablaeufe, lies("texte/de.json"), Dialogwelt())


def auftraggeber(quest: dict, welt: Welt) -> Ziel | None:
    """Die Figur, deren Dialog die Quest startet, oder None (Start über einen Ort)."""
    start = quest["start"]
    if start["art"] != "dialog":
        return None
    ziele = dialogangabe(quest["kennung"], start["knoten"], welt.daten["orte"]) or welt.eigner(
        start["knoten"]
    )
    return next((z for z in ziele if ist_figur(z, welt.daten["orte"])), None)


@dataclass
class Schritt:
    """Ein Questschritt mit Auftraggeber, Text und möglichen Zielen."""

    stelle: str
    text: str
    geber: Ziel | None
    ziele: list[Ziel]


def schritte(welt: Welt) -> list[Schritt]:
    """Alle Schritte aller Quests; Auftraggeber ab Schritt 1 ist die Zielfigur des vorigen."""
    liste = []
    for q in welt.daten["quests"]:
        geber = auftraggeber(q, welt)
        for i, s in enumerate(q["schritte"]):
            stelle = f"{q['kennung']}#{i}"
            ziele = schrittziele(stelle, s, welt.daten)
            if not ziele and s["ereignis"]["art"] == "dialog":
                ziele = welt.eigner(s["ereignis"]["knoten"])
            liste.append(Schritt(stelle, welt.texte.get(s["text"], s["text"]), geber, ziele))
            figuren = [z for z in ziele if ist_figur(z, welt.daten["orte"])]
            geber = figuren[-1] if figuren else geber
    return liste


def naechste(geber: list[Stelle], ziel: list[Stelle]) -> tuple[Stelle, Stelle] | None:
    """Das nächste Paar Auftraggeber–Ziel auf derselben Karte, oder None."""
    paare = [(g, z) for g in geber for z in ziel if g.karte == z.karte]
    return min(paare, key=lambda p: abstand(p[0].feld, p[1].feld)) if paare else None


def pruefe_schritt(schritt: Schritt, welt: Welt) -> tuple[list[str], list[str]]:
    """Befunde und Listenzeilen eines Schritts."""
    befunde, zeilen = [], []
    orte = welt.daten["orte"]
    geberstellen = welt.stellen(schritt.geber) if schritt.geber else []
    for ziel in schritt.ziele:
        figur = ist_figur(ziel, orte)
        stellen = welt.stellen(ziel)
        wo = ziel.karte or ziel.ort
        if not stellen and (figur or ziel.karte):
            befunde.append(f"fehlt   {schritt.stelle}: {wo}.{ziel.objekt} steht nirgends auf der Karte")
            continue
        if not schritt.geber or (figur and ziel.objekt == schritt.geber.objekt):
            continue
        paar = naechste(geberstellen, stellen)
        if paar is None:
            continue
        g, z = paar
        lage = f"{schritt.geber.objekt} {g.feld} ({g.quelle}), {ziel.objekt} {z.feld} auf {g.karte}"
        zeilen.append(f"{schritt.stelle}: {lage}, Abstand {abstand(g.feld, z.feld)}")
        if not figur and SUCHWORTE.search(schritt.text) and in_sicht(g.feld, z.feld):
            befunde.append(f"suche   {schritt.stelle}: Ziel in Sicht des Auftraggebers: {lage}")
        if figur and BRINGWORTE.search(schritt.text) and abstand(g.feld, z.feld) <= REICHWEITE:
            befunde.append(f"bote    {schritt.stelle}: Empfänger in Reichweite des Auftraggebers: {lage}")
    return befunde, zeilen


def pruefe(welt: Welt | None = None) -> tuple[list[str], list[str]]:
    """Befunde (ohne geprüfte Ausnahmen) und Listenzeilen aller Schritte."""
    welt = welt or lade_welt()
    befunde, zeilen = [], []
    for schritt in schritte(welt):
        b, z = pruefe_schritt(schritt, welt)
        befunde += [x for x in b if schritt.stelle not in GEPRUEFT]
        zeilen += z
    return befunde, zeilen


def main(argumente: list[str] | None = None) -> int:
    """Druckt Befunde (mit ``--liste`` auch je Schritt die Lage); Rückgabe 1 bei Befunden."""
    argumente = sys.argv[1:] if argumente is None else argumente
    befunde, zeilen = pruefe()
    if "--liste" in argumente:
        for z in zeilen:
            print(f"Lage     {z}")
    for b in befunde:
        print(f"Befund   {b}")
    print(f"{len(befunde)} Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
