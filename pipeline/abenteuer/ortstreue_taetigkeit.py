"""Ortstreue der Tätigkeiten: Passt, was die erste Erzählzeile eine Figur tun lässt, zu dem Platz, an
dem sie gerade steht?

Warum: Befund des Autors (13.12.2026, Foto 23): „Vor der Schule wirft eine Frau in Trainingsjacke
Körbe“, aber Annek stand auf dem Pflaster zwischen den Steintischen, der Basketballplatz lag 16 Felder
weiter. ortstreue.py prüfte Ortswörter nur abseits vom Szenenplatz (``amplatz`` falsch); Annek steht
immer an ihrem Szenenplatz, und „wirft Körbe“ ist kein Ortswort. Wunsch des Autors: jede Erzählzeile
mit Tätigkeit einer ansprechbaren Figur gegen alle Stationen ihres Tagesablaufs abgleichen.

Regel: Eine Tätigkeit, die ein Ding braucht (Körbe werfen braucht einen Korb, zapfen einen Tresen,
angeln Wasser), steht in einer Erzählzeile, die das Gespräch mit der Figur sagt. Dann muss ein
passendes Ding höchstens ``UMKREIS`` Felder vom Platz liegen, und zwar:
- für Personen mit Tagesablauf an jedem Block, an dem sie ansprechbar ist (am Platz und abseits),
  mit den Werten, die die App setzt (``amplatz``, ``ablauf``, ``tageszeit``);
- für Figuren ohne Tagesablauf an jedem Szenenplatz (alle Fassungen der Karten ihres Orts).
Tätigkeiten, die überall gehen (lesen, schnitzen mit dem Messer, telefonieren, Muscheln sortieren,
eine Thermoskanne aufschrauben), stehen absichtlich nicht in der Liste.

Behebung bevorzugt mit einer Fassung je Ort (``{amplatz: …|…}`` oder ``{not amplatz: -> X_unterwegs}``),
sonst Text an den Platz anpassen; GEPRUEFT mit Grund in ortstreue_geprueft.py (Schlüssel
``taetigkeit:PERSON:DATEI.KNOTEN:TEXTANFANG``).
Abhängigkeiten: ortstreue.py (Welt, Dialoge, Funde, Dinge in der Nähe), ortstreue_ink.py.
"""

import re

from pipeline.abenteuer.ortstreue_woerter import Ortswort


def _m(muster: str, flags: int = 0) -> re.Pattern:
    return re.compile(muster, flags)


# Schreiben an der Tafel: ans Brett oder neben ihm (Turnierleiterin in der Halle, 13.12.2026).
TAFEL_SCHREIBEN = r"\bschreibt\b[^.]{0,20}\ban die Tafel\b|\ban der Tafel\b[^.]{0,30}\b(?:schreibt|rechnet)\b"

