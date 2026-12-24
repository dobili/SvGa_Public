"""Anwesenheit in Aufzählungen: Wen eine Erzählzeile als da nennt, der steht auf der Karte.

Warum: Befund von S2 im Spieltest (8.12.2026 abends, Riverton-Pavillon): „Trotzdem sind alle gekommen …
Pops, Mr. Harlan, Mrs. Albescu, Mr. Quinn“, aber keiner von ihnen steht auf der Karte. anwesenheit.py
prüft Namen nur am Zeilenanfang (Prüfung „genannt“) oder mit einem Handlungsverb (anwesenheit_handlung.py,
Prüfung „handelt“); Aufzählungen und Namen am Satzende fallen dort durch.

Vorgehen: Jede Erzählzeile, die vom Einstieg eines Dialogs aus erreichbar ist (wie anwesenheit.py, ohne
Erinnerungen, Szenenbilder und Abseits-Knoten), deren Satz Anwesenheit behauptet („sind gekommen“,
„stehen“, „sitzen“, „sehen zu“, „warten“, „klatschen“, „ist da“ …; ANWESEND), wird nach allen bekannten
Namen durchsucht (welt.namen, auch in Aufzählungen). Ein Name, dessen Figur auf keiner Fassung der Karte
steht und kein Begleiter des Orts ist, ist ein Fund **aufzaehlung**. Verneinte Sätze, wörtliche Rede und
Sätze über andere Orte oder Zeiten zählen nicht (OHNE). Regel: MENSCHLICHES_AUGE G1, X1.

Jeder Fund ist behoben oder steht mit Grund in ``GEPRUEFT``. Der Dauertest
(pipeline/tests/test_abenteuer_aufzaehlung.py) hält die offenen Funde unter einer Obergrenze, die nur sinkt.

Aufruf: ``python -m pipeline.abenteuer.aufzaehlung [--bericht DATEI]``.
Abhängigkeiten: anwesenheit.py (Welt, Einstiege), figurenort.py, inkfluss.py, szenenbild.py, ortstreue_ink.py.
"""

import re
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.anwesenheit import BEGLEITUNG, OHNE_PLATZ, SPRECHER_ALS_FIGUR, lade_welt
from pipeline.abenteuer.figurenort import DATEN, _fluss
from pipeline.abenteuer.inkfluss import erreichbar
from pipeline.abenteuer.ortstreue_ink import ist_abseits
from pipeline.abenteuer.szenenbild import unter_szenenbild

# Sätze, die sagen, dass jemand jetzt hier ist.
ANWESEND = re.compile(
    r"\b(?:sind (?:alle )?(?:gekommen|da|hier)|ist (?:auch )?(?:da|hier|gekommen)|stehen|steht|sitzen|sitzt|"
    r"sehen zu|sieht zu|schauen zu|warten|wartet|klatschen|klatscht|kommen|kommt|lehnen|lehnt|winken|winkt|"
    r"unter Schirmen|in (?:drei|zwei|vier) Reihen|drängen sich|hocken|hockt)\b"
)
# Sätze über andere Orte, Zeiten oder Verneinung: kein Fund.
OHNE = re.compile(
    r"\b(?:nicht|kein(?:e[nrms]?)?|niemand|früher|damals|gestern|morgen|nächste[nrs]?|wenn|würde|wäre|"
    r"im Fernsehen|am Telefon|auf dem Foto|zu Hause|in Ironwood|in Riverton|in Maple Falls|erzählt|sagt)\b"
)

