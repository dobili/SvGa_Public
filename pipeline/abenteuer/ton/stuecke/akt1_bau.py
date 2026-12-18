"""Bausteine der neuen Stücke von Akt 1 (akt1_maple.py, akt1_cedar.py, akt1_wege.py).

Warum: Jede Fassung soll eine eigene Besetzung haben (Auftrag des Autors, 14.12.2026), aber alle
folgen derselben Ordnung in drei Spuren (Klangplan A0.1): grund (Begleitung, Bass, Schlagwerk),
melodie (Kopf in A, Gegenstimme tief im B-Teil), zusatz (Farbe, Steigerung oder Ambroses Kopf).
Abhängigkeiten: satzplan.py, maple.py (mit_spuren, GEGEN_ANHEBUNG).
"""

from pipeline.abenteuer.ton.satzplan import Satz, Stimme, Teil
from pipeline.abenteuer.ton.stuecke.maple import GEGEN_ANHEBUNG, mit_spuren

Stimmen = tuple[Stimme, ...]
# Die Gegenstimme im B-Teil eine Oktave unter der Melodie.
GEGEN = "b"


def satz(
    kopf: tuple[str, str, str, float, int],
    teile: dict[str, Teil],
    form: tuple[str, ...],
    spuren: tuple[Stimmen, Stimmen, Stimmen],
    stimmung: str,
    text: str,
    **extra: object,
) -> Satz:
    """Ein Stück aus Kopf (Kennung, Titel, Tonart, Tempo, Taktart), Teilen, Form und drei Spuren.

    ``extra`` reicht weitere Felder durch (zusatz, pegel_db, swing). Beispiel: Maple Falls im 6/8.
    """
    kennung, titel, tonart, tempo, taktart = kopf
    stimmen, gruppen = mit_spuren(*spuren)
    zusatz = str(extra.pop("zusatz", "farbe"))
    return Satz(
        kennung,
        titel,
        tonart,
        tempo,
        taktart,
        teile,
        form,
        stimmen,
        spuren=gruppen,
        zusatz=zusatz,
        stimmung=stimmung,
        beschreibung=text,
        **extra,  # type: ignore[arg-type]
    )


def singt(
    instrument: str,
    staerke: int,
    teile: frozenset[str],
    gegen: str = "",
    oktave: int = 1,
    hall: float = 0.3,
    anhebung: float = GEGEN_ANHEBUNG,
) -> Stimmen:
    """Melodie in ``teile``; mit ``gegen`` antwortet dieses Instrument tief im B-Teil.

    ``anhebung`` hebt die Antwort an, damit B höchstens 3 LU unter A liegt (A0.6); je Besetzung
    verschieden (eine tiefe Klarinette trägt weniger als ein Cello).
    """
    melodie = Stimme(instrument, "melodie", 0.8, 0.15, hall, oktave, staerke, teile)
    if not gegen:
        return (melodie,)
    antwort = Stimme(gegen, "melodie", 0.7 * anhebung, 0.1, hall, oktave - 1, staerke - 2, frozenset({GEGEN}))
    return (melodie, antwort)


def farbe(instrument: str, staerke: int, lautstaerke: float = 0.55, oktave: int = 1) -> Stimmen:
    """Die Farbstimme (Linie „farbe“ der Teile) als Zusatzspur, Mono."""
    return (Stimme(instrument, "noten", lautstaerke, 0.0, 0.3, oktave, staerke, kennung="farbe"),)


def mit_linie(teil: Teil, **linien: str) -> Teil:
    """Ein Teil mit weiteren eigenen Linien (etwa Ambroses Kopf am Steg)."""
    return Teil(teil.akkorde, teil.melodie, {**teil.linien, **linien})
