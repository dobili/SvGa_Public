// Ort: Summit City außen (Akt 4, Club 8): Talstation der Seilbahn, Marktplatz mit Drachenbrunnen,
// Hütten und Gipfelfelsen (Story-Bibel 27.2, Weltbeschreibung 5.10).
//
// Szenen der Bibel (Abschnitt 29): 83 Ankunft (Mama, Juno in den Sommerferien, Plakate der
// Landesmeisterschaft, Victor mit einem Mann im Anzug), 89 Sol auf dem Gipfelfelsen (Begegnung
// summitCity.sol, Uhr 3 + 2, Sprüche erlaubt, beim ersten Sieg Kühler Kopf), 90 Drachenfest (L10,
// Variante Drache: spiel/varianten/maerchenfiguren.ts, ein Drache je Seite, eingesetzt wie im
// S-Chess; Partie gegen die Bergführerin Sol, Begegnung summitCity.drachenfest).
// Einstiege wie in orte.json: ankunft_zu_fuss, sol, sol_fest, weg_desert, weg_hochebene, seilbahn,
// drachenfest, weg_crossroads, victor_ankunft.
// Ab dem Festabend (ward_bleib) sitzt Sol als solFest am Drachentisch neben dem Brunnen statt auf
// dem Gipfelfelsen, bis du beim Fest warst und danach mit Ward sprichst (drachenfestVorbei setzt
// summit-city-huette.ink; Sichtprüfung 28.11.2026: „Am Nachbartisch sitzt Sol“ stand 26 Felder vom
// Brunnen).
//
// Runde 11 (13.11.2026): Ankunft nach dem Roman (roman/akt4_teil1.md, Kapitel 48): Wolken von oben,
// Murmeltiere („Vor uns.“), acht Gesichter auf dem Plakat, das achte mit Ketchup am Kinn, Victor
// und der Bote im grauen Anzug.
//
// Variablen: ausgangSummitCitySol und nadelSummitCity setzt die Hülle (R42); victorKriseGesehen
// setzt summit-city-huette.ink, victorSeiteGegeben summit-city-bergstation.ink; die übrigen
// setzt diese Datei. Die Drachenschuppe kommt über gibFund; Ink merkt sie sich selbst.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL gibKarte(kennung)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreDracheOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Stunde der Spieluhr (App, 0 bis 23): wer nachts da ist (S2, 23.12.2026).
VAR finaleBesprochen = false
VAR saison = ""
VAR stunde = 12
VAR tageszeit = "tag"
VAR rivalin = false
VAR rivale = "Victor"
VAR rv_er = "er"
VAR rv_Er = "Er"
VAR rv_ihn = "ihn"
VAR rv_Ihn = "Ihn"
VAR rv_ihm = "ihm"
VAR rv_Ihm = "Ihm"
VAR rv_sein = "sein"
VAR rv_Sein = "Sein"
VAR victorBergstationGesprochen = false
VAR held = "Du"
VAR ankunftSummitGesehen = false
VAR solGetroffen = false
VAR solKarteGegeben = false
VAR ausgangSummitCitySol = ""
// Setzt die Hülle nach der Partie am Drachenfest (R42).
VAR ausgangSummitCityDrachenfest = ""
VAR partienSummitCityDrachenfest = 0
VAR nadelSummitCity = 0
VAR victorKriseGesehen = false
VAR victorSeiteGegeben = false
VAR varianteDracheGelernt = false
// Wer den Drachen schon vom Flohmarkt kennt (Akt 1, weg-maple-cedar.drache_erstmals, 27.12.2026), bekommt
// das Fest trotzdem ganz: Das Mädchen am Brunnen erklärt die Regel einmal (drachenregelBrunnen).
VAR dracheVonOdette = false
VAR drachenregelBrunnen = false
VAR drachenschuppeGefunden = false
// Aus summit-city-huette.ink: Nach dem Fest bietet Sol die Drachenpartie auf dem Gipfelfelsen an (13.12.2026).
VAR drachenfestVorbei = false
VAR abschiedSummitGesehen = false
// Aus summit-city-huette.ink: Ward nennt am vierten Abend das Drachenfest (nur gelesen).
VAR wardBleibGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Spruchkarten (Wunsch des Autors, 3.12.2026): Ambrose sagt bei der ersten Spruchkarte einmal, dass
// er damit nichts zu tun hat; gesetzt hier, in weg-cedar-riverton.ink, silicon-bay-aussen.ink,
// desert-springs-aussen.ink und summit-city-aussen.ink, wo die erste kommt.
VAR spruchkarteErklaert = false

