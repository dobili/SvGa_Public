"""G12 Figur bleibt sich nicht treu: Anrede du/Sie je Figurenpaar und Namensformen je Sprecher.

Regel: MENSCHLICHES_AUGE G12 („Ton, Anrede (du/Sie), Name („Grace“ statt „Mrs. Okafor“) wechseln“).
Der Spieler merkt, wie eine Figur ihn anspricht. Sagt Mrs. Calloway in einem Dialog „du“ und im
nächsten „Sie“, ohne dass die Geschichte das Du anbietet, wirkt sie wie zwei Menschen.

Zwei Prüfungen auf den Ink-Dialogen (inhalte/abenteuer/dialoge/de):

1. **anrede:** Je Paar (Sprecher, Angesprochener) die Anredeform jeder gesprochenen Zeile (``#sprecher:X``)
   bestimmen: Du (du, dich, dir, dein …) oder Sie (großes „Sie“ oder „Ihnen“ mitten im Satz). Der
   Angesprochene ist die andere Figur im selben Knoten, sonst der Held. Kommen beide Formen vor, ist es
   ein Fund. Ein Wechsel kann gewollt sein („Sagen wir du“); dann steht das Paar in
   ``anrede_geprueft.GEPRUEFT`` mit Grund.
2. **name:** Die Erzählzeilen (ohne ``#sprecher`` oder mit ``#sprecher:erzaehler``) nennen eine Figur
   mit Titel („Mrs. Calloway“, „Coach Delgado“) und an anderer Stelle derselben Datei nur mit dem
   Nachnamen („Calloway“). Die Titel stehen in ``figur.<id>.name`` (texte/de.json).

Grenzen: Die Reihenfolge der Dialoge im Spiel ist statisch unbekannt, darum wird nicht geprüft, ob ein
Wechsel nach einem Angebot kommt. Spitznamen vor ihrer Einführung (Slick vor „Eigentlich Marcus“)
gehören zum Vorwissen (G3, Lauf im Spielverlauf, Paket P2).

Aufruf: ``python -m pipeline.abenteuer.anrede [--alle]``. Rückgabe 1 bei offenen Funden.
Abhängigkeiten: spieltest_daten.py.
"""

import json
import re
import sys
from collections import defaultdict

from pipeline.abenteuer.anrede_geprueft import GEPRUEFT
from pipeline.abenteuer.spieltest_daten import INHALTE, Fund, lade_ink, melde

SPRECHER = re.compile(r"#sprecher:(\w+)")
KNOTEN = re.compile(r"^\s*={2,}\s*(?:function\s+)?(\w+)")
TAG = re.compile(r"#\S+")
KEINE_ZEILE = re.compile(r"^\s*([~*+=-]|VAR\b|CONST\b|LIST\b|INCLUDE\b|EXTERNAL\b|->|//|\{|\}|$)")
DU = re.compile(
    r"\b(du|dich|dir|dein|deine|deinem|deinen|deiner|deines)\b|(?:^|[.!?»“\"] )(Du|Dich|Dir|Dein\w*)\b"
)
SIE = re.compile(r"(?<=[a-zäöüß,;] )(Sie|Ihnen)\b|\b(Ihnen|Ihrem|Ihren|Ihrer|Ihres)\b")
OHNE_PAAR = {"erzaehler", "stimme", ""}
TITEL = re.compile(r"^(Mr\.|Mrs\.|Ms\.|Dr\.|Coach|Professor|Prof\.|Officer|Sheriff|Captain)\s+(\S+)")


def zeilen(text: str) -> list[tuple[int, str, str, str]]:
    """Gesprochene und erzählte Zeilen: (Zeilennummer, Knoten, Sprecher, Text ohne Tags)."""
    knoten, ergebnis = "", []
    for nr, zeile in enumerate(text.splitlines(), 1):
        if m := KNOTEN.match(zeile):
            knoten = m.group(1)
            continue
        if KEINE_ZEILE.match(zeile) or "#" not in zeile and not zeile.strip():
            continue
        sprecher = SPRECHER.search(zeile)
        ergebnis.append((nr, knoten, sprecher.group(1) if sprecher else "", TAG.sub("", zeile).strip()))
    return ergebnis


