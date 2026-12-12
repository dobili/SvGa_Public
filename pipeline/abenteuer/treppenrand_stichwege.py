"""Geprüfte Stichwege: Wegenden, die ``treppenrand --hinweise`` meldet und die ein Ziel haben.

Warum: Die Prüfung kennt als Ziel nur Tür, Haus, Steg, Treppe, Tor, Auslöser und Figuren (je die
Fußreihe und die Reihe davor). Zaunlücken, Gartentore aus Zaunstücken, Denkmäler, Tunnel, Zelte,
Absperrungen und Wege, die seitlich in einen Platz münden, erkennt sie nicht. Jede solche Stelle
ist hier am vergrößerten Kartenbild nachgesehen (Claude, 4.12.2026, Durchsicht der 51 Hinweise)
und mit Grund eingetragen. Neue Hinweise sind Sackgassen, bis sie behoben oder hier begründet sind.

Behoben bei derselben Durchsicht (keine Einträge mehr): Kanalweg Riverton–Ironwood (Gartenwege bis
zu den Gartentoren gekürzt, Vorplatz des Flohmarkthofs bis unter die Tür, Weg in die Lücke des
Hühnerhofs), Brücke Riverton–Ironwood (Weg bis an die Stufe des Wärterhauses), Lockport (Weg vor
der Bäckerei bis zur Tür), Ghost Town (Gasse am Friedhofszaun bis zur Tür des Bestatters, Hauptgasse
bis zum Abzweig der Hütte), Summit City (Wege an Bergwacht und Stadel nicht mehr in den Wald).

Dauertest (pipeline/tests/test_abenteuer_treppenrand.py): kein Hinweis ohne Eintrag, kein Eintrag
ohne Hinweis, Zahl der Hinweise höchstens ``OBERGRENZE`` (darf nur sinken).
"""

Feld = tuple[int, int]

# Höchstzahl der Stichweg-Hinweise über alle Szenen (Stand 4.12.2026: 51 → 48); darf nur sinken.
# Geprüft 12.12.2026: Alle 48 sind gewollter Bestand, jeder hat unten in GEPRUEFT ein Ziel (Tür, Tor,
# Zaunlücke, Mündung); die Zahl zählt jede Fassung einer Karte mit. Kein offener Fehler.
OBERGRENZE = 48

# Szenen einer Karte, die dasselbe Raster haben (Fassungen), teilen sich einen Eintrag.
CEDAR = ("cedar-creek-aussen", "cedar-creek-aussen-samstag")
CROSSROADS = ("crossroads-aussen", "crossroads-aussen-gatter-offen")
GHOST = ("ghost-town-aussen", "ghost-town-aussen-mine-offen")
LOCKPORT = ("lockport-aussen", "lockport-aussen-steg-offen", "lockport-aussen-boot-an-land")
PARK = ("maple-falls-park", "maple-falls-park-steg-neu")
RIVERTON = (
    "riverton-aussen",
    "riverton-aussen-nachspiel",
    "riverton-aussen-tische-kaputt",
    "riverton-aussen-trainingszentrum",
    "riverton-aussen-unterschriften",
)
KANALWEG = ("weg-riverton-ironwood-1", "weg-riverton-ironwood-1-graffiti")
BRUECKE = ("weg-riverton-ironwood-2", "weg-riverton-ironwood-2-ohne-tische")
CANYON = ("weg-pinewood-ghost-canyonrand",)

