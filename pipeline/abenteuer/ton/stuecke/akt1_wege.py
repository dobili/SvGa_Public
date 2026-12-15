"""Wege und Hof in Akt 1, neu verteilt (Auftrag des Autors, 14.12.2026, Weg 1).

Warum: Landstraße, Kürbishof und Flussweg waren dieselbe G-Dur-Fassung von Maple Falls mit
Gitarre, der Zedernpfad die von Cedar Creek. Jetzt hat jeder Weg eigene Tonart, Takt, Harmonie und
Besetzung (Teile in akt1_teile.py); die Köpfe bleiben erkennbar.

- Landstraße: D-Dur, Reel im 4/4 (I – vi, Schluss über IV – bVII); Fiedel über Gitarre und
  Schellen, Cello antwortet, Mundharmonika als Farbe. Die einzige Gitarre in Akt 1.
- Kürbishof (ein Ort, man bleibt länger): E-Dur, Jig im 6/8 über Bordun; Strumstick über Fagott
  und Kontrabass, Klarinette antwortet.
- Flussweg: Des-Dur, 3/4 fließend, plagaler Schluss; Cello singt über Harfe, Flöte als Farbe.
- Zedernpfad: h-Moll, 4/4 über III und VI; Klavier über Bratschen und Harfe, Cello als Farbe.
"""

from pipeline.abenteuer.ton.satzplan import Stimme
from pipeline.abenteuer.ton.stuecke import akt1_teile as T
from pipeline.abenteuer.ton.stuecke.akt1_bau import farbe, satz, singt

ACHTEL_JE_PUNKTIERTE = 3

WEG = satz(
    ("weg", "Landstraße", "D", 116, 4),
    T.MAPLE_REEL,
    ("a1", "a1", "b"),
    (
        (
            Stimme("gitarre", "travis", 0.75, -0.3, 0.2, 0, 48),
            Stimme("kontrabass_pizz", "bass_zweier", 0.7, 0.0, 0.15, 1, 56),
            Stimme("schlagwerk", "schellen", 0.25, 0.35, 0.2, staerke=42),
        ),
        singt("geige", 60, frozenset({"a1"}), "cello"),
        farbe("mundharmonika", 50, 0.5),
    ),
    "munter",
    "Frei, unterwegs: ein Reel in D, die Fiedel über Gitarre und Schellen, das Cello antwortet.",
)

WEG_KUERBISHOF = satz(
    ("weg.kuerbishof", "Kürbishof", "E", 64 * ACHTEL_JE_PUNKTIERTE, 3),
    T.MAPLE_BORDUN,
    # Ohne a2: dessen langer Schlusston verklingt auf dem gezupften Strumstick (Lautheit A0.6).
    ("a1", "b"),
    (
        (
            Stimme("fagott", "halten", 0.75, 0.0, 0.3, 0, 46),
            Stimme("kontrabass_pizz", "bass_zweier", 0.55, 0.0, 0.2, 1, 48),
        ),
        singt("strumstick", 50, frozenset({"a1"}), "klarinette", oktave=0, hall=0.5, anhebung=2.4),
        farbe("bratschen", 44, 0.65, 0),
    ),
    "heiter",
    "Ländlich, ein Jig über liegendem Grundton: Strumstick über Fagott-Bordun und Kontrabass.",
)

WEG_FLUSS = satz(
    ("weg.fluss", "Flussweg", "Des", 84, 3),
    T.MAPLE_FLUSS,
    ("a1", "b"),
    (
        (Stimme("harfe", "harfe", 0.5, -0.25, 0.35, staerke=40),),
        singt("cello", 54, frozenset({"a1"}), "klarinette", oktave=0, hall=0.35),
        farbe("floete", 40, 0.45),
    ),
    "ruhig",
    "Schattig, fließend im Dreiertakt: das Cello singt über der Harfe, die Flöte als Farbe.",
)

WEG_ZEDERN = satz(
    ("weg.zedern", "Zedernpfad", "h", 80, 4),
    T.CEDAR_WEG,
    ("a", "a2"),
    (
        (
            Stimme("bratschen", "halten", 0.6, -0.2, 0.35, 0, 40),
            Stimme("harfe", "harfe", 0.4, 0.25, 0.35, -1, 34),
        ),
        singt("klavier", 44, frozenset({"a", "a2"}), oktave=0, hall=0.4),
        farbe("cello", 34, 0.35, 0),
    ),
    "geheimnisvoll",
    "Still, man kommt woanders an: das Thema von Cedar Creek auf dem Klavier über Bratschen und Harfe, in h.",
)

STUECKE = (WEG, WEG_KUERBISHOF, WEG_FLUSS, WEG_ZEDERN)
