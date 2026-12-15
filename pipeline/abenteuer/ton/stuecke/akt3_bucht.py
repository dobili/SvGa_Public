"""Silicon Bay und der Bus neu (Akt 3 mit eigenem Klang, 15.12.2026; Klangplan A0.16).

Warum: Akt 3 soll sich deutlich von Akt 2 (und Akt 1) unterscheiden (Wunsch des Autors). Silicon
Bay ist schön und ohne Atem; die Stadt geht im 5/4 (3 + 2, gleichmäßig, nie ganz rund), über
lydischen add9- und sus2-Klängen, die ♯4 liegt oben als Fläche. Melodie im FM-Piano des Konzerns.

- Silicon Bay: A lydisch, 5/4; FM-Piano über Orgelfläche, trockenem Flügel im 5/4 und Bass,
  Vibraphon antwortet, Glasharfe als Farbe.
- Nacht: Es lydisch, 5/4 langsam; Pfeifenorgel leise über Orgelfläche und Bass, Cello antwortet.
- Akademie: D lydisch, 5/4; Vibraphon über trockenem Flügel, Bass und Schellen (das Glockenspiel
  schwankte zu stark, A0.6).
- Clubkampf: c-Moll mit der ♯4 (Ungarisch-Moll), 5/4 schnell; trockener Flügel über FM-Piano im
  5/4, Bass und Schlagzeug, Celli antworten, Violinen im Tremolo steigern.
- Bus nach Silicon Bay: fis-Moll, Bossa nova mit Tritonus-Substitution; gezupfte Violinen über
  Gitarre, Bossa-Bass und Clave, die Orgel des Konzerns als Farbe.
"""

from pipeline.abenteuer.ton.satzplan import Stimme
from pipeline.abenteuer.ton.stuecke import akt3_teile as T
from pipeline.abenteuer.ton.stuecke.akt1_bau import satz, singt

AKT = 3


def _farbe(
    instrument: str, rolle: str, staerke: int, lautstaerke: float = 0.4, oktave: int = 0
) -> tuple[Stimme, ...]:
    """Zusatzspur aus einem Muster (keine eigene Linie)."""
    return (Stimme(instrument, rolle, lautstaerke, 0.0, 0.35, oktave, staerke),)


def _grund_fuenf(comp: str, staerke: int, rhythmus: str = "jazz") -> tuple[Stimme, ...]:
    """Grund im 5/4: Begleitung (``comp``) im Fünfer, Bass im Fünfer, leises Schlagwerk."""
    return (
        Stimme(comp, "fuenfer", 0.45, -0.25, 0.3, 0, staerke),
        Stimme("kontrabass_pizz", "bass_fuenfer", 0.75, 0.0, 0.2, 1, staerke + 12),
        Stimme("schlagwerk", rhythmus, 0.3, 0.25, 0.2, staerke=staerke + 4),
    )


# Die liegende ♯4 oben auf der Orgel (Linie „oben“ der Teile).
FLAECHE = (Stimme("hammond", "noten", 0.3, 0.15, 0.4, 0, 34, kennung="oben"),)

SILICON_BAY = satz(
    ("siliconBay", "Silicon Bay", "A", 108, 5),
    T.SILICON,
    T.FORM,
    (
        (*_grund_fuenf("klavier_trocken", 44), *FLAECHE),
        singt("digitalpiano", 58, T.MELODIE, "vibraphon", hall=0.35),
        _farbe("glasharfe", "halten", 34, 0.3),
    ),
    "neugierig",
    "Schön, ohne Atem: der Kopf im FM-Piano, 5/4 über lydischen Klängen, die ♯4 liegt oben.",
    akt=AKT,
)

SILICON_BAY_NACHT = satz(
    ("siliconBay.nacht", "Silicon Bay, Nacht", "Es", 72, 5),
    T.SILICON,
    T.FORM,
    (
        (
            Stimme("hammond", "halten", 0.35, -0.2, 0.45, 0, 34),
            Stimme("kontrabass_pizz", "bass_fuenfer", 0.65, 0.0, 0.3, 1, 48),
            *FLAECHE,
        ),
        singt("orgel", 52, T.MELODIE, "cello", hall=0.5, anhebung=1.2),
        _farbe("glasharfe", "halten", 30, 0.3),
    ),
    "vertraeumt",
    "Nacht: der Kopf leise auf der Pfeifenorgel, 5/4 langsam, Orgelfläche und Bass.",
    akt=AKT,
)

SILICON_BAY_AKADEMIE = satz(
    ("siliconBay.akademie", "Silicon Bay, Akademie", "D", 96, 5),
    T.SILICON,
    T.FORM,
    (
        (*_grund_fuenf("klavier_trocken", 42, "schellen"), *FLAECHE),
        singt("vibraphon", 54, T.MELODIE, "vibraphon", hall=0.35, anhebung=1.3),
        _farbe("hammond", "halten", 32, 0.3),
    ),
    "neugierig",
    "Lernen, hell: der Kopf auf dem Vibraphon, 5/4 über trockenem Flügel, Bass und Schellen.",
    akt=AKT,
)

SILICON_BAY_CLUBKAMPF = satz(
    ("siliconBay.clubkampf", "Silicon Bay, Clubkampf", "c", 144, 5),
    T.KAMPF,
    T.FORM,
    (
        _grund_fuenf("digitalpiano", 52, "schlagzeug"),
        singt("klavier_trocken", 66, T.MELODIE, "cello", hall=0.2),
        _farbe("violinen_trem", "halten", 50, 0.45),
    ),
    "spannend",
    "Kampfthema Akt 3: der Kopf von Silicon Bay in Achteln, Ungarisch-Moll im 5/4.",
    akt=AKT,
    zusatz="steigerung",
)

WEG_BUS = satz(
    ("weg.bus", "Busfahrt nach Silicon Bay", "fis", 126, 4),
    T.BOSSA,
    T.FORM,
    (
        (
            Stimme("gitarre", "tupfen", 0.6, -0.25, 0.25, 0, 46),
            Stimme("kontrabass_pizz", "bossa", 0.7, 0.0, 0.2, 1, 56),
            Stimme("schlagwerk", "bossa_schlag", 0.4, 0.25, 0.2, staerke=56),
        ),
        singt("violinen_pizz", 60, T.MELODIE, "klarinette", hall=0.3),
        _farbe("hammond", "halten", 34, 0.3),
    ),
    "vertraeumt",
    "Unterwegs: der Kopf von Maple Falls als Bossa nova in Moll, gezupfte Violinen, Gitarre, Clave.",
    akt=AKT,
)

STUECKE = (SILICON_BAY, SILICON_BAY_NACHT, SILICON_BAY_AKADEMIE, SILICON_BAY_CLUBKAMPF, WEG_BUS)
