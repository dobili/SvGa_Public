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

- ``abgaenge`` (Prüfung 8, **abgang**, Spieltest Akt 1, 7.12.2026, Bündel 4): Eine Erzählzeile erzählt,
  dass eine Figur dieser Karte geht („geht nach oben“, „Ihre Schritte auf der Wendeltreppe“,
  „verlässt“), aber weder ein ``#gehe`` dieser oder der nächsten Zeile führt sie fort, noch schlägt
  ihre Bedingung im Gespräch um, noch führt das Gespräch fort (``reise``): Sie bliebe stehen
  (Mrs. Okafor im Archiv blieb nach „Dann nichts mehr“ neben dem Karton). Wer geht, ist die Figur,
  die im Satz genannt ist, sonst bei „Er“, „Sie“, „Ihre“, „Seine“ die zuletzt Sprechende.

- ``begleiter_fort`` (Prüfung 9, **begleiter_poppt**, Befund des Autors 28.12.2026, Ghost Town): Ein
  ``#gehe`` führt eine Begleitung des Orts (orte.json ``begleiter``) in einen Übergang, und kein
  späteres ``#gehe`` des Gesprächs holt sie zurück. Sie folgt dem Helden aber weiter und stünde nach
  dem letzten Satz ohne Auftritt neben ihm (Juno und Mama nach dem Nachtgespräch mit Ambrose). Endet
  ihre Begleitung in diesem Gespräch (``wenn`` schlägt um, Juno in Silicon Bay), ist sie wirklich fort.

Abhängigkeiten: keine außer der Standardbibliothek; auftritt.py ruft ``beamen`` und ``abgaenge``
mit seinem Einstieg.
"""

import re

# Wendungen, die einen Auftritt erzählen (Erzählzeilen). Seit dem 28.11.2026 auch das Kommen von
# draußen: Wer vorbeiläuft oder entgegenkommt, stand vorher nicht da.
AUFTRITT = re.compile(
    r"kommt? herein|kommen herein|steh(?:t|en) in der Tür|hält vor|h[äa]lt .* vor der|tr(?:itt|eten) ein\b|"
    r"betr(?:itt|eten)|kommt durch die Tür|kommt zur Tür herein|erscheint in der Tür|kommt angelaufen|"
    r"hereingestürmt|platzt herein|stürmt herein|kommt dazu|kommen dazu|steigt aus|"
    r"läuft vorbei|lauf(?:en|t) .{0,40}entgegen|komm(?:t|en) .{0,40}entgegen|kommt .{0,30}gerannt|"
    r"kommt .{0,30}entlanggelaufen|kommt gelaufen|kommt angerannt"
)
# Hinsetzen (`#stelle:wer>x,y>sitzt`, stellschicht.ts, Spieltest S5 9.12.2026) zählt nicht als Beamen:
# Die Figur geht vorher mit `#gehe` neben den Sitz und setzt sich dann auf ihn.
STELLE = re.compile(r"#stelle:([^>\s]+)>(?![^\s#]*>sitzt)")
# Wendungen, die einen Abgang erzählen (Erzählzeilen, Prüfung 8).
ABGANG = re.compile(
    r"geht nach (?:oben|unten|draußen|hinten|Hause)|gehen nach Hause|geht hinaus|gehen hinaus|"
    r"geht davon|gehen davon|verlässt|verlassen den|verschwindet|verschwinden|"
    r"Schritte auf der (?:Wendel)?[Tt]reppe|ist fort\b|sind fort\b|geht zurück (?:in|an|zu|nach)"
)
PRONOMEN = re.compile(r"^(?:Er|Sie|Ihre|Seine|Ihr|Sein)\b")
SPRECHER = re.compile(r"#sprecher:(\w+)")
REISE = re.compile(r"\breise\(")
GEHE_WER = re.compile(r"#gehe:(\S+)")


def wartet_oder_vorbei(figur: dict) -> bool:
    """Steht die Figur unsichtbar am Übergang oder auf ihrem Wartefeld (``wartet``, ``vorbei``)?"""
    auftritt = figur.get("auftritt", {})
    return bool(auftritt.get("wartet") or auftritt.get("vorbei"))


# Teile eines Namens, die allein niemanden meinen („Mr.“, „Coach“, „Big“).
KEIN_RUFNAME = frozenset("Mr. Mrs. Ms. Miss Dr. Coach Old Big Der Die Das Ein Eine".split())
# Kürzere Namensteile zählen nicht (Anfangsbuchstaben).
RUFNAME_MIN = 3


def mit_rufnamen(namen: dict[str, set[str]]) -> dict[str, set[str]]:
    """Dieselben Namen, dazu Vor- und Nachname für sich: „Kira Vell“ → auch „Kira“ und „Vell“.

    Warum (24.12.2026): „Kira kommt über den Hof gerannt“ stand im Text, Kira kam aber erst nach dem
    Gespräch. Die Prüfung schwieg, weil sie nur „Kira Vell“ kannte; der Text nennt fast nie beides.
    """
    alle = {name: set(figuren) for name, figuren in namen.items()}
    for name, figuren in namen.items():
        for teil in name.split():
            if len(teil) >= RUFNAME_MIN and teil[0].isupper() and teil not in KEIN_RUFNAME:
                alle.setdefault(teil, set()).update(figuren)
    return alle


def _nennt(satz: str, name: str) -> bool:
    """Steht der Name als ganzes Wort im Satz („Mira“ nicht in „Samira“)?"""
    return re.search(rf"(?<!\w){re.escape(name)}(?!\w)", satz) is not None


def wer_kommt(e, zeile, satz: str, text: str, namen: dict[str, set[str]]) -> set[str]:
    """Sprecherkennungen der Figuren, die der Satz kommen lässt: die genannten, sonst wer sich vorstellt.

    Eingaben: Einstieg, Erzählzeile, der Satz mit der Wendung, der ganze Text der Zeile, Namen → Figuren.
    Beispiel: „Ein junger Mann mit einer Gitarre … kommt angelaufen.“, danach spricht Ezra → {ezra}.
    Sonderfall: Nennt ein anderer Satz der Zeile jemanden („Ein Gast kommt herein. Hector dreht sich
    zu ihm um.“), ist der Unbekannte nicht der nächste Sprecher.
    """
    genannt = {f for name, figuren in namen.items() if _nennt(satz, name) for f in figuren}
    if genannt or any(_nennt(text, name) for name in namen):
        return genannt
    naechste = [z for z in e.danach(zeile) if z.knoten == zeile.knoten and z.nummer > zeile.nummer]
    wer = next((t.group(1) for z in naechste if (t := SPRECHER.search(z.text))), "erzaehler")
    return set() if wer in ("erzaehler", "held", "ambrose", "juno") else {wer}


def _geholte(text: str) -> set[str]:
    """Wer in dieser Zeile mit ``#gehe`` geht (ohne den Helden)."""
    namen = set()
    for wert in GEHE_WER.findall(text):
        namen |= {teil.partition(">")[0] for teil in wert.split(";")}
    return namen - {"held", ""}


