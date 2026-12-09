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

| Nr | Stelle | Sprung | Akt | Wertung |
| -- | ------ | ------ | --- | ------- |
| 1 | ironwood-aussen.kauf (317) „Es dauert neun Tage. Dann ruft Big Joe an.“ | +9 Tage | 2 | **Brücke** (Befund des Autors) |
| 2 | ironwood-aussen.bus_silicon_bay_abfahrt (165) „Jetzt ist Januar.“ | +40 Tage | 2→3 | **Brücke** |
| 3 | maple-falls-wohnzimmer.nicht_ironwood (498) „Am Samstag klingelt es draußen.“ | +5 Tage | 2 | **Brücke** |
| 4 | maple-falls-wohnzimmer.mama_fahrt → ironwood-kantine.mama_ankunft (352) „Ihr fahrt am Samstag …“ | +6 Tage | 2 | **kurze Brücke** (Spieler wählt „Am Samstag“, Bildfolge der Woche ohne freies Spiel) |
| 5 | desert-springs-aussen.bahnhof_ende (232) „Zwei Tage später kommt Mama …“ | +2 Tage | 3 | **Brücke** (S2) |
| 6 | desert-springs-aussen.highway (277) „Es ist Sommer, und du bist fünfzehn.“ | +90 Tage | 3→4 | **Brücke** (S2) |
| 7 | summit-city-huette.victor_krise (428) „Am fünften Tag …“ | Tage bei Ward | 4 | **Brücke** (S2) |
| 8 | maple-falls-wohnzimmer.mama_foto (269) „Am nächsten Nachmittag …“ | +1 Tag | 2 | erledigt 3494fcd3: Held geht nach oben, das Foto deckt den Sprung |
| 9 | riverton-pavillon.slick_clubkampf (144) „Am Sonntag regnet es“, eingang_pavillon (248) „Am Montag“ | je +1 Tag | 2 | eine Nacht; bleibt, Satz erzählt die Nacht (S1 prüft) |
| 10 | maple-falls-aussen.lily_samstag (615) „Am Samstag steht ein Junge …“ | +1 Tag | 1/2 | Nebenquest, eine Nacht; bleibt |
| 11 | port-delacroix-turnhalle (209), silicon-bay-lobby (112), ghost-town-aussen.weg_capital (84) „Am nächsten Morgen“ | +1 Tag | 3/4 | eine Nacht; S2 prüft, ob der Schlaf erzählt ist |
| 12 | weg-silicon-delacroix.bug (277) „Am dritten Morgen …“ | +2 Tage | 3 | ist selbst die Reise (Fähre); bleibt |
| 13 | maple-falls-dachboden.epilog (520) „Im Herbst …“ | Monate | Nachspiel | ist schon eine Bildfolge (Epilog); bleibt |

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

## e) Umsetzung

- S1: B1 bis B4 in Ink (DE und EN), sobald S4 die Mechanik hat und S3 die Bilder; bis dahin
  bleibt der Text, wie er ist (der Test `test_jedes_szenenbild_liegt_im_paket` verlangt die Bilder).
- S2: B5 bis B7.
- Prüfwerkzeuge je Brücke: uhrfolge (sprung, zeitwort), ereignisfolge, anwesenheit, sichtbarkeit,
  gehweg, textgegenstand, inkuebersetzung; Lesefassung zum Nachlesen.