def pruefe_anrede(ink: dict[str, str]) -> list[Fund]:
    """Paare (Sprecher → Angesprochener) mit Du- und Sie-Zeilen."""
    formen: dict[tuple[str, str], dict[str, list[str]]] = defaultdict(lambda: {"du": [], "sie": []})
    for datei, text in ink.items():
        je_knoten: dict[str, list] = defaultdict(list)
        for z in zeilen(text):
            je_knoten[z[1]].append(z)
        for liste in je_knoten.values():
            namen = {z[2] for z in liste if z[2] not in OHNE_PAAR and z[2] != "held"}
            for nr, _, sprecher, satz in liste:
                if sprecher in OHNE_PAAR:
                    continue
                andere = namen - {sprecher}
                if sprecher == "held":
                    if len(andere) != 1:
                        continue
                    paar = ("held", next(iter(andere)))
                else:
                    paar = (sprecher, next(iter(andere)) if len(andere) == 1 else "held")
                if DU.search(satz):
                    formen[paar]["du"].append(f"{datei}:{nr}")
                if SIE.search(satz):
                    formen[paar]["sie"].append(f"{datei}:{nr}")
    funde = []
    for (sprecher, an), f in sorted(formen.items()):
        if f["du"] and f["sie"]:
            stelle = f"{sprecher}→{an}"
            satz = (
                f"Sagt „du“ ({f['du'][0]}) und „Sie“ ({f['sie'][0]}): "
                f"{len(f['du'])}× Du, {len(f['sie'])}× Sie."
            )
            funde.append(Fund("G12", stelle, satz, "hoch" if an == "held" else "mittel"))
    return funde


def ohne_zitat(satz: str) -> str:
    """Satz ohne Text in „…“ (Schilder und Zitate nennen Namen, wie sie dort stehen)."""
    return re.sub(r"„[^“]*“", "", satz)


def figurennamen() -> dict[str, str]:
    """Figur → Nachname, für Figuren mit Titel im Namen (``figur.<id>.name`` in texte/de.json)."""
    daten = json.loads((INHALTE / "texte" / "de.json").read_text(encoding="utf-8"))
    ergebnis = {}
    for schluessel, wert in daten.items():
        m = re.fullmatch(r"figur\.(\w+)\.name", schluessel)
        if m and (t := TITEL.match(wert)):
            ergebnis[m.group(1)] = t.group(2)
    return ergebnis


def pruefe_namen(ink: dict[str, str]) -> list[Fund]:
    """Erzählzeilen derselben Datei, die eine Figur einmal mit Titel und einmal nur beim Nachnamen nennen."""
    funde = []
    for figur, nachname in sorted(figurennamen().items()):
        titel_form = re.compile(
            rf"(?:Mr\.|Mrs\.|Ms\.|Dr\.|Coach|Professor|Prof\.|Officer|Sheriff|Captain) {nachname}\b"
        )
        nackt = re.compile(rf"(?<!\. )(?<!Coach )(?<![A-Za-z]){nachname}\b")
        for datei, text in ink.items():
            erzaehlt = [z for z in zeilen(text) if z[2] in ("", "erzaehler")]
            mit = [z for z in erzaehlt if titel_form.search(z[3])]
            ohne = [z for z in erzaehlt if nackt.search(ohne_zitat(titel_form.sub("", z[3])))]
            if mit and ohne:
                stelle = f"{datei} {figur}"
                satz = (
                    f"Erzählt „{TITEL_AUS(figur)}“ ({datei}:{mit[0][0]}) "
                    f"und nur „{nachname}“ ({datei}:{ohne[0][0]})."
                )
                funde.append(Fund("G12", stelle, satz, "mittel"))
    return funde


def TITEL_AUS(figur: str) -> str:  # noqa: N802 - Lesbarkeit im Satz
    """Anzeigename der Figur aus texte/de.json (Beispiel: okafor → „Mrs. Okafor“)."""
    daten = json.loads((INHALTE / "texte" / "de.json").read_text(encoding="utf-8"))
    return daten.get(f"figur.{figur}.name", figur)


def main(argv: list[str]) -> int:
    ink = lade_ink()
    offen = melde(pruefe_anrede(ink) + pruefe_namen(ink), GEPRUEFT, "--alle" in argv)
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