# (Szenen, Feld des Hinweises) → Grund, warum das Wegende ein Ziel hat.
GEPRUEFT: dict[tuple[tuple[str, ...], Feld], str] = {
    (CEDAR, (49, 47)): "Uferweg mündet seitlich in den Pflasterstreifen am Südrand vor der Hecke",
    (CROSSROADS, (20, 8)): "Erdweg endet am Scheunentor",
    (CROSSROADS, (61, 6)): "Weg vor dem Wohnwagen, endet an seiner Treppe und Front",
    (GHOST, (4, 12)): "Hauptgasse endet am Abzweig zur Tür der Hütte (gekürzt 4.12.2026)",
    (GHOST, (44, 30)): "Weg führt durch das Friedhofstor hinein (verlängert 6.12.2026)",
    (GHOST, (54, 12)): "Hauptgasse endet unter dem Windrad am Wasserturm",
    (("kuerbishof-hof",), (41, 19)): "Weg endet an der Zaunlücke zum Kürbisfeld",
    (LOCKPORT, (7, 46)): "Weg endet vor der Tür der Bäckerei (gekürzt 4.12.2026)",
    (LOCKPORT, (68, 45)): "Weg endet an der Tür des Schuppens",
    (("maple-falls-aussen",), (55, 31)): "Weg vom Gehsteig endet an der Lücke im Spielplatzzaun",
    (PARK, (5, 8)): "Weg endet an der Absperrung vor der kaputten Brücke (Geschichte)",
    (("pinewood-camp-aussen",), (35, 21)): "Weg endet am Fahnenmast neben dem Stand",
    (RIVERTON, (47, 53)): "Weg am Pavillon mündet seitlich in das Pflaster am Südrand",
    (("summit-city-aussen",), (74, 33)): "Weg endet an der Steinstufe der Bergwacht (gekürzt 4.12.2026)",
    (("weg-cedar-riverton-bahndamm",), (64, 11)): "Weg endet am Tunnelportal unter dem Bahndamm",
    (("weg-cedar-riverton-bahndamm",), (97, 26)): "Feldweg zwischen Scheune und Sonnenblumenfeld",
    (("weg-crossroads-pinewood-riesenbaeume",), (18, 92)): "Abzweig endet am Riesenschachbrett",
    (CANYON, (88, 12)): "Weg zum Aussichtspunkt am Canyonrand",
    (CANYON, (61, 16)): "„g“ ist der rote Sandsaum an der Kante (Gelände, kein Weg)",
    (KANALWEG, (4, 77)): "Gartenweg endet am Tor der oberen Parzelle (gekürzt 4.12.2026)",
    (KANALWEG, (4, 87)): "Gartenweg endet am Tor der oberen Parzelle (gekürzt 4.12.2026)",
    (KANALWEG, (7, 131)): "Vorplatz endet unter der Tür des Flohmarkthofs (gekürzt 4.12.2026)",
    (KANALWEG, (8, 119)): "Weg führt in die Lücke des Hühnerhofzauns (verlängert 4.12.2026)",
    (BRUECKE, (9, 19)): "Weg reicht bis an die Stufe des Wärterhauses (verlängert 4.12.2026)",
    (("weg-silicon-delacroix-deich",), (208, 18)): "Weg endet vor dem Zelt im Lager",
    (
        ("weg-silicon-delacroix-deich",),
        (105, 23),
    ): "Erdweg mündet in die Sandstelle mit der Muschel (Schlussrunde 8.12.2026)",
    (("weg-summit-crossroads-geysirbecken",), (4, 20)): "Weg endet an der Tür der Rangerstation",
    (("weg-summit-crossroads-praerie",), (24, 122)): "Weg endet an der Tür des Silos",
}


def geprueft(szene: str, feld: Feld) -> bool:
    """Ob das Wegende ``feld`` der Szene ``szene`` nachgesehen ist und ein Ziel hat.

    Beispiel: ("ghost-town-aussen", (44, 30)) → True (Friedhofstor).
    """
    return any(szene in szenen and feld == stelle for szenen, stelle in GEPRUEFT)


def alle_stellen() -> set[tuple[str, Feld]]:
    """Alle eingetragenen (Szene, Feld), je Fassung einzeln; für die Prüfung veralteter Einträge."""
    return {(szene, stelle) for szenen, stelle in GEPRUEFT for szene in szenen}
