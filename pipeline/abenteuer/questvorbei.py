"""Dialogschritte, die schon vorbei sein können, bevor ihre Nebenquest beginnt.

Warum: Freigabe des Hauptchats (22.12.2026) nach dem Befund „Post nach dem Epilog“: Der Brief begann
die Quest, das verlangte Gespräch war aber längst geführt und kommt nur einmal. Die Quest blieb für
immer offen. Seither darf ein Dialogschritt ``variable`` tragen (quests.json): Ist sie wahr, gilt der
Schritt als erledigt (regeln/quests.ts, ``schonEingetreten``). Diese Prüfung hält fest, dass jeder
Schritt, der vorbei sein kann, ``variable`` hat oder einen Grund.

Was sie tut: Für jeden Dialogschritt einer Nebenquest sucht sie in der Ink-Datei alle Wege zu seinem
Knoten (Verweise ``->``, bis fünf Knoten zurück) und die Bedingungen davor. Ein Weg ist harmlos, wenn
er durch den Startknoten oder einen früheren Schritt führt oder eine Variable abfragt, die erst dort
(oder in einer vorausgesetzten Quest) gesetzt wird. Bleibt ein anderer Weg, ist der Schritt ein
Befund. Knoten, die nichts merken (keine Variable setzen), sind beliebig oft möglich und zählen nicht.
Hauptquests prüft pfeilziel.cjs, das jeden ihrer Schritte im Stand der Simulation anspricht.

Beispiel: wegGhostCapital.finchJagd beginnt am Flohmarkt; wer vorher alle fünfzehn Figuren fand, hat
den weißen König schon von Odette bekommen → Schritt 1 trägt ``variable: finchKoenigErhalten``.
Aufruf: ``python -m pipeline.abenteuer.questvorbei`` (Rückgabe 1 bei Befunden).
Dauertest: pipeline/tests/test_abenteuer_questvorbei.py („0 Befunde“, keine veralteten Gründe).
"""

import json
import re
from functools import cache
from pathlib import Path

DATEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
TIEFE = 5  # so viele Knoten weit zurück werden Verweise verfolgt

# „quest:schritt“ (ab 0) → warum der Schritt nicht vorbei sein kann oder trotzdem erreichbar bleibt.
GEPRUEFT = {
    "mapleFalls.lilysSpringer:1": "Braucht springerLilyBestanden; die Runde beginnt nur in lily_lektion, "
    "dem Start der Quest.",
    "mapleFalls.postStapel:0": "Nur nach epilogGesehen; die Quest setzt den Epilog voraus und beginnt im "
    "selben Raum beim Eintreten.",
    "riverton.schuppen:0": "Der Schuppen ist zu, bis albescu_schluessel (Start) ihn öffnet.",
    "ironwood.feier:0": "Die Feier beginnt nur über die Einladung (Start); big_joe_nach_kauf und "
    "big_joe_alltag wiederholen eine abgelehnte.",
    "ironwood.turnierheft:0": "Braucht das Foto aus Mamas Zimmer; das erste Gespräch dort (Start) gibt beides.",
    "siliconBay.fehlendeSeite:1": "vitrine_erstmals (Start) kommt nur ohne victorSeiteGegeben; danach "
    "zeigt die Vitrine vitrine_spaet, ohne Quest.",
    "desertSprings.brief:1": "Braucht siegelBestanden, die Runde des Schritts davor.",
    "summitCity.erinnerungHastings:1": "Braucht erinnerungHastingsBestanden, die Runde des Schritts davor.",
    "summitCity.studie:0": "Braucht studieDabei; das setzt nur haraldsen_studie_mit (Start).",
    "hochebene.falkeUndBison:0": "Kira steht hinter den Felsentürmen; deren Betreten ist der Start.",
    "hochebene.bauerndiplom:1": "Braucht diplomBestanden, die Runde des Schritts davor.",
    "goldmine.letzteSchicht:0": "Das Logbuch liegt in der Mine; ihr Eingang (eingang_offen) ist der Start.",
    "wegDelacroixDesert.seilschaft:0": "Braucht die bestandene Seilschaft; sie beginnt in seilschaft_start.",
    "wegSiliconDelacroix.kapitaensproblem:1": "Braucht kapitaensproblemBestanden, die Runde davor.",
    "wegRivertonIronwood.brueckenbauern:0": "kreide1 führt auch gelöst wieder in den Knoten (14.11.2026).",
    "wegCedarRiverton.testteam:1": "Die drei Tore stehen nacheinander auf dem Hauptweg, das erste ist "
    "der Start.",
    "wegCedarRiverton.testteam:2": "Wie Schritt 2: Tor auf dem Hauptweg nach dem ersten.",
    "wegCedarRiverton.testteam:3": "Steht vor der Arena, am Ende des Hauptwegs nach allen drei Toren.",
    "capitalArena.verloreneSeiten:0": "Der Start ist selbst eine neue Seite; mit ihr nimmt der Wanderer "
    "wieder Seiten an (buchseiten > wandererSeitenZurueck).",
    "capitalArena.spurenPerfectMove:0": "Lins Mappe braucht alle sechs Spuren; die erste ist der Start.",
}


