"""Ironwood neu (Hörprobe Akt 2, 15.12.2026): Stadt, Nacht, Kantine, Feier, Clubkampf.

Warum: Akt 2 soll sich deutlich von Akt 1 unterscheiden (Wunsch des Autors). Ironwood ist Eisen und
Werkstatt: Blech, Tuba, Schmiedehammer, Akkordeon, Streicher im Tremolo; dazu Rhythmen, die Akt 1
nicht hat:

- Ironwood (Stadt): es-Moll, Marsch 2/4 mit Trugschluss; Trompete über Tuba, Posaunen im
  Nachschlag, Marschtrommel und Hammer, Celli im Tremolo als Farbe.
- Nacht: d-Moll äolisch (v statt V, kein Leitton), ruhig 4/4; Posaune über Bratschen und Celli im
  Tremolo, Röhrenglocken fern wie der Hammer.
- Kantine: F-Dur, Musette 3/4 mit verminderten Durchgängen; Akkordeon über Gitarre und
  Kontrabass, das Kneipenklavier als Farbe.
- Feier: H-Dur, Big-Band-Swing (I – vi – ii – V, Brücke über III7 – VI7 – II7 – V7); Trompete,
  Saxophon antwortet, Posaunenstöße, laufender Bass, Kneipenklavier, Klatschen.
- Clubkampf: a-Moll, das Kampfthema von Akt 2 als Galopp 2/4 (einen Halbton über Riverton);
  Trompete über Tuba, Posaunen im Nachschlag, Hammer; Celli im Tremolo steigern.

Der Schmiedehammer kommt aus akt2_ironwood.py (tiefer Flügel und Röhrenglocke).
"""

from pipeline.abenteuer.ton.satzplan import Stimme, Teil
from pipeline.abenteuer.ton.stuecke import akt2_teile as T
from pipeline.abenteuer.ton.stuecke.akt1_bau import satz, singt
from pipeline.abenteuer.ton.stuecke.akt2_ironwood import HAMMER, hammerstimmen

AKT = 2
TRIOLE = 1 / 6
# Ein Hammerschlag auf der Eins jedes 2/4-Takts.
HAMMER_2 = ">1:0.25 r:1.75"


def mit_hammer(teile: dict[str, Teil]) -> dict[str, Teil]:
    """Dieselben Teile (2/4) mit einem Hammerschlag je Takt als eigener Linie."""
    return {
        name: Teil(
            t.akkorde, t.melodie, {**t.linien, HAMMER: " | ".join([HAMMER_2] * len(t.akkorde.split("|")))}
        )
        for name, t in teile.items()
    }


def _farbe(
    instrument: str, rolle: str, staerke: int, lautstaerke: float = 0.4, oktave: int = 0
) -> tuple[Stimme, ...]:
    """Zusatzspur aus einem Muster (keine eigene Linie)."""
    return (Stimme(instrument, rolle, lautstaerke, 0.0, 0.3, oktave, staerke),)


IRONWOOD = satz(
    ("ironwood", "Ironwood", "es", 108, 2),
    mit_hammer(T.IRONWOOD_MARSCH),
    T.FORM,
    (
        (
            Stimme("tuba", "bass_zweier", 0.75, 0.0, 0.2, 1, 60),
            Stimme("posaune", "nachschlag", 0.45, -0.25, 0.25, -1, 50),
            Stimme("schlagwerk", "marsch", 0.35, 0.25, 0.15, staerke=50),
            *hammerstimmen(0.6, 0.3),
        ),
        singt("trompete", 64, T.MELODIE, "posaune", hall=0.3),
        _farbe("celli_trem", "halten", 44, 0.35),
    ),
    "entschlossen",
    "Eisen, Werkstatt: der Kopf als Mollmarsch, Trompete über Tuba, Posaunen, Trommel und Hammer.",
    akt=AKT,
)

IRONWOOD_NACHT = satz(
    ("ironwood.nacht", "Ironwood, Nacht", "d", 60, 4),
    T.IRONWOOD_AEOLISCH,
    T.FORM,
    (
        (
            Stimme("bratschen_trem", "halten", 0.4, -0.2, 0.4, 0, 36),
            Stimme("celli_trem", "bass_grund", 0.55, 0.1, 0.4, 0, 40),
        ),
        singt("posaune", 54, T.MELODIE, "tuba", hall=0.45, anhebung=1.3),
        _farbe("roehrenglocken", "stoss", 34, 0.25, 1),
    ),
    "geheimnisvoll",
    "Nacht: der Kopf auf der Posaune, äolisch ohne Leitton, Streicher im Tremolo, Glocken fern.",
    akt=AKT,
)

IRONWOOD_KANTINE = satz(
    ("ironwood.kantine", "Ironwood, Kantine", "F", 132, 3),
    T.IRONWOOD_MUSETTE,
    T.FORM,
    (
        (
            Stimme("gitarre", "walzer", 0.5, -0.25, 0.25, 0, 44),
            Stimme("kontrabass_pizz", "bass_wechsel", 0.7, 0.0, 0.2, 1, 56),
        ),
        singt("akkordeon", 58, T.MELODIE, "posaune", hall=0.3),
        _farbe("kneipenklavier", "tupfen", 38, 0.3),
    ),
    "geborgen",
    "Drinnen warm: der Kopf als Musette, Akkordeon über Gitarre und Bass, verminderte Durchgänge.",
    akt=AKT,
)

IRONWOOD_FEIER = satz(
    ("ironwood.feier", "Ironwood, Feier", "H", 152, 4),
    T.IRONWOOD_SWING,
    ("a", "b", "a3"),
    (
        (
            Stimme("kontrabass_pizz", "bass_laufend", 0.8, 0.0, 0.15, 1, 62),
            Stimme("kneipenklavier", "tupfen", 0.4, -0.25, 0.2, 0, 44),
            Stimme("schlagwerk", "jazz", 0.4, 0.25, 0.15, staerke=54),
            Stimme("schlagwerk", "klatschen", 0.35, -0.3, 0.2, staerke=52),
        ),
        singt("trompete", 66, frozenset({"a", "a3"}), "saxophon", hall=0.25),
        _farbe("posaune", "stoss", 50, 0.4, -1),
    ),
    "heiter",
    "Ausgelassen: der Kopf als Big-Band-Swing, Trompete, Saxophon antwortet, Posaunenstöße.",
    akt=AKT,
    swing=TRIOLE,
)

IRONWOOD_CLUBKAMPF = satz(
    ("ironwood.clubkampf", "Ironwood, Clubkampf", "a", 152, 2),
    mit_hammer(T.KAMPF),
    T.FORM,
    (
        (
            Stimme("tuba", "bass_vierer", 0.75, 0.0, 0.15, 1, 64),
            Stimme("posaune", "nachschlag", 0.5, -0.25, 0.2, -1, 54),
            Stimme("schlagwerk", "polka", 0.4, 0.25, 0.15, staerke=56),
            *hammerstimmen(0.7, 0.25),
        ),
        singt("trompete", 68, T.MELODIE, "posaune", hall=0.2),
        _farbe("celli_trem", "halten", 52, 0.45),
    ),
    "spannend",
    "Steigerung des Kampfthemas: der Tango von Riverton als Galopp in a-Moll, Blech und Hammer.",
    akt=AKT,
    zusatz="steigerung",
)

STUECKE = (IRONWOOD, IRONWOOD_NACHT, IRONWOOD_KANTINE, IRONWOOD_FEIER, IRONWOOD_CLUBKAMPF)
