"""Hauptweg: Findet man die Hauptgeschichte ohne die Pfeile im Tagebuch? (Grundsatz des Autors 11.12.2026)

Warum: „Für die Hauptstory sollte immer klar sein, wo ich als Nächstes hinmuss, aus Dialogen oder aus
Gegenständen, die man angeschaut oder gefunden hat. Man darf nicht auf die Pfeile im Tagebuch
angewiesen sein. Bei Nebenaufgaben darf man rätseln. Und am Ort muss deutlich sein, wo ich stehen
muss, oder es ist ein größerer Bereich, sodass es nicht vom Zufall abhängt. Schlechtes Beispiel:
Bahnsteig Desert Springs, wo ‚Ansehen‘ nur an einer bestimmten Stelle aufploppt.“

Geprüft wird jede Hauptquest (quests.json, ``haupt``) in der Reihenfolge der Geschichte
(``HAUPTFOLGE``), drei Arten von Befunden:
- ``ohne_wegweisung``: Der Text, der einen Schritt abschließt (Dialog des Schritts, Knoten ``danach``
  einer Runde, Fortsetzung nach ``beginnePartie``), nennt das nächste Ziel nicht so, dass man es ohne
  Pfeil findet. Gut ist: der Text startet den Schritt selbst, man steht schon auf der Karte des Ziels,
  er nennt einen Raum oder eine Karte des Ziels („im Antiquariat“, „im Clubraum“), oder er nennt eine
  Person und dazu ihren Ort. Nur der Name einer Person, die woanders steht, reicht nicht (Stufe
  ``nur_person`` im Text des Befunds). Geprüft auch der Weg in die nächste Hauptquest: Startet sie an
  einem Ort, muss der Abschluss der vorigen ihn nennen; startet sie mit einem Dialog, muss der ihren
  ersten Schritt nennen.
- ``zielflaeche_klein``: Das Ziel eines Schritts ist ein Ding (Auslöser, keine Figur) mit weniger als
  ``FLAECHE_MINDESTENS`` Feldern Auslösefläche. Prüfung in ``hauptweg_flaeche.py``.
- ``aktende_ohne_ziel``: Nach einem Aktende (cedar-creek-aussen.ende_akt1, ironwood-aussen.einladung,
  desert-springs-aussen.bahnhof_ende) nennt der Dialog das erste Ziel des nächsten Akts nicht.
Gegenstände, die man ansieht oder findet, zählen als Wegweisung; das Werkzeug erkennt sie nicht
selbst, solche Stellen stehen in ``GEPRUEFT`` mit Grund (Schlüssel „quest:schritt:art“).

Aufruf: ``python -m pipeline.abenteuer.hauptweg [--alle] [--akt N]`` (Rückgabe 1 bei Befunden).
Dauertest: pipeline/tests/test_abenteuer_hauptweg.py (Obergrenze je Akt, die nur sinkt; Ziel 0).
Bausteine aus naechsterschritt.py (Welt, Ziel, Übergänge).
"""

import re
import sys
from dataclasses import dataclass

from pipeline.abenteuer.hauptweg_geprueft import GEPRUEFT
from pipeline.abenteuer.inkfluss import erreichbar
from pipeline.abenteuer.naechsterschritt import (
    AUFRUF,
    TAG,
    Welt,
    Ziel,
    uebergang,
    ziel_des_schritts,
)

# Reihenfolge der Hauptquests in der Geschichte, je mit Akt (Story-Bibel; aktstand.cjs AKTENDE).
HAUPTFOLGE: list[tuple[str, int]] = [
    ("mapleFalls.einzug", 1),
    ("mapleFalls.dasBrett", 1),
    ("mapleFalls.ersterAbend", 1),
    ("mapleFalls.viertesBrett", 1),
    ("mapleFalls.besserWerden", 1),
    ("cedarCreek.clubkampf", 1),
    ("riverton.parkclub", 2),
    ("ironwood.turnier", 2),
    ("ironwood.mamasFinale", 2),
    ("ironwood.clubkampf", 2),
    ("siliconBay.akademie", 3),
    ("portDelacroix.tiefpunkt", 3),
    ("desertSprings.versoehnung", 3),
    ("summitCity.endspiel", 4),
    ("crossroads.treffpunkt", 4),
    ("pinewoodCamp.sommercamp", 4),
    ("ghostTown.fernpartie", 4),
    ("capitalArena.meisterschaft", 4),
    ("mapleFalls.epilog", 4),
]
# Hauptquests, die in einer anderen stecken (ihr Startort ist ein Schritt der anderen).
EINGEBETTET = {"cedarCreek.archiv1858": 1}
# Dialoge, die einen Akt beenden, und die Hauptquest, mit der der nächste beginnt.
AKTENDEN = {
    "cedar-creek-aussen.ende_akt1": "riverton.parkclub",
    "ironwood-aussen.einladung": "siliconBay.akademie",
    "desert-springs-aussen.bahnhof_ende": "summitCity.endspiel",
}


