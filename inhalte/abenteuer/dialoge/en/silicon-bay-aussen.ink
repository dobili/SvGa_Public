// Ort: Silicon Bay, Campus mit Glasgebäuden, Food-Truck und Bank (Akt 3). Figuren: Dash, Rosie.
//
// Szenen der Story-Bibel (Abschnitt 20): 53 Glas und Licht (Ankunft, akt3.ankunftSiliconBay),
// 54 Dash am Food-Truck (Begegnung siliconBay.dash, Sprüche S1 bis S4, beim ersten Sieg die Karte
// gruebelfalle), 61 Die Nacht mit dem Tablet (Auslöser hotel, akt3.ambroseGebannt), dazu die Fähre
// nach Port Delacroix (nach der Clubnadel). Den Bus zurück nach Ironwood gibt es seit dem 9.11.2026
// nicht mehr (in der Stadt fährt kein Bus, Ortsdokument silicon-bay.md 1.6); sein Knoten ist entfernt.
// Einstiege wie in orte.json: ankunft_zu_fuss, dash, rosie, glasbruecke, hotel, faehre. Rosie öffnet
// nach dem Gespräch ihren Laden (siliconBay.foodtruck).
//
// Runde 11 (13.11.2026): Ankunft, Dash und Rosie nach dem Roman (roman/akt3_teil1.md, Kapitel 31):
// Victor holt euch ab („Ich war nicht sicher, ob das dasselbe ist“), Dashs „Hm“, Rosie gibt die
// Karte aus der Kasse, Victor fragt, warum Dash wiederkommt. Klang nach 21_Klangplan.md (Akt 3):
// Lieferroboter, an Rosies Wagen die Musik `rosie` (bis eine Klangquelle mit Reichweite kommt).
// Kapitel 34: die Nacht mit dem Tablet. Ambrose sitzt, das Tablet ging an, weil er es sich
// wünschte; „Und ich?“ bleibt ohne Antwort. Musik `zero` läuft durch, keine Stille (Klangplan,
// Teil C); am Morgen Juno an der Glasbrücke, Schluss `ambrose.fern`.
//
// Variablen: ausgangSiliconBayDash, ausgangSiliconBayClubkampf und nadelSiliconBay setzt die
// Hülle (R42). Victor holt {held} und Juno bei der Ankunft ab.

EXTERNAL beginnePartie(begegnung)
EXTERNAL gibKarte(kennung)
EXTERNAL oeffneLaden(laden)
EXTERNAL setzeToenung(name)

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
VAR angesehenNetze = false
VAR held = "Du"
VAR ausgangSiliconBayDash = ""
VAR nadelSiliconBay = 0
VAR ankunftSiliconBayGesehen = false
VAR dashGetroffen = false
VAR dashKarteGegeben = false
VAR rosieGetroffen = false
VAR tabletNachtGesehen = false
// Spieltest Akt 3 (8.12.2026, Bündel C): Juno fährt am Morgen nach der Tablet-Nacht heim. Ab hier
// begleitet sie nicht mehr (orte.json, Feld begleiter), bis sie in Summit City dazukommt
// (ankunftSummitGesehen). Vorher stand sie nach dem Winken bis Desert Springs neben dem Helden.
VAR junoHeimGesehen = false
VAR batterieErhalten = false
VAR leuchtfeuerAuftrag = false
VAR ausgangIronwoodClubkampf = ""
// Globale Variable aus weg-silicon-delacroix.ink: Mama an der Gangway nur vor der ersten Überfahrt.
VAR bugGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Spruchkarten (Wunsch des Autors, 3.12.2026): Ambrose sagt bei der ersten Spruchkarte einmal, dass
// er damit nichts zu tun hat; gesetzt hier, in weg-cedar-riverton.ink, silicon-bay-aussen.ink,
// desert-springs-aussen.ink und summit-city-aussen.ink, wo die erste kommt.
VAR spruchkarteErklaert = false

// ---------------------------------------------------------------- Ankunft

VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = ""
=== ankunft_zu_fuss ===
{ankunftSiliconBayGesehen:
    // Spieltest 9.12.2026 (streng-0175-akt3, Nr. 6 und 10): der Akademiebau ist grauer Beton mit Fenstern, am Platz steht ein Baum.
    The glass bridge ends at the Silicon Bay campus. Hardly a tree, no bird, everything smooth and bright. #sprecher:erzaehler #schwenk:sb5AkademieBau
    -> END
}
~ ankunftSiliconBayGesehen = true
It isn't cold in Silicon Bay. There's no snow. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 6): der Akademiebau ist grauer Beton mit Fenstern in Reihen, keine Glasfassade (Bildwunsch).
The buildings are made of glass. The other buildings are mirrored in them; you can't tell where one ends. #sprecher:erzaehler #schwenk:sb5AkademieBau
It's quiet. Quiet like a room where a machine is running that you only notice when it switches off. #sprecher:erzaehler
On the bench by the fountain a woman plays chess against the machine on her tablet. On the other bench an old man watches the water. Nobody is playing against anybody. #sprecher:erzaehler #schwenk:mf9BankRechts
* [Keep walking]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 8): der Lieferroboter ist klein und türkis und fährt über den Platz, nicht auf den Helden zu.
- Something small and turquoise hums across the square without slowing down. #sprecher:erzaehler #klang:lieferroboter #schwenk:held
A delivery robot. It brings food. #sprecher:juno #stimmung:ueberrascht
* [“To whom?”]
- To someone who doesn't want to go outside. #sprecher:juno #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 9): am Ankunftsfeld keine Glasscheiben im Bild, aber die Infosäule mit glattem Bildschirm.
Ambrose turns around once on the spot. The smooth screen of the info kiosk reflects the square, but not him. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 10): unten rechts im Bild steht ein Rasenstück mit Baum.
Hardly a tree. No pigeon. #sprecher:ambrose #stimmung:ueberrascht
Not even a rat. #sprecher:ambrose #stimmung:ueberrascht
I've lived in port cities. I know what a city without rats looks like: it doesn't exist. #sprecher:ambrose #stimmung:laechelt
Where do the animals live here? #sprecher:ambrose #stimmung:laechelt
They interfere with the sensors. #sprecher:victor #stimmung:bitter #stelle:victor>69,33
* [Turn around]
- {rivale} is standing behind you, all in white. {rv_Er} looks as if {rv_er} hasn't slept. #sprecher:erzaehler
You came. #sprecher:victor #stimmung:ueberrascht
* [“You invited us.”]
- Yes. #sprecher:victor #stimmung:nachdenklich
{rivale} looks down at {rv_sein} shoes. #sprecher:erzaehler #pause:2
I wasn't sure that was the same thing. #sprecher:victor #stimmung:nachdenklich
-> ankunft_rundgang

