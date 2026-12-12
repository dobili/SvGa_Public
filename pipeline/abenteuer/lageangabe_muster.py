"""Muster der Prüfung pipeline/abenteuer/lageangabe.py: Angabe im Text und passende Möbel.

Warum: ausgelagert, damit lageangabe.py unter 400 Zeilen bleibt (28.11.2026, mit den benannten Orten
Haltestelle, Plakat, Treppe, Steg und Tafel). Je Prüfung ein Muster für die Angabe im Text und eines
für Möbelkennung, Bildquelle, Katalogart oder Auslösername (None: keine Möbelprüfung).

Abhängigkeiten: Standardbibliothek.
"""

import re

# Prüfung → (Muster im Text, Muster für Möbelkennung oder Bildquelle; None: keine Möbelprüfung).
PRUEFUNGEN: dict[str, tuple[re.Pattern, re.Pattern | None]] = {
    "weg": (
        re.compile(
            r"\b(versperrt|mitten auf (?:dem|der) (?:Weg|Straße|Pfad|Steg)|"
            r"steht (?:mitten )?auf (?:dem|der) (?:Weg|Straße|Pfad))\b"
        ),
        None,
    ),
    "tuer": (
        # Mehrzahl und „unter der Tür“ seit dem Befund des Autors 12.12.2026 (Musikhaus-Saal: „Miss Odile,
        # Remy, Lou und Henri warten unter der Tür“, alle vier standen im Saal).
        re.compile(
            r"\b(?:lehnt|lehnen|steht|stehen|wartet|warten|sitzt|sitzen) (?:in|an|vor|unter) der Tür\b"
            r"|\bim Türrahmen\b|\bunter der Tür\b"
        ),
        re.compile(r"t(?:ue|ü)r|Door|Ausgang", re.I),
    ),
    "tresen": (
        re.compile(r"\b(?:[Hh]inter|[Aa]n|[Aa]m) (?:dem |der )?(?:Tresen|Theke|Kasse|Ladentisch|Bar)\b"),
        re.compile(r"Tresen|Theke|Kasse|Ladentisch|Counter|Bar(?!re)|Register", re.I),
    ),
    "fenster": (
        re.compile(r"\b(?:steht|sitzt|lehnt|wartet) am Fenster\b"),
        re.compile(r"Fenster|Window", re.I),
    ),
    "bank": (
        re.compile(r"\bauf (?:der|einer) (?:Bank|Parkbank)\b|\bauf dem Sofa\b"),
        re.compile(r"Bank|Bench|Sofa|Couch", re.I),
    ),
    "brunnen": (re.compile(r"\bam Brunnen\b|\bauf dem Brunnenrand\b"), re.compile(r"Brunnen|Fountain", re.I)),
    "zaun": (
        re.compile(
            r"\b(?:lehnt|steht|wartet|sitzt) (?:am|an einem|auf dem) (?:Zaun|Gatter)\b|\b[Aa]m Gatter\b"
        ),
        re.compile(r"Zaun|Gatter|Fence", re.I),
    ),
    # Benannte Orte (Befund des Autors, 28.11.2026: Victor stand in Cedar Creek weit weg von
    # Haltestelle und Plakat, sein Dialog erzählt „An der Haltestelle steht jemand … Das Plakat hängt
    # über ihm“). Möbelkennung, Bildquelle, Katalogart und Auslösername zählen.
    "haltestelle": (
        re.compile(
            r"\b(?:[Aa]n|[Aa]m|[Bb]ei|[Uu]nter|[Vv]or|[Ii]n) (?:der|dem|einer|einem) "
            r"(?:Haltestelle|Bushaltestelle|Wartehäuschen)\b"
        ),
        re.compile(r"Haltestelle|Wartehaeuschen|bushalt|Busstop", re.I),
    ),
    "plakat": (
        re.compile(
            r"\b(?:Plakat|Anschlagtafel)\b[^.!?]*\büber (?:ihm|ihr|\{rv_ihm\}|\{rv_ihr\})"
            r"|\b(?:[Uu]nter|[Vv]or|[Aa]n) (?:dem|der) (?:Plakat|Anschlagtafel)\b"
        ),
        re.compile(r"Plakat|Anschlagtafel|Poster", re.I),
    ),
    "treppe": (
        re.compile(r"\bauf (?:der|ihrer|seiner|einer|den) (?:Treppe|Stufen|Treppenstufen|Verandastufen)\b"),
        re.compile(r"Treppe|Stufe|Stair|Steps|Veranda|Porch", re.I),
    ),
    "steg": (
        re.compile(r"\b(?:[Aa]uf dem|[Aa]m|[Aa]m Ende des) Steg(?:s|es)?\b"),
        re.compile(r"Steg|Pier|Dock|Anleger", re.I),
    ),
    "tafel": (
        re.compile(
            r"\b(?:[Aa]n|[Vv]or|[Nn]eben) der (?:Tafel|Kreidetafel|Blechtafel|Schiefertafel|Anzeigetafel)\b"
        ),
        re.compile(r"Tafel|Board|Schild|Fahrplan", re.I),
    ),
    "drechselbank": (re.compile(r"\b(?:auf|an) der Drechselbank\b"), re.compile(r"Drehbank|Drechsel", re.I)),
    "sitzt": (re.compile(r"\b(?:sitzt|hockt)\b"), None),
    "liegt": (
        re.compile(
            r"\bliegt (?:im|auf dem|in der|unter dem) (?:Bett|Gras|Sofa|Liegestuhl|Boden|Hängematte)\b"
        ),
        None,
    ),
    "bild": (re.compile(r"\b(?:unter dem Arm|in der Hand|in den Händen)\b"), None),
}
