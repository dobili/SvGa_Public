# Zeitbrücken (Auftrag 9.12.2026, Wunsch des Autors)

Befund des Autors: Nach dem Clubkampf in Ironwood radelt der Held drei Sekunden zum Werktor, dann
steht da „Es dauert neun Tage. Dann ruft Big Joe an.“ Es ist aber keine Zeit vergangen.

Ziel: Wo die Geschichte Tage oder Wochen braucht, vergeht die Zeit **erzählt**:

1. Ein bekannter Mensch (alter Club, Freund von unterwegs, Familie) lädt ein oder ruft an:
   Trainingsabend, Studientage, Trainingslager, auch Nicht-Schach (Angeln, Feiertage, Klettern).
2. Der Held geht oder fährt hin, dann eine **Bildfolge** wie bei den Busreisen: 2 bis 4
   Szenenbilder (Gemini, S3), je 1 bis 2 Sätze; die Uhr springt mit `#uhr:ZIEL+N` Tage weiter,
   das Licht passt dazu.
3. Danach **freies Spiel**; erst nach etwa einer Minute Spielzeit kommt das eigentliche Ereignis
   (Anruf, Klingeln, Ankunft).

Zuständig: Plan und Ink Akt 1, 2, Nachspiel S1; Ink Akt 3 und 4 S2; Mechanik S4; Bilder S3.

## a) Bestandsaufnahme

Gesucht: `#uhr:…+N` und Wendungen wie „Es dauert N Tage“, „Am Samstag“, „Zwei Tage später“,
„Am nächsten Morgen“ in allen Dialogen (DE), mit dem Knoten, in dem sie stehen. Gewertet nach der
Frage: Springt die Zeit **direkt nach einer Spielerhandlung**, ohne dass etwas dazwischen erzählt
wird?

| Nr  | Stelle                                                                                                           | Sprung        | Akt       | Wertung                                                                              |
| --- | ---------------------------------------------------------------------------------------------------------------- | ------------- | --------- | ------------------------------------------------------------------------------------ |
| 1   | ironwood-aussen.kauf (317) „Es dauert neun Tage. Dann ruft Big Joe an.“                                          | +9 Tage       | 2         | **Brücke** (Befund des Autors)                                                       |
| 2   | ironwood-aussen.bus_silicon_bay_abfahrt (165) „Jetzt ist Januar.“                                                | +40 Tage      | 2→3       | **Brücke**                                                                           |
| 3   | maple-falls-wohnzimmer.nicht_ironwood (498) „Am Samstag klingelt es draußen.“                                    | +5 Tage       | 2         | **Brücke**                                                                           |
| 4   | maple-falls-wohnzimmer.mama_fahrt → ironwood-kantine.mama_ankunft (352) „Ihr fahrt am Samstag …“                 | +6 Tage       | 2         | **kurze Brücke** (Spieler wählt „Am Samstag“, Bildfolge der Woche ohne freies Spiel) |
| 5   | desert-springs-aussen.bahnhof_ende (232) „Zwei Tage später kommt Mama …“                                         | +2 Tage       | 3         | **Brücke** (S2)                                                                      |
| 6   | desert-springs-aussen.highway (277) „Es ist Sommer, und du bist fünfzehn.“                                       | +90 Tage      | 3→4       | **Brücke** (S2)                                                                      |
| 7   | summit-city-huette.victor_krise (428) „Am fünften Tag …“                                                         | Tage bei Ward | 4         | **Brücke** (S2)                                                                      |
| 8   | maple-falls-wohnzimmer.mama_foto (269) „Am nächsten Nachmittag …“                                                | +1 Tag        | 2         | erledigt 3494fcd3: Held geht nach oben, das Foto deckt den Sprung                    |
| 9   | riverton-pavillon.slick_clubkampf (144) „Am Sonntag regnet es“, eingang_pavillon (248) „Am Montag“               | je +1 Tag     | 2         | eine Nacht; bleibt, Satz erzählt die Nacht (S1 prüft)                                |
| 10  | maple-falls-aussen.lily_samstag (615) „Am Samstag steht ein Junge …“                                             | +1 Tag        | 1/2       | Nebenquest, eine Nacht; bleibt                                                       |
| 11  | port-delacroix-turnhalle (209), silicon-bay-lobby (112), ghost-town-aussen.weg_capital (84) „Am nächsten Morgen“ | +1 Tag        | 3/4       | eine Nacht; S2 prüft, ob der Schlaf erzählt ist                                      |
| 12  | weg-silicon-delacroix.bug (277) „Am dritten Morgen …“                                                            | +2 Tage       | 3         | ist selbst die Reise (Fähre); bleibt                                                 |
| 13  | maple-falls-dachboden.epilog (520) „Im Herbst …“                                                                 | Monate        | Nachspiel | ist schon eine Bildfolge (Epilog); bleibt                                            |