// ---------------------------------------------------------------- Ankunft (Szene 83)

=== ankunft_zu_fuss ===
{ankunftSummitGesehen:
    Die Bergstraße endet an der Talstation von Summit City. Irgendwo pfeift ein Murmeltier. #sprecher:erzaehler #schwenk:sc7Talstation
    -> END
}
-> ankunft_summit

=== ankunft_summit ===
~ ankunftSummitGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 43): Keine Wolken, keine Gipfel, kein Schnee im Bild der Talstation.
Summit City liegt hoch oben in den Bergen. Holzhäuser, eine Seilbahn, die leise surrt. #sprecher:erzaehler #schwenk:sc7Talstation
// Schnee auf den Gipfeln am Nordrand seit 9.12.2026 im Bild (sc16Schneekuppe).
Es ist Juli, und auf den Gipfeln liegt Schnee. #sprecher:erzaehler #schwenk:sc16Schneekuppe
Zwischen den Häusern pfeift etwas, schrill und kurz. #sprecher:erzaehler #klang:murmeltier
Murmeltiere. Die warnen sich. #sprecher:mutter #stimmung:laechelt #schwenk:held
* [„Wovor?“]
- Vor uns. #sprecher:mutter #stimmung:lacht
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 44): Das Plakat steht an der Ortseinfahrt, nicht an der Seilbahn.
An der Ortseinfahrt glänzt ein Plakat: „Landesmeisterschaft der Jugend. Präsentiert von Perfect Move.“ Acht Gesichter. #sprecher:erzaehler #schwenk:sc12PlakatGesichter
Das zweite ist Nova. Das vierte {rivale}. #sprecher:erzaehler
Das achte bist du. #sprecher:erzaehler
Das ist von meinem Foto! Da hast du Ketchup am Kinn! #sprecher:juno #stimmung:froh
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 45): Kein Hotel und kein Bote auf der Karte; Victor (victorAnkunft) steht jetzt an der Talstation und fährt hinauf.
* [Zur Seilbahn sehen]
- An der Talstation steht {rivale}, in Weiß, das Telefon am Ohr. {rv_Er} hört zu und sagt kein Wort. #sprecher:erzaehler #schwenk:victorAnkunft
{rivale} nickt, steckt das Telefon weg und geht zur Gondel. #sprecher:erzaehler #gehe:victorAnkunft>seilbahnTal
* [„Der Trainer, der kein Mensch ist.“]
- Am anderen Ende war ein Mensch. Aber ich glaube, er ist nur der Bote. #sprecher:ambrose #stimmung:nachdenklich #schwenk:held
Die Hütte der Großmeisterin liegt am Hang über der Stadt. Mama bleibt unten. #sprecher:erzaehler
Sie hat mich in neunzehn Zügen geschlagen. Ich will ihr nicht gleich am ersten Tag begegnen. #sprecher:mutter #stimmung:nachdenklich
-> END

// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 45): {rivale} steht bei der Ankunft an der Talstation
// (Figur victorAnkunft, orte.json) und fährt im Gespräch mit der Seilbahn hinauf. Ansprechen kann man
// {rv_ihn} nur, wenn man vorher dort ist; dann telefoniert {rv_er}.
=== victor_ankunft ===
{rivale} telefoniert und dreht dir den Rücken zu. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Sol auf dem Gipfelfelsen (Szene 89)

=== sol ===
{not amplatz: -> sol_unterwegs}
{
- not solGetroffen: -> sol_erstes_treffen
- ausgangSummitCitySol == "" or ausgangSummitCitySol == "abgebrochen": -> sol_angebot
- ausgangSummitCitySol == "remis": -> sol_nach_remis
- ausgangSummitCitySol == "niederlage": -> sol_nach_niederlage
- else: -> sol_nach_sieg
}

