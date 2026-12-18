"""Riverton neu (Hörprobe Akt 2, 15.12.2026): Stadt, Nacht, Pavillon, Schuppen, Clubkampf.

Warum: Akt 2 soll sich deutlich von Akt 1 unterscheiden (Wunsch des Autors). Riverton ist Fluss und
Bahn; die Fassungen bekommen Klangfamilien, die Akt 1 nicht trägt (gedämpfte Trompete, Posaune,
E-Gitarre im Country-Anschlag, E-Bass, Saxophon, Zugriegelorgel, Akkordeon, Streicher im Tremolo,
Xylophon) und Rhythmen, die Akt 1 nicht hat:

- Riverton (Stadt): cis-Moll, Train-Beat 4/4, Moll mit VImaj7; gedämpfte Trompete über
  E-Gitarre, E-Bass und Trommel in Sechzehnteln, Violinen im Tremolo als Farbe.
- Nacht: b-Moll, langsamer 12/8-Blues; Saxophon über Orgel, laufendem Bass und Besen.
- Pavillon: Ges-Dur, Polka 2/4 mit Wechseldominante; Akkordeon, Posaunen im Nachschlag, Tuba,
  das Klopfen der Schachuhren als Holzblock, Xylophon als Farbe.
- Schuppen: Fis-Dur, ruhig 4/4, Line-Cliché; Gitarre allein (Banjo-Rolle und Melodie), E-Gitarre.
- Clubkampf: gis-Moll, Tango 2/4 mit Neapolitaner (bII); Akkordeon über Habanera-Bass und
  Holzblock, Saxophon antwortet, Violinen im Tremolo steigern.

- Wohnwagen (Slick): Des-Dur, ruhig 4/4, Line-Cliché wie im Schuppen; Saxophon über Orgel und
  Kontrabass. Vorher Mundharmonika allein und traurig; der Wohnwagen ist aber eine Karte, auf der man
  bleibt („Drinnen ist es eng und warm“), also warm (Stimmungsregel A0.13).

Pops' Erzählung (Kontrabass) bleibt in akt2_riverton.py: kurze Szenenmusik aus Ink.
"""

from pipeline.abenteuer.ton.satzplan import Stimme
from pipeline.abenteuer.ton.stuecke import akt2_teile as T
from pipeline.abenteuer.ton.stuecke.akt1_bau import satz, singt

AKT = 2
TRIOLE = 1 / 6


def _farbe(
    instrument: str, rolle: str, staerke: int, lautstaerke: float = 0.4, oktave: int = 0
) -> tuple[Stimme, ...]:
    """Zusatzspur aus einem Muster (keine eigene Linie): Tremolo-Fläche, Xylophon, Orgel."""
    return (Stimme(instrument, rolle, lautstaerke, 0.0, 0.3, oktave, staerke),)


RIVERTON = satz(
    ("riverton", "Riverton", "cis", 132, 4),
    T.RIVERTON_ZUG,
    T.FORM,
    (
        (
            Stimme("egitarre", "schlagen", 0.55, -0.3, 0.2, 0, 48),
            Stimme("ebass", "bass_zweier", 0.75, 0.0, 0.15, 1, 60),
            Stimme("schlagwerk", "zug", 0.45, 0.25, 0.15, staerke=60),
        ),
        singt("trompete_gedaempft", 64, T.MELODIE, "posaune"),
        _farbe("violinen_trem", "halten", 40, 0.35),
    ),
    "munter",
    "Fluss und Bahn: der Kopf auf gedämpfter Trompete über Train-Beat, E-Gitarre und E-Bass.",
    akt=AKT,
)

RIVERTON_NACHT = satz(
    ("riverton.nacht", "Riverton, Nacht", "b", 72, 4),
    T.RIVERTON_BLUES,
    ("a", "b"),
    (
        (
            Stimme("hammond", "halten", 0.4, -0.25, 0.3, 0, 40),
            Stimme("kontrabass_pizz", "bass_laufend", 0.75, 0.0, 0.2, 1, 56),
            Stimme("schlagwerk", "jazz", 0.35, 0.25, 0.2, staerke=46),
        ),
        singt("saxophon", 56, frozenset({"a"}), "posaune", hall=0.35),
        _farbe("egitarre", "tupfen", 38, 0.3),
    ),
    "vertraeumt",
    "Nacht am Fluss: langsamer Mollblues im 12/8, Saxophon über Orgel, laufendem Bass und Besen.",
    akt=AKT,
    swing=TRIOLE,
)

