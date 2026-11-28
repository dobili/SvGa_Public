"""Auftritte, Teil 2: Wendungen des Kommens, Vorbeilauf und Beamen (zu auftritt.py).

Warum: Befund des Autors (28.11.2026, auf dem Handy gespielt): Tessa, die Joggerin, stand auf der
Landstraße einfach herum. Sprach man sie an, sprang sie weg (``#stelle:tessa>62,13``) und lief dann
von oben rechts ins Bild („Eine Frau läuft vorbei, rot im Gesicht“). Zwei Fehler, die auftritt.py
nicht fand: Die Wendung „läuft vorbei“ stand nicht in der Liste der erzählten Auftritte, und das
Versetzen einer sichtbaren Figur mit ``#stelle`` prüfte niemand.

Die App kennt seit dem 28.11.2026 den Vorbeilauf (orte.json ``auftritt.vorbei``,
app/src/abenteuer/regeln/vorbeilauf.ts): Die Figur wartet unsichtbar außerhalb des Bildes, ihr
Gespräch beginnt, wenn der Held vorbeikommt, und das ``#gehe`` der ersten Zeile holt sie herein.
Die Hülle setzt dabei den Merker; danach steht sie auf der Karte nicht mehr.

Hier stehen:

- ``AUFTRITT``: Wendungen, die einen Auftritt erzählen (Prüfung 2 in auftritt.py), mit denen des
  Kommens von draußen („läuft vorbei“, „kommt dir entgegen“, „kommt gerannt“).
- ``wartet_oder_vorbei``: Steht die Figur unsichtbar, bis ein ``#gehe`` sie holt?
- ``beamen`` (Prüfung 7, **beamt**): Eine Zeile versetzt mit ``#stelle`` eine Figur der Karte, die
  in diesem Augenblick sichtbar dasteht (keine Wartende, oder schon hereingeholt). Abhilfe: ``#gehe``
  (die Figur geht sichtbar), Vorbeilauf oder ``auftritt.wartet``; ein Schnitt in der Erzählung
  (Zeitsprung) steht mit Grund in auftritt_geprueft.GEPRUEFT.

Abhängigkeiten: keine außer der Standardbibliothek; auftritt.py ruft ``beamen`` mit seinem Einstieg.
"""

import re

# Wendungen, die einen Auftritt erzählen (Erzählzeilen). Seit dem 28.11.2026 auch das Kommen von
# draußen: Wer vorbeiläuft oder entgegenkommt, stand vorher nicht da.
AUFTRITT = re.compile(
    r"kommt? herein|kommen herein|steh(?:t|en) in der Tür|hält vor|h[äa]lt .* vor der|tr(?:itt|eten) ein|"
    r"betr(?:itt|eten)|kommt durch die Tür|kommt zur Tür herein|erscheint in der Tür|kommt angelaufen|"
    r"hereingestürmt|platzt herein|stürmt herein|kommt dazu|kommen dazu|steigt aus|"
    r"läuft vorbei|lauf(?:en|t) .{0,40}entgegen|komm(?:t|en) .{0,40}entgegen|kommt .{0,30}gerannt|"
    r"kommt .{0,30}entlanggelaufen|kommt gelaufen|kommt angerannt"
)
STELLE = re.compile(r"#stelle:([^>\s]+)>")
GEHE_WER = re.compile(r"#gehe:(\S+)")


def wartet_oder_vorbei(figur: dict) -> bool:
    """Steht die Figur unsichtbar am Übergang oder auf ihrem Wartefeld (``wartet``, ``vorbei``)?"""
    auftritt = figur.get("auftritt", {})
    return bool(auftritt.get("wartet") or auftritt.get("vorbei"))


def _geholte(text: str) -> set[str]:
    """Wer in dieser Zeile mit ``#gehe`` geht (ohne den Helden)."""
    namen = set()
    for wert in GEHE_WER.findall(text):
        namen |= {teil.partition(">")[0] for teil in wert.split(";")}
    return namen - {"held", ""}


def beamen(e, lage, angaben: dict, fund) -> list:
    """Prüfung 7: ``#stelle`` einer Figur, die sichtbar auf der Karte steht.

    Eingaben: Einstieg (auftritt.Einstieg), Kartenlage, Figurenangaben je (Ort, Objekt), die
    Klasse ``Fund`` aus auftritt.py. Beispiel: ``#stelle:tessa>62,13`` beim Ansprechen von Tessa
    auf der Landstraße (vor dem 28.11.2026) → Befund ``beamt:tessa``.
    Sonderfall: Eine Wartende, die noch kein ``#gehe`` geholt hat, darf versetzt werden (unsichtbar).
    """
    funde = []
    sichtbar = {n for n in lage.figuren if not wartet_oder_vorbei(angaben.get((e.ort, n), {}))}
    for zeile in e.zeilen:
        for wer in STELLE.findall(zeile.text):
            if wer in sichtbar:
                stelle = f"{e.dialog.partition('.')[0]}.{zeile.knoten}"
                text = zeile.text.split(" #")[0].strip()
                funde.append(fund("beamt", wer, stelle, e.karte, text))
        sichtbar |= _geholte(zeile.text) & lage.figuren
    return funde