# Tätigkeit (Muster im Text) und die Dinge, die dafür in der Nähe sein müssen (Möbel, Bild, Art,
# Auslöser, Boden wie in ortstreue._dinge_nahe).
TAETIGKEITEN: tuple[Ortswort, ...] = (
    Ortswort(
        "basketball",
        _m(r"\b(?:wirft|werfen)\b[^.]{0,30}\bKörbe\b|\bdribbelt\b|\bKorbleger\b"),
        dinge=_m(r"Basketball|Korb|hoop", re.I),
    ),
    Ortswort(
        "werkbank",
        _m(r"\b(?:hobelt|drechselt|sägt|schmirgelt|schweißt|lötet|feilt)\b"),
        dinge=_m(r"Werkbank|Hobel|Drechsel|Drehbank|Saegebock|Sägebock|Workbench|Amboss|Werkstatt", re.I),
    ),
    Ortswort(
        "reparatur",
        _m(r"\bschraubt an\b|\brepariert\b"),
        dinge=_m(
            r"Werkbank|Werkzeug|Werkstatt|Garage|Auto|Bus\b|Fahrrad|Traktor|Motor|Pickup|Wagen|"
            r"car\b|truck|tractor|bike|engine|fahrzeug",
            re.I,
        ),
    ),
    Ortswort(
        "kochen",
        _m(r"\b(?:kocht|brät|rührt in|schöpft|wendet [^.]{0,20}(?:Pfanne|Würstchen|Burger))\b"),
        dinge=_m(r"Herd|K(?:ue|ü)che|Topf|Grill|Kessel|Feuer|stove|kitchen|grill|Imbiss|Kochstelle", re.I),
    ),
    Ortswort(
        "tresen",
        _m(
            r"\b(?:zapft|poliert [^.]{0,15}Gläser|spült [^.]{0,15}Gläser|wischt [^.]{0,15}(?:Tresen|Theke))\b"
        ),
        dinge=_m(r"Tresen|Theke|Bar\b|Counter|Zapf", re.I),
    ),
    Ortswort(
        "giessen",
        _m(r"\bgießt\b[^.]{0,30}\b(?:Blumen|Beet|Pflanzen|Tomaten|Rosen|Garten)\b"),
        dinge=_m(r"Beet|Blume|Pflanze|Garten|Topf|Kuebel|Kübel|planter|flower|Rose|Tomate", re.I),
    ),
    Ortswort(
        "angeln",
        _m(r"\bangelt\b|\bAngel(?:rute|schnur)\b[^.]{0,20}\b(?:ins|im) Wasser\b"),
        dinge=_m(r"Wasser|Steg|Ufer|pier|dock|Teich|See\b|Fluss", re.I),
    ),
    Ortswort(
        "klavier",
        _m(r"\b(?:spielt|klimpert)\b[^.]{0,20}\b(?:Klavier|Flügel|Orgel)\b|\bam (?:Klavier|Flügel)\b"),
        dinge=_m(r"Klavier|Fluegel|Flügel|Piano|Orgel|organ", re.I),
    ),
    Ortswort("schaukel", _m(r"\bschaukelt\b"), dinge=_m(r"Schaukel|swing", re.I)),
    Ortswort(
        "waesche",
        _m(r"\bhängt\b[^.]{0,20}\bWäsche\b"),
        dinge=_m(r"Leine|Waesche|Wäsche|clothesline", re.I),
    ),
    Ortswort(
        "brett",
        _m(r"\b(?:sitzt|steht|beugt sich) (?:am|an einem|vor einem|über ein|über das) (?:Schach)?[Bb]rett\b"),
        dinge=_m(r"Brett|Schach|Tisch|board|table|chess", re.I),
    ),
    Ortswort(
        "tafel",
        _m(TAFEL_SCHREIBEN),
        dinge=_m(r"Tafel|board|Kreidetafel", re.I),
    ),
    Ortswort(
        "staffelei", _m(r"\b(?:malt|pinselt)\b[^.]{0,30}\bStaffelei\b"), dinge=_m(r"Staffelei|easel", re.I)
    ),
    Ortswort(
        "holz",
        _m(r"\bhackt\b[^.]{0,15}\bHolz\b|\bspaltet\b[^.]{0,15}\b(?:Holz|Scheite)\b"),
        dinge=_m(r"Holz|Hackklotz|Scheit|Axt|log|Brennholz", re.I),
    ),
    Ortswort(
        "pfluecken",
        _m(r"\bpflückt\b"),
        dinge=_m(r"Baum|Strauch|Busch|Beet|Obst|Apfel|Feld|Garten|tree|bush|Mais|Weizen", re.I),
    ),
    Ortswort(
        "streichen",
        _m(r"\bstreicht\b[^.]{0,20}\b(?:Zaun|Wand|Bank|Tür|Fensterladen)\b"),
        dinge=_m(r"Zaun|Wand|Bank|T(?:ue|ü)r|Laden|fence|Leiter", re.I),
    ),
    Ortswort(
        "fuettern",
        _m(r"\bfüttert\b[^.]{0,20}\b(?:Hühner|Pferd|Pferde|Ziegen|Kühe|Schweine|Enten)\b"),
        dinge=_m(
            r"Huhn|H(?:ue|ü)hner|Pferd|Stall|Gehege|Koppel|Ziege|Kuh|Schwein|Ente|Teich|chicken|horse|barn",
            re.I,
        ),
    ),
    Ortswort(
        "autowaesche",
        _m(r"\b(?:wäscht|poliert)\b[^.]{0,20}\b(?:Auto|Wagen|Pickup|Truck)\b"),
        dinge=_m(r"Auto|Wagen|Pickup|Truck|car\b|fahrzeug", re.I),
    ),
)