def erzaehlte(e, lage, angaben: dict, namen: dict[str, set[str]], fund) -> list:
    """Prüfung 2: erzählte Auftritte einer Figur, die schon dasteht (Eingaben wie ``abgaenge``)."""
    funde = []
    for zeile in e.zeilen:
        text = zeile.text.split(" #")[0]
        if "#sprecher:erzaehler" not in zeile.text and "#sprecher" in zeile.text:
            continue
        # Nur wer im Satz mit der Wendung steht („Ein Gast kommt herein. Hector dreht sich um.“).
        satz = next((s for s in re.split(r"(?<=[.!?])\s+", text) if AUFTRITT.search(s)), None)
        if satz is None:
            continue
        geholt = _geholte(zeile.text)
        genannt = wer_kommt(e, zeile, satz, text, namen)
        for name in sorted(lage.figuren):
            figur = angaben.get((e.ort, name), {})
            if name not in geholt and figur.get("name", "..").split(".")[1] not in genannt:
                continue
            if wartet_oder_vorbei(figur) and name in geholt:
                continue
            stelle = f"{e.dialog.partition('.')[0]}.{zeile.knoten}"
            funde.append(fund("erzaehlt", name, stelle, e.karte, text.strip()))
    return funde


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


def _gehende(satz: str, text: str, namen: dict[str, set[str]], zuletzt: str | None) -> set[str]:
    """Sprecherkennungen der Figuren, die der Satz gehen lässt (genannt, sonst Pronomen).

    Das Pronomen meint die zuletzt Sprechende nur, wenn die ganze Zeile niemanden nennt (auch nicht
    Ambrose): „Ambrose ist still geworden. Er sieht nach Osten, wo die Straße verschwindet.“
    """
    genannt = {f for n, figuren in namen.items() if _nennt(satz, n) for f in figuren}
    niemand = "Ambrose" not in text and not any(_nennt(text, n) for n in namen)
    if not genannt and niemand and zuletzt and PRONOMEN.match(satz):
        genannt = {zuletzt}
    return genannt


