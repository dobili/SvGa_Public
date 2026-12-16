"""Cedar Creek in Akt 1, neu verteilt (Auftrag des Autors, 14.12.2026, Weg 1).

Warum: Die Fassungen von Cedar Creek waren alle d-Moll, 4/4, Klavier mit Cello. Jetzt bleibt der
Kopf 1 – 3 – 2 – 4 | 5 – 5 – 3 erkennbar, aber jede Fassung bekommt eigene Tonart (dorisch: die
IV in Moll als Dur, hell statt melancholisch), Takt und Besetzung (Teile in akt1_teile.py).
Stimmung (stimmung.py): still und freundlich, feierlich, geheimnisvoll, nie bedrückend.

- Cedar Creek (Ort): d dorisch, 3/4, i – IV-Pendel; Klavier singt über Walzerbegleitung und Turmuhr,
  Bratschen antworten, Fagott als Farbe.
- Nacht: fis dorisch, 6/8; Glasharfe über gebrochenem Klavier, Cello antwortet, Flöte als Farbe.
- Bibliothek: a dorisch als Menuett (3/4); Geige über Cembalo, Cello antwortet, leise.
- Archiv: g dorisch, 4/4 über Orgelpunkt; Klarinette über Orgel, Vibraphon als Farbe.
- Clubkampf: e-Moll, 4/4 heroisch über i – VI – VII; Violinen über Klavier und Bass, die Turmuhr
  tickt, Steigerung die Trompete.
- Steg: f dorisch, 3/4; Klavier, Ambroses Kopf im alten Klavier dazu (zum ersten Mal zusammen).
"""

from pipeline.abenteuer.ton.satzplan import Stimme
from pipeline.abenteuer.ton.stuecke import akt1_teile as T
from pipeline.abenteuer.ton.stuecke.akt1_bau import farbe, mit_linie, satz, singt

ACHTEL_JE_PUNKTIERTE = 3

CEDAR_CREEK = satz(
    ("cedarCreek", "Cedar Creek", "d", 84, 3),
    T.CEDAR_34,
    ("a", "a2", "b"),
    (
        (
            Stimme("klavier", "walzer", 0.55, -0.1, 0.35, -1, 38),
            Stimme("schlagwerk", "uhr", 0.3, -0.35, 0.3, staerke=46),
        ),
        singt("klavier", 54, T.CEDAR_34_MELODIE, "bratschen", hall=0.35),
        farbe("fagott", 40, 0.5, 0),
    ),
    "ruhig",
    "Still und freundlich, dorisch: Klavier im Dreiertakt, die Turmuhr als Puls, Bratschen antworten.",
)

CEDAR_CREEK_NACHT = satz(
    ("cedarCreek.nacht", "Cedar Creek, Nacht", "fis", 50 * ACHTEL_JE_PUNKTIERTE, 3),
    T.CEDAR_68,
    ("a", "b"),
    (
        (Stimme("klavier", "harfe", 0.45, -0.15, 0.5, -1, 32),),
        singt("glasharfe", 46, T.CEDAR_68_MELODIE, "cello", hall=0.5),
        farbe("floete", 34, 0.4),
    ),
    "vertraeumt",
    "Nacht im 6/8, dorisch: Glasharfe über gebrochenem Klavier, das Cello antwortet.",
)

CEDAR_CREEK_BIBLIOTHEK = satz(
    ("cedarCreek.bibliothek", "Cedar Creek, Bibliothek", "a", 92, 3),
    T.CEDAR_34,
    ("a", "a2", "b"),
    (
        (Stimme("cembalo", "walzer", 0.5, -0.15, 0.45, -1, 36),),
        singt("geige", 50, T.CEDAR_34_MELODIE, "cello", hall=0.5, anhebung=1.3),
        farbe("floete", 34, 0.4),
    ),
    "feierlich",
    "Gedämpft, feierlich, ein Menuett: Geige über Cembalo, das Cello antwortet.",
    pegel_db=-4.0,
)

CEDAR_CREEK_ARCHIV = satz(
    ("cedarCreek.archiv", "Cedar Creek, Archiv", "g", 60, 4),
    T.CEDAR_PENDEL,
    ("a", "a2"),
    (
        (
            Stimme("orgel", "halten", 0.4, -0.1, 0.45, 0, 34),
            Stimme("cello", "bass_grund", 0.55, 0.0, 0.4, 1, 42),
        ),
        singt("klarinette", 48, frozenset({"a", "a2"})),
        farbe("vibraphon", 36, 0.45),
    ),
    "geheimnisvoll",
    "Ein Lichtkegel im Archiv: Klarinette über liegender Orgel, dorisch pendelnd.",
)

CEDAR_CREEK_CLUBKAMPF = satz(
    ("cedarCreek.clubkampf", "Cedar Creek, Clubkampf", "e", 138, 4),
    T.KAMPF_44,
    ("a", "a2", "b"),
    (
        (
            Stimme("kontrabass_pizz", "bass_laufend", 0.85, 0.0, 0.1, 1, 72),
            Stimme("klavier", "stoss", 0.6, -0.2, 0.15, staerke=60),
            Stimme("schlagwerk", "uhr", 0.5, 0.35, 0.2, staerke=62),
        ),
        singt("violinen", 70, T.KAMPF_44_MELODIE, "cello"),
        (Stimme("trompete", "melodie", 0.5, 0.0, 0.2, 1, 62),),
    ),
    "spannend",
    "Steigerung des Kampfthemas, heroisch über i – VI – VII: Violinen über Klavier und Bass, die Uhr tickt.",
    zusatz="steigerung",
)

_STEG = {**T.CEDAR_34, "a2": mit_linie(T.CEDAR_34["a2"], ambrose=T.AMBROSE_STEG_34)}
CEDAR_CREEK_STEG = satz(
    ("cedarCreek.steg", "Abend am Steg", "f", 66, 3),
    _STEG,
    ("a", "a2", "b"),
    (
        (Stimme("klavier", "wiegen", 0.55, -0.1, 0.35, -1, 34),),
        singt("klavier", 45, T.CEDAR_34_MELODIE, "cello", hall=0.45, anhebung=1.2),
        (Stimme("klavier_alt", "noten", 0.3, -0.3, 0.45, 1, 42, frozenset({"a2"}), "ambrose"),),
    ),
    "entschlossen",
    "Leise, entschlossen: das Thema von Cedar Creek und Ambroses Kopf zum ersten Mal zusammen.",
    zusatz="farbe",
)

STUECKE = (
    CEDAR_CREEK,
    CEDAR_CREEK_NACHT,
    CEDAR_CREEK_BIBLIOTHEK,
    CEDAR_CREEK_ARCHIV,
    CEDAR_CREEK_CLUBKAMPF,
    CEDAR_CREEK_STEG,
)
