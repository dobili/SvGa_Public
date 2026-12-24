"""Geprüfte Ausnahmen der Stationsprüfung (stationslage.py): (Karte, Feld, Art) → Grund.

Nur mit Grund eintragen, wenn die Lage im Spiel richtig aussieht (Foto) und die Rechnung irrt.
"""

GEPRUEFT: dict[tuple[str, tuple[int, int], str], str] = {
    ("cedarCreek.bibliothek", (9, 6), "gesperrt"): (
        "Der Coach geht nur nach dem Auswärtsspiel dorthin (Fassung clubkampf, dann nachspiel); der Stuhl "
        "auf diesem Feld steht nur in den anderen Fassungen."
    ),
    ("cedarCreek.bibliothek", (13, 9), "darueber"): (
        "Juno steht nach dem Auswärtsspiel rechts neben dem Stuhl der Zuschauerin, ohne ihn zu berühren "
        "(im Spiel angesehen, 24.12.2026, hoch und quer)."
    ),
    ("mapleFalls.wohnzimmer", (16, 6), "kein_sitz"): (
        "Nur die Fassung vom Umzugstag hat noch keinen Esstisch; dort hält fest_wenn Mama bis zum Ende "
        "des ersten Abends, ihr Ablauf gilt nicht (NIE_NACH_UHR in tagesablauf_nacht.py)."
    ),
    ("wegCrossroadsPinewood.huetten", (61, 25), "verborgen"): (
        "Marisol steht hinter dem rechten Baumstamm der Feuerstelle; Kopf, Oberkörper und Arme sind zu "
        "sehen, das Bild der Feuerstelle ist dort durchsichtig (im Spiel angesehen, 24.12.2026)."
    ),
    ("capitalArena.aussen", (30, 40), "verborgen"): (
        "Neben dem Fahnenmast: Das Bild der Fahne ist links vom Mast durchsichtig, man sieht die ganze "
        "Figur (im Spiel angesehen, 24.12.2026)."
    ),
    ("hochebene.felsentuerme", (41, 12), "verborgen"): (
        "Joss sitzt oben auf dem roten Felsblock, Kopf und Schultern über der Kante (im Spiel angesehen, "
        "24.12.2026)."
    ),
}
