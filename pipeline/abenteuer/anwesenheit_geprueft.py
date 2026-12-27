"""Geprüfte und gemeldete Funde der Anwesenheitsprüfung (pipeline/abenteuer/anwesenheit.py).

Schlüssel: „Prüfung:Figur oder Ortswort:Datei.Knoten@Karte“.
GEPRUEFT: Die Stelle passt, mit Grund (etwa: der Text sagt, dass die Figur woanders wartet).
GEMELDET: Die Stelle passt nicht, die Abhilfe wartet auf eine Entscheidung oder ein Bild; der Grund
nennt den Vorschlag (Bericht docs/spiel/auftraege/anwesenheit_25-11.md).
"""

# Hinweis auf einen Ort nebenan, kein Schauplatz: Die Figur lädt ein oder zeigt hin, die Szene
# bleibt, wo sie ist (28.11.2026 angesehen).
HINWEIS = "Hinweis auf ein Gebäude nebenan (Einladung, Blick, Auskunft); die Szene bleibt hier"

# Übergang weiterGlasbruecke mit `nachher` (4.12.2026, Schwenkstellen „verlegen“): Der Dialog läuft
# nach dem Wechsel auf der Brücke, aber nur, wenn die Bedingung des Übergangs gilt (eingang.ts,
# ankunftNachher). Solange das Testteam sperrt (S16), gilt sie nicht: Dann läuft er vorher an der
# Raststätte und leitet ins Gespräch mit dem Testteam, das dort steht. Die Prüfung kennt nur die
# Brücke als Ort des Dialogs.
GLASBRUECKE = (
    "Läuft nur vor dem Wechsel an der Raststätte (Bedingung des Übergangs weiterGlasbruecke gilt nicht, "
    "solange das Testteam sperrt); dort steht das Testteam"
)

# Unter {reisenZuDritt: …}: Mama geht dann als Begleitung mit (orte.json `begleiter`, 22.12.2026).
REISE_ZU_DRITT = "Nur nach einer Fahrt zu dritt; dann ist sie als Begleitung dabei (reisenZuDritt)"

# Abenteuer 6: Eli zeigt sich nur am Fenster und in der Türöffnung (waerterhaus_zettel in der Ink-Datei).
WAERTERHAUS = "Eli ist im Wärterhaus hinter Scheibe und Tür, nicht auf der Karte; so erzählt es der Text"

