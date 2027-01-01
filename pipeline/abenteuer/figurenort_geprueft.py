"""Angesehene Kandidaten des Werkzeugs pipeline/abenteuer/figurenort.py, jeder mit Grund.

Schlüssel: „Prüfung:Figur:Datei.Knoten“ (Prüfung „ort“ oder „abschied“). Ein Eintrag sagt, warum die
Stelle passt, obwohl das Werkzeug sie meldet. Neue Kandidaten erst ansehen, dann beheben (Szene,
``wenn`` in orte.json, Kartenfassung) oder hier mit Grund eintragen. Stand 20.11.2026 (mittel-4).
"""

# Das Ende nach dem Finale (1.1.2027, Punkt 22 des Autors).
ENDE = "Die Feier erzählt ein Szenenbild, danach führt die Reise nach Hause; die Karte der Arena ist verdeckt"

GEPRUEFT: dict[str, str] = {
    "abschied:wegGhostCapital.slickUfer:capital-arena-aussen.abschied_ende": ENDE,
    "abschied:wegGhostCapital.bigJoeUfer:capital-arena-aussen.abschied_ende": ENDE,
    "abschied:capitalArena.grahamHale:capital-arena-aussen.abschied_ende": ENDE,
    "abschied:capitalArena.victorTisch:capital-arena-aussen.abschied_ende": ENDE,
    "abschied:capitalArena.victorFanshop:capital-arena-aussen.abschied_ende": ENDE,
    "abschied:capitalArena.victorKreide:capital-arena-aussen.abschied_ende": ENDE,
    "abschied:capitalArena.bigJoeTreppe:capital-arena-aussen.abschied_ende": ENDE,
    "abschied:capitalArena.slickTreppe:capital-arena-aussen.abschied_ende": ENDE,
    "ort:capitalArena.victor:capital-arena-halle.finale_angebot": (
        "Bildzeile einer Stundenbrücke unter einem Szenenbild (zeitbruecken_09-12.md a2, 9.12.2026): "
        "erzählt einen anderen Ort, die Karte ist verdeckt"
    ),
    "ort:capitalArena.grahamHale:capital-arena-halle.finale_angebot": (
        "Bildzeile einer Stundenbrücke unter einem Szenenbild (zeitbruecken_09-12.md a2, 9.12.2026): "
        "erzählt einen anderen Ort, die Karte ist verdeckt"
    ),
    "ort:capitalArena.victorTisch:capital-arena-halle.finale_angebot": (
        "Bildzeile einer Stundenbrücke unter einem Szenenbild (zeitbruecken_09-12.md a2, 9.12.2026): "
        "erzählt einen anderen Ort, die Karte ist verdeckt"
    ),
    "ort:capitalArena.victorFanshop:capital-arena-halle.finale_angebot": (
        "Bildzeile einer Stundenbrücke unter einem Szenenbild (zeitbruecken_09-12.md a2, 9.12.2026): "
        "erzählt einen anderen Ort, die Karte ist verdeckt"
    ),
    "ort:desertSprings.mamaZug:desert-springs-aussen.bahnhof": (
        "mamaZug wartet unsichtbar am Bahnhof (auftritt.wartet) und kommt nur in bahnhof_ende mit dem "
        "Morgenzug herein; danach geht sie als Begleiterin mit (Spieltest Akt 3)."
    ),
    "abschied:capitalArena.junoAbschied:capital-arena-aussen.abschied_ende": (
        "Juno kommt gerade im Abschied aus der Hallentür und setzt sich neben {held} (auftritt.wartet "
        "nicht abschiedGesehen); danach reist die Szene auf den Dachboden"
    ),
    # Prüfung „ort“
    # Prüfung „abschied“
    "abschied:desertSprings.botFrauSommer:desert-springs-aussen.highway_aufbruch": (
        "Gefunden ist die Jahreszeit („Es ist Sommer“), nicht die Läuferin Frau Sommer (Bot-Welle 5); "
        "sie bleibt in Desert Springs, nur die Familie fährt ab."
    ),
    "abschied:ironwood.mamaKauf:ironwood-aussen.bus_silicon_bay_abfahrt": (
        "mamaKauf steht nur bis zum Verkauf (nicht kaufGesehen) auf dem Platz; an der Haltestelle "
        "steht Mama als mamaBus, die mit abfahrtSiliconGesehen geht (Anwesenheit, 28.11.2026)."
    ),
    "abschied:portDelacroix.mamaStufen:port-delacroix-aussen.abschied_mama": (
        "mamaStufen sitzt nur nach dem Vorwurf auf den Stufen (bis vorwurfStufenGesehen); am Bahnhof "
        "steht Mama als mamaBahnhof, die mit abschiedPortDelacroixGesehen geht."
    ),
    "abschied:cedarCreek.coachCedar:cedar-creek-aussen.zedernwald": (
        "Steht nur bis zur Ankunft des Teams (wenn: nicht teamAngekommen), lange vor dem Aufbruch."
    ),
    "ort:cedarCreek.maeSteg:cedar-creek-aussen.ende_akt1_bus": (
        "Herbst-Bildfolge (Zeitbrücke B8) unter Szenenbildern nach der Heimfahrt: Der Clubraum ist der in "
        "Maple Falls, nicht ein Ort am Steg; seit 20.12.2026 hier statt am Waldweg (Zeitereignisse)."
    ),
    "ort:cedarCreek.dexSteg:cedar-creek-aussen.ende_akt1_bus": (
        "Herbst-Bildfolge (Zeitbrücke B8) unter Szenenbildern nach der Heimfahrt: Der Clubraum ist der in "
        "Maple Falls, nicht ein Ort am Steg; seit 20.12.2026 hier statt am Waldweg (Zeitereignisse)."
    ),
    "ort:cedarCreek.okaforSteg:cedar-creek-aussen.ende_akt1_bus": (
        "Herbst-Bildfolge (Zeitbrücke B8) unter Szenenbildern nach der Heimfahrt: Der Clubraum ist der in "
        "Maple Falls, nicht ein Ort am Steg; seit 20.12.2026 hier statt am Waldweg (Zeitereignisse)."
    ),
    "abschied:cedarCreek.coachBibliothek:cedar-creek-aussen.zedernwald": (
        "Steht nur bis zum Ende von Akt 1 (wenn: nicht endeAkt1Gesehen), vor dem Aufbruch."
    ),
    "abschied:cedarCreek.juno:cedar-creek-aussen.zedernwald": (
        "Sitzt nur beim Auswärtsspiel am Brett (wenn: nicht endeAkt1Gesehen); beim Aufbruch geht sie mit."
    ),
    "abschied:mapleFalls.mutterDiner:maple-falls-wohnzimmer.aufbruch_morgen": (
        "Mama steht nur am Diner-Abend im Diner (wenn: nicht dinerAbendErlebt), nicht beim Aufbruch."
    ),
    "abschied:mapleFalls.mutter:maple-falls-wohnzimmer.aufbruch_morgen": (
        "Nur {held} und Juno brechen auf; Mama bleibt zu Hause (Story-Bibel, Szene 13)."
    ),
    "abschied:mapleFalls.mutterAussen:maple-falls-wohnzimmer.aufbruch_morgen": (
        "Wartet nur bis zur Ankunft im Wohnzimmer (wenn: nicht ankunftGesehen und nicht brettBeruehrt)."
    ),
    "abschied:desertSprings.dot:desert-springs-aussen.highway_aufbruch": (
        "Dot leiht Mama ihr Auto und bleibt selbst in ihrer Garage."
    ),
    "abschied:ironwood.mama:ironwood-aussen.bus_silicon_bay_abfahrt": (
        "Mama verabschiedet {held} an der Haltestelle und bleibt (Nachtschicht). In der Kantine steht sie "
        "nach dem Kauf nur noch, bis sie die Lernkarte gegeben hat (wenn in orte.json)."
    ),
    "abschied:portDelacroix.notzeltjunge:port-delacroix-aussen.abschied_mama": (
        "Der Junge wartet in der Turnhalle auf das Simultan (wenn: nicht simultanGedankt); wer vor "
        "dem Simultan abreist und wiederkommt, findet ihn am zweiten Brett (Befund 15, 10.12.2026)"
    ),
    "abschied:portDelacroix.odile:port-delacroix-aussen.abschied_mama": (
        "Mama gibt nur weiter, was Miss Odile über Desert Springs erzählt hat; sie selbst bleibt in der "
        "Turnhalle (Ausblick auf den nächsten Ort, 24.12.2026)."
    ),
}
