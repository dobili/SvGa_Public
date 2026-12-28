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
    The mountain road ends at the Summit City valley station. Somewhere a marmot whistles. #sprecher:erzaehler #schwenk:sc7Talstation
    -> END
}
-> ankunft_summit

=== ankunft_summit ===
~ ankunftSummitGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 43): Keine Wolken, keine Gipfel, kein Schnee im Bild der Talstation.
Summit City lies high up in the mountains. Wooden houses, a cable car humming quietly. #sprecher:erzaehler #schwenk:sc7Talstation
// Schnee auf den Gipfeln am Nordrand seit 9.12.2026 im Bild (sc16Schneekuppe).
It's July, and there's snow on the peaks. #sprecher:erzaehler #schwenk:sc16Schneekuppe
Something whistles between the houses, shrill and short. #sprecher:erzaehler #klang:murmeltier
Marmots. They're warning each other. #sprecher:mutter #stimmung:laechelt #schwenk:held
* [“About what?”]
- About us. #sprecher:mutter #stimmung:lacht
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 44): Das Plakat steht an der Ortseinfahrt, nicht an der Seilbahn.
At the edge of town a poster gleams: “State Youth Championship. Presented by Perfect Move.” Eight faces. #sprecher:erzaehler #schwenk:sc12PlakatGesichter
The second is Nova. The fourth is {rivale}. #sprecher:erzaehler
The eighth is you. #sprecher:erzaehler
That's from my photo! You've got ketchup on your chin! #sprecher:juno #stimmung:froh
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 45): Kein Hotel und kein Bote auf der Karte; Victor (victorAnkunft) steht jetzt an der Talstation und fährt hinauf.
* [Look over at the cable car]
- At the valley station stands {rivale}, all in white, the phone to {rv_sein} ear. {rv_Er} listens and says nothing. #sprecher:erzaehler #schwenk:victorAnkunft
{rivale} nods, puts the phone away and walks to the gondola. #sprecher:erzaehler #gehe:victorAnkunft>seilbahnTal
* [“The trainer who isn't a person.”]
- The one on the other end was a person. But I think he's only the messenger. #sprecher:ambrose #stimmung:nachdenklich #schwenk:held
The grandmaster's hut is up on the slope above the town. Mom stays down here. #sprecher:erzaehler
She beat me in nineteen moves. I don't want to run into her on the very first day. #sprecher:mutter #stimmung:nachdenklich
-> END

// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 45): {rivale} steht bei der Ankunft an der Talstation
// (Figur victorAnkunft, orte.json) und fährt im Gespräch mit der Seilbahn hinauf. Ansprechen kann man
// {rv_ihn} nur, wenn man vorher dort ist; dann telefoniert {rv_er}.
=== victor_ankunft ===
{rivale} is on the phone and has turned away from you. #sprecher:erzaehler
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
    Sol stands on the summit rock, her climbing rope over her shoulder, a travel board and a clock under her arm. #sprecher:erzaehler
    You again! The dragon has the day off. #sprecher:sol #stimmung:lacht
- else:
    On the summit rock stands a woman with a climbing rope over her shoulder, a travel board and a clock under her arm. #sprecher:erzaehler
    Sol. Mountain guide. #sprecher:sol #stimmung:laechelt
}
Anyone who makes it up here plays a game against me. #sprecher:sol #stimmung:laechelt
With a clock. The weather turns faster than you think. #sprecher:sol #stimmung:nachdenklich
-> sol_angebot

