"""Angesehene Kandidaten des Werkzeugs pipeline/abenteuer/lageangabe.py, jeder mit Grund.

Schlüssel: „Prüfung:Figur:Datei.Knoten“ (Prüfungen siehe ``lageangabe.PRUEFUNGEN``).

- ``GEPRUEFT``: Die Stelle passt, obwohl das Werkzeug sie meldet (eine andere Person ist gemeint,
  Rückblick, kleiner Gegenstand, das Bild zeigt den Gegenstand).
- ``GEMELDET``: Bericht, noch nicht behoben: Bildwünsche (das Figurenbild zeigt den Gegenstand nicht)
  und Sitzplätze, die eine Karte brauchen (Figur auf den Stuhl daneben setzen; Bänke und
  Sitzrichtung bearbeitet mittel-3). Die Zahl hält der Dauertest mit einer Obergrenze, die nur sinken
  darf (pipeline/tests/test_abenteuer_lageangabe.py).

Stand 26.11.2026 (mittel-2). Akt 1 ist vollständig: Nia steht halb auf der Landstraße, der Wanderer
am Wegrand statt mitten auf der Straße, Victor steht an der Haltestelle von Cedar Creek (Text).
Außerhalb von Akt 1 sind fünf Sätze an die Karte angepasst (Pepe, Edna, Old Pete, Hollis, Dale).
"""

KLEIN = "Kleiner Gegenstand in der Hand, im Figurenbild nicht darstellbar und nicht nötig."

# Zeitbrücken (docs/spiel/auftraege/zeitbruecken_09-12.md): Bildfolge statt Karte.
BRUECKE = (
    "Zeitbrücke (9.12.2026): Die Zeile steht unter einem Szenenbild der Bildfolge, die Karte ist "
    "nicht zu sehen."
)

