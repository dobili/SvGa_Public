"""Prüfung 5 der Anwesenheit: Eine Erzählzeile zeigt eine Figur mitten im Satz bei einer Handlung.

Warum: Spieltest Akt 4 (8.12.2026, Bündel B): „Oben auf der Tribüne winkt Slick mit beiden Armen“,
„Davor redet Dash auf Buck ein“, „Am hinteren Tisch sitzen Zoe, Imani und Benji“. Die Figuren
standen nicht auf der Karte, anwesenheit.py sah es nicht: Prüfung 2 (genannt) liest den Namen nur
am Satzanfang. Hier zählt der Name vor oder nach einem Verb, das die Figur sichtbar hier zeigt
(steht, sitzt, winkt, ruft, klatscht …), an beliebiger Stelle der Zeile.

Ausgenommen: Vergleiche („mit Armen wie Big Joe“), Genitive, Gattungswörter mit Artikel,
wörtliche Rede und Zeilen, die mit dem Namen beginnen (die
meldet schon Prüfung 2). Gehörte Stimmen ohne Verb aus der Liste („Aus dem Führerhaus hört man
Dash und Buck streiten“) zählen nicht: Wer nur zu hören ist, muss nicht im Bild stehen.

Eingaben: Text der Zeile, Namen im Text → Sprecher (anwesenheit._namen). Ausgabe: die Sprecher,
die die Zeile handeln lässt. Abhängigkeiten: Standardbibliothek.
"""

import re

# Verben, die eine Figur sichtbar am Ort zeigen (Gegenwart, Einzahl und Mehrzahl).
VERBEN = (
    "steht|stehen|sitzt|sitzen|winkt|winken|brüllt|ruft|klatscht|klatschen|lacht|nickt|tanzt|"
    "kommt|kommen|rennt|hält|wartet|warten|schreit|jubelt|redet|spielt|spielen|steigt|steigen|"
    "liegt|lehnt"
)
# Weitere Namen in einer Aufzählung vor dem Verb: „Slick und Tamsin winken“, „Zoe, Imani und Benji“.
AUFZAEHLUNG = r"(?:(?:,| und| mit) [A-ZÄÖÜ][\wäöüß.]*(?: [A-ZÄÖÜ][\wäöüß]+)?)*"
# Kein handelnder Name: Vergleich („mit Armen wie Big Joe“), Genitiv („Der Zettel von Coach Delgado
# liegt“), Gattungswort mit Artikel („irgendwo ruft ein Vogel“; Herr Vogel ist eine Figur).
KEIN_HANDELNDER = re.compile(
    r"\b(?:wie|von|ein|eine|einen|der|die|das) (?:[A-ZÄÖÜ][\wäöüß.]* )?$", re.IGNORECASE
)


def _muster(name: str) -> re.Pattern[str]:
    """Name vor dem Verb („Slick winkt“, „Zoe, Imani und Benji sitzen“) oder dahinter („sitzen
    Zoe“, „winkt Slick“, mit höchstens drei Wörtern dazwischen, nicht über ein Satzende)."""
    n = re.escape(name)
    vorher = rf"(?<![\wäöüß]){n}{AUFZAEHLUNG} (?:{VERBEN})\b"
    nachher = rf"\b(?:{VERBEN}) (?:[a-zäöüß]+ ){{0,3}}(?:[A-ZÄÖÜ][\wäöüß]*,? (?:und )?){{0,3}}{n}(?![\wäöüß])"
    return re.compile(f"{vorher}|{nachher}")


def handelnde(namen: dict[str, set[str]], text: str) -> list[str]:
    """Die Namen (Schlüssel von ``namen``), die die Erzählzeile ``text`` sichtbar handeln lässt.

    Beispiel: „Oben auf der Tribüne winkt Slick mit beiden Armen.“ → ["Slick"];
    „Eine Fernfahrerin mit Armen wie Big Joe steht am Kaffeeautomaten.“ → [].
    """
    gefunden = []
    for name in namen:
        if text.startswith(name + " "):
            continue
        for treffer in _muster(name).finditer(text):
            davor = text[: treffer.start()]
            # In wörtlicher Rede erzählt jemand von der Figur („Nova spielt auch.“), sie handelt nicht hier.
            in_rede = davor.count("„") > davor.count("“")
            # Was direkt vor dem Namen steht: am Anfang des Treffers („von Coach Delgado liegt“) oder
            # nach dem Verb („ruft ein Vogel“).
            vor_name = davor if treffer.group(0).startswith(name) else text[: treffer.end() - len(name)]
            if not in_rede and not KEIN_HANDELNDER.search(vor_name):
                gefunden.append(name)
                break
    return gefunden
