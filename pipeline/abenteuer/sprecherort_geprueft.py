"""Angesehene Kandidaten des Werkzeugs pipeline/abenteuer/sprecherort.py, jeder mit Grund.

Schlüssel: „Prüfung:Figur:Datei.Knoten“ (Prüfung „liegen“, „kommt“, „sitzt“ oder „ruft“).

- ``GEPRUEFT``: Die Stelle passt, obwohl das Werkzeug sie meldet (Zeitsprung, eine andere Figur ist
  gemeint, die Figur steht nicht auf der Karte).
- ``GEMELDET``: Kartenbefund, der eine Szene im privaten Repository betrifft (Figur steht, der Text
  lässt sie sitzen). An den Hauptchat gemeldet; bis die Szene geändert ist, steht er hier.

Neue Kandidaten erst ansehen, dann beheben (``#stelle``, ``#gehe``, Text oder Karte) oder hier mit
Grund eintragen. Stand 20.11.2026 (mittel-4). Die elf Kartenbefunde vom 20.11. sind behoben: Die Figuren
sitzen in den Szenen (Stuhl, Sessel, Klapphocker oder am Boden); zwei Sätze passen jetzt zur Karte.
"""

GEPRUEFT: dict[str, str] = {
    "kommt:mamaBahnhof:port-delacroix-turnhalle.vorwurf_stufen": (
        "Hier kommt mamaStufen mit #gehe:mamaStufen>held aus dem Notzelt; mamaBahnhof ist Mama am "
        "Bahnhof nach der Nadel. Das Werkzeug ordnet „Mama“ beiden Kartenfiguren zu (8.12.2026)."
    ),
    "kommt:linKeller:silicon-bay-akademie.lin_erstes_treffen": (
        "linKeller ist Dr. Lin im Kellerclub (Nachspiel, Abenteuer 7); in der Akademie spricht die "
        "Figur lin, die dort auf den Helden zugeht. Das Werkzeug ordnet den Namen beiden zu."
    ),
    "kommt:turnierleiterin:capital-arena-halle.vorrunde_geschafft": (
        "Fassung {angesprochen}: Die Figur ist schon von selbst auf den Helden zugegangen "
        "(regeln/ansprechen.ts); ein #gehe wäre doppelt."
    ),
    "kommt:slick:riverton-pavillon.tamsin_erstes_treffen": (
        "Fassung {angesprochen}: Tamsin kommt zu dir (ansprechen.ts); Slick zieht nur hinter ihr."
    ),
    "sitzt:dexSteg:cedar-creek-bibliothek.zwillinge_d": (
        "Dex sitzt im Club am Brett (Bibliothek); dexSteg ist die Figur der Sternennacht am Steg, die "
        "steht (Anwesenheit, 25.11.2026)."
    ),
    # Seit 8.12.2026 kommt Juno zum Abschied mit #gehe:junoAbschied>held aus der Hallentür.
    "sitzt:junoAbschied:capital-arena-halle.pause_nach_runde2": (
        "In der Halle sitzt capitalArena.juno (Szene: sitzt links, 19,18); die Prüfung nimmt den "
        "ersten Kartennamen zu „Juno“ im Ort, junoAbschied steht nur vor der Arena"
    ),
    "kommt:hector:maple-falls-diner.hector_c": (
        "Ein Gast kommt herein, nicht Hector; Hector dreht sich nur um (Name im selben Satz)."
    ),
    "liegen:held:maple-falls-wohnzimmer.erster_abend": (
        "Vorausblick am Ende des Abends; die Nacht selbst spielt seit dem 20.11.2026 im Zimmer, im "
        "Bett (maple-falls-dachboden.erste_nacht, #stelle)."
    ),
    "liegen:held:ghost-town-saloon.fund_abzeichen": (
        "{held} kann nicht schlafen, steht auf und leuchtet hinter den Tresen: Er steht zu Recht am "
        "Tresen, wo er das Abzeichen findet."
    ),
    "sitzt:mae:pinewood-camp-aussen.lagerfeuer_abend": (
        "Erzählter Abend am Lagerfeuer (Zeitsprung „Am Abend“), keine Szene auf der Karte."
    ),
    "sitzt:dex:pinewood-camp-aussen.lagerfeuer_abend": (
        "Erzählter Abend am Lagerfeuer (Zeitsprung „Am Abend“), keine Szene auf der Karte."
    ),
    "sitzt:sam:pinewood-camp-aussen.lagerfeuer_abend": (
        "Erzählter Abend am Lagerfeuer (Zeitsprung „Am Abend“), keine Szene auf der Karte; Sam steht "
        "seit dem 28.11.2026 am Feuer (Anwesenheit)."
    ),
    "kommt:odile:port-delacroix-turnhalle.odile_clubkampf": (
        "Beginn des Clubkampfs: Odile setzt sich ans Brett, die Partie öffnet gleich; sie steht schon "
        "neben {held}, ein Weg wäre nur ein Schritt."
    ),
}

GEMELDET: dict[str, str] = {}