=== sol_erstes_treffen ===
~ solGetroffen = true
// Spieltest Akt 4 (Bündel B, 8.12.2026): Wer Sol schon am Drachentisch kennt, bekommt keine
// zweite Vorstellung.
{
- drachenschuppeGefunden:
    Auf dem Gipfelfelsen steht Sol, das Kletterseil über der Schulter, ein Reisebrett und eine Uhr unter dem Arm. #sprecher:erzaehler
    Du schon wieder! Der Drache hat heute frei. #sprecher:sol #stimmung:lacht
- else:
    Auf dem Gipfelfelsen steht eine Frau mit Kletterseil über der Schulter, ein Reisebrett und eine Uhr unter dem Arm. #sprecher:erzaehler
    Sol. Bergführerin. #sprecher:sol #stimmung:laechelt
}
Wer hier oben ankommt, spielt eine Partie gegen mich. #sprecher:sol #stimmung:laechelt
Mit Uhr. Das Wetter schlägt schneller um, als man denkt. #sprecher:sol #stimmung:nachdenklich
-> sol_angebot

=== sol_angebot ===
Drei Minuten, zwei Sekunden Zuschlag. Ein Endspiel, du hast Weiß. #sprecher:sol #stimmung:laechelt
Bevor die Wolken kommen? #sprecher:sol #stimmung:laechelt
+ [„Los.“]
    {not abschiedGesehen:
        Sie redet vom Wetter, um dich zu treiben. Das Brett kennt kein Wetter. #sprecher:ambrose #stimmung:laechelt
    }
    ~ beginnePartie("summitCity.sol")
    -> END
+ {drachenfestVorbei} [„Eine mit dem Drachen.“]
    Sol zieht den Drachen aus der Jackentasche. #sprecher:erzaehler
    Den hab ich seit dem Fest immer dabei. #sprecher:sol #stimmung:lacht
    {lehreDracheOffen: -> lehre_solfels}
    ~ beginnePartie("summitCity.dracheSol")
    -> END
+ [„Nicht jetzt.“]
    Der Felsen läuft nicht weg. Die Wolken schon. #sprecher:sol #stimmung:laechelt
    -> END

=== sol_nach_sieg ===
{not solKarteGegeben:
    ~ solKarteGegeben = true
    Gewonnen, und keine Sekunde Panik. So steigt man auf einen Berg. #sprecher:sol #stimmung:froh
    Nimm die Karte. Kühler Kopf – für die Partie, in der die Uhr dich jagt. #sprecher:sol #stimmung:laechelt
    ~ gibKarte("kuehlerKopf")
    // Spruchkarten (Wunsch des Autors, 3.12.2026): Sammelbilder derselben Serie, auf denen der Spruch
    // steht; {held} sagt ihn selbst, Ambrose braucht es dafür nicht. Einmal je Spielstand (spruchkarteErklaert).
    {not spruchkarteErklaert and not abschiedGesehen:
        ~ spruchkarteErklaert = true
        Eine Spruchkarte aus derselben Serie wie dein Fingerzeig. Den Spruch sagst du selbst, das ist deine Sache, nicht meine. #sprecher:ambrose #stimmung:laechelt
    }
}
{tageszeit == "abend" or tageszeit == "nacht":Noch eine? Bis es ganz dunkel ist, reicht es.|{wetter == "schnee":Noch eine? Bis der nächste Schauer kommt, reicht es.|Noch eine? Die Sonne hält noch eine Weile.}} #sprecher:sol #stimmung:laechelt
+ [„Noch eine.“]
    ~ beginnePartie("summitCity.sol")
    -> END
+ {drachenfestVorbei} [„Eine mit dem Drachen.“]
    Sol zieht den Drachen aus der Jackentasche. #sprecher:erzaehler
    Den hab ich seit dem Fest immer dabei. #sprecher:sol #stimmung:lacht
    {lehreDracheOffen: -> lehre_solfels}
    ~ beginnePartie("summitCity.dracheSol")
    -> END
+ [„Ich steige ab.“]
    Langsam abwärts. Abwärts passieren die Unfälle. #sprecher:sol #stimmung:nachdenklich
    -> END

