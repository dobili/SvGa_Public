"""Cedar Creek: das einprägsame Ortsthema in d-Moll und seine Fassungen (Klangplan A0; Akt 1).

Warum: Cedar Creek ist still und forschend, und einprägsam geht auch ruhig (Probestück vom
22.11.2026, vom Autor freigegeben):

- Kopf (2 Takte): D F E G | A A F. Die Umkehrung von Ambroses Kopf (1 – 3 – 2 – 4 – 5, Leitmotiv
  A1), dann die Quinte zweimal als Kennzeichen (Tonwiederholung), fallend auf F.
- Form A A' B A' offen wie Maple Falls; im B-Teil schweigt die rechte Hand, die linke antwortet tief.
- Klavier allein, die Turmuhr als Puls, kein Schlagwerk sonst (Ortsblatt „Nicht hier“).
- Drei Spuren je Fassung: grund (linke Hand, Turmuhr), melodie, zusatz (Cello als Farbe).
- Der Clubkampf ist die Steigerung des Kampfthemas von Akt 1 (maple.py) in d-Moll: Klavier und
  Kontrabass treiben, die Turmuhr tickt, kein Schlagzeug; Zusatzspur sind die Streicher.
- Am Steg (Kapitel 16) klingen Ambroses Kopf und das Thema von Cedar Creek zum ersten Mal zusammen.

Teilnamen ``vor``, ``a``, ``atem``, ``a2``, ``b`` und ``FORM`` bleiben für spätere Akte
(akt2_wege) erhalten.
"""

from pipeline.abenteuer.ton.satzplan import Teil

TONART = "d"
MELODIE_OKTAVE = 1

KOPF = "1:1 3:1 2:1 4:1 | 5:1 5:1 3:2"
A = Teil("i | i | iv | V", f"{KOPF} | 1:1 3:1 2:1 4:1 | 6:1 5:1 2:2")
A2 = Teil("i | i | iv V | i", f"{KOPF} | 4:1 3:1 2:1 #7,:1 | 1:4")
A_OFFEN = Teil("i | i | iv | V V7", f"{KOPF} | 4:1 3:1 2:1 #7,:1 | 2:2 #7,:1 2:1")
# B: Die linke Hand antwortet tief (als Melodie des Teils), endet auf der Dominante.
B = Teil(
    "VI | III | iv | V | VI | III | iv | V",
    "3:2 2:2 | 1:2 7,:2 | 1:2 3:2 | 2:4 | 6,:2 1:2 | 3:2 1:2 | 2:3 3:1 | #7,:4",
)
VOR = Teil("i | i")
ATEM = Teil("i | VI")
# Hell (Wunsch des Autors, 7.12.2026: das Thema läuft auf neun Karten und war auf Dauer zu
# melancholisch): dieselbe Melodie dorisch. Die Unterdominante wird Dur (G statt g), die Sexte vor
# der Dominante steigt (H statt B, kein Seufzer mehr über A). Der Kopf bleibt unverändert.
A_HELL = Teil("i | i | IV | V", f"{KOPF} | 1:1 3:1 2:1 4:1 | #6:1 5:1 2:2")
A2_HELL = Teil("i | i | IV V | i", A2.melodie)
A_OFFEN_HELL = Teil("i | i | IV | V V7", A_OFFEN.melodie)
B_HELL = Teil("VI | III | IV | V | VI | III | IV | V", B.melodie)
# Farbe (Cello, Zusatzspur): lange Töne unter A, im B-Teil eine eigene Linie.
FARBE = {
    "a": "5,:4 | 3,:4 | 4,:4 | 5,:4",
    "a2": "5,:4 | 3,:4 | 4,:2 5,:2 | 1:4",
    "b": "1:4 | 5,:4 | 6,:4 | 5,:4 | 3,:4 | 5,:4 | 6,:4 | 5,:4",
    "a3": "5,:4 | 3,:4 | 4,:4 | 5,:2 #7,,:2",
}


def _mit(teil: Teil, **linien: str) -> Teil:
    """Ein Teil mit weiteren eigenen Linien."""
    return Teil(teil.akkorde, teil.melodie, {**teil.linien, **linien})


# Alle Fassungen auf Karten (Ort, Nacht, Bibliothek, Archiv, Wege) spielen die helle Form; der
# Steg und die Köpfe des Finales (akt4_koepfe) behalten das Moll von A, A2, B.
TEILE = {
    "vor": VOR,
    "a": _mit(A_HELL, farbe=FARBE["a"]),
    "atem": ATEM,
    "a2": _mit(A2_HELL, farbe=FARBE["a2"]),
    "b": _mit(B_HELL, farbe=FARBE["b"]),
    "a3": _mit(A_OFFEN_HELL, farbe=FARBE["a3"]),
}
# Form des Ortsthemas und die alte Form für spätere Akte.
ORTSFORM = ("a", "a2", "b", "a3")
FORM = ("vor", "a", "atem", "a2", "b")
MELODIE_TEILE = frozenset({"a", "a2", "a3"})
# Ambroses Kopf in d-Moll (A – F – Gis – E) als Gegenstimme am Steg, vier Takte zu A.
AMBROSE_STEG = "5:2 3:2 | #4:2 2:2 | 5:2 3:2 | #4:3 2:1"


def nur(*teile: str) -> frozenset[str]:
    """Kurzform für die Teile, in denen eine Stimme spielt."""
    return frozenset(teile)


# Die Fassungen von Akt 1 stehen seit dem 14.12.2026 in akt1_cedar.py (eigene Tonart, Takt,
# Harmonie und Besetzung je Fassung); die Teile hier spielen spätere Akte weiter.
STUECKE = ()