## a2) Stundensprünge (Ergänzung des Autors, 9.12.2026 abends)

Auch Sprünge um Stunden brauchen eine Brücke. Bei Stunden eher: Jemand ruft an und bittet den
Helden an einen Ort (ein neues Geschäft in einer früheren Stadt, etwas Neues zu sehen, kurz Hilfe);
der Held fährt mit Bus oder Rad hin, erlebt eine kleine Szene, so vergehen die Stunden glaubhaft.
Sprünge unter einer Stunde brauchen nichts.

**Erhebung:** `UHRFOLGE_SPRUENGE=DATEI node pipeline/abenteuer/uhrfolge-lauf.cjs --spieler
gruendlich --startwerte 1` schreibt jede Uhrstellung mit Minute vorher und nachher (neu in
uhrfolge-lauf.cjs). 70 Stellungen springen um mindestens eine Stunde. Der Mitleser zählt freie Zeit
nicht mit, die Sprünge sind also obere Grenzen. Im Spiel läuft die Uhr mit etwa 5 echten Minuten je
Spielstunde (regeln/spieluhr.ts: Tag 9 Stunden in 50 Minuten, Morgen und Abend 3 Stunden in 15).

**Maß für die Brücke** (Spielzeit, die sie füllen soll, damit die Stunden glaubhaft wirken):

| Sprung                     | Brücke                                                                                        | Spielzeit    |
| -------------------------- | --------------------------------------------------------------------------------------------- | ------------ |
| unter 1 h                  | keine                                                                                         | –            |
| 1 bis 3 h                  | **kurz:** Anruf oder Bitte, Weg mit Rad oder zu Fuß, eine kleine Szene (Hilfe, Neues ansehen) | 2 bis 3 min  |
| 4 bis 8 h                  | **mittel:** wie kurz, dazu Bus und 1 bis 2 Szenenbilder                                       | 4 bis 6 min  |
| 9 bis 14 h tagsüber        | **lang:** Ausflug mit Szene und Bildfolge (2 bis 3 Bilder)                                    | 6 bis 8 min  |
| Nacht mit erzähltem Schlaf | keine (der Schlaf ist die Brücke)                                                             | –            |
| Tage, Wochen               | **große Brücke** wie B1 bis B7 (Bildfolge, danach 60 s freies Spiel)                          | 5 bis 10 min |

Ein Sprung, der im Dialog selbst erzählt wird („Erst am nächsten Morgen hält er …“, eine Reise)
bleibt; gemeint sind Sprünge am **Anfang** eines Dialogs, direkt nach einer Spielerhandlung.

### Akt 1, Akt 2, Nachspiel (S1)

