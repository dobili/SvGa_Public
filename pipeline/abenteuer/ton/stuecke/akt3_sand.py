"""Desert Springs und der Wüstenzug neu (Akt 3 mit eigenem Klang, 15.12.2026; Klangplan A0.16).

Warum: Akt 3 soll sich deutlich von Akt 2 und Akt 1 unterscheiden (Wunsch des Autors). Desert Springs
ist Western: Lope (Hufschlag), Westernkadenz I – bVI – bVII mit Blue Note, Slide-E-Gitarre; innen
Boom-Chick mit Terzverwandtschaft, nachts ein Cowboy-Walzer.

- Desert Springs: G-Dur, Lope 4/4; E-Gitarre über Gitarre, Bass und Hufschlag, Bratschen
  antworten, das Windspiel als Farbe.
- Nacht: e-Moll, Cowboy-Walzer 3/4; Bratschen über Gitarre und Bass, Cello antwortet.
- Innen: B-Dur, Boom-Chick 4/4; Fagott über Bass und Gitarre im Nachschlag, Kneipenklavier.
- Clubkampf: e-Moll, das Kampfthema von Akt 3 mit der reinen 4 im 5/4; E-Gitarre über E-Bass und
  Schlagzeug, Cello antwortet, Violinen im Tremolo steigern.
- Wüstenzug (weg.wueste): f-Moll, Lope; der Kopf von Maple Falls auf der E-Gitarre, Hitzeflimmern.

Mira und das Motel bleiben in akt3_desert.py (Szenenmusik der Figuren).
"""

from pipeline.abenteuer.ton.satzplan import Stimme, Teil
from pipeline.abenteuer.ton.stuecke import akt3_teile as T
from pipeline.abenteuer.ton.stuecke.akt1_bau import satz, singt
from pipeline.abenteuer.ton.stuecke.akt3_desert import WIND, WIND_STIMME

AKT = 3


def _farbe(
    instrument: str, rolle: str, staerke: int, lautstaerke: float = 0.4, oktave: int = 0
) -> tuple[Stimme, ...]:
    """Zusatzspur aus einem Muster (keine eigene Linie)."""
    return (Stimme(instrument, rolle, lautstaerke, 0.0, 0.35, oktave, staerke),)


def _lope(staerke: int) -> tuple[Stimme, ...]:
    """Grund des Lope: gezupfte Gitarre, Bass im Zweier, Hufschlag."""
    return (
        Stimme("gitarre", "zupfen", 0.6, -0.25, 0.3, 0, staerke),
        Stimme("kontrabass_pizz", "bass_zweier", 0.7, 0.0, 0.2, 1, staerke + 12),
        Stimme("schlagwerk", "lope", 0.4, 0.3, 0.2, staerke=staerke + 12),
    )


_MIT_WIND = {name: Teil(t.akkorde, t.melodie, {"wind": WIND[name]}) for name, t in T.LOPE.items()}

DESERT_SPRINGS = satz(
    ("desertSprings", "Desert Springs", "G", 96, 4),
    _MIT_WIND,
    T.FORM,
    (_lope(42), singt("egitarre", 58, T.MELODIE, "bratschen", hall=0.45), WIND_STIMME),
    "heiter",
    "Western, weit: der Kopf auf der E-Gitarre im Lope, Westernkadenz, das Windspiel.",
    akt=AKT,
)

DESERT_SPRINGS_NACHT = satz(
    ("desertSprings.nacht", "Desert Springs, Nacht", "e", 92, 3),
    T.WALZER,
    T.FORM,
    (
        (
            Stimme("gitarre", "walzer", 0.5, -0.25, 0.4, 0, 40),
            Stimme("kontrabass_pizz", "bass_wechsel", 0.65, 0.0, 0.3, 1, 50),
        ),
        singt("bratschen", 54, T.MELODIE, "cello", oktave=0, hall=0.5),
        _farbe("egitarre", "halten", 32, 0.3),
    ),
    "ruhig",
    "Nacht in der Wüste: der Kopf als Cowboy-Walzer in Moll, Bratschen, Gitarre und Bass.",
    akt=AKT,
)

DESERT_SPRINGS_INNEN = satz(
    ("desertSprings.innen", "Desert Springs, innen", "B", 100, 4),
    T.BOOM_CHICK,
    T.FORM,
    (
        (
            Stimme("kontrabass_pizz", "bass_zweier", 0.7, 0.0, 0.2, 1, 56),
            Stimme("gitarre", "nachschlag", 0.45, -0.25, 0.25, 0, 44),
        ),
        singt("fagott", 58, T.MELODIE, "posaune", oktave=0, hall=0.3),
        _farbe("kneipenklavier", "tupfen", 36, 0.3),
    ),
    "geborgen",
    "Drinnen: der Kopf auf dem Fagott als Boom-Chick, Bass und Gitarre, Terzverwandtschaft.",
    akt=AKT,
)

DESERT_SPRINGS_CLUBKAMPF = satz(
    ("desertSprings.clubkampf", "Desert Springs, Clubkampf", "e", 152, 5),
    T.rein(T.KAMPF),
    T.FORM,
    (
        (
            Stimme("egitarre", "fuenfer", 0.45, -0.25, 0.2, 0, 50),
            Stimme("ebass", "bass_fuenfer", 0.75, 0.0, 0.15, 1, 62),
            Stimme("schlagwerk", "schlagzeug", 0.4, 0.25, 0.15, staerke=56),
        ),
        singt("egitarre", 66, T.MELODIE, "cello", hall=0.2),
        _farbe("violinen_trem", "halten", 50, 0.45),
    ),
    "spannend",
    "Steigerung des Kampfthemas: der Kopf von Silicon Bay mit der reinen 4, E-Gitarre im 5/4.",
    akt=AKT,
    zusatz="steigerung",
)

WEG_WUESTE = satz(
    ("weg.wueste", "Wüstenzug", "f", 84, 4),
    T.WUESTE,
    T.FORM,
    (
        _lope(38),
        singt("egitarre", 54, T.MELODIE, "cello", hall=0.55),
        _farbe("violinen_trem", "halten", 32, 0.3),
    ),
    "geheimnisvoll",
    "Weit, leer: der Kopf von Maple Falls in Moll auf der E-Gitarre, Lope, Hitzeflimmern.",
    akt=AKT,
)

STUECKE = (DESERT_SPRINGS, DESERT_SPRINGS_NACHT, DESERT_SPRINGS_INNEN, DESERT_SPRINGS_CLUBKAMPF, WEG_WUESTE)