def _endet(zeilen: list, i: int) -> bool:
    """Endet das Gespräch nach Zeile i (keine weitere Zeile oder ``-> END``)?"""
    naechste = zeilen[i + 1].text.strip() if i + 1 < len(zeilen) else ""
    return not naechste or naechste.startswith("-> END")


def abgaenge(e, lage, angaben: dict, namen: dict[str, set[str]], fund, setzt, wennvars) -> list:
    """Prüfung 8: erzählter Abgang einer Figur dieser Karte ohne ``#gehe``, Umschlag oder Reise.

    Eingaben: Einstieg, Kartenlage, Figurenangaben je (Ort, Objekt), sichtbare Namen → Sprecher,
    die Klasse ``Fund``, ``setzt`` (Zeile → gesetzte Variablen), ``wennvars`` (Bedingung → Variablen).
    Beispiel: „Ihre Schritte auf der Wendeltreppe. Dann nichts mehr.“ nach Mrs. Okafor im Archiv
    ohne ``#gehe:okaforArchiv>kellerAusgang`` → Befund ``abgang:okaforArchiv``.
    """
    if any(REISE.search(z.text) for z in e.zeilen):
        return []
    gesetzt = set().union(*(setzt(z.text) for z in e.zeilen))
    objekte: dict[str, list[str]] = {}
    for name in lage.figuren:
        sprecher = angaben.get((e.ort, name), {}).get("name", "..").split(".")[1]
        objekte.setdefault(sprecher, []).append(name)
    funde, zuletzt = [], None
    for i, zeile in enumerate(e.zeilen):
        wer = SPRECHER.search(zeile.text)
        if wer and wer.group(1) not in ("erzaehler", "held", "ambrose"):
            zuletzt = wer.group(1)
        if wer and wer.group(1) != "erzaehler":
            continue
        text = zeile.text.split(" #")[0].strip()
        satz = next((t for t in re.split(r"(?<=[.!?])\s+", text) if ABGANG.search(t)), None)
        if not satz:
            continue
        folgende = " ".join(z.text for z in e.zeilen[i : i + 2])
        gehen = _geholte(folgende)
        for sprecher in sorted(_gehende(satz, text, namen, zuletzt)):
            for name in objekte.get(sprecher, []):
                wenn = angaben.get((e.ort, name), {}).get("wenn")
                # Ein Umschlag genügt nur, wenn das Gespräch hier endet (danach geht sie über den
                # allgemeinen Auftritt hinaus); geht es weiter, stünde sie bis dahin da.
                if name in gehen or (wenn and gesetzt & wennvars(wenn) and _endet(e.zeilen, i)):
                    continue
                stelle = f"{e.dialog.partition('.')[0]}.{zeile.knoten}"
                funde.append(fund("abgang", name, stelle, e.karte, text))
    return funde


def begleiter_fort(e, lage, begleiter: set[str], ausgang, auftraege, fund) -> list:
    """Prüfung 9: Begleitung geht in einen Übergang und taucht nach dem Gespräch von selbst auf.

    Eingaben: der Einstieg, die Karte, die Kurznamen der Begleitung, die danach noch gilt, die Helfer
    ``_ausgangsart`` und ``_gehe_auftraege`` aus auftritt.py und die Klasse des Fundes.
    Beispiel: ``#gehe:juno>saloonTuer`` ohne späteres ``#gehe:juno>held`` → begleiter_poppt.
    Sonderfall: Reist das Gespräch danach, baut die neue Karte die Begleitung auf: kein Fund.
    """
    funde = []
    for zeile in e.zeilen:
        for wer, ziel in auftraege(zeile.text):
            if wer not in begleiter or ausgang(ziel, lage) != "hinein":
                continue
            danach = e.danach(zeile)
            zurueck = any(
                w == wer and ausgang(z, lage) != "hinein" for d in danach for w, z in auftraege(d.text)
            )
            if zurueck or any(REISE.search(d.text) for d in danach):
                continue
            stelle = f"{e.dialog.partition('.')[0]}.{zeile.knoten}"
            text = f"{zeile.text.split(' #')[0].strip()} → {ziel}"
            funde.append(fund("begleiter_poppt", wer, stelle, e.karte, text))
    return funde