| Nr  | Stelle (Dialogbeginn)                                                                                                          | Sprung           | Brücke                                                                                                                                                                                                      | Größe  |
| --- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| H1  | maple-falls-clubraum.coach_erstes_treffen „Nach der letzten Stunde: Raum 12“                                                   | 7 → 12 Uhr, 5 h  | Mrs. Calloway bittet vor der Schule, ihr Rezept im Diner abzugeben; Rad zum Diner, Hector, dann Schulglocke (Bild `brueckeSchulflur`)                                                                       | mittel |
| H2  | cedar-creek-aussen.sterne „Mae hat das Fernrohr ausgerichtet“                                                                  | 19 → 22 Uhr, 3 h | Mae bittet, das Stativ aus der Bibliothek zum Steg zu tragen; Weg mit Mae, sie erklärt die Sternbilder                                                                                                      | kurz   |
| H3  | cedar-creek-aussen.ende_akt1 „Ihr bleibt am Bach, bis der Nachmittag vergeht“                                                  | 7 → 19 Uhr, 12 h | der Nachmittag als Bildfolge: `brueckeBachSteine` (Juno zählt Steine), `brueckeBachAbend` (Schuhe im Gras, Abendlicht)                                                                                      | lang   |
| H4  | cedar-creek-aussen.zedernwald „Es ist Oktober geworden“                                                                        | Wochen           | **große Brücke B8:** Herbst in Maple Falls (Schulanfang, Kürbisse vor Mrs. Calloways Veranda, Clubtraining; 3 Bilder); nach 60 s ruft Juno: „Morgen früh, Bus nach Cedar Creek, dann zu Fuß nach Riverton.“ | groß   |
| H5  | riverton-bahnhofshalle.uhr „Am Abend ist euer Zug weg“                                                                         | 7 → 19 Uhr, 12 h | Pops ruft: An seinem Zeitungsstand gibt es eine neue Blitzecke; zu Fuß hinüber, Blitz gegen Pops' Stammgäste, `brueckeImbissBlitz`, `brueckeRivertonAbend`                                                                  | lang   |
| H6  | riverton-pavillon.tamsin_eli „Draußen ist es längst dunkel“                                                                    | 14 → 19 Uhr, 5 h | Ray bittet, die Haltestellenliste für Tamsins Kopfrechnen abzuschreiben; Rad zur Haltestelle, kleine Szene mit Ray (Bild `brueckeHaltestelleRay`)                                                           | mittel |
| H7  | riverton-wohnwagen.slick_fluss „Draußen läuft der Fluss schwarz“                                                               | 15 → 19 Uhr, 4 h | Slick lässt dich die Tische auf der Treppe aufbauen; Szene unter der Brücke, ein Bild `brueckeTreppeTische`                                                                                                 | mittel |
| H8  | ironwood-mamas-zimmer.oma_ruth_heft „Der Abendbus rumpelt“                                                                     | 9 → 19 Uhr, 10 h | Marco ruft: Das Werksmuseum hat eine neue Vitrine mit der Grubenlampe von 1866; Führung (Bilder `brueckeMuseumVitrine`, `brueckeMuseumHalle`)                                                               | lang   |
| H9  | ironwood-kantine.feier „Big Joe holt einen Schinken“                                                                           | 10 → 19 Uhr, 9 h | Big Joe bittet, mit Priya für die Feier einzukaufen; Rad durch Ironwood, Laden, Girlanden (Bilder `brueckeFeierEinkauf`, `brueckeFeierGirlanden`)                                                           | lang   |
| H10 | ironwood-aussen.einladung „An der alten Stahlbrücke“                                                                           | 15 → 19 Uhr, 4 h | Hank zeigt die stillgelegte Walzstraße (Nicht-Schach), ein Bild `brueckeWalzstrasse`; danach wartet {rivale} an der Brücke                                                                                  | mittel |
| H11 | maple-falls-diner.pacht_abend_angebot „Am Abend ist das Diner voll“                                                            | 10 → 19 Uhr, 9 h | Hector bittet, Plakate für den Schachabend aufzuhängen; Rad durch Maple Falls, Laternen, Gespräche (Bilder `brueckePlakateMaple`, `brueckeDinerAufbau`)                                                     | lang   |
| H12 | maple-falls-wohnzimmer.diner_einladung „Am Abend nimmt Mama die Jacke“                                                         | 12 → 19 Uhr, 7 h | Lily ruft: Im Park gibt es ein neues Kreidebrett auf dem Weg; Rad hin, Partie mit Lily, Bild `brueckeKreidebrettNeu`                                                                                        | mittel |
| –   | maple-falls-wohnzimmer.mutter „In der Nacht“ (3 h), dachboden.ambrose, bibliothek.lesesaal_morgen, ankunft (Einzug, Bildfolge) | Nacht/Schlaf     | keine                                                                                                                                                                                                       | –      |

### Akt 3 und 4 (S2, Vorschläge)