=== sol_nach_niederlage ===
Gewitter. Ich hab dich gewarnt. #sprecher:sol #stimmung:lacht
{wetter == "schnee":Noch mal, bevor es wieder schneit?|Noch mal, bevor es regnet?} #sprecher:sol #stimmung:lacht
+ [„Revanche.“]
    ~ beginnePartie("summitCity.sol")
    -> END
+ {drachenfestVorbei} [„Eine mit dem Drachen.“]
    Sol zieht den Drachen aus der Jackentasche. #sprecher:erzaehler
    Den hab ich seit dem Fest immer dabei. #sprecher:sol #stimmung:lacht
    {lehreDracheOffen: -> lehre_solfels}
    ~ beginnePartie("summitCity.dracheSol")
    -> END
+ [„Nicht jetzt.“]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in sol_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== sol_nach_remis ===
Remis. Der Bauer ist nicht oben angekommen. #sprecher:sol #stimmung:laechelt
{wetter == "schnee":Noch mal, bevor es wieder schneit?|Noch mal, bevor es regnet?} #sprecher:sol #stimmung:laechelt
+ [„Revanche.“]
    ~ beginnePartie("summitCity.sol")
    -> END
+ {drachenfestVorbei} [„Eine mit dem Drachen.“]
    Sol zieht den Drachen aus der Jackentasche. #sprecher:erzaehler
    Den hab ich seit dem Fest immer dabei. #sprecher:sol #stimmung:lacht
    {lehreDracheOffen: -> lehre_solfels}
    ~ beginnePartie("summitCity.dracheSol")
    -> END
+ [„Nicht jetzt.“]
    -> END

// ---------------------------------------------------------------- Seilbahn

