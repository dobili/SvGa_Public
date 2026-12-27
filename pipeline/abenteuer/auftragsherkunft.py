"""Woher kennt der Held seinen Auftrag? Prüft jeden Questbeginn auf Herkunft und genanntes Ziel.

Warum: Befund des Autors (9.12.2026): „Tagebuchaufgaben tauchen auf, ohne dass klar ist, woher der
Held sie hat“ (Lockport: Tafel und Schleuse; „Brief zum Captain bringen“). An der Stelle, an der
ein Eintrag entsteht, muss jemand gesagt haben, worum es geht und wohin, oder der Held steht vor dem
Ding selbst. Wer nur etwas findet, weiß deshalb noch nicht, wohin damit.

Vorgehen je Quest (quests.json):

1. **Herkunft des Starts:** ``start.art == "dialog"``: der Startknoten. ``start.art == "ort"`` mit
   ``ausloeser``: der Dialog dieses Auslösers (orte.json); ohne Dialog oder ohne Auslöser entsteht
   der Eintrag beim bloßen Betreten oder Berühren, Befund **ohne Herkunft**, außer der erste
   Schritt ist das Ding selbst (Tafel, an der man steht) oder der Startort ist das Ziel.
2. **Ziel des ersten Schritts** wie in naechsterschritt.py (Figur, Steller, Gegner, Karte).
3. **Prüfung:** Die ersten ``ZEILEN`` gesagten Zeilen ab dem Startknoten (in Lesereihenfolge, auch
   über Umleitungen in derselben Datei) nennen das Ziel, starten es, oder der Held steht schon dort
   (Karte des Dialogs). Sonst Befund **Ziel ungenannt**.
4. **Eintrag ohne Ort:** Liegt das Ziel in einem anderen Ort als die Herkunft, muss der
   Tagebuchtext den Ort nennen (der Eintrag bleibt oft lange stehen).

Regel der App (regeln/ortsereignis.ts, seit 9.12.2026): Ein Auslöser mit Dialog meldet das
Ort-Ereignis erst beim Öffnen seines Dialogs, nicht schon beim Berühren. Deshalb zählt bei einem
Start „Ort mit Auslöser“ der Dialog des Auslösers als Herkunft.

Die Übergänge zwischen zwei Schritten prüft naechsterschritt.py (Dauertest „0 Befunde“); hier nur
die Anfänge. Bewusst offene Stellen stehen in ``GEPRUEFT`` mit Grund.

Aufruf: ``python -m pipeline.abenteuer.auftragsherkunft [--alle] [--bericht DATEI]``. Rückgabe 1 bei
Befunden. Dauertest: pipeline/tests/test_abenteuer_auftragsherkunft.py.
Abhängigkeiten: naechsterschritt.py (Welt, Ziele), inkfluss.py.
"""

import re
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.inkfluss import erreichbar
from pipeline.abenteuer.naechsterschritt import TAG, Welt, Ziel, ziel_des_schritts

# So viele gesagte Zeilen ab dem Startknoten zählen (ein ganzes Gespräch; der Eintrag entsteht an
# seinem Anfang, die Erklärung darf im selben Gespräch folgen).
ZEILEN = 40
# Aufrufe, die den ersten Schritt sofort beginnen (dann steht der Held am Ziel).
AUFRUF = re.compile(r"(beginnePartie|beginneAufgaben|reise)\(\s*\"([^\"]+)\"")

# Bewusst offene Stellen: Questkennung → Grund.
GEPRUEFT: dict[str, str] = {
    "riverton.flashbackLondon": "Die Quest beginnt beim Glockenschlag (uhr_schlag, 13.12.2026); Ambrose "
    "sagt dort selbst „Komm. Ich zeige es dir.“ und die Wahl „Mitgehen“ führt sofort nach London.",
    "lockport.taue": "Henrik: „Das Boot liegt oberhalb der Schleuse am Kai, vor dem Werftschuppen.“",
    "wegRivertonIronwood.postTamsin": "Tamsins Karte nennt „das Wärterhaus an der Brücke nach "
    "Ironwood“; der Kartenname dafür ist „Eisenbrücke“.",
    # Fundquests (Entscheidung des Hauptchats 9.12.2026): Das Tagebuch erzählt die Vermutung des
    # Helden statt des Ziels, das er noch nicht kennen kann; Ambrose oder ein Zettel am Fund deutet
    # die Richtung an (Ink bei S1).
    "capitalArena.verloreneSeiten": "Tagebuch: Bleistiftnotiz „Finder bitte ans Seeufer“.",
    "capitalArena.spurenPerfectMove": "Tagebuch: Vermutung, jemand in der Stadt der Meisterschaft "
    "wisse mehr; Dr. Lin lernt der Held erst in Akt 3 kennen.",
    "capitalArena.kreidespringer": "Tagebuch: Unter jedem Kreidespringer steht, wo der nächste ist.",
    "ironwood.turnier": "„Nach Hause fahren“ nennt Maple Falls; der Held weiß, wo er wohnt.",
    "wegGhostCapital.finchJagd": "Sammelquest an allen Wegen; der Eintrag sagt, woran man die "
    "Stellen erkennt (gemalter Fink).",
    "portDelacroix.wiederaufbau": "Odile: „Vor dem Sturm hatte jede Familie hier eines, geh fragen.“ "
    "Die Häuser der Stadt sind das Ziel, kein einzelner Ort.",
}