def quests() -> list[dict]:
    """Alle Quests aus quests.json."""
    return json.loads((DATEN / "quests.json").read_text(encoding="utf-8"))["quests"]


@cache
def knoten(datei: str) -> dict[str, str]:
    """Knotenname → Text einer deutschen Ink-Datei, ohne Kommentarzeilen."""
    text = (DATEN / "dialoge" / "de" / f"{datei}.ink").read_text(encoding="utf-8")
    text = re.sub(r"^\s*//.*$", "", text, flags=re.M)
    teile = re.split(r"^=== *(?:function +)?(\w+).*$", text, flags=re.M)
    return dict(zip(teile[1::2], teile[2::2], strict=True))


def _gross(kennung: str) -> str:
    return "".join(t[0].upper() + t[1:] for t in kennung.split("."))


def gesetzt(ereignis: dict) -> set[str]:
    """Variablen, die ein Ereignis setzt: im Knoten, `ausgang<Begegnung>`, `<ort><Name>Bestanden`."""
    if ereignis["art"] == "dialog":
        datei, name = ereignis["knoten"].split(".")
        return set(re.findall(r"^\s*~ *(\w+) *= *(?!false)", knoten(datei).get(name, ""), flags=re.M))
    if ereignis["art"] == "partie":
        return {"ausgang" + _gross(ereignis["begegnung"])}
    if ereignis["art"] == "aufgaben":
        ort, name = ereignis["runde"].split(".")
        return {ort + _gross(name) + "Bestanden"}
    return set()


def wege(datei: str, ziel: str, weg: tuple[str, ...] = ()) -> list[tuple[str, tuple[str, ...]]]:
    """Alle Wege zu ``ziel``: (Text vor den Verweisen, durchlaufene Knoten), je Einstieg einer."""
    vor = [
        (name, text[: m.start()])
        for name, text in knoten(datei).items()
        if name != ziel and name not in weg
        for m in re.finditer(rf"-> *{ziel}\b", text)
    ]
    if not vor or len(weg) >= TIEFE:
        return [("", ())]
    return [
        (davor + text, (*durch, name))
        for name, text in vor
        for davor, durch in wege(datei, name, (*weg, ziel))
    ]


def befunde(alle: list[dict] | None = None) -> list[str]:
    """„quest:schritt knoten“ je Dialogschritt, der vor der Quest möglich ist und keine `variable` hat."""
    alle = quests() if alle is None else alle
    je_kennung = {q["kennung"]: q for q in alle}
    funde = []
    for quest in (q for q in alle if not q.get("haupt")):
        ereignisse = [quest["start"]]
        for voraus in quest.get("voraussetzung", []):
            ereignisse += [s["ereignis"] for s in je_kennung[voraus]["schritte"]]
        vorher = set().union(*(gesetzt(e) for e in ereignisse))
        durchlaufen = {quest["start"].get("knoten")}
        for nr, schritt in enumerate(quest["schritte"]):
            ereignis = schritt["ereignis"]
            if ereignis["art"] == "dialog" and not ereignis.get("variable"):
                datei, name = ereignis["knoten"].split(".")
                eigene = gesetzt(ereignis)
                offen = any(
                    not any(f"{datei}.{k}" in durchlaufen for k in durch)
                    and not any(re.search(rf"\b{v}\b", davor) for v in vorher - eigene)
                    for davor, durch in wege(datei, name)
                )
                if eigene and offen:
                    funde.append(f"{quest['kennung']}:{nr} {name}")
            vorher |= gesetzt(ereignis)
            durchlaufen.add(ereignis.get("knoten"))
    return funde


def ungeprueft(alle: list[dict] | None = None) -> list[str]:
    """Befunde ohne Grund in GEPRUEFT."""
    return [f for f in befunde(alle) if f.split()[0] not in GEPRUEFT]


if __name__ == "__main__":
    offen = ungeprueft()
    print("\n".join(offen))
    print(f"{len(offen)} Befunde, {len(GEPRUEFT)} geprüft")
    raise SystemExit(1 if offen else 0)
