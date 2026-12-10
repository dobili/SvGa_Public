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

GEPRUEFT: dict[str, str] = {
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
    # Akt 3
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

# Abhilfe braucht ein Bild oder eine Karte, die es noch nicht gibt (28.11.2026).
KLETTERINNEN = (
    "Wren Okoro und Tess Ferris hängen in der Wand am Felsbogen, es gibt sie nur in Ink (kein Bild). "
    "Vorschlag: zwei Figuren mit Kletterbild (Wren am Fuß der Wand, Tess oben auf dem Bogen) mit "
    "wenn versoehnungGesehen und nicht seilschaftFertig; braucht PixelLab-Bilder"
)
RUBEN = (
    "Kapitän Ruben ist am Anleger nicht im Bild (er ist nur in Lockport als Statist). Die Ashford Belle "
    "liegt seit der Schlussrunde (8.12.2026) als Bild am Anleger, wenn lastkahnFrei gilt "
    "(rv12Lastkahn); Ruben als Figur daneben braucht noch ein Figurenbild"
)
GARAGE = (
    "Big Joes Garage (neuer Clubort nach dem Verkauf) hat keine Karte; Feier und Revanche nach dem "
    "Kauf erzählen die Garage, spielen aber in der leeren Kantine (Hank und Priya sind dann fort). "
    "Vorschlag: Karte ironwood.garage (Bauauftrag) oder Feier und Revanche zwischen den Kartons"
)

GEMELDET: dict[str, str] = {
    "sprecher:wren:weg-delacroix-desert.seilschaft_start@wegDelacroixDesert.felsbogen": KLETTERINNEN,
    "sprecher:wren:weg-delacroix-desert.seilschaft_ende@wegDelacroixDesert.felsbogen": KLETTERINNEN,
    "sprecher:ferris:weg-delacroix-desert.seilschaft_start@wegDelacroixDesert.felsbogen": KLETTERINNEN,
    "sprecher:ferris:weg-delacroix-desert.seilschaft_runde@wegDelacroixDesert.felsbogen": KLETTERINNEN,
    "sprecher:ferris:weg-delacroix-desert.seilschaft_nochmal@wegDelacroixDesert.felsbogen": KLETTERINNEN,
    # „Wren“ ist hier Wren Okoro, nicht Tobias Wren (Nachname in den Spieltexten).
    "genannt:tobias:weg-delacroix-desert.ereignis_seilschaft@wegDelacroixDesert.felsbogen": KLETTERINNEN,
    "genannt:tobias:weg-delacroix-desert.seilschaft_nochmal@wegDelacroixDesert.felsbogen": KLETTERINNEN,
    "handelt:tobias:weg-delacroix-desert.seilschaft_ende@wegDelacroixDesert.felsbogen": KLETTERINNEN,
    "sprecher:ruben:riverton-aussen.anleger_schild@riverton.aussen": RUBEN,
    "sprecher:ruben:ironwood-aussen.anleger@ironwood.aussen": RUBEN,
    "sprecher:henrik:lockport-aussen.taue_geloest@lockport.aussen": (
        "Henrik kommt aus dem Gasthaus gelaufen, ist aber nur Statist hinter dem Tresen (kein "
        "Figurenbild). Vorschlag: Henrik als Figur am Kai mit wenn lockportTaueBestanden und nicht "
        "taueErledigt, auftritt.wartet an der Gasthaustür und #gehe in dieser Zeile; braucht ein Bild"
    ),
    "ort:Garage:ironwood-kantine.big_joe_nach_kauf@ironwood.kantine": GARAGE,
    "ort:Garage:ironwood-kantine.big_joe_nach_sieg@ironwood.kantine": GARAGE,
    "handelt:notzeltjunge:port-delacroix-turnhalle.vorwurf_stufen@portDelacroix.aussen": (
        "Die Zeile nennt das Notzelt, aus dem Mama kommt, nicht den Jungen aus dem Notzelt (Name "
        "der Figur seit Befund 15, 10.12.2026)"
    ),
}
