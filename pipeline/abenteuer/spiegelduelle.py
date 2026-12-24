"""Spiegelbare Stellungsduelle (Befund des Autors 10.12.2026, „fast immer Weiß“; Regel 9 des
Hauptchats): Welche Duelle darf die App bei einer Wiederholung gespiegelt anbieten (Farben
getauscht, Reihen gespiegelt, der Held hat dann die andere Farbe)?

Spiegelbar ist eine Begegnung, wenn
- sie aus einer Stellung beginnt (Startstellung ``abbildung`` oder ``fen``) und eine kurze Form hat
  (``stellungsduell``, ``vorteil``, ``endspiel``),
- sie keine Kandidatenzüge, keine Buchlinie und keine Momente hat (die nennen Züge und Felder),
- ein Ink-Knoten sie mit ``beginnePartie("<kennung>")`` startet (Simultan und Schachabende
  laufen anders und bleiben, wie sie sind),
- weder dieser Knoten noch ihr ``danach``-Knoten (Rückmeldung) noch ihre Texte vor und nach der Partie
  (``erzaehlung``, seit 24.12.2026: das Testteam im Wald sprach gespiegelt weiter vom „Bauern auf e4“)
  in einer Sprache ein Farbwort (Weiß, Schwarz, white, black) oder einen Feldnamen (e4, Sf3) nennt.

Alle anderen Duelle bleiben unverändert; die Liste der ausgenommenen mit Grund geht an S1 und S2,
die die Texte farbneutral machen können.

Aufruf: ``python -m pipeline.abenteuer.spiegelduelle`` (druckt spiegelbare und ausgenommene
Duelle); mit ``--schreiben`` schreibt es ``inhalte/abenteuer/spiegelduelle.json`` (die App liest
die Liste aus dem Paket, app/src/abenteuer/anbindung/spiegelung.ts). Dauertest: Die Datei
stimmt mit der Rechnung überein (pipeline/tests/test_abenteuer_spiegelduelle.py).
"""

import json
import re
import sys
from pathlib import Path

INHALTE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
ZIEL = INHALTE / "spiegelduelle.json"
KURZE_FORMEN = {"stellungsduell", "vorteil", "endspiel"}
SPRACHEN = ("de", "en")
# Farbwort: die Farbe als Nomen groß („Weiß“, „Schwarz“), gebeugt als Adjektiv („weiße Dame“,
# „schwarzen“) oder englisch. Das bloße kleine „weiß“ ist das Verb („dann weiß keiner“, Batiste).
FARBWORT = re.compile(r"\b(Wei(ß|ss)|Schwarz)\b|\b(wei(ß|ss)|schwarz)(e|en|er|es|em)\b|\bschwarz\b")
ENGLISCH = re.compile(r"\b(white|black)\b", re.I)
# Feldnamen und Züge wie e4, Sf3, Txd8; nicht in Wörtern wie „a1“ in „ba1d“.
FELD = re.compile(r"(?<![A-Za-z0-9äöüÄÖÜß])[KDTLSBQRNP]?x?[a-h][1-8](?![0-9])")


def _knoten(text: str, name: str) -> str:
    """Text eines Ink-Knotens bis zum nächsten Knoten; leer, wenn er fehlt."""
    treffer = re.search(rf"^===\s*{re.escape(name)}\s*===\s*$", text, re.M)
    if not treffer:
        return ""
    rest = text[treffer.end() :]
    ende = re.search(r"^===", rest, re.M)
    return rest[: ende.start()] if ende else rest


def _knoten_mit_start(kennung: str, sprache: str) -> list[str]:
    """Alle Knoten (Text), die die Begegnung mit beginnePartie starten."""
    gefunden = []
    for pfad in sorted((INHALTE / "dialoge" / sprache).glob("*.ink")):
        text = pfad.read_text(encoding="utf-8")
        if f'beginnePartie("{kennung}")' not in text:
            continue
        for teil in re.split(r"^(?====)", text, flags=re.M):
            if f'beginnePartie("{kennung}")' in teil:
                gefunden.append(teil)
    return gefunden


