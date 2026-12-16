"""Abstand zwischen Nachbarakten: Tonart, Takt und Hauptinstrument der Ortsmusik (Klangplan A0.15).

Warum (Wunsch des Autors, 15.12.2026): Akt 2 soll sich deutlich von Akt 1 unterscheiden, damit die
Musik über das ganze Spiel abwechslungsreich bleibt. Diese Datei fasst den Abstand messbar: je
Ortsstück (Schleife mit Spuren) Tonart, Takt (2/4, 3/4, 4/4, 6/8, 12/8) und das Instrument, das die
Melodie trägt; dazu die Überschneidungen zweier Akte. Der Dauertest
``pipeline/tests/test_abenteuer_aktabstand.py`` prüft die Regeln, die Hörseite zeigt die Tabelle.

Regeln (Klangplan A0.15), für Nachbarakte (1/2, 2/3, 3/4):
1. Kein Hauptinstrument des neuen Akts trägt im Akt davor eine Melodie (Hauptfarben getrennt).
2. Kein Stück hat Tonart und Takt eines Stücks im Akt davor.
3. Höchstens die Hälfte der Tonarten kommt im Akt davor vor.
4. Höchstens ein Viertel der Stücke steht im 3/4 oder 6/8 (die Takte von Akt 1).
Locker für Akt 1 gegen Akt 3 und 4 (``befunde_locker``): Regel 2 und höchstens die Hälfte der
Hauptinstrumente aus Akt 1, damit kein späterer Akt eine Kopie von Akt 1 wird.
"""

from dataclasses import dataclass

from pipeline.abenteuer.ton.satzplan import MELODIE, Satz
from pipeline.abenteuer.ton.stuecke import alle

# Ein Dreiertakt ab diesem Tempo ist ein 6/8 in Achteln notiert (akt1_teile.py, 14.12.2026).
ACHTEL_AB = 140
# Triolischer Swing (eine Sechstel Verschiebung) unter diesem Tempo klingt als 12/8.
ZWOELF_ACHTEL_UNTER = 100
TRIOLE = 1 / 6
# Ein Siebenertakt ist ein 7/8 in Achteln notiert (akt4_teile.py, 15.12.2026).
SIEBEN_ACHTEL = 7
# Gewollte Rückblicke: Stücke, die bewusst wie ein früherer Akt klingen (Regel 2 gilt nicht).
RUECKBLICKE = {"mapleFalls.herbst": "Epilog in Maple Falls, klingt wie am ersten Tag (Akt 1)"}
GENAUIGKEIT = 1e-6
DREIERTAKTE = frozenset({"3/4", "6/8"})
HOECHSTENS_GLEICHE_TONARTEN = 1 / 2
HOECHSTENS_DREIER = 1 / 4
HOECHSTENS_GLEICHE_FARBEN = 1 / 2


@dataclass(frozen=True)
class Steckbrief:
    """Was den Klang eines Ortsstücks bestimmt. Beispiel: Riverton → („cis“, „4/4“, „trompete_gedaempft“)."""

    kennung: str
    tonart: str
    takt: str
    hauptinstrument: str


def takt(satz: Satz) -> str:
    """Der Takt, wie man ihn hört. Beispiel: Maple Falls (3, Tempo 180) ist „6/8“, Riverton-Nacht „12/8“."""
    if satz.taktart == 3 and satz.tempo >= ACHTEL_AB:
        return "6/8"
    if satz.taktart == SIEBEN_ACHTEL:
        return "7/8"
    if satz.taktart == 4 and abs(satz.swing - TRIOLE) < GENAUIGKEIT and satz.tempo < ZWOELF_ACHTEL_UNTER:
        return "12/8"
    return f"{satz.taktart}/4"


def hauptinstrument(satz: Satz) -> str:
    """Das Instrument der ersten Melodiestimme in der Spur „melodie“ (sonst der ersten überhaupt)."""
    indizes = satz.spuren.get(MELODIE, tuple(range(len(satz.stimmen))))
    melodien = [satz.stimmen[i] for i in indizes if satz.stimmen[i].rolle == MELODIE]
    return melodien[0].instrument if melodien else ""


