"""Erzählzeilen, die zeitlich nicht ins Gespräch passen: Weg, Treppe, Tür, Ankommen.

Warum: Wunsch des Autors (19.11.2026). Spricht man im Wohnzimmer Mama an, erzählte der Dialog, wie
{held} die Treppe herunterkommt und die neunte Stufe knarrt; da steht {held} aber längst unten.
Was auf dem Weg geschieht, gehört an den Weg: als Erzählmoment beim Betreten der Karte (Feld
``eingang`` in orte.json, oberwelt/eingang.ts) oder an den Übergang. Dieses Werkzeug sucht Kandidaten:
Erzählzeilen (``#sprecher:erzaehler``) in Dialogen, die mit dem Ansprechen einer Figur beginnen
(orte.json, ``figuren[].dialog``), mit Wörtern für Gehen, Steigen, Türen, Treppen, Knarren oder das
Ankommen in einem Raum.

Jeder Kandidat ist entweder behoben (die Zeile steht nicht mehr da) oder steht mit Grund in
``GEPRUEFT`` (passt im Gespräch, etwa eine Bewegung während des Gesprächs oder ein erzählter
Szenenwechsel). Der Dauertest (pipeline/tests/test_abenteuer_erzaehlzeit.py) verlangt, dass jeder neue
Kandidat einmal angesehen wird.

Aufruf: ``python -m pipeline.abenteuer.erzaehlzeit [--alle]`` (``--alle`` zeigt auch die geprüften).
Rückgabe 1 bei ungeprüften Kandidaten. Abhängigkeiten: nur die Standardbibliothek und inkfluss.
"""

import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.inkfluss import erreichbar, lies
from pipeline.abenteuer.szenenbild import zeilennummern

DATEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"

BEWEGUNG = re.compile(
    r"\b(du|ihr)\b[^.]{0,40}\b(gehst|geht|kommst|kommt|steigst|steigt|fahrt|fährst|läufst|lauft|"
    r"trittst|tretet|betrittst|betretet|öffnest|klopfst|erreichst|erreicht|rennst|kletterst)\b",
    re.IGNORECASE,
)
GERAEUSCH = re.compile(r"knarr|knarz|quietsch|\bStufe|Treppe", re.IGNORECASE)
ANKOMMEN = re.compile(
    r"^\s*-?\s*(Drinnen|Hinter der Tür|Der Raum ist|Die Hütte ist|Das Zimmer ist|Es riecht)"
)

# Angesehen und passend: „datei:knoten:Anfang der Zeile“ → Grund.
# Simultan in der Turnhalle (Befund 15 des Autors, 10.12.2026).
SIMULTAN = "Der Held geht im Gespräch von Brett zu Brett, das ist der Ablauf eines Simultans."

# Story-Fahrten (12.12.2026, Format S4): Das Fahrzeug steht am Halt (#fahrzeug:…>ankunft), die
# Zeile lässt die Genannten im Gespräch einsteigen (#fahrzeug:…>abfahrt:held,…).
EINSTIEG = "Einstieg im Gespräch: #fahrzeug:…>abfahrt lässt den Helden sichtbar ins Fahrzeug steigen."