=== sol_angebot ===
Three minutes, two-second increment. An endgame, you have White. #sprecher:sol #stimmung:laechelt
Before the clouds come in? #sprecher:sol #stimmung:laechelt
+ [“Let's go.”]
    {not abschiedGesehen:
        She talks about the weather to rush you. The board doesn't know any weather. #sprecher:ambrose #stimmung:laechelt
    }
    ~ beginnePartie("summitCity.sol")
    -> END
+ {drachenfestVorbei} [“One with the dragon.”]
    Sol pulls the dragon out of her jacket pocket. #sprecher:erzaehler
    I've carried it since the festival. #sprecher:sol #stimmung:lacht
    {lehreDracheOffen: -> lehre_solfels}
    ~ beginnePartie("summitCity.dracheSol")
    -> END
+ [“Not now.”]
    The rock isn't going anywhere. The clouds are. #sprecher:sol #stimmung:laechelt
    -> END

=== sol_nach_sieg ===
{not solKarteGegeben:
    ~ solKarteGegeben = true
    You won, and not one second of panic. That's how you climb a mountain. #sprecher:sol #stimmung:froh
    Take this card. Cool Head – for the game where the clock is chasing you. #sprecher:sol #stimmung:laechelt
    ~ gibKarte("kuehlerKopf")
    // Spruchkarten (Wunsch des Autors, 3.12.2026): Sammelbilder derselben Serie, auf denen der Spruch
    // steht; {held} sagt ihn selbst, Ambrose braucht es dafür nicht. Einmal je Spielstand (spruchkarteErklaert).
    {not spruchkarteErklaert and not abschiedGesehen:
        ~ spruchkarteErklaert = true
        A saying card from the same series as your Pointer. You say the saying yourself, that's your business, not mine. #sprecher:ambrose #stimmung:laechelt
    }
}
{tageszeit == "abend" or tageszeit == "nacht":Another one? There's still time before it's all the way dark.|{wetter == "schnee":Another one? There's time before the next flurry.|Another one? The sun will hold a while longer.}} #sprecher:sol #stimmung:laechelt
+ [“Another one.”]
    ~ beginnePartie("summitCity.sol")
    -> END
+ {drachenfestVorbei} [“One with the dragon.”]
    Sol pulls the dragon out of her jacket pocket. #sprecher:erzaehler
    I've carried it since the festival. #sprecher:sol #stimmung:lacht
    {lehreDracheOffen: -> lehre_solfels}
    ~ beginnePartie("summitCity.dracheSol")
    -> END
+ [“I'm heading down.”]
    Slowly on the way down. Going down is when the accidents happen. #sprecher:sol #stimmung:nachdenklich
    -> END

=== sol_nach_niederlage ===
Thunderstorm. I warned you. #sprecher:sol #stimmung:lacht
{wetter == "schnee":Again, before it snows some more?|Again, before it rains?} #sprecher:sol #stimmung:lacht
+ [“Rematch.”]
    ~ beginnePartie("summitCity.sol")
    -> END
+ {drachenfestVorbei} [“One with the dragon.”]
    Sol pulls the dragon out of her jacket pocket. #sprecher:erzaehler
    I've carried it since the festival. #sprecher:sol #stimmung:lacht
    {lehreDracheOffen: -> lehre_solfels}
    ~ beginnePartie("summitCity.dracheSol")
    -> END
+ [“Not now.”]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in sol_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== sol_nach_remis ===
A draw. The pawn didn't make it to the top. #sprecher:sol #stimmung:laechelt
{wetter == "schnee":Again, before it snows some more?|Again, before it rains?} #sprecher:sol #stimmung:laechelt
+ [“Rematch.”]
    ~ beginnePartie("summitCity.sol")
    -> END
+ {drachenfestVorbei} [“One with the dragon.”]
    Sol pulls the dragon out of her jacket pocket. #sprecher:erzaehler
    I've carried it since the festival. #sprecher:sol #stimmung:lacht
    {lehreDracheOffen: -> lehre_solfels}
    ~ beginnePartie("summitCity.dracheSol")
    -> END
+ [“Not now.”]
    -> END

// ---------------------------------------------------------------- Seilbahn

=== seilbahn ===
{
// Lektorat 20.11.2026: „eben“ nur, bis {held} oben bei Victor war.
- victorKriseGesehen and not victorSeiteGegeben and victorBergstationGesprochen:
    Up at the mountain station, {rivale} is still leaning on the railing. #sprecher:erzaehler
- victorKriseGesehen and not victorSeiteGegeben:
    // Plausibilität (11.12.2026): Ward nennt den Pfad zur Bergstation; der Wärter an der Talstation konnte {rivale} nicht sehen.
    Juno and Mom stay at the valley station. #sprecher:erzaehler
    You go. It's you {rv_er} wants to see. #sprecher:juno #stimmung:nachdenklich
- else:
    The gondola sways uphill, over fir trees and marmot burrows, until it's above the clouds. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Drachenfest (Szene 90, L10)

=== drachenfest ===
{
- not ankunftSummitGesehen:
    A fountain with a stone dragon. Water runs from its mouth. #sprecher:erzaehler
    -> END
- not wardBleibGesehen: -> drachenfest_vorbereitung
- not drachenschuppeGefunden: -> drachenfest_erstes_mal
- else: -> drachenfest_alltag
}

// Vor dem vierten Abend (Ward: „Unten ist heute das Drachenfest“) wird das Fest erst vorbereitet;
// das Mädchen erklärt den Drachen schon hier (Lektorat Akt 4, Frage 3).
=== drachenfest_vorbereitung ===
{drachenregelErzaehlt():
    The pennants are already hanging over the market square. The festival is still a few days off. #sprecher:erzaehler
    -> END
}
{not varianteDracheGelernt:
    ~ lehreDracheOffen = true
}
~ varianteDracheGelernt = true
At the dragon fountain, men are stacking picnic tables, and the pennants are already up over the square. The Dragon Festival is coming soon. #sprecher:erzaehler
-> drachenfest_regel

=== drachenfest_erstes_mal ===
In the evening the lanterns glow over the market square. Around the dragon fountain, twenty boards stand on picnic tables. #sprecher:erzaehler #uhr:abend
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
A girl explains the rule to you without asking whether you want to hear it. #sprecher:erzaehler
Once a year, everyone here plays with the dragon. The dragon moves like a queen and jumps like a knight. #sprecher:erzaehler #brett:drache
-> drachenfest_sage

// Vom Flohmarkt schon bekannt (27.12.2026): Das Mädchen erzählt die Sage, die Regel sitzt.
=== drachenfest_kenne_ich ===
A girl holds a wooden dragon out to you and takes a breath to explain everything. #sprecher:erzaehler
* [“I know that one! Odette showed me.”]
- “The one with the RV?” The girl's eyes go wide. “She takes one home every year. But you don't know the legend!” #sprecher:erzaehler
-> drachenfest_sage

=== drachenfest_sage ===
The legend says it led the miners out of the tunnel. That's why it's allowed to do everything. #sprecher:erzaehler
{not abschiedGesehen:
    A piece that's allowed to do everything. And nobody here thinks that's unfair. #sprecher:ambrose #stimmung:lacht
}
{wardBleibGesehen: -> drachenfest_schuppe}
The girl points at the pennants. On festival night the whole town plays, she says, and then you'll be part of it. #sprecher:erzaehler
-> END

=== drachenfest_schuppe ===
// Die Schuppe gibt Sol erst am Tisch (drachenfest_wahl), wenn der Held dort sitzt.
-> drachenfest_angebot

=== drachenfest_angebot ===
// Nach der ersten Partie nur Sols Einladung, nicht noch einmal die Einführung (Spieltest Akt 4).
{ausgangSummitCityDrachenfest != "":
    Sol waves you back to her table. The dragon is already lying next to the board. #sprecher:erzaehler #gehe:held>solFest
    -> drachenfest_wahl
}
You watch at one table. A mountain guide traps the dragon with two pawns, and the kids cheer. #sprecher:erzaehler
At the next table sits Sol, waving you over. There's a free seat, and the dragon is already lying next to the board. #sprecher:erzaehler #gehe:held>solFest
The dragon comes onto the board when a piece moves off the back rank for the first time. Then it stands on that piece's square. #sprecher:sol #stimmung:laechelt
{not abschiedGesehen:
    He trapped it with two pawns. Remember that. #sprecher:ambrose #stimmung:laechelt
}
-> drachenfest_wahl

=== drachenfest_wahl ===
{not drachenschuppeGefunden:
    ~ drachenschuppeGefunden = true
    // Plausibilität Nebenquests (11.12.2026): Die Schuppe gibt Sol am Festtisch; das Mädchen vom Brunnen ist abends nicht da.
    Sol presses a scale of green glass into your hand. For everyone playing for the first time. #sprecher:erzaehler
    ~ gibFund("drachenschuppe")
}
+ [Sit down and play]
    {lehreDracheOffen: -> lehre_sol}
    ~ beginnePartie("summitCity.drachenfest")
    -> END
+ [“Later.”]
    The boards stay out here until midnight. #sprecher:sol #stimmung:laechelt
    -> END

// Nach der Partie am Drachenfest (Begegnung summitCity.drachenfest, „danach“).
=== drachenfest_danach ===
{lehrpartieGespielt: -> lehre_sol_danach}
{ausgangSummitCityDrachenfest:
- "sieg":
    Sol laughs and slides her dragon across the table to you. The kids at the next table applaud. #sprecher:erzaehler
    You earned that one. At the festival, whoever still has their dragon at the end wins. #sprecher:sol #stimmung:lacht
- "remis":
    A draw at the Dragon Festival. That brings luck for the whole year, people here say. #sprecher:sol #stimmung:laechelt
- else:
    My dragon was faster. It's always faster when you bring yours out too early. #sprecher:sol #stimmung:laechelt
}
{not abschiedGesehen and partienSummitCityDrachenfest <= 1:
    You played against a dragon. Nobody in the coffeehouse would have believed me. #sprecher:ambrose #stimmung:lacht
}
+ [“Another game.”]
    ~ beginnePartie("summitCity.drachenfest")
    -> END
+ [“Thanks, Sol.”]
    -> END

// Sol am Drachentisch (Figur solFest, nur am Festabend): Wer sie anspricht, kommt zum Fest; nach
// „Später.“ wartet der Platz am Brett noch.
=== sol_fest ===
{not drachenschuppeGefunden: -> drachenfest}
Sol straightens the dragon beside the board. The seat across from her is still free. #sprecher:erzaehler
Another one with the dragon? The boards stay out until midnight. #sprecher:sol #stimmung:laechelt
+ [Sit down and play]
    {lehreDracheOffen: -> lehre_sol}
    ~ beginnePartie("summitCity.drachenfest")
    -> END
+ [“Later.”]
    -> END

=== drachenfest_alltag ===
{~The market square is quiet again. Only the dragon on the fountain holds its position.|{wetter == "schnee":Snow lies on the rim of the fountain. The dragon is wearing a white cap.|Somewhere behind the fountain a marmot whistles.}|The pennants from the festival are still up. The dragon on the fountain looks as if it had won.} #sprecher:erzaehler
+ {stunde >= 10 and stunde < 21 and (stunde >= 18 or not drachenfestVorbei) and not (saison == "winter" and abschiedGesehen and solKarteGegeben)} [Play a game with the dragon at the festival table]
    -> drachenfest_angebot
+ [Move on]
    -> END

// ---------------------------------------------------------------- Wege

=== weg_desert ===
The mountain road winds down toward the desert. #sprecher:erzaehler
-> END

=== weg_hochebene ===
// Seit dem 15.11.2026 beginnt der Weg zur Hochebene am Westrand der Alm statt an der Bergstraße
// (Weltpuzzle: der Abzweig kreuzte sonst den Weg zu den Geysiren).
At the western edge of the alpine meadow the paving turns to gravel. From here the way leads up to the high plateau, to the school and the workshop. #sprecher:erzaehler
Red rock towers, and falcons circling above them. #sprecher:erzaehler
-> END

=== weg_crossroads ===
// S5, Spieltest 0.3.185 (10.12.2026): Vor der achten Nadel sperrt orte.json nur die Reise; der Abschied wartet.
{nadelSummitCity < 1:
    At the edge of town the road leads down to the geysers. First the Summit City pin, then onward. #sprecher:erzaehler
    -> END
}
{abschiedSummitGesehen:
    Past Summit City the road levels out. Far ahead, the ground is steaming. #sprecher:erzaehler
    -> END
}
~ abschiedSummitGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 21): Juno steht direkt neben dem Helden (Begleiter gehen keine #gehe).
At the edge of town Mom shoulders her backpack. Juno is already hopping from one foot to the other. #sprecher:erzaehler #gehe:juno>7,58
The page for the eighth pin is full. Now all that's left is the championship. #sprecher:juno #stimmung:froh
It's still a few days to the Capital Arena. Past the geysers, then on to Crossroads. #sprecher:mutter #stimmung:nachdenklich
Past Summit City the road levels out. Far ahead, the ground is steaming. #sprecher:erzaehler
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
{finaleBesprochen:The poster for the final is still up at the edge of town. Below “We're going!” someone has added, also in pencil: “We were there.”|A poster at the edge of town: “State Championship – Final at the Capital Arena.” Underneath, someone has written in pencil: “We're going!”} #sprecher:erzaehler
-> END

=== fernrohr ===
// Bild Tal mit Gondel (Spieltest P6 Akt 4, 8.12.2026), taghell: nur am Tag und Morgen (tageszeit, regeln/ortstreue.ts).
{tageszeit == "tag" or tageszeit == "morgen":
    From the rock plateau you can see over the whole valley. The gondola hangs over the drop like a piece on a string. #sprecher:erzaehler #bild:talGondel
- else:
    From the rock plateau you can see over the whole valley. The gondola hangs over the drop like a piece on a string. #sprecher:erzaehler
}
{ambroseSprichtWieder:
    {not abschiedGesehen:
        From up here the valley looks like a board after the opening. Everything is still standing, nothing is decided. #sprecher:ambrose #stimmung:nachdenklich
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
    Sol is standing in the mountain shop at the rack of ropes, checking a carabiner. #sprecher:erzaehler
    New rope? No. The old one still holds. At ten I'm on the rock. #sprecher:sol #stimmung:laechelt
- tageszeit == "tag":
    Sol is standing at a picnic table eating a sandwich, chalk on her fingers. #sprecher:erzaehler
    Lunch. At one it's back to the rock. #sprecher:sol #stimmung:laechelt
- else:
    Sol is sitting on a park bench in town, her climbing rope coiled beside her, cooling her fingers on a bottle. #sprecher:erzaehler
    The summit will still be there tomorrow. #sprecher:sol #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_sol ===
The first time, we'll take the easy trail. I'll hold the rope, and it doesn't count. #sprecher:sol #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreDracheOffen = false
    ~ beginneLehrpartie("summitCity.drachenfest")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreDracheOffen = false
    ~ beginnePartie("summitCity.drachenfest")
    -> END

=== lehre_sol_danach ===
{lehrpartieAusgang:
- "sieg": You reached the top. The dragon likes you. #sprecher:sol #stimmung:froh
- "remis": A draw on the easy trail. The steep one's still ahead. #sprecher:sol #stimmung:laechelt
- "abgebrochen":
    ~ lehreDracheOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:sol #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":You turned back. On a mountain, that's never wrong.|Even the easy trail has rocks. Don't bring the dragon out too early.} #sprecher:sol #stimmung:nachdenklich
}
Now for real? #sprecher:sol #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("summitCity.drachenfest")
    -> END
+ [“Not now.”]
    -> END

=== lehre_solfels ===
The first time, we'll take the easy trail. I'll hold the rope, and it doesn't count. #sprecher:sol #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreDracheOffen = false
    ~ beginneLehrpartie("summitCity.dracheSol")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreDracheOffen = false
    ~ beginnePartie("summitCity.dracheSol")
    -> END