def steckbriefe(akt: int) -> list[Steckbrief]:
    """Die Ortsstücke eines Akts (Schleifen mit Spuren)."""
    return [
        Steckbrief(s.kennung, s.tonart, takt(s), hauptinstrument(s))
        for s in alle()
        if s.akt == akt and s.schleife and s.spuren
    ]


def befunde(vorher: int, nachher: int) -> list[str]:
    """Verstöße gegen die Regeln 1 bis 4 für Nachbarakte (leer, wenn sie sich genug unterscheiden)."""
    alt, neu = steckbriefe(vorher), steckbriefe(nachher)
    if not alt or not neu:
        return []
    farben = {s.hauptinstrument for s in alt}
    ergebnis = [
        f"{s.kennung}: Hauptinstrument {s.hauptinstrument} trägt schon in Akt {vorher}"
        for s in neu
        if s.hauptinstrument in farben
    ]
    ergebnis += _gleiche_paare(alt, neu, vorher)
    tonarten = {s.tonart for s in alt}
    gleiche = sum(s.tonart in tonarten for s in neu)
    if gleiche > HOECHSTENS_GLEICHE_TONARTEN * len(neu):
        ergebnis.append(f"{gleiche} von {len(neu)} Tonarten kommen schon in Akt {vorher} vor")
    dreier = sum(s.takt in DREIERTAKTE for s in neu)
    if dreier > HOECHSTENS_DREIER * len(neu):
        ergebnis.append(f"{dreier} von {len(neu)} Stücken im 3/4 oder 6/8")
    return ergebnis


def befunde_locker(vorher: int, nachher: int) -> list[str]:
    """Regeln für entfernte Akte (Akt 1 gegen Akt 3 und 4, A0.15): kein Paar aus Tonart und Takt
    gemeinsam, höchstens die Hälfte der Stücke mit einem Hauptinstrument des früheren Akts.

    Warum locker: Es gibt nur 24 Tonarten; Akt 1 belegt schon 18, deshalb zählt hier nur das Paar.
    """
    alt, neu = steckbriefe(vorher), steckbriefe(nachher)
    if not alt or not neu:
        return []
    ergebnis = _gleiche_paare(alt, neu, vorher)
    farben = {s.hauptinstrument for s in alt}
    gleiche = sum(s.hauptinstrument in farben for s in neu)
    if gleiche > HOECHSTENS_GLEICHE_FARBEN * len(neu):
        ergebnis.append(f"{gleiche} von {len(neu)} Hauptinstrumenten tragen schon in Akt {vorher}")
    return ergebnis


def _gleiche_paare(alt: list[Steckbrief], neu: list[Steckbrief], vorher: int) -> list[str]:
    """Stücke mit Tonart und Takt eines Stücks aus ``alt`` (Regel 2)."""
    paare = {(s.tonart, s.takt) for s in alt}
    return [
        f"{s.kennung}: {s.tonart} im {s.takt} wie in Akt {vorher}"
        for s in neu
        if (s.tonart, s.takt) in paare and s.kennung not in RUECKBLICKE
    ]


def tabelle(vorher: int, nachher: int) -> list[tuple[str, str, str, str, str]]:
    """Je Stück von ``nachher``: Kennung, Tonart, Takt, Hauptinstrument, Gemeinsames mit ``vorher``."""
    alt = steckbriefe(vorher)
    zeilen = []
    for s in steckbriefe(nachher):
        gleich = [
            name
            for name, treffer in (
                ("Tonart", any(a.tonart == s.tonart for a in alt)),
                ("Takt", any(a.takt == s.takt for a in alt)),
                ("Instrument", any(a.hauptinstrument == s.hauptinstrument for a in alt)),
            )
            if treffer
        ]
        zeilen.append((s.kennung, s.tonart, s.takt, s.hauptinstrument, ", ".join(gleich) or "nichts"))
    return zeilen