=== seilbahn ===
{
// Lektorat 20.11.2026: „eben“ nur, bis {held} oben bei Victor war.
- victorKriseGesehen and not victorSeiteGegeben and victorBergstationGesprochen:
    Oben an der Bergstation lehnt {rivale} noch am Geländer. #sprecher:erzaehler
- victorKriseGesehen and not victorSeiteGegeben:
    // Plausibilität (11.12.2026): Ward nennt den Pfad zur Bergstation; der Wärter an der Talstation konnte {rivale} nicht sehen.
    Juno und Mama bleiben an der Talstation. #sprecher:erzaehler
    Geh du. Dich will {rv_er} sehen. #sprecher:juno #stimmung:nachdenklich
- else:
    Die Gondel schaukelt bergauf, über Tannen und Murmeltierbauten, bis über die Wolken. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Drachenfest (Szene 90, L10)

=== drachenfest ===
{
- not ankunftSummitGesehen:
    Ein Brunnen mit einem steinernen Drachen. Wasser läuft aus seinem Maul. #sprecher:erzaehler
    -> END
- not wardBleibGesehen: -> drachenfest_vorbereitung
- not drachenschuppeGefunden: -> drachenfest_erstes_mal
- else: -> drachenfest_alltag
}

// Vor dem vierten Abend (Ward: „Unten ist heute das Drachenfest“) wird das Fest erst vorbereitet;
// das Mädchen erklärt den Drachen schon hier (Lektorat Akt 4, Frage 3).
=== drachenfest_vorbereitung ===
{drachenregelErzaehlt():
    Über dem Marktplatz hängen schon die Wimpel. Bis zum Fest sind es noch ein paar Tage. #sprecher:erzaehler
    -> END
}
{not varianteDracheGelernt:
    ~ lehreDracheOffen = true
}
~ varianteDracheGelernt = true
Am Drachenbrunnen stapeln Männer Bierbänke, über dem Platz hängen schon die Wimpel. Bald ist Drachenfest. #sprecher:erzaehler
-> drachenfest_regel

=== drachenfest_erstes_mal ===
Am Abend leuchten die Laternen über dem Marktplatz. Rund um den Drachenbrunnen stehen zwanzig Bretter auf Bierbänken. #sprecher:erzaehler #uhr:abend
{drachenregelErzaehlt(): -> drachenfest_schuppe}
{not varianteDracheGelernt:
    ~ lehreDracheOffen = true
}
~ varianteDracheGelernt = true
-> drachenfest_regel

// Hat das Mädchen am Brunnen die Regel schon erklärt? Alte Spielstände kennen drachenregelBrunnen noch
// nicht; dort heißt „gelernt, aber nicht von Odette“ dasselbe.
=== function drachenregelErzaehlt() ===
~ return drachenregelBrunnen or (varianteDracheGelernt and not dracheVonOdette)

=== drachenfest_regel ===
~ drachenregelBrunnen = true
{dracheVonOdette: -> drachenfest_kenne_ich}
Ein Mädchen erklärt dir die Regel, ohne zu fragen, ob du sie hören willst. #sprecher:erzaehler
Einmal im Jahr spielt hier jeder mit dem Drachen. Der Drache zieht wie eine Dame und springt wie ein Springer. #sprecher:erzaehler #brett:drache
-> drachenfest_sage

// Vom Flohmarkt schon bekannt (27.12.2026): Das Mädchen erzählt die Sage, die Regel sitzt.
=== drachenfest_kenne_ich ===
Ein Mädchen hält dir einen Drachen aus Holz hin und holt Luft, um dir alles zu erklären. #sprecher:erzaehler
* [„Den kenne ich! Von Odette.“]
- „Die mit dem Wohnmobil?“ Das Mädchen macht große Augen. „Die nimmt jedes Jahr einen mit. Aber die Sage kennst du nicht!“ #sprecher:erzaehler
-> drachenfest_sage

=== drachenfest_sage ===
Die Sage sagt, er hat die Bergleute aus dem Stollen geführt. Deshalb darf er alles. #sprecher:erzaehler
{not abschiedGesehen:
    Eine Figur, die alles darf. Und keiner hier findet das ungerecht. #sprecher:ambrose #stimmung:lacht
}
{wardBleibGesehen: -> drachenfest_schuppe}
Das Mädchen zeigt auf die Wimpel. Am Festabend spielt die ganze Stadt, sagt sie, dann bist du dabei. #sprecher:erzaehler
-> END

=== drachenfest_schuppe ===
// Die Schuppe gibt Sol erst am Tisch (drachenfest_wahl), wenn der Held dort sitzt.
-> drachenfest_angebot

=== drachenfest_angebot ===
// Nach der ersten Partie nur Sols Einladung, nicht noch einmal die Einführung (Spieltest Akt 4).
{ausgangSummitCityDrachenfest != "":
    Sol winkt dich wieder an ihren Tisch. Der Drache liegt schon neben dem Brett. #sprecher:erzaehler #gehe:held>solFest
    -> drachenfest_wahl
}
Du schaust an einem Tisch zu. Ein Bergführer fängt den Drachen mit zwei Bauern, und die Kinder johlen. #sprecher:erzaehler
Am Nachbartisch sitzt Sol und winkt dich heran. Ein Platz ist frei, der Drache liegt schon neben dem Brett. #sprecher:erzaehler #gehe:held>solFest
Der Drache kommt aufs Brett, wenn eine Figur von der Grundreihe zum ersten Mal zieht. Dann steht er auf ihrem Feld. #sprecher:sol #stimmung:laechelt
{not abschiedGesehen:
    Mit zwei Bauern hat er ihn gefangen. Merk dir das. #sprecher:ambrose #stimmung:laechelt
}
-> drachenfest_wahl

=== drachenfest_wahl ===
{not drachenschuppeGefunden:
    ~ drachenschuppeGefunden = true
    // Plausibilität Nebenquests (11.12.2026): Die Schuppe gibt Sol am Festtisch; das Mädchen vom Brunnen ist abends nicht da.
    Sol drückt dir eine Schuppe aus grünem Glas in die Hand. Für alle, die zum ersten Mal mitmachen. #sprecher:erzaehler
    ~ gibFund("drachenschuppe")
}
+ [Hinsetzen und spielen]
    {lehreDracheOffen: -> lehre_sol}
    ~ beginnePartie("summitCity.drachenfest")
    -> END
+ [„Später.“]
    Die Bretter stehen hier bis Mitternacht. #sprecher:sol #stimmung:laechelt
    -> END

// Nach der Partie am Drachenfest (Begegnung summitCity.drachenfest, „danach“).
=== drachenfest_danach ===
{lehrpartieGespielt: -> lehre_sol_danach}
{ausgangSummitCityDrachenfest:
- "sieg":
    Sol lacht und schiebt dir ihren Drachen über den Tisch. Die Kinder am Nebentisch klatschen. #sprecher:erzaehler
    Den hast du dir verdient. Am Fest gewinnt, wer den Drachen zuletzt noch hat. #sprecher:sol #stimmung:lacht
- "remis":
    Remis am Drachenfest. Das bringt Glück für das ganze Jahr, sagt man hier. #sprecher:sol #stimmung:laechelt
- else:
    Mein Drache war schneller. Er ist immer schneller, wenn man ihn zu früh holt. #sprecher:sol #stimmung:laechelt
}
{not abschiedGesehen and partienSummitCityDrachenfest <= 1:
    Du hast gegen einen Drachen gespielt. Das hätte mir im Kaffeehaus keiner geglaubt. #sprecher:ambrose #stimmung:lacht
}
+ [„Noch eine Partie.“]
    ~ beginnePartie("summitCity.drachenfest")
    -> END
+ [„Danke, Sol.“]
    -> END

// Sol am Drachentisch (Figur solFest, nur am Festabend): Wer sie anspricht, kommt zum Fest; nach
// „Später.“ wartet der Platz am Brett noch.
=== sol_fest ===
{not drachenschuppeGefunden: -> drachenfest}
Sol schiebt den Drachen neben dem Brett zurecht. Der Platz gegenüber ist noch frei. #sprecher:erzaehler
Noch eine mit dem Drachen? Die Bretter stehen bis Mitternacht. #sprecher:sol #stimmung:laechelt
+ [Hinsetzen und spielen]
    {lehreDracheOffen: -> lehre_sol}
    ~ beginnePartie("summitCity.drachenfest")
    -> END
+ [„Später.“]
    -> END

=== drachenfest_alltag ===
{~Der Marktplatz ist wieder ruhig. Nur der Drache am Brunnen hält die Stellung.|{wetter == "schnee":Auf dem Brunnenrand liegt Schnee. Der Drache trägt eine weiße Mütze.|Irgendwo hinter dem Brunnen pfeift ein Murmeltier.}|Die Wimpel vom Fest hängen noch. Der Drache am Brunnen sieht aus, als hätte er gewonnen.} #sprecher:erzaehler
+ {stunde >= 10 and stunde < 21 and (stunde >= 18 or not drachenfestVorbei) and not (saison == "winter" and abschiedGesehen and solKarteGegeben)} [Am Festtisch eine Partie mit dem Drachen spielen]
    -> drachenfest_angebot
+ [Weitergehen]
    -> END

// ---------------------------------------------------------------- Wege

=== weg_desert ===
Die Bergstraße windet sich hinunter, Richtung Wüste. #sprecher:erzaehler
-> END

=== weg_hochebene ===
// Seit dem 15.11.2026 beginnt der Weg zur Hochebene am Westrand der Alm statt an der Bergstraße
// (Weltpuzzle: der Abzweig kreuzte sonst den Weg zu den Geysiren).
Am Westrand der Alm wird das Pflaster zu Schotter. Von hier geht es auf die Hochebene, zur Schule und zur Werkstatt. #sprecher:erzaehler
Rote Felstürme, und darüber kreisen Falken. #sprecher:erzaehler
-> END

=== weg_crossroads ===
// S5, Spieltest 0.3.185 (10.12.2026): Vor der achten Nadel sperrt orte.json nur die Reise; der Abschied wartet.
{nadelSummitCity < 1:
    Am Ortsausgang führt die Straße hinunter zu den Geysiren. Erst die Nadel von Summit City, dann geht es weiter. #sprecher:erzaehler
    -> END
}
{abschiedSummitGesehen:
    Hinter Summit City wird die Straße flacher. Weit vorn dampft der Boden. #sprecher:erzaehler
    -> END
}
~ abschiedSummitGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 21): Juno geht vor zum Ortsausgang (Begleiter gehen seit 0.3.178 geführt, begleiterweg.ts).
Am Ortsausgang schultert Mama den Rucksack. Juno tritt schon von einem Bein aufs andere. #sprecher:erzaehler #gehe:juno>7,58
Die Seite für die achte Nadel ist voll. Jetzt fehlt nur noch die Meisterschaft. #sprecher:juno #stimmung:froh
Bis zur Capital Arena sind es noch ein paar Tage. Über die Geysire, dann nach Crossroads. #sprecher:mutter #stimmung:nachdenklich
Hinter Summit City wird die Straße flacher. Weit vorn dampft der Boden. #sprecher:erzaehler
-> END