RIVERTON_PAVILLON = satz(
    ("riverton.pavillon", "Riverton, Pavillon", "Ges", 176, 2),
    T.RIVERTON_POLKA,
    ("a", "a3", "b", "a3"),
    (
        (
            Stimme("tuba", "bass_zweier", 0.7, 0.0, 0.15, 1, 58),
            Stimme("posaune", "nachschlag", 0.45, -0.25, 0.2, -1, 50),
            Stimme("schlagwerk", "polka", 0.35, 0.25, 0.15, staerke=52),
            Stimme("schlagwerk", "uhr", 0.5, -0.35, 0.15, staerke=86),
        ),
        singt("akkordeon", 62, frozenset({"a", "a3"}), "posaune", hall=0.25),
        _farbe("xylophon", "tupfen", 48, 0.35, 1),
    ),
    "heiter",
    "Blitz, Freude: der Kopf in Dur als Polka, Akkordeon, Posaunen im Nachschlag, Schachuhren.",
    akt=AKT,
)

RIVERTON_GITARRE = satz(
    ("riverton.gitarre", "Riverton, Schuppen", "Fis", 80, 4),
    T.RIVERTON_CLICHE,
    ("a", "b", "a3"),
    (
        # Rolle kräftiger, Melodie leiser angeschlagen: gezupfte Spitzen liegen sonst 4,8 LU über
        # dem Mittel (A0.6, Hörprobe Akt 2).
        (
            Stimme("gitarre", "rollen", 0.9, -0.2, 0.35, 0, 50),
            Stimme("kontrabass", "bass_grund", 0.65, 0.0, 0.35, 1, 42),
        ),
        singt("gitarre", 34, frozenset({"a", "a3"}), "gitarre", hall=0.45, anhebung=1.0),
        _farbe("egitarre", "halten", 38, 0.45),
    ),
    "ruhig",
    "Ruhig, Morgen: der Kopf auf der Gitarre über einem chromatisch fallenden Bass.",
    akt=AKT,
)

RIVERTON_CLUBKAMPF = satz(
    ("riverton.clubkampf", "Riverton, Clubkampf", "gis", 132, 2),
    T.KAMPF,
    T.FORM,
    (
        (
            Stimme("kontrabass_pizz", "habanera", 0.8, 0.0, 0.15, 1, 66),
            Stimme("klavier_trocken", "stoss", 0.45, -0.2, 0.15, 0, 56),
            Stimme("schlagwerk", "habanera_schlag", 0.5, 0.3, 0.15, staerke=70),
        ),
        singt("akkordeon", 66, T.MELODIE, "saxophon", hall=0.2),
        _farbe("violinen_trem", "halten", 50, 0.45),
    ),
    "spannend",
    "Kampfthema Akt 2: der Kopf von Riverton als Tango, Akkordeon, Habanera-Bass, Neapolitaner.",
    akt=AKT,
    zusatz="steigerung",
    pegel_db=-0.5,
)

RIVERTON_WOHNWAGEN = satz(
    ("riverton.wohnwagen", "Riverton, Wohnwagen", "Des", 70, 4),
    T.RIVERTON_CLICHE,
    ("a", "b", "a3"),
    (
        (
            Stimme("hammond", "halten", 0.4, -0.2, 0.35, 0, 38),
            Stimme("kontrabass_pizz", "bass_wechsel", 0.7, 0.0, 0.25, 1, 52),
        ),
        singt("saxophon", 52, frozenset({"a", "a3"}), "posaune", hall=0.4),
        _farbe("kneipenklavier", "tupfen", 34, 0.3),
    ),
    "geborgen",
    "Eng und warm: der Kopf auf dem Saxophon über Orgel und Kontrabass, fallender Bass.",
    akt=AKT,
)

STUECKE = (
    RIVERTON,
    RIVERTON_NACHT,
    RIVERTON_PAVILLON,
    RIVERTON_GITARRE,
    RIVERTON_CLUBKAMPF,
    RIVERTON_WOHNWAGEN,
)
