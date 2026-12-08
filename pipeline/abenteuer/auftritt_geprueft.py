"""Geprüfte Funde der Auftrittsprüfung (pipeline/abenteuer/auftritt.py).

Schlüssel: „Prüfung:Figur:Datei.Knoten@Karte“ (bei wartet_ohne_gehe: Kennung der Figur statt Stelle).
GEPRUEFT: Die Stelle passt, mit Grund. Bericht: docs/spiel/auftraege/auftritt_26-11.md.
"""

GEPRUEFT: dict[str, str] = {
    "abgang:okoro:desert-springs-antiquariat.okoro_kiste@desertSprings.antiquariat": (
        "Mr. Okoro holt die Kiste aus dem Keller und kommt in derselben Zeile wieder; er bleibt "
        "danach am Schalter (Spieltest Akt 3: der Held ging vorher nicht in den Keller)"
    ),
    "beamt:victor:silicon-bay-aussen.ankunft_zu_fuss@siliconBay.aussen": (
        "{rivale} spricht von hinten („Die stören die Sensoren.“), erst danach dreht sich der Held um "
        "(„Dich umdrehen“); {rivale} stand außer Bild hinter ihnen an der Glasbrücke (Spieltest Akt 3, 082)"
    ),
    "beamt:victor:ironwood-aussen.kauf@ironwood.aussen": (
        "Zeitsprung: „Es dauert neun Tage.“ Die Zeile davor stellt auch den Helden um (#stelle:held), "
        "die Szene beginnt neu vor der Kantine; ein Schnitt, kein Wegspringen vor den Augen des Spielers"
    ),
    "beamt:grahamHale:ironwood-aussen.kauf@ironwood.aussen": (
        "Zeitsprung: „Es dauert neun Tage.“ Die Zeile davor stellt auch den Helden um (#stelle:held), "
        "die Szene beginnt neu vor der Kantine; ein Schnitt, kein Wegspringen vor den Augen des Spielers"
    ),
    "spricht_vor_auftritt:mama:ironwood-kantine.mama_nach_partie@ironwood.kantine": (
        "Mama hat gerade gespielt und steht da (mamaInKantine; die Partie mit ihr kommt vor dem Kauf, "
        "der Clubkampf erzählt sie in der ersten Reihe); die Prüfung probiert kaufGesehen wahr und "
        "mamaSpielt falsch, das kommt hier nicht vor"
    ),
    "spricht_vor_auftritt:junoClub:maple-falls-aussen.juno_trifft@mapleFalls.clubraum": (
        "Kein Gespräch im Clubraum: Der Dialog der Schultür (maple-falls-aussen.schultuer) gilt für "
        "den Übergang „schule“ auf der Außenkarte; die Einstiege aus anwesenheit.py zählen ihn auch "
        "für den gleichnamigen Übergang im Clubraum"
    ),
    "wartet_ohne_gehe:gideon:erinnerungSiedlung.gideon@erinnerungSiedlung.huette": (
        "Wird geholt: erinnerung-siedlung.kerze, Zeile „In der Tür steht ein großer Mann …“ mit "
        "#gehe:gideon>6,8 (Durchsicht 6.12.2026: Gideon in der Tür). Die Einstiege aus anwesenheit.py "
        "kennen Orte der Art „erinnerung“ nicht, deshalb sieht die Prüfung das #gehe nicht"
    ),
}