| Stelle                                                                                                                              | Sprung             | Vorschlag                                                                                   | Größe       |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------- | ----------- |
| silicon-bay-akademie.lin_schweigen „Am Abend ist die Akademie fast leer“                                                            | 9 → 19, 10 h       | Rosie (Food-Truck) bittet um Hilfe beim Aufbau am Campus; Bildfolge Mittagsandrang          | lang        |
| silicon-bay-lobby.victor_falsch „Am Abend, im Hotelzimmer“                                                                          | 7 → 19, 12 h       | Dash zeigt die Glasbrücke bei Nebel; zwei Bilder                                            | lang        |
| port-delacroix-turnhalle.vorwurf_stufen „Es ist Abend geworden“                                                                     | 7 → 19, 12 h       | Miss Odile bittet, im Notzelt Decken zu verteilen; Szene mit Mama im Kittel                 | lang        |
| port-delacroix-aussen.bretter_turnhalle „Remy packt die Trompete ein“                                                               | 7 → 19, 12 h       | Remy nimmt dich zur Probe mit; Bild Probe am Kai                                            | lang        |
| desert-springs-garage.mira_weil_ich_kann „Als es dunkel wird, kommt Mira“                                                           | 7 → 19, 12 h       | Tomás bittet um Hilfe in der Garage (Reifen, Öl), Bildfolge                                 | lang        |
| weg-delacroix-desert.versoehnung_abend „Bogen aus Fels“                                                                             | 12 → 19, 7 h       | der Weg durch den Canyon selbst als Bildfolge                                               | mittel      |
| summit-city-bergstation.victor_seite „alles wird rot“                                                                               | 12 → 19, 7 h       | Seilbahnfahrt mit Dr. Falk, ein Bild Gondel                                                 | mittel      |
| pinewood-camp-aussen.lagerfeuer_abend „Am Abend lodert das Feuer“                                                                   | 12 → 19, 7 h       | Kanu mit Dex und Mae, Bild See                                                              | mittel      |
| ghost-town-saloon.fund_abzeichen „Die Nacht verbringt ihr im Saloon“                                                                | 12 → 22, 10 h      | Mr. Pruitt zeigt die Mine von außen, Bildfolge                                              | lang        |
| ghost-town-aussen.nacht_ambrose „Aus dem Saloon riecht es nach Bohnen“                                                              | 7 → 22, 15 h       | ein Tag in Ghost Town: Friedhof, Schmiede, Gehsteig, Bildfolge                              | lang        |
| capital-arena-halle.finale_angebot „Am Abend steht auf der Bühne …“                                                                 | 7 → 19, 12 h       | Nova zeigt die Stadt (Hotel, Fluss), Bildfolge                                              | lang        |
| capital-arena-halle.pause_nach_runde2, aussage (7 → 12, 5 h), halbfinale_vorher (12 → 15, 3 h)                                      | Stunden im Turnier | Turnierrunden laufen dazwischen; prüfen, ob sie gespielt sind, sonst kurze Szene am Fanshop | kurz/mittel |
| capital-arena-aussen.abschied „Der Abend ist lang und golden“                                                                       | 7 → 19, 12 h       | Siegerehrung und Stadtbummel als Bildfolge                                                  | lang        |
| crossroads, capital-arena-aussen.ankunft_zu_fuss, ghost-town.ankunft_zu_fuss, pinewood.ankunft_camp, desert-springs.bahnhof_fahrten | Reisen             | Reise selbst ist die Brücke; bleibt                                                         | –           |

## b) Die Brücken

Abwechslung: Studientage, Familie und Feiertage, Draußen ohne Schach, Klettern, Heimatfrühling,
Hüttenwoche. Jede Figur kennt der Spieler schon, als die Brücke kommt.

### B1 (Nr. 1): Studientage in der Bibliothek von Cedar Creek, danach Big Joes Anruf

- **Wer, wann:** Nach dem Clubkampf, wenn der Held am Werkstor {rivale} anspricht (heute der
  Einstieg in `kauf`): Juno liest eine Nachricht von Mrs. Okafor vor. Die Bibliothek macht
  „Studientage“ in den Herbstferien, die Zwillinge kommen auch, Übernachten im Lesesaal erlaubt.