GEPRUEFT: dict[str, str] = {
    "cedar-creek-aussen:ende_akt1_bus:Ihr steigt ein": EINSTIEG,
    "cedar-creek-aussen:bus_zurueck:Du steigst ein": EINSTIEG,
    "desert-springs-aussen:bahnhof_fahrten:Du steigst ein": EINSTIEG,
    "ironwood-aussen:bus_silicon_bay_einsteigen:Juno und du steigt ein": EINSTIEG,
    "port-delacroix-aussen:abschied_mama:Du steigst ein": EINSTIEG,
    "ghost-town-aussen:grab_erstes:Juno hat {rivale} seit Crossroads jeden Abend geschrieben": (
        "Erklärt, warum {rivale} gleich ankommt (Plausibilität 11.12.2026), kein Weg im Gespräch."
    ),
    # Anwesenheit (25.11.2026, pipeline/abenteuer/anwesenheit.py): Wege, die der Dialog selbst geht.
    "cedar-creek-archiv:ordnen:Mrs. Okafor kommt von der Treppe herüber": "Sie kommt im Gespräch (#gehe).",
    "cedar-creek-archiv:ordnen_fertig:Ihre Schritte auf der Holztreppe": "Sie geht im Gespräch (#gehe).",
    "cedar-creek-aussen:ende_akt1:Du gehst bis ans Ende der Bretter": "Bewegung (#gehe:held>52,15).",
    "capital-arena-halle:finale_lauf:Als die Halle leer wird, gehst du hinaus auf die Treppe": (
        "Erzählter Szenenwechsel nach dem Finale (Rückmeldung, mittel-3)."
    ),
    "capital-arena-halle:halbfinale_danach:Du gehst um den Tisch": "Bewegung im Gespräch.",
    "cedar-creek-bibliothek:zwillinge:Die Zwillinge sitzen draußen auf der Treppe": "Hinweis, wo sie sind.",
    "crossroads-aussen:slick:Auf den Stufen vor dem Speisewagen sitzt jemand": "Er sitzt dort.",
    "crossroads-aussen:slick:Er sieht dich und springt von den Stufen": "Bewegung im Gespräch.",
    "erinnerung-siedlung:letzter_brief:Stiefel auf der Treppe": "Gideon geht in der Erinnerung.",
    "maple-falls-aussen:lily_lektion:Du setzt den Springer auf ihr Brett": "Bewegung im Gespräch.",
    "maple-falls-wohnzimmer:post_brief_theo:„Acht Kinder, ein Heizlüfter": (
        "Theos Postkarte (Nachspiel, Abenteuer 7) beschreibt den Weg zum Kellerclub, kein Weg im Gespräch."
    ),
    "maple-falls-dachboden:epilog_lily:An einem Nachmittag im Oktober": "Epilog, eigene Szene.",
    # Anwesenheit (28.11.2026): Mama auf den Stufen spielt beim Betreten der Außenkarte (Eingang).
    "port-delacroix-turnhalle:vorwurf_ende:Du gehst hinaus in den Regen": "Der Weg hinaus; danach "
    "wechselt die Karte (reise, Eingang der Außenkarte mit vorwurf_stufen).",
    "capital-arena-aussen:treppe_gaeste:{~Sie winken dir zu": "Gäste vor der Treppe, die Halle liegt "
    "vor dir; kein Weg im Gespräch.",
    "ironwood-aussen:bus_silicon_bay_abfahrt:Im Dezember, auf der Treppe vor der Schule": "Erzählter "
    "Rückblick (Dezember), danach Januar an der Haltestelle; kein Weg im Gespräch.",
    "riverton-schuppen:fahrrad:Drinnen riecht es nach Gummi und Staub": "Erster Satz am Rad im "
    "Schuppen; Mrs. Albescu wartet dort (albescuSchuppen), der Held ist schon drinnen.",
    "riverton-wohnwagen:slick_abschied:Drinnen ist es eng und warm": "Erster Satz im Wohnwagen bei "
    "Slick (slickWohnwagen); der Held ist schon drinnen.",
    "port-delacroix-turnhalle:odile_hand:- Du legst die Hand auf den Geigenkasten": "Im Gespräch.",
    "port-delacroix-turnhalle:simultan_runde:Du gehst zu Lou": SIMULTAN,
    "port-delacroix-turnhalle:simultan_runde:Dann zum Jungen": SIMULTAN,
    "port-delacroix-turnhalle:simultan_runde:Ein Zug an jedem Brett": SIMULTAN,
    "riverton-pavillon:slick_alltag:Slick spielt unten auf der Treppe": "Hinweis, wo Slick ist.",
    "maple-falls-aussen:juno_trifft:An der Bushaltestelle steht ein Mädchen": "„geht auf“: ihr Gesicht.",
    "ironwood-kantine:big_joe:Es riecht nach Kaffee, Eisen und nassen Jacken": "Stimmung im Raum, in "
    "dem man schon steht.",
    "maple-falls-wohnzimmer:diner_abend:Es riecht nach Zwiebeln und Kaffee": "Mama lädt ins Diner ein; "
    "die Szene spielt dort.",
    "maple-falls-dachboden:abend_nach_sam:Ihr geht Sams Stellungen": "Teil der erzählten Abendszene "
    "(Zeile geteilt, Story-Bibel 5.1).",
    "silicon-bay-akademie:lin_erstes_treffen:Es riecht nach nichts": "Stimmung im Raum, in dem man schon "
    "steht (Zeile geteilt, Story-Bibel 5.1).",
    "cedar-creek-aussen:sterne_ende:Du gehst mit Juno hinterher": "Bewegung im Gespräch (#gehe bis "
    "vor die Bibliothek, Befund des Autors 30.11.2026: kein Teleport), danach reise in den Lesesaal.",
    "maple-falls-park:bibliothekar_brief:Ihr geht ein Stück am Teich entlang": "Bewegung im Gespräch, "
    "im Park (Lektorat 19.11.2026: vorher „Auf dem Heimweg“, aber {held} blieb im Park).",
}