@dataclass(frozen=True)
class Befund:
    """Eine Stelle, an der die Hauptgeschichte ohne Pfeil nicht weiterführt."""

    quest: str
    schritt: int  # Schritt, nach dem der Übergang kommt (0: Start der Quest)
    art: str
    akt: int
    angabe: str

    @property
    def schluessel(self) -> str:
        return f"{self.quest}:{self.schritt}:{self.art}"

    def __str__(self) -> str:
        return f"Akt {self.akt}  {self.art:18s}{self.quest} {self.schritt}→: {self.angabe}"


def personennamen(welt: Welt, ziel: Ziel) -> set[str]:
    """Namen eines Ziels, die keine Orte sind (Personen): Namen ohne Raum-, Karten- und Ortsnamen."""
    orte = set()
    for karte in ziel.karten:
        orte |= welt.kartennamen(karte)
    return ziel.namen - orte


def ziel_mit_ding(welt: Welt, schritt: dict) -> Ziel:
    """Ziel eines Schritts; ist ``ziel.objekt`` ein Ding (keine Figur), zählt sein Name als Ort.

    Beispiel: cedarCreek.clubkampf, Schritt 5 (ende_akt1, Objekt „steg“): „Bis dahin warten wir am
    Steg“ nennt den Ort.
    """
    ziel = ziel_des_schritts(welt, schritt)
    objekt = schritt.get("ziel", {}).get("objekt", "")
    figur = f"{schritt.get('ziel', {}).get('karte', '').split('.')[0]}.{objekt}"
    ziel.dinge = {objekt[:1].upper() + objekt[1:]} if objekt and figur not in welt.figuren else set()
    return ziel


# Karten mit mehreren Zimmern: weitere Zimmernamen, die den Weg genauso weisen. Mama steht im
# „Wohnzimmer“ hinten in der Küche; ein Text, der nur das Wohnzimmer nennt, passte nicht zum Bild.
ZIMMER = {"mapleFalls.wohnzimmer": {"Küche"}}


def ortsnamen(welt: Welt, ziel: Ziel) -> set[str]:
    """Namen, die den Ort des Ziels angeben: Raum oder Karte, bei Außenkarten auch der Ort, dazu ein
    Ding als Ziel (``ziel_mit_ding``)."""
    namen: set[str] = set(getattr(ziel, "dinge", set()))
    for karte in ziel.karten:
        namen |= welt.raumnamen(karte) | ZIMMER.get(karte, set())
        if karte.endswith(".aussen"):
            namen.add(welt.name(f"ort.{karte.split('.')[0]}.name"))
    return {n for n in namen if n}


def nennt(text: str, namen: set[str]) -> str:
    """Der längste der Namen, der im Text als ganzes Wort steht; leer, wenn keiner."""
    for name in sorted(namen, key=len, reverse=True):
        if re.search(rf"(?<!\w){re.escape(name)}(?!\w)", text):
            return name
    return ""


def wegweisung(welt: Welt, text: str, dateikarten: set[str], ziel: Ziel) -> tuple[bool, str]:
    """Führt der Text ohne Pfeil zum Ziel? (gut, Begründung); Regeln im Dateikopf."""
    for aufruf, wert in AUFRUF.findall(text):
        if wert in ziel.aufrufe or (
            aufruf == "reise" and wert.split(".")[0] in {k.split(".")[0] for k in ziel.karten}
        ):
            return True, f"startet {wert}"
    if dateikarten & ziel.karten:
        return True, f"vor Ort ({sorted(dateikarten & ziel.karten)[0]})"
    ort = nennt(text, ortsnamen(welt, ziel))
    if ort:
        return True, f"nennt den Ort „{ort}“"
    person = nennt(text, personennamen(welt, ziel))
    if person:
        return False, f"nur_person „{person}“, ohne Ort ({', '.join(sorted(ziel.karten))})"
    return False, f"nennt weder {', '.join(sorted(ziel.namen)[:5]) or ziel.beschreibung}"