- **Wahl:** „Hinfahren“ (Bus), oder „Später“ (Einladung bleibt im Tagebuch, Juno fragt wieder).
- **Bildfolge** (Szenenbilder, `#uhr` +3 je Bild, Licht Tag, Abend, Tag):
  1. `brueckeStudientageLesesaal`: Lesesaal bei Tag, lange Tische, Stapel alter Schachbücher,
     Mrs. Okafor mit Brille auf der Leiter, Juno und der Held lesen. „Drei Tage lang liest du
     Endspiele, bis du sie im Schlaf aufstellen kannst.“
  2. `brueckeStudientageZwillinge`: Ivy und Jonah spielen auf der Bibliothekstreppe Blitz gegen den
     Held, Herbstlaub, Abendlicht. „Ivy gewinnt zweimal, Jonah sagt, sie hat geschummelt.“
  3. `brueckeStudientageBus`: Rückfahrt im Bus, Juno schläft am Fenster, auf ihrem Schoß das
     Tagebuch mit einer neuen Seite „Studientage“. „Neun Tage nach Ironwood seid ihr wieder zu Hause.“
- **Danach:** `~ reise("mapleFalls.aussen", "start")`, Variable `studientageGesehen`.
- **Ereignis nach 60 s freiem Spiel** (S4): Das Telefon klingelt, Mama (`ironwood-aussen` neuer
  Knoten `joe_ruft_an`): „Joe hat angerufen. Sie verkaufen das Werk. Ich fahr hin. Kommst du mit?“
  → `~ reise("ironwood.aussen", …)` → der Kauf spielt als Eingang am Werkstor, ohne „Es dauert
  neun Tage“; erster Satz „Mama hält den Wagen vor dem Werkstor an.“

### B2 (Nr. 2): Weihnachten bei Oma Ruth und Big Joe in Ironwood

- **Wer, wann:** Nach Victors Einladung an der Stahlbrücke (Ende Akt 2), Anruf Mamas nach 60 s
  freiem Spiel: „Oma Ruth fragt, ob wir Weihnachten kommen. Joe auch.“
- **Wahl:** „Mitfahren“.
- **Bildfolge** (`#uhr` Dezember bis Januar, Licht Abend und Nacht, Schnee):
  1. `brueckeWeihnachtenKueche`: Oma Ruths Küche, Plätzchenbleche, Mama und Oma Ruth lachen, Juno
     mit Mehl im Gesicht. „Oma Ruth zeigt Mama, wie man Zimtsterne aussticht. Mama kann es noch.“
  2. `brueckeWeihnachtenStahlbrett`: Big Joes Garage, das Stahlbrett, Mama gegen Big Joe, Lichterkette,
     Schnee vor dem offenen Tor. „Am zweiten Feiertag spielen Mama und Joe bis nach Mitternacht.“
  3. `brueckeSilvesterWerk`: Silvester über dem stillen Werk, Feuerwerk über den Schloten, Juno mit
     Wunderkerze. „Juno schreibt mit der Wunderkerze ein J in die Luft. Es ist Januar.“
- **Danach:** zurück nach Ironwood außen an die Haltestelle; die Abfahrt bleibt das Ereignis, das
  der Spieler auslöst (Bus). In `bus_silicon_bay_abfahrt` fällt „Jetzt ist Januar“ mit `#uhr:9+40`
  weg; Junos Dezember-Szene bleibt als Rückblick.

### B3 (Nr. 3): Angeln mit Sam am Fluss, danach klingelt Juno

- **Wer, wann:** Nach Mamas „Nein“ zu Ironwood (`nicht_ironwood`), im freien Spiel nach 60 s ruft
  Sam an: „Kommst du mit an den Fluss? Mein Opa hat Angeln, und ich brauche jemanden, der still
  ist.“ (Nicht-Schach.)
- **Bildfolge** (`#uhr` +4, Licht Morgen und Abend):
  1. `brueckeAngelnSteg`: Morgennebel am Fluss bei Maple Falls, Sam und der Held am Steg mit
     Angeln, Thermoskanne. „Vier Stunden fängt keiner etwas. Sam sagt, genau so ist es richtig.“
  2. `brueckeClubraumTafel`: Clubraum, Coach Delgado schreibt die Aufstellung für Ironwood an die
     Tafel, Brett 3 leer. „Dein Name steht mit Fragezeichen an der Tafel.“
