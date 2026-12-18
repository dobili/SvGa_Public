"""Summit City und das Turnier neu (Akt 4 mit eigenem Klang, 15.12.2026; Klangplan A0.16).

Warum: Akt 4 soll sich deutlich von Akt 3 (5/4, Bossa, Second Line, Western) unterscheiden (Wunsch
des Autors). Summit City ist klar, kalt und karg; ihr Leitmotiv ist der Quintenturm. Die Stadt spielt
Minimal Music: ein Klavierostinato in Achteln über Akkorden, die in Quinten steigen
(I – V – ii – vi); oben liegt ein Flageolett der Violinen. Der Kampf ist Motorik (gerader Puls,
große Trommel auf jedem Schlag), äolisch mit der III.

- Summit City: H-Dur, Ostinato 4/4; Klavier über Klavierostinato und Kontrabass, Cello antwortet,
  Violinen hoch als Farbe.
- Nacht: Fis-Dur, Ostinato langsam; Harfe über dem Ostinato der Harfe und liegendem Bass.
- Lernen: Des-Dur, Ostinato; Marimba über Klavierostinato und Bass.
- Clubkampf: cis-Moll, Motorik 4/4; Xylophon über E-Bass, Ostinato und Motorik-Schlagzeug, Posaune
  antwortet, Violinen im Tremolo steigern.
- Turnier (arena.vorrunde): es-Moll, dasselbe Kampfthema einen Ganzton höher, Trompete.
"""

from pipeline.abenteuer.ton.satzplan import Stimme
from pipeline.abenteuer.ton.stuecke import akt4_teile as T
from pipeline.abenteuer.ton.stuecke.akt1_bau import satz, singt

AKT = 4
# Das Flageolett zwei Oktaven über der Lage der Stufen (Violinen, Zusatzspur).
FLAGEOLETT = 2


def _farbe(
    instrument: str, rolle: str, staerke: int, lautstaerke: float = 0.35, oktave: int = 0
) -> tuple[Stimme, ...]:
    """Zusatzspur aus einem Muster (keine eigene Linie)."""
    return (Stimme(instrument, rolle, lautstaerke, 0.0, 0.4, oktave, staerke),)


def _ostinato(instrument: str, staerke: int, bass: str = "kontrabass_pizz") -> tuple[Stimme, ...]:
    """Grund der Stadt: Ostinato in Achteln und ein liegender oder gezupfter Bass."""
    return (
        Stimme(instrument, "ostinato", 0.5, -0.25, 0.35, 0, staerke),
        Stimme(
            bass, "bass_grund" if bass == "kontrabass" else "bass_wechsel", 0.65, 0.0, 0.3, 1, staerke + 8
        ),
    )


SUMMIT_CITY = satz(
    ("summitCity", "Summit City", "H", 84, 4),
    T.SUMMIT,
    T.FORM,
    (
        _ostinato("klavier", 40),
        singt("klavier", 54, T.MELODIE, "cello", hall=0.4),
        _farbe("violinen", "halten", 30, 0.3, FLAGEOLETT),
    ),
    "ruhig",
    "Klar und kalt: der Quintenturm auf dem Klavier, Minimal-Ostinato, Akkorde steigen in Quinten.",
    akt=AKT,
)

SUMMIT_CITY_NACHT = satz(
    ("summitCity.nacht", "Summit City, Nacht", "Fis", 66, 4),
    T.SUMMIT,
    T.FORM,
    (
        _ostinato("harfe", 36, "kontrabass"),
        singt("harfe", 54, T.MELODIE, "cello", hall=0.5, anhebung=1.2),
        _farbe("violinen", "halten", 28, 0.25, FLAGEOLETT),
    ),
    "vertraeumt",
    "Nacht: der Quintenturm auf der Harfe, das Ostinato langsam, ein liegender Bass.",
    akt=AKT,
)

SUMMIT_CITY_LERNEN = satz(
    ("summitCity.lernen", "Summit City, Lernen", "Des", 76, 4),
    T.SUMMIT,
    T.FORM,
    (
        _ostinato("klavier", 38),
        singt("marimba", 58, T.MELODIE, "cello", hall=0.35),
        _farbe("glasharfe", "halten", 28, 0.25),
    ),
    "neugierig",
    "Lernen: der Quintenturm auf der Marimba, das Klavierostinato darunter, Glasharfe als Farbe.",
    akt=AKT,
)


def _motorik(staerke: int) -> tuple[Stimme, ...]:
    """Grund des Kampfs: E-Bass in Vierteln, Ostinato, Motorik-Schlagzeug."""
    return (
        Stimme("ebass", "bass_vierer", 0.75, 0.0, 0.15, 1, staerke + 10),
        Stimme("klavier_trocken", "ostinato", 0.4, -0.25, 0.2, 0, staerke),
        Stimme("schlagwerk", "motorik", 0.4, 0.25, 0.15, staerke=staerke + 4),
    )


SUMMIT_CITY_CLUBKAMPF = satz(
    ("summitCity.clubkampf", "Summit City, Clubkampf", "cis", 126, 4),
    T.KAMPF,
    T.FORM,
    (
        _motorik(50),
        singt("xylophon", 64, T.MELODIE, "posaune", hall=0.2, anhebung=1.2),
        _farbe("violinen_trem", "halten", 50, 0.45),
    ),
    "spannend",
    "Kampfthema Akt 4: der Kopf von Summit City in Achteln, Motorik, äolisch mit der III.",
    akt=AKT,
    zusatz="steigerung",
)

ARENA_VORRUNDE = satz(
    ("arena.vorrunde", "Arena, Vorrunde", "es", 136, 4),
    T.KAMPF,
    T.FORM,
    (
        _motorik(54),
        singt("trompete", 66, T.MELODIE, "posaune", hall=0.25),
        _farbe("violinen_trem", "halten", 52, 0.45),
    ),
    "spannend",
    "Fortschritt: das Kampfthema von Akt 4 einen Ganzton höher, Trompete über Motorik.",
    akt=AKT,
    zusatz="steigerung",
)

STUECKE = (SUMMIT_CITY, SUMMIT_CITY_NACHT, SUMMIT_CITY_LERNEN, SUMMIT_CITY_CLUBKAMPF, ARENA_VORRUNDE)