GEPRUEFT: dict[str, str] = {
    "tresen:priya:ironwood-kantine.feier": BRUECKE,
    "sitzt:juno:maple-falls-aussen.angeln_einladung": BRUECKE,
    "bank:mutter:maple-falls-wohnzimmer.mama_fahrt": BRUECKE,
    "bild:lin:silicon-bay-akademie.lin_schweigen": (
        "Bildzeile einer Stundenbrücke unter einem Szenenbild (zeitbruecken_09-12.md a2, 9.12.2026): "
        "erzählt einen anderen Ort, die Karte ist verdeckt"
    ),
    "bild:mamaZug:desert-springs-aussen.bahnhof_ende": KLEIN + " (das blaue Heft unter dem Arm)",
    "bild:turnierleiterin:capital-arena-halle.runde3_vorher": (
        "Kleiner Gegenstand in der Hand (Prüfgerät), im Figurenbild nicht darstellbar und nicht nötig "
        "(Spieltest Akt 4, 242: vorher stand dort ein Mann, den es nicht gab)."
    ),
    "bild:sol:summit-city-aussen.sol_erstes_treffen": (
        "Reisebrett und Uhr unter dem Arm, im Figurenbild nicht darstellbar (Spieltest Akt 4, 097: "
        "vorher saß sie im Text, stand aber)."
    ),
    "bild:grahamAbschied:capital-arena-aussen.abschied": (
        "Kleiner Gegenstand in der Hand (Formular), im Figurenbild nicht darstellbar und nicht nötig; "
        "die beiden gehen beim Satz über den Platz (Spieltest Akt 4, 271)."
    ),
    # Benannte Orte (28.11.2026): Die Angabe gilt einem Ding, einem Rückblick oder einer anderen Zeit.
    "haltestelle:kettering:cedar-creek-aussen.kettering_c": (
        "An der Haltestelle hängt der neue Fahrplan, nicht Mr. Kettering; er steht am Ufer und erzählt davon."
    ),
    "haltestelle:victor:ironwood-aussen.victor": (
        "Rückblick: {rivale} ist schon fort, an der Bushaltestelle liegen nur Schneeflocken auf der Bank."
    ),
    "treppe:gideon:erinnerung-siedlung.letzter_brief": (
        "Erinnerung an Geräusche: Stiefel auf der Treppe draußen, Gideon sitzt in der Hütte."
    ),
    "treppe:mamaBus:ironwood-aussen.bus_silicon_bay_abfahrt": (
        "Ausblick auf den Dezember: Die Treppe vor der Schule liegt in Maple Falls, nicht an der Haltestelle."
    ),
    "treppe:slick:riverton-pavillon.slick_alltag": (
        "Erzählt, wo Slick gerade ist (unten an der Steinbrücke), während man im Pavillon steht."
    ),
    # Anwesenheit (28.11.2026): neue Figuren mit Bedingung, die das Werkzeug dem Satz zuordnet.
    "liegt:slickWohnwagen:riverton-wohnwagen.dosentrophaeen": (
        "Die Steinplatte liegt auf dem Bett, nicht Slick."
    ),
    # Akt 1
    "sitzt:coachDelgado:maple-falls-clubraum.coach_erstes_treffen": (
        "„Am Fenster sitzt ein Junge … das ist Sam“: gemeint ist Sam, und Sam sitzt (Szene sitzt rechts)."
    ),
    "bild:junoClub:maple-falls-clubraum.coach_reihe_offen": KLEIN + " (Heft)",
    "bild:coachDelgado:maple-falls-clubraum.pratt_und_heimweg": (
        "„An der Tür steht der Hausmeister“ ist Mr. Pratt (mapleFalls.prattClub an der Tür), nicht"
        " Coach Delgado."
    ),
    # Akt 2 bis 4: andere Person, Rückblick, kleiner Gegenstand, Bild zeigt es
    "bild:pepe:bayou.pepe_erstes": KLEIN + " (Streichholz)",
    "bild:wanderer:capital-arena-aussen.wanderer_buch": (
        "Übergabe im Gespräch: Er zeigt das gebundene Bündel, das er gleich weitergibt; kein Dauerzustand."
    ),
    "bild:dash:silicon-bay-aussen.dash_erstes_treffen": KLEIN + " (Burrito)",
    "bild:earl:weg-desert-summit.earl_k": KLEIN + " (Glasrohr, das er gerade dreht)",
    "bild:remy:port-delacroix-turnhalle.odile_hand": "Das Bild zeigt Remy mit dem Instrument in der Hand.",
    "bank:victor:ironwood-aussen.victor": (
        "Rückblick: „wo {rivale} saß“; die Bank ist leer, {rivale} ist fort."
    ),
    "bild:haraldsen:summit-city-huette.haraldsen_reihe": KLEIN + " (Turmfigur, Fassung „angesprochen“)",
    "bank:ward:summit-city-huette.ward_lektion": (
        "Zweig mit „hierKarte“: In der Hütte sagt der Text „Sessel am Feuer“; „Parkbank“ steht nur im "
        "anderen Zweig, wenn Ward laut Tagesablauf (17 bis 21 Uhr) auf der Parkbank (41,38) am "
        "Marktplatz von Summit City sitzt (Bank parkbank bei 40,38; Schlussrunde 8.12.2026)."
    ),
    "sitzt:turnierleiterin:capital-arena-halle.runde3_vorher": (
        "„Sie sitzt schon da“ meint Nova (eigener Eintrag), nicht die Turnierleiterin."
    ),
}

GEMELDET: dict[str, str] = {
    # Bildwünsche: Seit der PixelLab-Lieferung vom 26.11.2026 tragen Nia, Kira, Theo, {rivale} und
    # Ezra an der Stelle ihr Standbild mit Gegenstand (Szene „standbild“). Offen bleibt Tamsin:
    "bild:tamsin:riverton-pavillon.tamsin_erstes_treffen": (
        "Standbild „schachuhr“ gibt es (26.11.2026), aber Tamsin sitzt dort am Boden (tamsin_eli sagt "
        "„sitzt“, Tagesablauf „sitzt am Boden“); das Sitzbild zeigt keine Uhr. Text („die Schachuhr "
        "neben sich“) oder Sitzbild am Boden mit Schachuhr."
    ),
    # Sitzen mit Stuhl in der Nähe: Karte (Sitzplatz und Sitzrichtung, mit mittel-3 abstimmen).
    "sitzt:slick:crossroads-aussen.slick": (
        "Sitzt laut Text auf den Stufen vor dem Speisewagen: am Boden sitzen lassen (sitzboden) oder Text."
    ),
    "bank:ward:summit-city-huette.ward_lektion": (
        "Text sagt „Parkbank“, Ward sitzt in der Hütte ohne Bank: Wort anpassen (Bank am Kamin) "
        "oder eine Bank stellen."
    ),
}