def text_nach_partie(welt: Welt, begegnung: str) -> tuple[str, set[str]]:
    """Text nach einer Partie: was nach ``beginnePartie("begegnung")`` folgt, und der Dialog des
    Gegners, den die App nach der Partie mit dem Ergebnis öffnet (Cedar Creek: okafor →
    okafor_nach_sieg, dort schickt Juno zum Steg). Dazu die Karten dieser Dialoge."""
    texte, karten = [], set()
    gegner = welt.begegnungen.get(begegnung, {}).get("gegner", "")
    _, figur = welt.figuren.get(gegner, ({}, {}))
    if figur.get("dialog"):
        texte.append(welt.text_ab(figur["dialog"]))
        karten |= welt.dateikarten(figur["dialog"].partition(".")[0])
    for pfad in sorted(welt.dialoge.glob("*.ink")):
        fluss = welt.fluss(pfad.stem)
        if not fluss:
            continue
        for i, zeile in enumerate(fluss.zeilen):
            if f'beginnePartie("{begegnung}"' in zeile.text:
                texte += [TAG.sub("", fluss.zeilen[j].text) for j in sorted(erreichbar(fluss, i))]
                karten |= welt.dateikarten(pfad.stem)
    return "\n".join(texte), karten


def abschluss(welt: Welt, schritt: dict) -> tuple[str, set[str], str]:
    """Text, der einen Schritt abschließt, die Karten seiner Datei und die Art (dialog, partie, ohne)."""
    verweis, art = uebergang(welt, schritt)
    if art == "partie":
        text, karten = text_nach_partie(welt, verweis)
        return text, karten, "partie" if text else "ohne"
    if art == "ohne" or not verweis:
        return "", set(), "ohne"
    return welt.text_ab(verweis), welt.dateikarten(verweis.partition(".")[0]), art


def ziel_des_starts(welt: Welt, quest: dict) -> Ziel:
    """Wohin man zum Start einer Quest muss: Startort oder der erste Schritt nach dem Startdialog."""
    start = quest.get("start", {})
    if start.get("art") == "ort":
        return ziel_des_schritts(welt, {"ereignis": {"art": "ort", "karte": start["karte"]}})
    return ziel_des_schritts(welt, quest["schritte"][0])


def pruefe_uebergang(welt: Welt, quest: str, nr: int, akt: int, quelle: tuple, ziel: Ziel) -> list[Befund]:
    """Ein Übergang mit Text, Karten und Art der Quelle gegen ein Ziel."""
    text, karten, art = quelle
    if art == "ohne":
        return [
            Befund(quest, nr, "ohne_wegweisung", akt, f"kein Text nach dem Schritt ⇒ {ziel.beschreibung}")
        ]
    gut, grund = wegweisung(welt, text, karten, ziel)
    return [] if gut else [Befund(quest, nr, "ohne_wegweisung", akt, f"{grund} ⇒ {ziel.beschreibung}")]


def _schon_dort(letzter: dict, start: dict) -> bool:
    """Endet die vorige Quest mit dem Erreichen des Ortes, an dem diese startet? Dann steht man dort."""
    ereignis = letzter.get("ereignis", {})
    return start.get("art") == "ort" and ereignis.get("art") == "ort" and ereignis["karte"] == start["karte"]


def _weg_fuehrt_hin(schritt: dict, ziel: Ziel) -> bool:
    """Ist der Schritt das Erreichen einer Wegkarte, die in den Ort des nächsten Ziels führt?

    Beispiel: riverton.parkclub, Schritt „Bahndamm erreicht“ (wegCedarRiverton.bahndamm): Der Weg
    heißt nach Riverton, das nächste Ziel (riverton-aussen.ankunft) liegt in Riverton; man geht weiter.
    """
    ereignis = schritt.get("ereignis", {})
    karte = ereignis.get("karte", "") if ereignis.get("art") == "ort" else ""
    if karte in ziel.karten:
        return True  # am Ort angekommen, das nächste Ziel steht hier (Cedar Creek: Bibliothek → Dex)
    if not karte.startswith("weg"):
        return False
    weg = karte.split(".")[0].lower()
    return any(k.split(".")[0].lower() in weg for k in ziel.karten)