- **Danach:** freies Spiel; nach 60 s das Ereignis „Am Samstag klingelt es draußen. Juno …“
  (Rest von `nicht_ironwood`, eigener Knoten `juno_samstag`), dann wie bisher.

### B4 (Nr. 4): Mamas Woche mit dem blauen Heft

- Spielerwahl „Am Samstag mit Mama nach Ironwood fahren“ bleibt; vor der Abfahrt zwei Bilder
  ohne freies Spiel (die Wahl ist schon die Zeitbrücke):
  1. `brueckeMamaKuechentisch`: Küche nachts, Mama im Bademantel am Tisch, das blaue Heft, ein
     Taschenschach. „Jede Nacht diese Woche brennt in der Küche noch Licht.“
  2. `brueckeMamaStation`: Krankenhausflur, Mama in der Pause mit dem Taschenschach auf dem Knie.
     „Auf Station spielt sie in der Pause gegen sich selbst.“
- Dann die Autofahrt (`autofahrtIronwood`) wie bisher.

### B5 (Nr. 5, S2): Zwei Tage im Canyon mit Mira

- Mira (Desert Springs, kennt der Spieler) holt den Held nach der Nacht am Becken ab: Klettern am
  Felsbogen, Eidechsen suchen. Bilder `brueckeCanyonKlettern`, `brueckeCanyonSterne`. Danach freies
  Spiel; nach 60 s Pfiff des Morgenzugs: Mama kommt (Rest von `bahnhof_ende`).

### B6 (Nr. 6, S2): Frühling zu Hause

- Mit dem Fernbus heim (Bild `fernbusSommer` gibt es), dann Bildfolge über drei Monate:
  `brueckeKreidenacht` (Kreidenacht mit Lily im Park), `brueckeOsternJoe` (Ostern bei Big Joe und Oma
  Ruth), `brueckeZeugnis` (letzter Schultag, Juno mit Busfahrkarte). Danach zurück nach Desert
  Springs; das Ereignis nach 60 s ist Dots Hupe (Rest von `highway`).

### B7 (Nr. 7, S2): Hüttenwoche bei Ward

- Vor „Am fünften Tag“ die Tage selbst: `brueckeWardHolz` (Holz hacken im Schnee),
  `brueckeWardKamin` (Endspiele am Kamin), `brueckeWardSchneeschuh` (Schneeschuhe zur Bergstation).
  Danach freies Spiel in Summit City; nach 60 s kommt {rivale} mit dem Mann im grauen Anzug
  (`victor_krise`).

## c) Mechanik (S4)

Verzögertes Ereignis nach freiem Spiel:

- Datei `inhalte/abenteuer/zeitbruecken.json`: Liste von `{ "kennung", "wenn", "dialog",
"sekunden": 60, "klang": "telefon" }`.
- Die App zählt Sekunden **freien Spiels** (Karte sichtbar, kein Dialog, keine Partie, kein Menü,
  kein Laden), solange `wenn` gilt; bei `sekunden` startet sie den Dialog dort, wo der Held steht
  (Anruf: ohne Figur, Sprecher über das Telefon; Klingeln: Figur kommt über den Auftritt).
- Nach dem Neuladen beginnt die Zählung neu (einfach, kein Speicherformat).
- Der Dialog setzt seine Variable, damit `wenn` nicht mehr gilt.
- Prüfwerkzeug: Jede Zeitbrücke hat einen Dialog, der existiert, und eine Variable, die ihn beendet.

## d) Bildaufträge (S3, Gemini)

Szenenbilder 1024 × 768 im Stil der übrigen (`spiel/bilder/<kebab>.webp`, Marke camelCase):
B1 3 Bilder, B2 3, B3 2, B4 2 (S1); B5 2, B6 3, B7 3 (S2). Beschreibungen siehe oben.
Stundenbrücken: H1 bis H12 und B8 zusammen etwa 20 Bilder (S1), die Vorschläge für S2 etwa 15.

## e) Umsetzung

- S1: B1 bis B4 in Ink (DE und EN), sobald S4 die Mechanik hat und S3 die Bilder; bis dahin
  bleibt der Text, wie er ist (der Test `test_jedes_szenenbild_liegt_im_paket` verlangt die Bilder).