@dataclass
class Befund:
    """Ein Questbeginn und ob der Held weiß, worum es geht und wohin."""

    quest: str
    stufe: str  # ok, ohne_herkunft, ziel_ungenannt, eintrag_ohne_ort, geprueft
    herkunft: str
    ziel: str
    grund: str = ""

    def __str__(self) -> str:
        return f"{self.stufe:15} {self.quest}: {self.herkunft} ⇒ {self.ziel} {self.grund}".rstrip()


def ausloeser_dialog(welt: Welt, karte: str, name: str) -> str:
    """Dialog eines Auslösers (orte.json) auf einer Karte; leer ohne Dialog."""
    for ort in welt.orte:
        if ort["kennung"] != karte.split(".")[0]:
            continue
        for a in ort.get("ausloeser", []):
            if a.get("name") == name and a.get("karte", karte) == karte:
                return a.get("dialog", "")
    return ""


def ausloeser_art(welt: Welt, karte: str, name: str) -> str:
    """Art eines Auslösers (gegenstand, dialog, uebergang …); leer, wenn es ihn nicht gibt."""
    for ort in welt.orte:
        if ort["kennung"] != karte.split(".")[0]:
            continue
        for a in ort.get("ausloeser", []):
            if a.get("name") == name and a.get("karte", karte) == karte:
                return a.get("art", "")
    return ""


def erste_zeilen(welt: Welt, verweis: str, anzahl: int = ZEILEN) -> str:
    """Die ersten ``anzahl`` gesagten Zeilen ab dem Knoten, ohne Tags (Lesereihenfolge)."""
    datei, _, knoten = verweis.partition(".")
    fluss = welt.fluss(datei)
    start = fluss.namen.get(tuple(knoten.split("."))) if fluss else None
    if fluss is None or start is None:
        return ""
    zeilen = sorted(erreichbar(fluss, start))
    # Lesereihenfolge: erst ab dem Start, dann was davor liegt (Umleitungen nach oben).
    folge = [i for i in zeilen if i >= start] + [i for i in zeilen if i < start]
    # Gesagt ist, was einen Sprecher hat; dazu die Antworten des Helden (Wahlen).
    gesagt = [i for i in folge if "#sprecher" in fluss.zeilen[i].text or fluss.zeilen[i].art == "wahl"]
    texte = [TAG.sub("", fluss.zeilen[i].text).strip() for i in gesagt]
    return "\n".join([t for t in texte if t][:anzahl])


def nennt(welt: Welt, verweis: str, text: str, ziel: Ziel) -> str:
    """Grund, warum der Held das Ziel kennt, oder leer."""
    for _aufruf, wert in AUFRUF.findall(text):
        if wert in ziel.aufrufe:
            return f"startet {wert}"
    vorort = welt.dateikarten(verweis.partition(".")[0]) & ziel.karten
    if vorort:
        return f"vor Ort ({sorted(vorort)[0]})"
    for name in sorted(ziel.namen, key=len, reverse=True):
        if re.search(rf"(?<!\w){re.escape(name)}(?!\w)", text):
            return f"nennt „{name}“"
    return ""


def rohtext(welt: Welt, verweis: str) -> str:
    """Alle Zeilen ab dem Knoten mit Tags und Aufrufen (für ``beginneAufgaben`` usw.)."""
    datei, _, knoten = verweis.partition(".")
    fluss = welt.fluss(datei)
    start = fluss.namen.get(tuple(knoten.split("."))) if fluss else None
    if fluss is None or start is None:
        return ""
    return "\n".join(fluss.zeilen[i].text for i in sorted(erreichbar(fluss, start)))


def herkunft(welt: Welt, quest: dict) -> tuple[str, str]:
    """Woher der Eintrag kommt: (Dialogverweis oder leer, Beschreibung)."""
    start = quest["start"]
    if start["art"] == "dialog":
        return start["knoten"], f"Dialog {start['knoten']}"
    if start.get("ausloeser"):
        dialog = ausloeser_dialog(welt, start["karte"], start["ausloeser"])
        beschreibung = f"Auslöser {start['karte']}/{start['ausloeser']}"
        return dialog, beschreibung + (f" ({dialog})" if dialog else " ohne Dialog")
    eingang = eingangsdialog(welt, start["karte"])
    return eingang, f"Betreten von {start['karte']}" + (f" (Eingang {eingang})" if eingang else "")