def pruefe_quest(
    welt: Welt, quest: dict, akt: int, vorige: dict | None, erreicht: frozenset = frozenset()
) -> list[Befund]:
    """Alle Übergänge einer Hauptquest: vom Abschluss der vorigen her und zwischen ihren Schritten."""
    kennung, schritte, befunde = quest["kennung"], quest["schritte"], []
    start = quest.get("start", {})
    if start.get("art") == "dialog":
        quelle = (
            welt.text_ab(start["knoten"]),
            welt.dateikarten(start["knoten"].partition(".")[0]),
            "dialog",
        )
        befunde += pruefe_uebergang(welt, kennung, 0, akt, quelle, ziel_mit_ding(welt, schritte[0]))
    elif vorige and not _schon_dort(vorige["schritte"][-1], start) and start.get("karte") not in erreicht:
        quelle = abschluss(welt, vorige["schritte"][-1])
        befunde += pruefe_uebergang(welt, kennung, 0, akt, quelle, ziel_des_starts(welt, quest))
    for i in range(len(schritte) - 1):
        if _weg_fuehrt_hin(schritte[i], ziel_mit_ding(welt, schritte[i + 1])):
            continue
        quelle = abschluss(welt, schritte[i])
        befunde += pruefe_uebergang(welt, kennung, i + 1, akt, quelle, ziel_mit_ding(welt, schritte[i + 1]))
    return befunde


def pruefe_aktenden(welt: Welt, quests: dict[str, dict]) -> list[Befund]:
    """Nennt der Dialog eines Aktendes das erste Ziel des nächsten Akts?"""
    befunde = []
    akte = dict(HAUPTFOLGE)
    for knoten, naechste in AKTENDEN.items():
        ziel = ziel_des_starts(welt, quests[naechste])
        quelle = (welt.text_ab(knoten), welt.dateikarten(knoten.partition(".")[0]), "dialog")
        for b in pruefe_uebergang(welt, naechste, 0, akte[naechste], quelle, ziel):
            befunde.append(Befund(b.quest, 0, "aktende_ohne_ziel", b.akt, f"{knoten}: {b.angabe}"))
    return befunde


def alle_befunde(welt: Welt | None = None) -> list[Befund]:
    """Alle Befunde (Wegweisung, Aktende, Zielfläche), ohne Filter nach GEPRUEFT."""
    from pipeline.abenteuer.hauptweg_flaeche import zielflaechen

    welt = welt or Welt()
    quests = {q["kennung"]: q for q in welt.quests}
    befunde, vorige, erreicht = [], None, set()
    for kennung, akt in HAUPTFOLGE:
        befunde += pruefe_quest(welt, quests[kennung], akt, vorige, frozenset(erreicht))
        vorige = quests[kennung]
        # Orte, die eine Hauptquest als Schritt erreicht: Startet eine spätere dort, steht man schon
        # dort (ironwood.clubkampf startet an der Hauptstraße, die ironwood.turnier erreicht).
        erreicht |= {
            s["ereignis"]["karte"] for s in vorige["schritte"] if s.get("ereignis", {}).get("art") == "ort"
        }
    for kennung, akt in EINGEBETTET.items():
        befunde += [b for b in pruefe_quest(welt, quests[kennung], akt, None)]
    befunde += pruefe_aktenden(welt, quests)
    folge = dict(HAUPTFOLGE) | EINGEBETTET
    befunde += [Befund(q, n, "zielflaeche_klein", folge[q], a) for q, n, a in zielflaechen(welt, folge)]
    return befunde


def befunde(welt: Welt | None = None) -> list[Befund]:
    """Offene Befunde (ohne die geprüften)."""
    return [b for b in alle_befunde(welt) if b.schluessel not in GEPRUEFT]


def main(argv: list[str]) -> int:
    """Befunde je Akt ausgeben; ``--alle`` mit den geprüften, ``--akt N`` nur einen Akt."""
    liste = alle_befunde()
    akt = int(argv[argv.index("--akt") + 1]) if "--akt" in argv else None
    offen = [b for b in liste if b.schluessel not in GEPRUEFT and (akt is None or b.akt == akt)]
    for b in liste if "--alle" in argv else offen:
        if akt is None or b.akt == akt:
            print(b)
    for a in range(1, 5):
        zahl = {
            art: sum(b.akt == a and b.art == art for b in offen)
            for art in ("ohne_wegweisung", "zielflaeche_klein", "aktende_ohne_ziel")
        }
        print(f"Akt {a}: " + ", ".join(f"{k} {v}" for k, v in zahl.items()))
    print(
        f"{len(offen)} offen, {len(liste) - len([b for b in liste if b.schluessel not in GEPRUEFT])} geprüft"
    )
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