@dataclass
class Kandidat:
    """Eine Erzählzeile mit Weg- oder Ankunftswörtern in einem Figurendialog."""

    datei: str
    zeile: int
    knoten: str
    text: str

    @property
    def schluessel(self) -> str:
        """Kennung für ``GEPRUEFT``: Datei, Knoten und die ersten Wörter der Zeile."""
        return f"{self.datei}:{self.knoten}:{self.text.strip()}"

    def geprueft(self) -> str | None:
        """Der Grund aus ``GEPRUEFT``, wenn die Zeile den eingetragenen Anfang enthält."""
        for schluessel, grund in GEPRUEFT.items():
            datei, knoten, anfang = schluessel.split(":", 2)
            if (datei, knoten) == (self.datei, self.knoten) and anfang in self.text:
                return grund
        return None


def startknoten(daten: Path = DATEN) -> dict[str, set[str]]:
    """Dialogdatei → Knoten, mit denen ein Gespräch mit einer Figur beginnt (orte.json)."""
    starts: dict[str, set[str]] = {}
    for ort in json.loads((daten / "orte.json").read_text(encoding="utf-8"))["orte"]:
        for figur in ort["figuren"]:
            datei, _, knoten = figur["dialog"].partition(".")
            starts.setdefault(datei, set()).add(knoten)
    return starts


def verdaechtig(text: str) -> bool:
    """Spricht die Zeile von Weg, Treppe, Tür, Knarren oder vom Ankommen in einem Raum?"""
    return bool(BEWEGUNG.search(text) or GERAEUSCH.search(text) or ANKOMMEN.search(text))


def kandidaten(daten: Path = DATEN) -> list[Kandidat]:
    """Alle verdächtigen Erzählzeilen, die vom Ansprechen einer Figur aus erreichbar sind.

    Beispiel: maple-falls-wohnzimmer, Knoten ``erster_abend``: „Du kommst mit dem alten Brett die
    Treppe herunter …“ (vor dem 19.11.2026; heute ein Eingangsdialog des Wohnzimmers).
    """
    gefunden = []
    for datei, knoten in sorted(startknoten(daten).items()):
        pfad = daten / "dialoge" / "de" / f"{datei}.ink"
        if not pfad.exists():
            continue
        quelle = pfad.read_text(encoding="utf-8")
        fluss = lies(quelle)
        # Eine erzählte Fahrt unter einem Szenenbild (szenenbild.py) ist kein Weg auf der Karte.
        unter_bild = zeilennummern(quelle)
        zeilen: set[int] = set()
        for name in knoten:
            if (start := fluss.namen.get((name,))) is not None:
                zeilen |= erreichbar(fluss, start)
        for index in sorted(zeilen):
            zeile = fluss.zeilen[index]
            text, _, tags = zeile.text.partition(" #")
            if "sprecher:erzaehler" in tags and verdaechtig(text) and zeile.nummer not in unter_bild:
                gefunden.append(Kandidat(datei, zeile.nummer, zeile.knoten, text))
    return gefunden


def main(argumente: list[str] | None = None) -> int:
    """Druckt die ungeprüften Kandidaten (mit ``--alle`` auch die geprüften); Rückgabe 1 bei offenen."""
    argumente = sys.argv[1:] if argumente is None else argumente
    alle = kandidaten()
    offen = [k for k in alle if k.geprueft() is None]
    for kandidat in alle:
        grund = kandidat.geprueft()
        if grund is None or "--alle" in argumente:
            stufe = "geprüft" if grund else "offen"
            stelle = f"{kandidat.datei}:{kandidat.zeile} ({kandidat.knoten})"
            print(f"{stufe:8} {stelle} {kandidat.text.strip()[:110]}")
    print(f"{len(alle)} Kandidaten, {len(offen)} offen")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main())