- S2: B5 bis B7.
- Prüfwerkzeuge je Brücke: uhrfolge (sprung, zeitwort), ereignisfolge, anwesenheit, sichtbarkeit,
  gehweg, textgegenstand, inkuebersetzung; Lesefassung zum Nachlesen.

## f) Stand der Umsetzung (S1, 9.12.2026 abends)

Umgesetzt (DE und EN, Bilder im privaten main):

- **B1** Studientage: `ironwood-aussen.studientage_einladung` (über {rivale} oder Graham Hale am
  Werkstor), Bildfolge, Reise nach Hause; Ereignis `joe_ruft_an` (zeitbruecken.json `joeRuftAn`),
  dritter Weg `maple-falls-wohnzimmer.joe_ruft_an_zuhause`; der Kauf ist Eingang von
  ironwood.aussen (`joeAngerufen und nicht kaufGesehen`), Questschritt 5 mit Umwegen.
- **B2** Weihnachten: `weihnachten_anruf` (zeitbruecken.json `weihnachtenAnruf`), dritter Weg an
  der Haltestelle (`weihnachten_bushalt`, Mama wartet dort seit der Einladung) und zu Hause
  (`weihnachten_zuhause`); gemeinsame Bildfolge `weihnachten_folge`; „Jetzt ist Januar“ ohne Sprung.
- **B3** Angeln: `maple-falls-aussen.angeln_einladung` (zeitbruecken.json `samAngeln`, sonst beim
  Ansprechen von Juno), nur nach dem Nein zu Hause (`angelnOffen`); „Am Samstag“ danach.
- **B4** Mamas Woche: zwei Bilder in `mama_fahrt`, die Kantine stellt `#uhr:10+2`.
- **Lange Stundenbrücken als Bildfolge im Dialog:** H3 Bach (`ende_akt1`), B8 Herbst (`zedernwald`),
  H5 Pops' Blitzecke (`riverton-bahnhofshalle.uhr`), H8 Werksmuseum (`oma_ruth_heft`), H9 Einkauf
  und Girlanden (`ironwood-kantine.feier`, nur vor dem Kauf), H11 Plakate (`pacht_abend_angebot`).
- **Gesamtsimulation:** `gesamtsimulation-zeitbruecken.cjs` spielt die Einträge von
  zeitbruecken.json beim Betreten einer Karte (Näherung für „nach einer Minute“); Lauf mit
  Startwert 1 bis zum Abspann.

Offen:

- Mechanik in der App (S4); bis dahin tragen die dritten Wege die Geschichte.
- App-Mechanik der Zeitbrücken (S4).

Kurze und mittlere Stundenbrücken (S1, 9.12.2026 nachts), jede Bitte sagt, wer bittet und wohin:

- **H12** Mama (Mittag): „Um sieben gehen wir. Bis dahin hat Lily nach dir gefragt, draußen an ihrem
  Kreidebrett.“ Freies Spiel, Szene bei Lily (`lily_kreide_neu`, #uhr:abend), dann Mama, Diner
  (`diner_los`, neue Variable `dinerLos` steuert Eingang und Mama im Diner; Hectors Rückblicke auf
  den Abend hängen jetzt an `dinerAbendErlebt`). Abends geht es ohne Umweg los.
- **H10** {rivale} am Werkstor: „Heute Abend, an der alten Stahlbrücke am Kanal.“ Juno schlägt Gus
  am Güterbahnhof vor; dort vergeht der Nachmittag (`gus_abend`, #uhr:abend); Questschritt 6 mit
  Umweg auf Gus. Abends direkt zur Einladung.
- **H7** Slick im Wohnwagen bittet, die Dosenpokale einzupacken (Szene im Dialog, keine Karte für
  die Treppe mit Auslöser).
- **H6** Tamsin bittet im Pavillon, die Partien des Tages abzuschreiben (nur tagsüber).
- **H2** Mae bittet am Steg, beim Einstellen des Fernrohrs zu helfen.
- **H1** Junos Zettel im Unterricht: „Raum 12! Nach der letzten Stunde!!“ (Schulvormittag erzählt).

H1, H2, H6 und H7 laufen als kurze Szene im Dialog, weil die Stunden dort mitten in einer Szene
liegen; H10 und H12 haben echtes freies Spiel zwischen Bitte und Ereignis.