GEPRUEFT: dict[str, str] = {
    "aufzaehlung:juno:maple-falls-wohnzimmer.nicht_ironwood@mapleFalls.wohnzimmer": (
        "Der Satz verweist auf sie; sie steht draußen vor dem Haus (fest_auf, 22.12.2026)"
    ),
    "aufzaehlung:juno:maple-falls-wohnzimmer.aufbruch_morgen@mapleFalls.wohnzimmer": (
        "Sie wartet laut Text am Park, an der Landstraße (junoLandstrasse), nicht hier"
    ),
    # Befund-Abbau 12.12.2026 (Auftrag „alles Offene beheben“): „Notzelt“ ist der Ort, nicht der Junge
    # aus dem Notzelt (Figurname „Junge aus dem Notzelt“).
    "aufzaehlung:notzeltjunge:port-delacroix-turnhalle.vorwurf_stufen@portDelacroix.aussen": (
        "„vom Notzelt herüber“: Ort, aus dem Mama kommt"
    ),
    "aufzaehlung:notzeltjunge:port-delacroix-turnhalle.odile_nach_simultan@portDelacroix.musikhaus": (
        "„ein Mann aus dem Notzelt“: Ort; der Knoten spielt in der Turnhalle, das Musikhaus erreicht ihn nur "
        "über Odiles Dialog, die dort erst nach dem Simultan steht"
    ),
    "aufzaehlung:notzeltjunge:port-delacroix-turnhalle.simultan_aufbau@portDelacroix.musikhaus": (
        "Simultan in der Turnhalle, wo der Junge steht (Szene port-delacroix-turnhalle); das Musikhaus "
        "erreicht den Knoten nur über Odiles Dialog, die dort erst nach dem Simultan steht"
    ),
    "aufzaehlung:benji:weg-ironwood-silicon.testteam_bruecke_offen@wegIronwoodSilicon.glasbruecke": (
        "Solange die Truppe sperrt, gilt das `wenn` am Übergang weiterGlasbruecke nicht; der Dialog läuft "
        "vor dem Wechsel auf der Raststätte, wo Benji steht (orte.json `nachher`)"
    ),
    "aufzaehlung:tobias:weg-delacroix-desert.ereignis_seilschaft@wegDelacroixDesert.felsbogen": (
        "„Wren“ ist das Kletterkind am Felsbogen, nicht Tobias Wren aus der Capital Arena"
    ),
    # Hauptweg (11.12.2026): Nachrichten auf dem Telefon nennen die Absenderin, sie ist nicht da.
    "aufzaehlung:mae:crossroads-raststaette.nova_bitte@crossroads.raststaette": (
        "Nachricht von Mae aufs Telefon"
    ),
    "aufzaehlung:mutter:silicon-bay-aussen.hotel_morgen@siliconBay.aussen": "Nachricht von Mama aufs Telefon",
    "aufzaehlung:notzeltjunge:silicon-bay-aussen.hotel_morgen@siliconBay.aussen": (
        "„im Notzelt“ in Mamas Nachricht ist der Ort in Port Delacroix, keine Figur"
    ),
    # Spieltest-Helfer 8.12.2026 abends, jede Zeile gelesen: der Name steht im Satz, die Figur ist nicht da.
    "aufzaehlung:ray:crossroads-raststaette.varianten_tisch@crossroads.raststaette": (
        "„von Ray“: Herkunft des Bretts"
    ),
    "aufzaehlung:theron:crossroads-raststaette.varianten_tisch@crossroads.raststaette": (
        "„von Theron im Bayou“: Herkunft der Variante, beschrieben ist das Brett (24.12.2026)"
    ),
    "aufzaehlung:greta:crossroads-raststaette.varianten_tisch@crossroads.raststaette": (
        "„von Greta an der Hütte“: Herkunft der Variante, beschrieben ist das Brett (24.12.2026)"
    ),
    "aufzaehlung:pruitt:herausforderer-9.nora_gaestebuch_ende@ghostTown.hotel": (
        "Pruitt kommt erst zum Stein nach"
    ),
    "aufzaehlung:mutter:maple-falls-dachboden.erste_nacht@mapleFalls.zimmer": "„Mama hatte recht“: Gedanke",
    "aufzaehlung:mutter:maple-falls-dachboden.erste_nacht@mapleFalls.dachboden": (
        "„Mama hatte recht“: Gedanke"
    ),
    "aufzaehlung:hector:maple-falls-wohnzimmer.post_brief_hector@mapleFalls.wohnzimmer": (
        "Hectors Tischset in der Post"
    ),
    "aufzaehlung:tamsin:riverton-aussen.eli@riverton.aussen": "„kleiner als Tamsin“: Vergleich",
    "aufzaehlung:bigJoe:weg-ironwood-silicon.kowalczyk@wegIronwoodSilicon.raststaette": (
        "„wie Big Joe“: Vergleich"
    ),
}


@dataclass
class Fund:
    """Ein Fund: Name, Fundstelle (Datei.Knoten), Zeile, Karte, Text."""

    wer: str
    stelle: str
    zeile: int
    karte: str
    text: str

    @property
    def schluessel(self) -> str:
        """Kennung für GEPRUEFT: „aufzaehlung:Wer:Datei.Knoten@Karte“."""
        return f"aufzaehlung:{self.wer}:{self.stelle}@{self.karte}"


def _saetze(text: str) -> list[str]:
    return [s for s in re.split(r"(?<=[.!?])\s+", text) if s]