def taetigkeiten_der_zeile(text: str) -> list[Ortswort]:
    """Die Tätigkeiten einer Zeile, die ein Ding brauchen. Beispiel: „wirft Körbe“ → [basketball]."""
    return [t for t in TAETIGKEITEN if t.muster.search(text)]


def zeilenfunde(text: str, karte: str, szene: dict, katalog: dict, feld: list[int]) -> list[str]:
    """Namen der Tätigkeiten der Zeile, deren Ding am Feld fehlt (ortstreue.erfuellt)."""
    from pipeline.abenteuer.ortstreue import erfuellt

    return [t.name for t in taetigkeiten_der_zeile(text) if not erfuellt(t, karte, szene, katalog, feld)]


def _zeilen_am_platz(gespraech: tuple, karte: str, szene: dict, katalog: dict, platz: list[int]) -> list:
    """Funde „taetigkeit“ eines Gesprächs an einem Szenenplatz.

    Eingaben: (Person, Datei, Fluss, gesagte Zeilen, Werte), Karte, Szene, Katalog, Feld.
    """
    from pipeline.abenteuer.ortstreue import ERZAEHLER, Fund, _text

    person, datei, fluss, gesagt, werte = gespraech
    funde = []
    for index in gesagt:
        zeile = fluss.zeilen[index]
        if zeile.art != "sonst" or ERZAEHLER not in zeile.text:
            continue
        text = _text(zeile.text, werte)
        lage = f"{karte} {platz} Szene {szene['_datei']}"
        for name in zeilenfunde(text, karte, szene, katalog, platz):
            stelle = f"{datei}.{zeile.knoten}"
            funde.append(Fund("taetigkeit", person, stelle, zeile.nummer, text, f"{lage}: {name}"))
    return funde


def szenenfunde(welt, dialoge) -> list:
    """Funde „taetigkeit“ für Figuren ohne Tagesablauf: Erzählzeilen ihres Gesprächs gegen jeden
    Szenenplatz (alle Fassungen der Karten ihres Orts). Beispiel: Ein Wirt ohne Ablauf, dessen
    Dialog „zapft ein Bier“ erzählt, aber in der Szene mitten im Raum ohne Tresen steht."""
    from pipeline.abenteuer.ortstreue import Werte, _start
    from pipeline.abenteuer.ortstreue_ink import gesagte_zeilen

    funde = []
    for eintrag in (welt.orte[o] for o in sorted(welt.orte)):
        for figur in eintrag.get("figuren", []):
            person = figur["kennung"].split(".", 1)[1]
            if person in welt.ablauf or not figur.get("dialog"):
                continue
            datei = figur["dialog"].split(".", 1)[0]
            fluss = dialoge.fluss(datei)
            start = _start(fluss, figur["dialog"]) if fluss else None
            if start is None:
                continue
            for karte in (k["kennung"] for k in eintrag.get("karten", [])):
                werte = Werte(amplatz=True, ablauf="", tageszeit="tag", hierKarte=karte)
                gespraech = (person, datei, fluss, gesagte_zeilen(fluss, start, werte), werte)
                for szene in welt.szenen.get(karte, []):
                    for platz in (f["feld"] for f in szene.get("figuren", []) if f["name"] == person):
                        funde += _zeilen_am_platz(gespraech, karte, szene, welt.katalog, platz)
    return funde
