"""Wer handelt in einer Erzählzeile? Namen am Anfang jedes Satzes, auch als Aufzählung.

Warum: Probelauf Akt 2 (23.12.2026): „Trotzdem sind alle gekommen. Pops, Mr. Harlan und Mrs. Albescu
stehen am Geländer …“ stand über einem Bild ohne die drei. sichtbarkeit.py las nur den Namen am
Anfang der Zeile und sah niemanden.

Was sie tut: teilt die Zeile in Sätze und liest an jedem Satzanfang einen Namen oder eine
Aufzählung („A, B und C“). Wörtliche Rede in der Erzählung („…“) zählt nicht: Wer dort genannt wird,
muss nicht da sein. Folgt auf den Namen ein Genitiv oder ein Doppelpunkt, handelt die Figur nicht.

Abhängigkeiten: nur die Standardbibliothek. Genutzt von sichtbarkeit.py.
"""

import re

# Der Punkt in „Mr. Harlan“ beendet keinen Satz.
SATZENDE = re.compile(r"(?<=[.!?…])(?<!\bMr\.)(?<!\bMrs\.)(?<!\bMs\.)(?<!\bDr\.)\s+")
REDE = re.compile(r"„[^“]*“?")
TRENNER = re.compile(r"^(?:,\s+|\s+und\s+)")
# Nach dem Namen: ein Wort in Kleinschreibung (Verb), ein Komma oder „und“.
HANDELT = re.compile(r"^(?:\s+[a-zäöüß]|,\s)")


# Ink-Text lesbar machen: Platzhalter des Rivalen, Pronomen, Bedingungsköpfe am Anfang.
RIVALE = re.compile(r"^\{rivale\}")
PRONOMEN = re.compile(r"\{rv_(\w+)\}")
BEDINGUNGSKOPF = re.compile(r"^\{[^{}|:]*:\s*")


def lesetext(text: str) -> str:
    """Der Anfang einer Ink-Zeile, wie ihn der Leser sieht (für Satzanfänge).

    Beispiel: „{not x:Juno umarmt dich|…}“ → „Juno umarmt dich|…}“; „{rv_Er} sieht …“ → „Er sieht …“;
    „{rivale} Hale. Zeig mal“ → „§rivale Hale. Zeig mal“.
    """
    text = RIVALE.sub("§rivale", text.strip())
    text = PRONOMEN.sub(lambda m: m.group(1), text)
    while BEDINGUNGSKOPF.match(text):
        text = BEDINGUNGSKOPF.sub("", text, count=1)
    return text


def _name_am_anfang(satz: str, namen: list[tuple[str, str]]) -> tuple[str, str] | None:
    """(Sprecher, Rest des Satzes), wenn der Satz mit einem bekannten Namen beginnt."""
    for name, wer in namen:
        if re.match(re.escape(name) + r"\b", satz):
            return wer, satz[len(name) :]
    return None


def satzanfaenge(text: str, namen: list[tuple[str, str]]) -> list[str]:
    """Alle Figuren, die am Anfang eines Satzes stehen, in der Reihenfolge des Texts.

    Eingaben: lesbarer Text der Zeile, Namen mit Sprecher (lange zuerst). Beispiel: „Trotzdem sind
    alle gekommen. Pops, Mr. Harlan und Mrs. Albescu stehen am Geländer.“ → [pops, harlan, albescu].
    Sonderfall: „Pops: drei Dollar“ oder „Marisols Wagen“ → niemand.
    """
    gefunden: list[str] = []
    for satz in SATZENDE.split(REDE.sub("", text)):
        reihe: list[str] = []
        rest = satz.strip()
        while treffer := _name_am_anfang(rest, namen):
            reihe.append(treffer[0])
            rest = treffer[1]
            if not (trenner := TRENNER.match(rest)):
                break
            rest = rest[trenner.end() :]
        if reihe and HANDELT.match(rest if not TRENNER.match(rest) else " x"):
            gefunden += reihe
    return gefunden
