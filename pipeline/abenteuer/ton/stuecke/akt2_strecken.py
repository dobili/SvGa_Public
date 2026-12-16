"""Wege von Akt 2 neu (Hörprobe Akt 2, 15.12.2026): Zedernwald und Bahndamm, Kanalweg und Lockport.

Warum: Die Wege von Akt 2 spielten die Themen von Cedar Creek und Maple Falls fast wie in Akt 1
(Klavier, Gitarre, Mundharmonika, G-Dur und d-Moll). Jetzt bleiben nur die Köpfe; Tonart, Rhythmus
und Besetzung sind die von Akt 2 (Wunsch des Autors):

- Zedernwald und Bahndamm (weg.zedernwald): E-Dur, Habanera-Gang 2/4, Medianten statt Dominante;
  Marimba (Holz zu den Zedern) über E-Gitarre (Banjo-Rolle) und Habanera-Bass, Bratschen im Tremolo.
- Kanalweg, Brücke und Lockport (weg.fahrrad): B-Dur, Ragtime 2/4 über VI7 – II7 – V7;
  Xylophon über Kneipenklavier, Posaune antwortet, die Fahrradklingel je Phrase.
"""

from pipeline.abenteuer.ton.satzplan import Stimme
from pipeline.abenteuer.ton.stuecke import akt2_teile as T
from pipeline.abenteuer.ton.stuecke.akt1_bau import satz, singt

AKT = 2

WEG_ZEDERNWALD = satz(
    ("weg.zedernwald", "Zedernwald", "E", 96, 2),
    T.CEDAR_HABANERA,
    T.FORM,
    (
        (
            Stimme("egitarre", "rollen", 0.45, -0.25, 0.25, 0, 40),
            Stimme("kontrabass_pizz", "habanera", 0.7, 0.0, 0.2, 1, 56),
        ),
        singt("marimba", 60, T.MELODIE, "posaune", hall=0.35, anhebung=1.2),
        (Stimme("bratschen_trem", "halten", 0.35, 0.0, 0.35, 0, 36),),
    ),
    "neugierig",
    "Aufbruch: der Kopf von Cedar Creek als Habanera-Gang, Marimba über E-Gitarre und Bass.",
    akt=AKT,
)

WEG_FAHRRAD = satz(
    ("weg.fahrrad", "Kanalweg mit dem Fahrrad", "B", 112, 2),
    T.MAPLE_RAGTIME,
    T.FORM,
    (
        (Stimme("kneipenklavier", "stride", 0.6, -0.2, 0.2, 0, 50),),
        singt("xylophon", 62, T.MELODIE, "posaune", hall=0.25, anhebung=1.2),
        # Die Fahrradklingel am Ende jeder Phrase (Glockenspiel) als Farbe.
        (Stimme("glockenspiel", "noten", 0.45, 0.0, 0.3, 0, 62, kennung="klingel"),),
    ),
    "munter",
    "Leicht, Bewegung: der Kopf von Maple Falls als Ragtime, Xylophon, Kneipenklavier, Klingel.",
    akt=AKT,
)

STUECKE = (WEG_ZEDERNWALD, WEG_FAHRRAD)