def eingangsdialog(welt: Welt, karte: str) -> str:
    """Dialog, der beim Betreten einer Karte läuft (orte.json ``eingang``); leer ohne."""
    for ort in welt.orte:
        for k in ort["karten"]:
            if k["kennung"] == karte and k.get("eingang"):
                return k["eingang"].get("dialog", "")
    return ""


def pruefe_quest(welt: Welt, quest: dict) -> Befund:
    """Ein Befund je Quest: Herkunft und ob das Ziel des ersten Schritts genannt ist."""
    kennung = quest["kennung"]
    verweis, woher = herkunft(welt, quest)
    ziel = ziel_des_schritts(welt, quest["schritte"][0])
    if kennung in GEPRUEFT:
        return Befund(kennung, "geprueft", woher, ziel.beschreibung, GEPRUEFT[kennung])
    start = quest["start"]
    if quest.get("haupt") and start["art"] == "ort" and not start.get("ausloeser"):
        # Hauptquests beginnen am Ort, zu dem die vorige Hauptquest führt; deren letzten Übergang
        # prüft naechsterschritt.py.
        return Befund(kennung, "ok", woher, ziel.beschreibung, "Hauptquest-Kette")
    if start["art"] == "ort" and not start.get("ausloeser") and start["karte"] in ziel.karten:
        return Befund(kennung, "ok", woher, ziel.beschreibung, "vor Ort (Ziel auf der Karte)")
    if not verweis:
        if start.get("ausloeser") and quest["schritte"][0]["ereignis"]["art"] == "aufgaben":
            return Befund(kennung, "ok", woher, ziel.beschreibung, "am Ding selbst")
        return Befund(kennung, "ohne_herkunft", woher, ziel.beschreibung, "niemand sagt etwas")
    grund = nennt(welt, verweis, erste_zeilen(welt, verweis), ziel)
    if not grund:
        for _aufruf, wert in AUFRUF.findall(rohtext(welt, verweis)):
            if wert in ziel.aufrufe:
                grund = f"startet {wert}"
    fremd = fremder_ort(welt, quest, verweis, ziel)
    if grund and fremd:
        return Befund(kennung, "eintrag_ohne_ort", woher, ziel.beschreibung, f"Eintrag nennt {fremd} nicht")
    if grund:
        return Befund(kennung, "ok", woher, ziel.beschreibung, grund)
    namen = ", ".join(sorted(ziel.namen)[:5]) or "kein Name bekannt"
    return Befund(kennung, "ziel_ungenannt", woher, ziel.beschreibung, f"nennt nicht: {namen}")


def fremder_ort(welt: Welt, quest: dict, verweis: str, ziel: Ziel) -> str:
    """Liegt das Ziel in einem anderen Ort als die Herkunft und nennt der Tagebuchtext ihn nicht?

    Warum: Der Eintrag bleibt oft lange stehen („Big Joes Brief zu Kapitän Ruben am Kai bringen“,
    Lockport erst viel später); ohne Ortsnamen weiß der Spieler dann nicht mehr, wohin.
    Ausgabe: Name des Zielorts oder leer.
    """
    herkunft = {k.split(".")[0] for k in welt.dateikarten(verweis.partition(".")[0])}
    ziele = {k.split(".")[0] for k in ziel.karten}
    if len(ziele) != 1 or not herkunft or ziele & herkunft:
        return ""
    ort = ziele.pop()
    name = welt.name(f"ort.{ort}.name")
    eintrag = welt.name(quest["schritte"][0]["text"]) + welt.name(quest["titel"])
    return "" if not name or name in eintrag else name


def pruefe(welt: Welt | None = None) -> list[Befund]:
    """Alle Questanfänge."""
    welt = welt or Welt()
    return [pruefe_quest(welt, q) for q in welt.quests]


def offen(befunde: list[Befund]) -> list[Befund]:
    """Nur die Befunde (ohne ok und geprueft)."""
    return [b for b in befunde if b.stufe not in {"ok", "geprueft"}]


def main(argumente: list[str] | None = None) -> int:
    """Kommandozeile: Befunde ausgeben, mit ``--bericht`` als Markdown in eine Datei."""
    argumente = sys.argv[1:] if argumente is None else argumente
    befunde = pruefe()
    zeige = befunde if "--alle" in argumente else offen(befunde)
    for b in zeige:
        print(b)
    print(f"{len(befunde)} Quests, {len(offen(befunde))} Befunde")
    if "--bericht" in argumente:
        ziel = Path(argumente[argumente.index("--bericht") + 1])
        ziel.parent.mkdir(parents=True, exist_ok=True)
        zeilen = ["# Auftragsherkunft", "", *[f"- {b}" for b in offen(befunde)]]
        ziel.write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    return 1 if offen(befunde) else 0


if __name__ == "__main__":
    sys.exit(main())