// Victor zählt auf, weil Zahlen das Einzige sind, worüber er ohne Mühe redet (Kapitel 31).
=== ankunft_rundgang ===
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 11): niemand geht, Victor zeigt nur (die englische Fassung sagte schon „shows you around“).
{rivale} points across the campus. Forty floors, the academy on the second, the server hall underground. #sprecher:erzaehler
Cooled with seawater. #sprecher:victor #stimmung:stolz
{rivale} isn't showing off. Numbers are the only thing {rv_er} can talk about without effort. #sprecher:erzaehler
Do you live here? #sprecher:juno #stimmung:ueberrascht
On the thirty-eighth. #sprecher:victor #stimmung:neutral
Can you open the windows up there? #sprecher:juno #stimmung:nachdenklich
* [Wait for {rivale}'s answer]
- {rivale} thinks about it. Seriously. #sprecher:erzaehler
I've never tried. #sprecher:victor #stimmung:nachdenklich
// Eindeutigkeit (11.12.2026): {rivale} hat eingeladen und kennt die Anmeldung; nennt Dr. Lin und zeigt die Akademie.
Anyone playing for the pin here signs in with Dr. Lin, at the academy. The building with the glass front, beyond the square. #sprecher:victor #stimmung:neutral
-> END

=== glasbruecke ===
The glass bridge leads back to the rest stop on the highway. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Dash

=== dash ===
{not amplatz: -> dash_unterwegs}
{
- not dashGetroffen: -> dash_erstes_treffen
- ausgangSiliconBayDash == "" or ausgangSiliconBayDash == "abgebrochen": -> dash_angebot
- ausgangSiliconBayDash == "remis": -> dash_nach_remis
- ausgangSiliconBayDash == "niederlage": -> dash_nach_niederlage
- else: -> dash_nach_sieg
}

=== dash_erstes_treffen ===
~ dashGetroffen = true
On the wooden bench in front of Rosie's truck sits a young man next to a delivery bike, a burrito in his hand. #sprecher:erzaehler #musik:rosie
Tick, tock. Your king is scared. #sprecher:dash #stimmung:lacht
Look at him shake. Are you still thinking or already losing? #sprecher:dash #stimmung:lacht
On the folding board beside him lies a toppled king. His last opponent is already gone. #sprecher:erzaehler
Next! You there, with the tin things on your jacket. #sprecher:dash #stimmung:lacht
Three minutes, for a burrito. #sprecher:dash #stimmung:lacht
I'm Dash. I talk while I play. #sprecher:dash #stimmung:lacht
Does that bother you? Doesn't bother me. #sprecher:dash #stimmung:lacht
* [“Doesn't bother me either.”]
// Nach dem Abschied und im Tiefpunkt ist Ambrose nicht da (Fund 24.12.2026: Dash erst nach dem Abspann getroffen).
- {(not abschiedGesehen and not ambroseSchweigt()):
    In the park, people talk. And this is a park. #sprecher:ambrose #stimmung:froh
    Even if it's one made of glass, where nobody talks to the person next to them. #sprecher:ambrose #stimmung:froh
}
-> dash_angebot

=== dash_angebot ===
Tick, tock. Shall we play? #sprecher:dash #stimmung:laechelt #musik:rosie
+ [“Go on, three minutes.”]
    ~ beginnePartie("siliconBay.dash")
    -> END
* [“After I eat.”]
    Eat fast. I'm here. #sprecher:dash #stimmung:laechelt
    -> END

=== dash_nach_niederlage ===
Burrito for me! Are you still thinking or already losing? #sprecher:dash #stimmung:lacht #musik:rosie
It's like playing next to a radio. You listened. #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    He talks so you won't think. Do the opposite. #sprecher:ambrose #stimmung:nachdenklich
}
+ [“Rematch.”]
    ~ beginnePartie("siliconBay.dash")
    -> END
* [“Not now.”]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in dash_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== dash_nach_remis ===
A draw! Then everyone pays for their own burrito – another one? #sprecher:dash #stimmung:laechelt
+ [“Rematch.”]
    ~ beginnePartie("siliconBay.dash")
    -> END
* [“Not now.”]
    -> END

=== dash_nach_sieg ===
{not dashKarteGegeben: -> dash_hm}
{~You again. My burrito's getting cold.|Okay, you're good. But I'm louder.|Tomorrow I'll win. Probably.} #sprecher:dash #stimmung:laechelt #musik:rosie
+ [“Another one?”]
    ~ beginnePartie("siliconBay.dash")
    -> END
+ [“Enjoy your meal.”]
    -> END

// Kapitel 31: Der Held hat Dash mit einem „Hm“ grübeln lassen. Ambrose findet das nicht fein,
// Rosie gibt die Karte aus ihrer Kasse (Grübelfalle), Victor fragt, warum Dash wiederkommt.
=== dash_hm ===
~ dashKarteGegeben = true
In the middle of the game you made your move and then stared at the board for a long time, as if you'd discovered something terrible. #sprecher:erzaehler #musik:rosie
* [“Hm.”]
- What, hm? What did you see? #sprecher:dash #stimmung:ueberrascht
There's nothing there. Is there? #sprecher:dash #stimmung:ueberrascht
His clock was running. For forty seconds he searched for something that wasn't there. #sprecher:erzaehler
After the game he laughs, loudly and without a grudge. #sprecher:erzaehler #gehe:victor>held>nebenbei
{abschiedGesehen or ambroseSchweigt(): -> dash_karte}
That wasn't nice. #sprecher:ambrose #stimmung:nachdenklich
* [“You said people talk in the park.”]
- I didn't say it was nice. #sprecher:ambrose #stimmung:laechelt
-> dash_karte

// Die Karte aus Rosies Kasse, mit oder ohne Ambroses Satz davor.
=== dash_karte ===
Dash buys you the burrito himself. Rosie comes over from her truck and hands you a card, a face with a furrowed brow. #sprecher:erzaehler
That's been in the cash box since I bought the truck. From an old man in Riverton. #sprecher:rosie #stimmung:laechelt
He said give it to someone who's earned it. I decided: it goes to whoever gets Dash to shut up. #sprecher:rosie #stimmung:lacht
* [Take the card]
- ~ gibKarte("gruebelfalle")
// Spruchkarten (Wunsch des Autors, 3.12.2026): Sammelbilder derselben Serie, auf denen der Spruch
// steht; {held} sagt ihn selbst, Ambrose braucht es dafür nicht. Einmal je Spielstand (spruchkarteErklaert).
{not spruchkarteErklaert and not abschiedGesehen and not (tiefpunktGesehen and not versoehnungGesehen):
    ~ spruchkarteErklaert = true
    A saying card from the same series as your Pointer. You say the saying yourself; that's your business, not mine. #sprecher:ambrose #stimmung:laechelt
}
// Prüfrunde 24.12.2026: Nach dem Abschied steht {rivale} nicht mehr am Campus.
{abschiedGesehen: -> END}
-> dash_victor

// Gehdauer (gehdauer.py, 3.12.2026): {rivale} kommt schon in dash_hm nebenbei über den Platz (gut 30
// Felder, mit Warten war „Weiter“ hier 9 s gesperrt); die Zeile erzählt, dass {rv_er} da ist.
=== dash_victor ===
{rivale} has come across the square and watched the last few moves. {rv_Er} hasn't eaten anything. #sprecher:erzaehler
He loses every day. His accuracy is sixty percent. #sprecher:victor #stimmung:nachdenklich
Why does he keep coming back? #sprecher:victor #stimmung:nachdenklich
There's no contempt in the question. {rivale} really wants to know. #sprecher:erzaehler
* [“Ask him.”]
- {rivale} looks back at the bench. Dash already has the next one. #sprecher:erzaehler
You can't measure that. #sprecher:victor #stimmung:nachdenklich
-> END

// ---------------------------------------------------------------- Rosie

=== rosie_unterwegs ===
{
- tageszeit == "morgen":
    Rosie stands at the market stall in the old town, holding two onions up to the light. #sprecher:erzaehler
    Shopping first. The truck opens at nine, on the campus. #sprecher:rosie #stimmung:laechelt
- else:
    Rosie stands at the harbor, her apron over her arm, looking at the water. #sprecher:erzaehler
    Closing time. The truck's shut, burritos again tomorrow from nine. #sprecher:rosie #stimmung:laechelt
}
-> END

=== rosie ===
{not amplatz: -> rosie_unterwegs}
{rosieGetroffen:
    {~No burrito? Suit yourself.|The only thing glowing here is my hot plate.|{nadelSiliconBay > 0:Glass on your jacket, and still hungry?|Take care of yourself in the academy.}} #sprecher:rosie #stimmung:laechelt #musik:rosie
    -> rosie_laden
}
~ rosieGetroffen = true
An old truck, turquoise, dented. Steam and the smell of fried onions drift out of the hatch. #sprecher:erzaehler #musik:rosie
On the roof a tin sign turns, painted by hand: “Rosie's.” The woman by the truck has flour on her arms. #sprecher:erzaehler
I'm the only thing in this town that doesn't glow. What'll it be? #sprecher:rosie #stimmung:lacht
Don't say salad. #sprecher:rosie #stimmung:lacht
I sell cards too. On paper, not on a screen. #sprecher:rosie #stimmung:laechelt
-> rosie_laden

=== rosie_laden ===
~ oeffneLaden("siliconBay.foodtruck")
-> END

// ---------------------------------------------------------------- Hotel (Szene 61)

=== hotel ===
{
- nadelSiliconBay == 0:
    The academy's hotel. Your room is on the twelfth floor. #sprecher:erzaehler
    But first, the academy is waiting. #sprecher:erzaehler
    -> END
- tabletNachtGesehen:
    The hotel room has been tidied. You carry the tablet in your backpack; its screen stays dark. #sprecher:erzaehler
    -> END
}
// Seit man in die Tür hineinläuft, fehlte der Weg ins Bett (N74, 25.12.2026).
In the evening you take the elevator to the twelfth floor, lie down, and fall asleep at once. #sprecher:erzaehler #szenenbild:hotelzimmerAbend #uhr:nacht
-> hotel_nacht

=== hotel_nacht ===
~ tabletNachtGesehen = true
~ setzeToenung("nacht")
// Szenenbild (29.11.2026): Die Nacht spielt im Hotelzimmer; die Außenkarte vor dem Hotel bleibt verdeckt.
You wake up because it's bright. Ten past three. #sprecher:erzaehler #musik:zero #geraeusch:aus #szenenbild:hotelzimmerNachtAmbrose #uhr:3
A white, flickering light runs across the ceiling. #sprecher:erzaehler
The tablet stands open in its keyboard case on the desk. On it ZERO is playing against itself, twelve seconds, then the next game. #sprecher:erzaehler
In the corner: “Game 1847.” #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 22): im Szenenbild Hotelzimmer ist der Stuhl leer (Bildwunsch: Ambrose durchscheinend auf dem Stuhl).
You didn't switch it on. Ambrose sits on the chair in front of it, so pale in the flicker that you can see the chair through him. #sprecher:erzaehler #geist:ambrose
He casts no shadow. #sprecher:erzaehler
* [“How did you turn it on?”]
- I don't know. I wished for it. #sprecher:ambrose #stimmung:gebannt
Very much. #sprecher:ambrose #stimmung:gebannt
I've been watching. All night. #sprecher:ambrose #stimmung:gebannt
Eighteen hundred games. In every one there's something I'd have given an arm for. #sprecher:ambrose #stimmung:gebannt
And it doesn't even know it's beautiful. It calculates, and the beauty falls out, like shavings. #sprecher:ambrose #stimmung:gebannt
* {ausgangIronwoodClubkampf != "remis"} [“In Ironwood you said my game was beautiful.”]
    -> hotel_nacht_frage
* {ausgangIronwoodClubkampf == "remis"} [“In Ironwood you said we'd make up the beautiful part later.”]
    -> hotel_nacht_frage

// Die Frage ohne Antwort (Kapitel 34). Die Musik läuft weiter; es gibt keine Stille.
=== hotel_nacht_frage ===
// Szenenbild am Kopf wiederholt: Wer hier einsteigt, sieht dasselbe Zimmer (dialog/szenenbild.ts).
#szenenbild:hotelzimmerNachtAmbrose
{ausgangIronwoodClubkampf == "remis":
    Yes. And I meant it. #sprecher:ambrose #stimmung:laechelt
    A sacrifice, one day, that's entirely yours. #sprecher:ambrose #stimmung:laechelt
- else:
    Yes. It broke my heart, for joy. #sprecher:ambrose #stimmung:laechelt
    One sacrifice in forty moves. #sprecher:ambrose #stimmung:laechelt
}
This thing does it in every game. In every one, {held}. #sprecher:ambrose #stimmung:gebannt
Without trembling. Without counting three times. #sprecher:ambrose #stimmung:gebannt
Game 1851. Game 1852. #sprecher:erzaehler
The machine never doubts. Do you see how beautiful that is? #sprecher:ambrose #stimmung:gebannt
She plays the way I always wanted to play. The flawless game. #sprecher:ambrose #stimmung:gebannt
I believed it was a single thing. Something you manage once, if you have luck and courage. #sprecher:ambrose #stimmung:gebannt
* [Get up. The floor is cold.]
- And here it is. A thousand times over. #sprecher:ambrose #stimmung:gebannt
In a box a child gives away. #sprecher:ambrose #stimmung:gebannt
* [“And me?”]
- He turns around. #sprecher:erzaehler
What about you? #sprecher:ambrose #stimmung:nachdenklich
* [“Seventy-one percent. Then what am I?”]
- Ambrose looks at you. He opens his mouth. #sprecher:erzaehler #geist:ambrose
* [Wait]
- On the tablet Game 1853 begins, and his eyes go to it. Only for a moment. #sprecher:erzaehler
But they go. He doesn't answer. #sprecher:erzaehler
You lie back down and turn to the wall. The light keeps flickering across the ceiling. #sprecher:erzaehler
You close your eyes and see it anyway. #sprecher:erzaehler
~ setzeToenung("keine")
-> hotel_morgen

// Kapitel 34, Schluss: Juno fährt zurück und merkt, dass der Held nichts mehr erzählt.
=== hotel_morgen ===
~ junoHeimGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 23): Mütze zu klein für das Bild. Brückenkopf am Ostrand seit 9.12.2026 im Bild.
In the morning Juno goes home. You stand at the glass bridge. #sprecher:erzaehler #musik:aus #geraeusch:stadtpuls #uhr:morgen #szenenbild:aus #stelle:held>70,31
Look after him. #sprecher:juno #stimmung:nachdenklich
* [“You can't even hear him.”]
- No. But I can hear you. #sprecher:juno #stimmung:nachdenklich
You always tell me what he says. #sprecher:juno #stimmung:nachdenklich
Since yesterday you haven't told me anything. #sprecher:juno #stimmung:bitter
She opens the journal, holds the pen above it, and closes it again. #sprecher:erzaehler
You sound weird when you don't tell me anything. #sprecher:juno #stimmung:bitter
* [Watch her go]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 24): Juno ist Begleiterin und kann nicht geführt gehen; sie blendet am Platz aus, die Brücke ist auf der Nachbarkarte.
- She sets off, small and yellow in all that white, over toward the bridge. You watch her until she is gone. #sprecher:erzaehler #gehe:juno>glasbruecke #schwenk:held
You stand there with a board in your backpack, a travel set in your jacket pocket and a tablet under your arm. #sprecher:erzaehler
For the first time since you pulled off the blanket, you feel alone. #sprecher:erzaehler #musik:ambrose.fern #pause:4
// Hauptweg (S1, 11.12.2026): Der nächste Ort kommt mit Mamas Nachricht; sie fährt selbst hin (Notzelt).
Then the phone buzzes. Mom: “Port Delacroix is under water, they need hands in the relief tent. I'm already on the early bus. Meet me down at the harbor later, at the Gulf Star? That's the big ferry to Port Delacroix. They're still holding the tournament, in the gym.” #sprecher:erzaehler #klang:handy
-> END

// ---------------------------------------------------------------- Fähre

=== faehre ===
{nadelSiliconBay > 0:
    The coastal ferry heading south lies at the quay. Two days to Port Delacroix. #sprecher:erzaehler
    {not bugGesehen: Mom has come on the early bus and is already waiting on board, her bag over her shoulder. The relief tent in Port Delacroix needs hands, and she has two. #sprecher:erzaehler}
    {not bugGesehen and not abschiedGesehen and not ambroseSchweigt():
        Port Delacroix. I know that name. #sprecher:ambrose #stimmung:traurig
        I know it very well. #sprecher:ambrose #stimmung:traurig
    }
- else:
    A ferry heading south lies at the quay. “Club pin first,” it says on your note. #sprecher:erzaehler
    The academy first, {held}. Then the journey. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

// ---------------------------------------------------------------- Inselfähre (Sperre S6)
// Runde 6 (13_Wegenetz, Abschnitt 4): Nach der Nadel von Silicon Bay fährt die Fähre zur
// Pelikaninsel dauerhaft; vorher nur der Fahrplan („sonntags“ ist Erzählung, Befund 16).

=== inselfaehre ===
{nadelSiliconBay:
    Down by the water the little island ferry is waiting. The ferryman waves you aboard. Since you got the pin, he runs for you every day. #sprecher:erzaehler #schwenk:pk18FaehreKlein
    -> END
}
A timetable hangs on the ferry hut: “Pelican Island. Sundays.” #sprecher:erzaehler #schwenk:44,28
Below it, in chalk: “Weekdays only for people folks know around here. Wear the club's pin and you ride every day.” #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== infosaeule ===
{~The info kiosk shows a city map that turns as soon as you look at it: “You are here.”|The info kiosk is showing the weather forecast: clear, mild, reception excellent.|The info kiosk asks: “Do you need help?” Before you can answer, it suggests three cafés.} #sprecher:erzaehler
-> END

=== werbetafel ===
On the billboard ZERO glows in white letters on blue: “No more mistakes.” #sprecher:erzaehler
{abschiedGesehen or ambroseSchweigt(): -> END}
{tabletNachtGesehen: Ambrose looks at it for a long time. He says nothing about it. #sprecher:erzaehler #geist:ambrose|Never make a mistake again. That's a big promise. #sprecher:ambrose #stimmung:nachdenklich}
-> END

=== netze ===
Nets hang drying on the front of the old fish hall, stiff with salt. Above the gate, faded: “Fresh Fish Daily.” #sprecher:erzaehler
// Lektorat 20.11.2026: „Zum ersten Mal“ nur beim ersten Besuch.
{not angesehenNetze and not abschiedGesehen and not ambroseSchweigt():
    Something smells here. Salt, fish. #sprecher:ambrose #stimmung:laechelt
    For the first time in this city, something smells. #sprecher:ambrose #stimmung:laechelt
}
~ angesehenNetze = true
-> END

// ---------------------------------------------------------------- Altstadt: Eisenwarenladen (Batterie)
// Runde 6, Bitte von mittel-4: Das Leuchtfeuer auf der Pelikaninsel braucht eine Batterie
// (Gegenstand batterie). Der alte Eisenwarenladen der Altstadt führt noch Bootsbatterien.
// Quest siliconBay.batterie (Start beim Laden, Schritt eisenwaren_batterie); die Wirkung gibt den Gegenstand.

=== eisenwaren ===
{batterieErhalten:
    Walt keeps sorting screws into jars. Next to the cash register stands a sign: “We still do our own repairs.” #sprecher:erzaehler
    -> END
}
The shop smells of oil and wood. Behind the counter an old man is sorting screws into jars. He looks up. #sprecher:erzaehler
“Walt, hardware. What do you need? I've still got things here you can fix with your hands.” #sprecher:erzaehler
+ {leuchtfeuerAuftrag} [“A battery for the beacon on Pelican Island.”]
    -> eisenwaren_batterie
+ [“I'm just looking.”]
    “Looking is free. It's the last thing in this town that's free.” #sprecher:erzaehler
    -> END

=== eisenwaren_batterie ===
“The beacon? Nobody's serviced that in years.” #sprecher:erzaehler
“The folks on campus don't even know it's out there.” #sprecher:erzaehler
~ batterieErhalten = true
He pulls a heavy boat battery out from under the counter. #sprecher:erzaehler
“I've been saving this for just such a day. Take it.” #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    A light for the island. Some moves you make for others. #sprecher:ambrose #stimmung:laechelt
}
-> END

// Lektorat 19.11.2026: Zwischen Tiefpunkt (Port Delacroix) und Céleste schweigt Ambrose auch hier;
// wer in dieser Zeit zurückkommt, hörte ihn sonst (wie regeln/abwesenheit.ts, ambroseSprichtJetzt).
=== function ambroseSchweigt() ===
~ return tiefpunktGesehen and not ambroseSprichtWieder and not versoehnungGesehen

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt dash zu manchen Stunden
// woanders hin (Bank weiter unten an der Straße);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== dash_unterwegs ===
{
- tageszeit == "morgen":
    Dash stands at the harbor, the delivery bike against a bollard, watching the fishermen unload. #sprecher:erzaehler
    My shift starts soon. Some fresh air first. #sprecher:dash #stimmung:lacht
- tageszeit == "tag":
    Dash stands in the shade in the old town, drinking from a water bottle. #sprecher:erzaehler
    Lunch break. The bike's waiting at the food truck. #sprecher:dash #stimmung:lacht
- tageszeit == "abend":
    Dash sits on a bench further down the street, the delivery bike leaning against it, counting his tips. #sprecher:erzaehler
    Shift's over. Rosie's burritos taste good after work too. #sprecher:dash #stimmung:lacht
- else:
    Dash stands at the harbor, watching the lights on the water. #sprecher:erzaehler
    One more round by the water, then bed. #sprecher:dash #stimmung:laechelt
}
-> END