def _danach(b: dict, sprache: str) -> str:
    """Der Rückmeldungsknoten „datei.knoten“ aus ``danach``, leer ohne Angabe."""
    datei, _, knoten = (b.get("danach") or "").partition(".")
    pfad = INHALTE / "dialoge" / sprache / f"{datei}.ink"
    return _knoten(pfad.read_text(encoding="utf-8"), knoten) if datei and pfad.exists() else ""


def _textschluessel(wert: object) -> list[str]:
    """Alle Textschlüssel unter ``erzaehlung`` (vorher, verlauf je Ausgang), beliebig tief."""
    if isinstance(wert, str):
        return [wert]
    kinder = wert.values() if isinstance(wert, dict) else wert if isinstance(wert, list) else []
    return [s for kind in kinder for s in _textschluessel(kind)]


def _erzaehlung(b: dict, sprache: str) -> str:
    """Die Texte vor und nach der Partie, eine Zeile je Schlüssel; leer ohne ``erzaehlung``."""
    texte = json.loads((INHALTE / "texte" / f"{sprache}.json").read_text(encoding="utf-8"))
    return "\n".join(texte.get(s, "") for s in _textschluessel(b.get("erzaehlung")))


def _ohne_kommentare(text: str) -> str:
    return "\n".join(z.split("//")[0] for z in text.splitlines())


def pruefe(b: dict) -> str | None:
    """Grund, warum die Begegnung nicht spiegelbar ist; None, wenn sie es ist."""
    if b["startstellung"]["art"] not in ("abbildung", "fen"):
        return "keine Stellung"
    if b["format"]["art"] not in KURZE_FORMEN:
        return "keine kurze Form"
    for feld in ("kandidaten", "buchbruch", "momente", "vorspiel"):
        if b.get(feld):
            return f"hat {feld}"
    for sprache in SPRACHEN:
        knoten = _knoten_mit_start(b["kennung"], sprache)
        if not knoten:
            return "kein beginnePartie im Ink"
        text = _ohne_kommentare("\n".join(knoten) + "\n" + _danach(b, sprache))
        text += "\n" + _erzaehlung(b, sprache) + "\n"
        farbe = FARBWORT.search(text) or ENGLISCH.search(text)
        if farbe:
            zeile = text[text.rfind("\n", 0, farbe.start()) + 1 : text.find("\n", farbe.end())]
            return f"Farbwort „{farbe.group(0)}“ ({sprache}): {zeile.strip()[:90]}"
        feld = FELD.search(text)
        if feld:
            return f"Feldname „{feld.group(0)}“ ({sprache})"
    return None


def rechne() -> tuple[list[str], dict[str, str]]:
    """Spiegelbare Kennungen und ausgenommene Stellungsduelle mit Grund."""
    begegnungen = json.loads((INHALTE / "begegnungen.json").read_text(encoding="utf-8"))
    ja, nein = [], {}
    for b in begegnungen["begegnungen"]:
        if b["startstellung"]["art"] not in ("abbildung", "fen"):
            continue
        grund = pruefe(b)
        if grund is None:
            ja.append(b["kennung"])
        else:
            nein[b["kennung"]] = grund
    return sorted(ja), nein


def inhalt(ja: list[str]) -> str:
    """Inhalt der Datei spiegelduelle.json."""
    daten = {
        "beschreibung": "Erzeugt von pipeline/abenteuer/spiegelduelle.py: Stellungsduelle, die die "
        "App bei einer Wiederholung gespiegelt anbietet (jeder zweite Versuch).",
        "duelle": ja,
    }
    return json.dumps(daten, ensure_ascii=False, indent=2) + "\n"


def main(argumente: list[str]) -> int:
    ja, nein = rechne()
    for k in ja:
        print(f"spiegelbar: {k}")
    for k, grund in nein.items():
        print(f"ausgenommen: {k} ({grund})")
    print(f"{len(ja)} spiegelbar, {len(nein)} ausgenommen")
    if "--schreiben" in argumente:
        ZIEL.write_text(inhalt(ja), encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