def _ohne_rede(satz: str) -> str:
    """Der Satz ohne wörtliche Rede („…“): Wer dort genannt wird, ist nicht gemeint."""
    return re.sub(r"„[^“]*“", " ", satz)


def namen_im_satz(namen: dict[str, set[str]], satz: str, pruefe_verb: bool = True) -> list[str]:
    """Bekannte Namen in einem Satz, der Anwesenheit behauptet (lange Namen zuerst, ohne Doppel).

    Beispiel: „Pops, Mr. Harlan, Mrs. Albescu, Mr. Quinn sehen zu.“ → ["Mrs. Albescu", "Mr. Harlan", …].
    """
    rein = _ohne_rede(satz)
    if (pruefe_verb and not ANWESEND.search(rein)) or OHNE.search(rein):
        return []
    gefunden: list[str] = []
    for name in sorted(namen, key=len, reverse=True):
        if re.search(rf"(?<![\wÄÖÜäöü]){re.escape(name)}(?![\wäöüß])", rein) and not any(
            name in g for g in gefunden
        ):
            gefunden.append(name)
    return gefunden


def funde(daten: Path = DATEN) -> list[Fund]:
    """Alle Funde, je Schlüssel einmal."""
    welt = lade_welt(daten)
    einmal: dict[str, Fund] = {}
    for dialog, karte, ort in sorted(set(welt.einstiege)):
        datei, _, knoten = dialog.partition(".")
        fluss = _fluss(daten, datei)
        start = fluss.namen.get((knoten,)) if fluss else None
        if start is None or ort in welt.erinnerungsorte:
            continue
        mit = {n for n, orte in BEGLEITUNG.items() if ort in orte} | welt.begleitung.get(ort, set())
        hier = welt.anwesend.get(karte, set()) | mit
        for index in sorted(erreichbar(fluss, start)):
            zeile = fluss.zeilen[index]
            text, _, marken = zeile.text.partition(" #")
            text = text.strip()
            if (
                "sprecher:erzaehler" not in marken
                or not text
                or text[:1] in "~*+-={/"
                or "#erinnerung" in marken
            ):
                continue
            if unter_szenenbild(daten / "dialoge" / "de" / f"{datei}.ink", zeile.nummer) or ist_abseits(
                zeile.knoten
            ):
                continue
            # Behauptet ein Satz der Zeile Anwesenheit, zählen die Namen aller Sätze der Zeile
            # („Trotzdem sind alle gekommen. … Pops, Mr. Harlan, Mrs. Albescu …“).
            saetze = _saetze(text)
            if not any(ANWESEND.search(_ohne_rede(s)) for s in saetze):
                continue
            for satz in saetze:
                for name in namen_im_satz(welt.namen, satz, pruefe_verb=False):
                    figuren = {SPRECHER_ALS_FIGUR.get(f, f) for f in welt.namen[name]}
                    if figuren & (hier | OHNE_PLATZ):
                        continue
                    fund = Fund(
                        sorted(welt.namen[name])[0], f"{datei}.{zeile.knoten}", zeile.nummer, karte, text
                    )
                    einmal.setdefault(fund.schluessel, fund)
    return sorted(einmal.values(), key=lambda f: (f.stelle, f.zeile, f.wer))


def offene(alle: list[Fund]) -> list[Fund]:
    """Funde ohne Grund in GEPRUEFT."""
    return [f for f in alle if f.schluessel not in GEPRUEFT]


def zeile_fuer(fund: Fund) -> str:
    """Eine Zeile der Liste."""
    datei = fund.stelle.split(".")[0]
    return f"{datei}.ink:{fund.zeile} {fund.wer} nicht auf {fund.karte}: „{fund.text[:100]}“"


def main(argumente: list[str] | None = None) -> int:
    """Druckt die offenen Funde und schreibt mit ``--bericht`` eine Liste."""
    argumente = sys.argv[1:] if argumente is None else argumente
    alle = funde()
    for fund in offene(alle):
        print(zeile_fuer(fund))
    if "--bericht" in argumente:
        ziel = Path(argumente[argumente.index("--bericht") + 1])
        ziel.parent.mkdir(parents=True, exist_ok=True)
        kopf = f"# Anwesenheit in Aufzählungen\n\n{len(alle)} Funde, {len(offene(alle))} offen.\n\n"
        ziel.write_text(kopf + "\n".join("- " + zeile_fuer(f) for f in offene(alle)) + "\n", encoding="utf-8")
    print(f"{len(alle)} Funde, {len(offene(alle))} offen")
    return 1 if offene(alle) else 0


if __name__ == "__main__":
    sys.exit(main())