KLETTERINNEN = (
    "„Wren“ ist hier Wren Okoro (Figur wren am Fuß der Wand, seit 12.12.2026 mit Bild von S3), nicht "
    "Tobias Wren; die Prüfung ordnet den Nachnamen Tobias zu"
)
GEPRUEFT: dict[str, str] = {
    "genannt:eli:weg-riverton-ironwood.waerterhaus_tuer@wegRivertonIronwood.bruecke": WAERTERHAUS,
    "genannt:eli:weg-riverton-ironwood.waerterhaus_klopfen@wegRivertonIronwood.bruecke": WAERTERHAUS,
    "genannt:eli:weg-riverton-ironwood.waerterhaus_fenster_wahl@wegRivertonIronwood.bruecke": WAERTERHAUS,
    "genannt:mutter:weg-maple-cedar.stamm_s2@wegMapleCedar.zedernpfad": REISE_ZU_DRITT,
    "genannt:mutter:weg-maple-cedar.zurueck_park@wegMapleCedar.landstrasse": REISE_ZU_DRITT,
    "handelt:juno:maple-falls-wohnzimmer.aufbruch_morgen@mapleFalls.wohnzimmer": (
        "Der Satz sagt, dass Juno woanders wartet: am Park, an der Landstraße (junoLandstrasse)"
    ),
    "handelt:mutter:maple-falls-dachboden.nach_erster_partie@mapleFalls.dachboden": (
        "Mama ruft von unten (Auftragsherkunft, S5, 9.12.2026); sie ist im Wohnzimmer, nicht hier"
    ),
    "handelt:mutter:maple-falls-dachboden.nach_erster_partie@mapleFalls.zimmer": (
        "Mama ruft von unten (Auftragsherkunft, S5, 9.12.2026); sie ist im Wohnzimmer, nicht hier"
    ),
    "ort:Bibliothek:ironwood-aussen.studientage_einladung@ironwood.aussen": (
        "Juno spricht von der Bibliothek in Cedar Creek, zu der sie einlädt (Zeitbrücke B1); die "
        "Studientage selbst erzählt die Bildfolge"
    ),
    "ort:Dachboden:maple-falls-wohnzimmer.ankunft@mapleFalls.wohnzimmer": (
        "Mama erzählt vom Dachboden oben; die Szene spielt im Wohnzimmer, kein Schauplatzwechsel"
    ),
    "ort:Steg:weg-maple-cedar.tessa_b@wegMapleCedar.landstrasse": (
        "tessa_b spielt nur bei Tessa am Flussweg (tessaFluss, wenn nadelCedarCreek > 0); die "
        "statische Prüfung sieht den Dialog auch bei den Tessas der anderen Karten"
    ),
    "ort:Steg:weg-maple-cedar.tessa_b@wegMapleCedar.zedernpfad": (
        "tessa_b spielt nur bei Tessa am Flussweg (tessaFluss); siehe Landstraße"
    ),
    # Akt 2
    "genannt:slick:riverton-aussen.wohnwagen_zu@riverton.aussen": (
        "Der Satz sagt, dass Slick nicht hier ist, sondern im Pavillon"
    ),
    "genannt:tamsin:riverton-aussen.eli@riverton.aussen": (
        "Erzählt, was Tamsin vorher getan hat (die Dose hingestellt); sie ist dabei nicht anwesend"
    ),
    "ort:Schuppen:riverton-aussen.albescu_alltag@riverton.aussen": (
        HINWEIS + "; der Zweig ist seit dem 28.11.2026 nicht mehr erreichbar, weil Mrs. Albescu dann "
        "im Schuppen am Rad wartet (riverton.albescuSchuppen)"
    ),
    "ort:Schuppen:riverton-aussen.albescu_erstes_treffen@riverton.aussen": (
        HINWEIS + ": Mrs. Albescu erzählt vom verschlossenen Schuppen hinter der Werkstatt"
    ),
    "genannt:omaRuth:ironwood-kantine.mama@ironwood.kantine": (
        "Hinweis, wo Oma Ruth zu finden ist (Elm Street); sie ist dabei nicht anwesend"
    ),
    "ort:Umkleide:ironwood-aussen.edna@ironwood.aussen": (
        "Edna preist die Laterne an: Die Umkleide im Werk ist finster; kein Schauplatz"
    ),
    "ort:Garage:ironwood-kantine.big_joe_nach_kauf@ironwood.kantine": (
        HINWEIS + ": Big Joe erzählt von seiner Garage; gespielt wird hier, zwischen den Kartons"
    ),
    # Akt 3
    # „Wren“ ist hier Wren Okoro, nicht Tobias Wren (Nachname in den Spieltexten).
    "genannt:tobias:weg-delacroix-desert.ereignis_seilschaft@wegDelacroixDesert.felsbogen": KLETTERINNEN,
    "genannt:tobias:weg-delacroix-desert.seilschaft_nochmal@wegDelacroixDesert.felsbogen": KLETTERINNEN,
    "handelt:tobias:weg-delacroix-desert.seilschaft_ende@wegDelacroixDesert.felsbogen": KLETTERINNEN,
    "handelt:notzeltjunge:port-delacroix-turnhalle.vorwurf_stufen@portDelacroix.aussen": (
        "Die Zeile nennt das Notzelt, aus dem Mama kommt, nicht den Jungen aus dem Notzelt (Name "
        "der Figur seit Befund 15, 10.12.2026)"
    ),
    "ort:Musikhaus:desert-springs-aussen.bahnhof_ende@desertSprings.aussen": (
        "Mama erzählt Neuigkeiten aus Port Delacroix; kein Schauplatz"
    ),
    "ort:Halle:desert-springs-aussen.bahnhof@desertSprings.aussen": (
        "Beschreibung des Bahnhofsgebäudes von außen (Antiquariat in der Halle); kein Schauplatz"
    ),
    "ort:Musikhaus:port-delacroix-aussen.ankunft_zu_fuss@portDelacroix.aussen": (
        "Ambrose sieht von außen auf die Ruine des Musikhauses (#schwenk:pd18MusikhausRuine)"
    ),
    "ort:Musikhaus:port-delacroix-aussen.bauzaun@portDelacroix.aussen": (
        "Blick von außen auf das Musikhaus am Bauzaun; drinnen spielt jemand (gehört)"
    ),
    "sprecher:mamaBear:weg-desert-summit.funkschach_partie@wegDesertSummit.diner": (
        "Funkschach: Mama Bear spricht über Funk aus der Haltebucht oben, Earl setzt ihre Züge; "
        "eine gehörte Stimme aus dem Lautsprecher"
    ),
    "sprecher:mamaBear:weg-desert-summit.lehre_funk@wegDesertSummit.diner": (
        "Funkschach: Mama Bear bietet die Lehrpartie über Funk an (siehe funkschach_partie)"
    ),
    "sprecher:mamaBear:weg-desert-summit.funkschach_ende@wegDesertSummit.diner": (
        "Funkschach: Mama Bear spricht nach der Partie weiter über Funk (siehe funkschach_partie)"
    ),
    "sprecher:celeste:port-delacroix-werkstatt.henri_foto@portDelacroix.musikhaus": (
        "Das Foto (Familie, Szene 68) spielt in Akt 3 in der Werkstatt bei Céleste; ins Musikhaus "
        "kommt Henri erst mit musikhausOffen (Akt 4, nach nadelDesertSprings). Die statische Prüfung "
        "sieht Henris Dialog auch dort"
    ),
    # Akt 4
    "ort:Clubraum:pinewood-camp-aussen.lagerfeuer_abend@pinewoodCamp.aussen": (
        "Sam erinnert sich an den ersten Sieg im Clubraum von Maple Falls; kein Schauplatz"
    ),
    "sprecher:ike:jahrmarkt.schachautomat_geloest@jahrmarkt.festplatz": (
        "Ike sitzt im Kasten des Schachautomaten (Auslöser schachautomat) und schaut aus der Klappe; "
        "er ist da, nur verborgen (das ist das Rätsel)"
    ),
    "sprecher:greifarm:weg-pinewood-ghost.greifarm_ende@wegPinewoodGhost.tankstelle": (
        "Z-1 ist der Greifarm-Automat an der Tankstelle (Möbel cp8Greifarm, Auslöser greifarm); "
        "er zeigt seinen Satz auf der Anzeige"
    ),
    # Prüfung 5 „handelt“ (Spieltest Akt 4, 8.12.2026), angesehen am 8.12.2026.
    "handelt:pruitt:herausforderer-9.nora_gaestebuch_ende@ghostTown.hotel": (
        "Ankündigung: Mr. Pruitt kommt später zum Friedhof nach, er handelt nicht im Hotel"
    ),
} | {
    f"{pruefung}:{figur}:weg-ironwood-silicon.{knoten}@wegIronwoodSilicon.glasbruecke": GLASBRUECKE
    for pruefung, figur, knoten in (
        ("sprecher", "zoe", "testteam_bruecke"),
        ("sprecher", "imani", "testteam_bruecke"),
        ("sprecher", "zoe", "testteam_bruecke_offen"),
        ("genannt", "zoe", "testteam_bruecke_genug"),
        ("sprecher", "zoe", "testteam_bruecke_genug"),
        ("sprecher", "imani", "testteam_bruecke_durch"),
        ("sprecher", "zoe", "testteam_bruecke_niederlage"),
    )
}

# Stellen, die auf eine Entscheidung oder ein Bild warten. Seit 26.12.2026 leer: Die Revanche nach dem Kauf
# spielt zwischen den Kartons (Akt 2), die übrigen vier waren Verwechslungen und stehen in GEPRUEFT.
GEMELDET: dict[str, str] = {}