// >>> Runde 6 (mittel-4)
VAR ambroseSprichtWieder = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR hierKarte = ""
// Wetter der Außenkarte (oberwelt/kartenjahreszeit.ts): nach dem Abschied im Winter liegt Schnee.
VAR wetter = ""

=== plakat ===
{finaleBesprochen:An der Ortseinfahrt steht noch das Plakat vom Finale. Unter „Wir fahren hin!“ steht jetzt, auch mit Bleistift: „Wir waren da.“|Ein Plakat an der Ortseinfahrt: „Landesmeisterschaft – Finale in der Capital Arena“. Darunter hat jemand mit Bleistift geschrieben: „Wir fahren hin!“} #sprecher:erzaehler
-> END

=== fernrohr ===
// Bild Tal mit Gondel (Spieltest P6 Akt 4, 8.12.2026), taghell: nur am Tag und Morgen (tageszeit, regeln/ortstreue.ts).
{tageszeit == "tag" or tageszeit == "morgen":
    Vom Felsplateau sieht man über das ganze Tal. Die Gondel hängt wie eine Figur am Faden über dem Abgrund. #sprecher:erzaehler #bild:talGondel
- else:
    Vom Felsplateau sieht man über das ganze Tal. Die Gondel hängt wie eine Figur am Faden über dem Abgrund. #sprecher:erzaehler
}
{ambroseSprichtWieder:
    {not abschiedGesehen:
        Von hier oben sieht das Tal aus wie ein Brett nach der Eröffnung. Alles steht noch, nichts ist entschieden. #sprecher:ambrose #stimmung:nachdenklich
    }
}
-> END
// <<< Runde 6 (mittel-4)

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt sol zu manchen Stunden
// woanders hin (Parkbank in der Stadt);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== sol_unterwegs ===
{
- hierKarte == "summitCity.bergladen":
    Sol steht im Bergladen vor dem Regal mit den Seilen und prüft einen Karabiner. #sprecher:erzaehler
    Neues Seil? Nein. Das alte hält noch. Um zehn bin ich am Fels. #sprecher:sol #stimmung:laechelt
- tageszeit == "tag":
    Sol steht an einer Bierbank und isst ein Brot, Magnesia an den Fingern. #sprecher:erzaehler
    Mittag. Um eins geht es wieder an den Fels. #sprecher:sol #stimmung:laechelt
- else:
    Sol sitzt auf einer Parkbank in der Stadt, das Kletterseil aufgerollt neben sich, und kühlt die Finger an einer Flasche. #sprecher:erzaehler
    Der Gipfel steht morgen auch noch. #sprecher:sol #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_sol ===
Beim ersten Mal gehen wir den leichten Weg. Ich sichere dich, und es zählt nicht. #sprecher:sol #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreDracheOffen = false
    ~ beginneLehrpartie("summitCity.drachenfest")
    -> END
+ [„Gleich richtig.“]
    ~ lehreDracheOffen = false
    ~ beginnePartie("summitCity.drachenfest")
    -> END

=== lehre_sol_danach ===
{lehrpartieAusgang:
- "sieg": Oben angekommen. Der Drache mag dich. #sprecher:sol #stimmung:froh
- "remis": Remis auf dem leichten Weg. Der steile kommt noch. #sprecher:sol #stimmung:laechelt
- "abgebrochen":
    ~ lehreDracheOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:sol #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Umgekehrt. Das ist am Berg nie falsch.|Auch der leichte Weg hat Steine. Hol den Drachen nicht zu früh.} #sprecher:sol #stimmung:nachdenklich
}
Jetzt aber richtig? #sprecher:sol #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("summitCity.drachenfest")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== lehre_solfels ===
Beim ersten Mal gehen wir den leichten Weg. Ich sichere dich, und es zählt nicht. #sprecher:sol #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreDracheOffen = false
    ~ beginneLehrpartie("summitCity.dracheSol")
    -> END
+ [„Gleich richtig.“]
    ~ lehreDracheOffen = false
    ~ beginnePartie("summitCity.dracheSol")
    -> END
