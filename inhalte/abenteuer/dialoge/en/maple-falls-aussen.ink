// Ort: Hauptstraße von Maple Falls (Akt 1). Figuren: Juno, Lily.
//
// Szenen der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4): 5 Erster Schultag, erster
// Teil (Juno an der Bushaltestelle, akt1.ersterSchultag), 8 Lilys Springer (Hilfe-Quest
// mapleFalls.lilysSpringer). Einstiege: „juno“ und „lily“; beide verzweigen nach dem Spielstand.
// Einstieg „schultuer“ (Übergang „schule“ in orte.json): Wer Juno noch nicht kennt, trifft sie dort
// von selbst, bevor er die Schule betritt; im Clubraum gilt sie als bekannt („Juno, wen bringst du
// mir da?“, maple-falls-clubraum.coach_erstes_treffen).
// springerLilyBestanden setzt die Hülle nach der Aufgabenrunde mapleFalls.springerLily
// (regeln/dialogvariablen.ts). Belohnungen stehen in quests.json.
//
// Neu nach dem Roman zu Akt 1 (docs/spiel/roman/akt1_teil2.md, Kapitel 5) und dem Ortsblatt
// (docs/spiel/20_Ortsblaetter.md, kleine Geschichten): Mrs. Calloway, die Nachbarin. Stufe A ist ein
// Pflichtgespräch auf dem Weg zur Haltestelle; es läuft vor dem ersten Gespräch mit Juno: Sie ruft
// den Helden an, sobald er nach der ersten Nacht vor die Haustür tritt (Einstieg „eingang“, Feld
// „eingang“ der Karte in orte.json; Befund des Autors 28.11.2026, siehe calloway_ruft). Die Stufen
// B bis D (Einstieg „calloway“) brauchen eine Figur auf der Birch Lane und je Stufe ein sichtbares
// Ding (zweiter Stuhl, Kartenspiel, Tischchen mit Brett); das folgt mit den Karten.
// Ebenso Carla Martínez, Junos ältere Schwester (Einstieg „carla“, Stufen A bis D), die drei Jahre im
// Team war und aufgehört hat; Stufe C steht vor dem Fenster des Clubraums, Stufe D im Clubraum.

EXTERNAL beginneAufgaben(runde)
EXTERNAL reise(karte, ausloeser)
EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(fund)
EXTERNAL schreibeTagebuch(name)

// Erstszene erlebt: Beim nächsten Ansprechen genügt ein kurzer Satz (wiederholszene.cjs, 22.12.2026).
VAR callowayCGesehen = false
VAR carlaAGesehen = false
VAR fahrradErhalten = false
// Nach dem Abspann, Abenteuer 1 „Was hängt?“ (lily_nachspiel): epilogGesehen setzt
// maple-falls-dachboden.ink, die übrigen die Hülle (Runde, Duell) und diese Datei.
VAR epilogGesehen = false
VAR wasHaengtBegonnen = false
VAR wasHaengtFertig = false
VAR samstagLilyGesehen = false
VAR mapleFallsLilyLektionBestanden = false
// Nach dem Abspann, Abenteuer 4 „Die übrigen Säcke“: saeckeBriefe setzt ironwood-museum.ink,
// briefCallowayZugestellt diese Datei (calloway_brief).
VAR saeckeBriefe = false
VAR briefCallowayZugestellt = false
VAR ausgangMapleFallsCaleb = ""
VAR ankunftIronwoodGesehen = false
VAR verbotGesehen = false
VAR junoFahrradGesehen = false
VAR ausgangMapleFallsClubkampf = ""
VAR junoAnDerSchultuer = false
VAR schulVormittagGesehen = false
VAR nadelRiverton = 0
VAR einladungGesehen = false
VAR ausgangMapleFallsErsteLektion = ""
VAR junoGetroffen = false
// Probelauf Akt 1 (22.12.2026): Carla und Mrs. Calloway fragten nach der ersten Nadel bei jedem Ansprechen
// dasselbe; ab dem zweiten Mal eine kurze andere Zeile.
VAR carlaBGesehen = false
VAR callowayBGesehen = false
VAR clubBeigetreten = false
VAR lilyGetroffen = false
VAR lilyGeholfen = false
VAR springerLilyBestanden = false
VAR nadelMapleFalls = 0
VAR held = "Du"
VAR callowayGetroffen = false
VAR callowayLernt = false
VAR endeAkt1Gesehen = false
VAR nadelIronwood = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR nadelSiliconBay = 0
// Einleitung (Wunsch des Autors, 19.11.2026): läuft beim ersten Betreten von selbst (orte.json,
// Feld „eingang“ der Karte mapleFalls.aussen), solange das Brett noch nicht berührt ist.
VAR einleitungGesehen = false
VAR brettBeruehrt = false
// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
VAR angesprochen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR tageszeit = "tag"
// Uhr des Spiels (0 bis 23): Nachts ruht die Geschichte (regeln/nachtsheim.ts, 23.12.2026).
VAR stunde = 12
VAR angelnOffen = false
VAR angelnGesehen = false
VAR dinerLilyOffen = false
VAR lilyKreideGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== juno ===
// Alte Spielstände (vor der Schultür, 17.11.2026): Wer schon im Club ist, kennt Juno von dort; das
// erste Treffen läuft dann nicht mehr nach, auch nicht nach dem Finale.
{clubBeigetreten:
    ~ junoGetroffen = true
}
// Wer Juno anspricht, redet mit Juno (Befund des Autors 28.11.2026): Mrs. Calloway kommt vorher
// über den Eingang der Karte (calloway_ruft); wer sie trotzdem nicht getroffen hat, findet sie
// später auf ihrer Veranda (Einstieg „calloway“, Stufe A).
{
- not junoGetroffen and ausgangMapleFallsErsteLektion != "" and ausgangMapleFallsErsteLektion != "abgebrochen": -> juno_trifft
- not junoGetroffen: -> juno_frueh
- not clubBeigetreten: -> juno_zum_club
- angelnOffen and not angelnGesehen: -> angeln_einladung
- verbotGesehen and not ankunftIronwoodGesehen: -> juno_fahrrad
- else: -> juno_alltag
}

=== juno_frueh ===
A girl with a notebook full of stickers waves at you, but she has to run for her bus. #sprecher:erzaehler
Morning! I'll explain everything tomorrow! #sprecher:juno #stimmung:froh
-> END

=== juno_trifft ===
// Szene 5 nach dem Roman, Kapitel 5, und der Dialogprüfung (VM27 bis VM29). Stimmung: fremd,
// dann überrumpelt. Juno redet schnell; das Brett steckt im Rucksack.
~ junoGetroffen = true
// Er wendet sich ihr zu (25.12.2026): Nach „Du drehst dich um“ stand der Held das ganze Gespräch mit dem
// Rücken zu Juno; neben ihr geht er mit #gehe:held>juno nicht mehr, er sieht sie nur an.
{angesprochen:A girl in a yellow jacket, her ponytail over one shoulder, comes over to you from the bus stop, a notebook held shut with a rubber band under her arm. Her whole face lights up.|At the bus stop stands a girl in a yellow jacket, her ponytail over one shoulder, with a notebook held shut with a rubber band. Her whole face lights up.} #sprecher:erzaehler #gehe:held>juno
You're the kid from the Whitlock house! #sprecher:juno #stimmung:froh #schwenk:juno
Juno Martínez. Two houses down, the one with the red roof. #sprecher:juno #stimmung:laechelt
Everyone's talking about you. #sprecher:juno #stimmung:laechelt
Mrs. Whitlock had seventeen cats, people say. It was three. #sprecher:juno #stimmung:lacht
She sees the corner of the board sticking out of your backpack. #sprecher:erzaehler
* [“I found it in the attic.”]
    A real old chessboard? That's just like in a movie! #sprecher:juno #stimmung:ueberrascht
* [“It's just an old board.”]
    Just? It's a sign! #sprecher:juno #stimmung:laechelt
- We need a fourth board, and I need someone to talk to. Do you play chess? #sprecher:juno #stimmung:laechelt
Say yes. #sprecher:juno #stimmung:laechelt
* [“A little.”]
    A little is enough! I only play a little too – I mostly lose. #sprecher:juno #stimmung:froh
* [“I barely know how to play.”]
    Me neither. I mostly lose. #sprecher:juno #stimmung:laechelt
    I don't mind. #sprecher:juno #stimmung:laechelt
- She taps the notebook. #sprecher:erzaehler
This is the club journal. Everything goes in here. #sprecher:juno #stimmung:laechelt
You're going in too. How do you spell your name? #sprecher:juno #stimmung:laechelt
After school, Room 12, ground floor. No excuses. #sprecher:juno #stimmung:laechelt
{ambroseDa():
    A young lady with a journal and glitter. She will drag you everywhere. #sprecher:ambrose #stimmung:laechelt
}
// An der Schultür (schultuer) geht es gleich hinein: erst der Schulvormittag, dann der Clubraum.
{junoAnDerSchultuer: -> schulvormittag}
-> END

// Die Schultür (Übergang „schule“, wenn: junoGetroffen oder clubBeigetreten). Warum: Das Treffen an
// der Haltestelle war überspringbar; ein Prüfspieler kam ohne es in den Club und bis ins Finale, die
// Szene lief dann danach (Bericht ambrose_danach_17-11, Nebenbefunde). Die Haltestelle liegt gleich
// neben der Schule; Juno ruft, die Szene läuft von selbst, danach geht die Tür auf. Die App fragt
// `wenn` nach dem Dialog mit den neuen Variablen (oberwelt/useDialogende.ts).
=== schultuer ===
{clubBeigetreten or schulVormittagGesehen: -> END}
{junoGetroffen: -> schulvormittag}
// Wunsch des Autors (28.11.2026): Juno kommt herüber, die Kamera zeigt zuerst, wer ruft.
Your hand is already on the school door when someone calls out from the bus stop next door. #sprecher:erzaehler #schwenk:juno
You turn around. #sprecher:erzaehler #schwenk:held #gehe:juno>held
~ junoAnDerSchultuer = true
~ angesprochen = true
-> juno_trifft

// Befund des Autors (23.12.2026, 0.4.22): Der Schulvormittag lief erst, als der Held schon im Clubraum
// stand und der Coach ihn angesprochen hatte. Jetzt läuft er beim ersten Durchgehen der Tür nach dem
// Gespräch mit Juno, noch vor dem Clubraum; die Uhr steht auf 14, bevor die Karte sich aufstellt. Der
// Merker folgt erst am Ende: Wer mitten im Bild neu lädt, sieht es beim nächsten Durchgehen noch einmal.
=== schulvormittag ===
In math Juno slides you a note: a chessboard drawn in squares, underneath “Room 12! After the last period!!” #sprecher:erzaehler #szenenbild:brueckeSchulVormittag
At recess she shows you the way. Twice, in case you forget. #sprecher:erzaehler
After the last period the school bell rings. #sprecher:erzaehler #klang:schulglocke #uhr:14
~ schulVormittagGesehen = true
-> END

// Befund des Autors (20.12.2026 abends): Die Brücke lief auf der Landstraße, Juno sprach außer Bild.
// Seitdem zählt sie nur auf mapleFalls.aussen (zeitbruecken.json „karte“); Juno kommt zum Helden.
=== angeln_einladung ===
// Vor das Haus (25.12.2026): Junos grünes Rad lehnt dort am Zaun; das Gespräch begann aber, wo {held}
// gerade war, und „neben einem grünen Fahrrad“ stimmte nicht. Das Szenenbild deckt den Wechsel.
Juno holds out her phone. A message from Sam. #sprecher:erzaehler #gehe:juno>held
“You two coming to the river? My grandpa has two spare rods. I need someone who can keep quiet.” #sprecher:erzaehler
I can keep quiet. If I want to. #sprecher:juno #stimmung:lacht
* [“We're coming.”]
- ~ angelnGesehen = true
In the morning mist you sit with Sam on the dock, a thermos between you. For four hours nobody catches anything. Sam says that's exactly how it should be. #sprecher:erzaehler #szenenbild:brueckeAngelnSteg #uhr:morgen+1 #licht:morgen
On Thursday Coach Delgado writes the lineup for Ironwood on the board. Next to board three is your name, with a question mark. #sprecher:erzaehler #szenenbild:brueckeClubraumTafel #uhr:15+2 #licht:tag #stelle:juno>6,24
Early on Saturday a bicycle bell rings. Juno already has her backpack on. #sprecher:erzaehler #szenenbild:aus #klang:fahrradklingel #uhr:9+2 #stelle:held>5,24
-> juno_fahrrad


// Aufbruch nach Ironwood (vorher im Wohnzimmer, Anwesenheit 25.11.2026): Juno wartet mit dem Rad
// vor der Haustür. Spieltest 2 (17.11.2026): Die Reise bringt {held} an den Anfang des Kanalwegs.
=== juno_fahrrad ===
// Züge fahren nur, wo Gleise liegen (Befund des Autors, 22.12.2026, zugstrecke.py): Die Strecke endet in
// Cedar Creek am Prellbock, das letzte Stück nach Maple Falls fährt der Bus.
// Szenenbild (30.11.2026): Junos grünes Rad im Zug nach Riverton; die Karte beginnt dort am Kanalweg.
{junoFahrradGesehen:
    The bike's ready. The train won't wait. #sprecher:juno #stimmung:laechelt
- else:
    ~ junoFahrradGesehen = true
    // Lektorat 1.12.2026: ohne Albescus Geschenk (Nebenquest) ein geliehenes Rad, sonst {held}s eigenes.
    // Spieltest 9.12.2026: Juno fährt im Spiel ihr eigenes grünes Rad (Radbilder), {held} ein rotes.
    Juno is standing next to her green bike, one hand on the bell{fahrradErhalten:. Your red bike is still behind the house}. #sprecher:erzaehler #klang:fahrradklingel
    I'm not even asking. I'm just coming along. #sprecher:juno #stimmung:froh
    {fahrradErhalten:First we ride our bikes to Cedar Creek, that's where the railroad starts.|The bus takes us to Cedar Creek, that's where the railroad starts.} Then the train to Riverton, bikes are allowed. From there it's along the canal all the way to Ironwood. #sprecher:juno #stimmung:froh
}
* [Ride to Riverton with Juno]
    // Das Szenenbild zeigt Junos grünes Rad an der Tür; mit dem eigenen Rad von {held} nennt der Text beide.
    {fahrradErhalten:
        In Cedar Creek the train is already waiting at the end of the line. Inside, Juno's green bike leans against the door; your red one is in the next car. Juno counts the stops to Riverton. #sprecher:erzaehler #szenenbild:zugFahrrad
    - else:
        In Cedar Creek the train is already waiting at the end of the line. Inside, Juno's green bike leans against the door. Juno counts the stops to Riverton. #sprecher:erzaehler #szenenbild:zugFahrrad
    }
    ~ reise("riverton.aussen", "bahnhof")
    -> END
* [Not yet]
    I'll wait. So will the bike. #sprecher:juno #stimmung:laechelt
    -> END

=== juno_zum_club ===
Room 12, ground floor! Coach Delgado doesn't bite – mostly. #sprecher:juno #stimmung:lacht
-> END

// Lektorat Akt 2 (17.11.2026): Juno reist mit; zu Hause redet sie über den Stand der Reise.
=== function junoStand() ===
{
- abschiedGesehen:
    ~ return "I wrote down the championship three times. Once with glitter, once without, once just the moves."
- nadelSiliconBay > 0:
    ~ return "Every town has its own pages in the journal. Don't ask how many glitter pens that took."
- einladungGesehen:
    ~ return "Silicon Bay! I already cleared a page in the journal. With a glitter border."
- nadelIronwood > 0:
    ~ return "Four pins in the journal. And a photo of your mom. And this time, yes, with glitter."
// Lektorat 20.11.2026: Junos „Ich warte. Das Rad auch.“ (juno_fahrrad) greift sie hier auf.
- verbotGesehen and not ankunftIronwoodGesehen:
    ~ return "The bike's still outside your door. To Cedar Creek, train to Riverton, then along the canal."
- nadelRiverton > 0:
    ~ return "Riverton has seven pages in the journal. One of them is just rain."
- endeAkt1Gesehen:
    ~ return "Cedar Creek got four pages in the journal. The next one is reserved for Riverton. We're still missing the pin."
- else:
    ~ return "Cedar Creek on Saturday! I'm packing cookies. For the nerves."
}

=== juno_alltag ===
{nadelMapleFalls > 0:
    {~The club pin is already in the journal. With glitter, like I promised.|{junoStand()}}  #sprecher:juno #stimmung:froh
- else:
    {~I lost my rook, again. It was so young.|The club journal has a page for you now. Still empty, for now!|Sam shows off, but he doesn't mean it. Mostly.} #sprecher:juno #stimmung:lacht
}
-> END

=== lily ===
{not amplatz: -> lily_unterwegs}
{epilogGesehen and lilyGeholfen: -> lily_nachspiel}
{
- not lilyGetroffen: -> lily_fragt
- dinerLilyOffen and not lilyKreideGesehen: -> lily_kreide_neu
- springerLilyBestanden and not lilyGeholfen: -> lily_danke
- lilyGeholfen: -> lily_alltag
- else: -> lily_wartet
}

=== lily_kreide_neu ===
~ lilyKreideGesehen = true
Lily has redrawn her chalk board, this time with eight squares in every row. #sprecher:erzaehler
Your mom said you have until seven. That's enough for three games. #sprecher:lily #stimmung:froh
* [“Let's go.”]
- You play with the plastic horse and pebbles instead of pawns. Lily loses the first, wins the second and doesn't want the third, because right now it's such a nice tie. #sprecher:erzaehler
When the streetlights come on, she wipes the chalk off her hands. #sprecher:erzaehler #uhr:abend
Go home. Your mom's probably got her jacket on already. #sprecher:lily #stimmung:laechelt
-> END


=== lily_fragt ===
// Szene 8 nach dem Roman, Kapitel 6, und der Dialogprüfung (VM43 bis VM47).
~ lilyGetroffen = true
A little girl is sitting on the curb. On the sidewalk, a chessboard drawn in chalk, crooked, nine squares in a row – and on it a plastic horse. #sprecher:erzaehler
Can you play chess? My cousin says girls can't do the horse. #sprecher:lily #stimmung:nachdenklich
The horse just hops anywheres, right? #sprecher:lily #stimmung:nachdenklich
* [“I'll show you.”]
    -> lily_lektion
* [“In a minute, I've got something to do first.”]
    Okay. But don't forget! #sprecher:lily #stimmung:laechelt
    -> END

=== lily_wartet ===
Will you show me the horse now? The knight, I mean. #sprecher:lily #stimmung:laechelt
* [“Let's go.”]
    -> lily_lektion
* [“Not yet.”]
    I'll wait here. I'm good at waiting. #sprecher:lily #stimmung:laechelt
    -> END

=== lily_lektion ===
// Nach dem Abschied (abschiedGesehen) fordert Ambrose nicht mehr auf: {held} setzt sich gleich zu Lily.
{not ambroseDa(): -> erklaeren}
Explain it to her. #sprecher:ambrose #stimmung:laechelt
* [“You'd do it better.”]
    She cannot hear me. And even if she could. #sprecher:ambrose #stimmung:nachdenklich
    Teach her. Then you will know whether you understand it. #sprecher:ambrose #stimmung:laechelt
* [Sit down next to her on the curb]
    Good. Then you will soon know whether you understand it. #sprecher:ambrose #stimmung:laechelt
-
-> erklaeren

= erklaeren
You put the knight on her board and trace with your finger: two squares straight ahead, one to the side. Like an L. #sprecher:erzaehler
Then you let it jump over a pawn. Only the knight may do that. #sprecher:erzaehler
* [“And it always lands on the other color.”]
- Lily looks at you as if you had told her a secret. #sprecher:erzaehler
With her chalk you draw two crosses on the sidewalk and place the knight so it reaches both. #sprecher:erzaehler
* [“Now it attacks two at once. That's called a fork.”]
- Two at once? Then only one can run away! #sprecher:lily #stimmung:froh
Again! Show me where it catches two! #sprecher:lily #stimmung:froh
~ beginneAufgaben("mapleFalls.springerLily")
-> END

=== lily_danke ===
~ lilyGeholfen = true
An L! Always onto the other color! #sprecher:lily #stimmung:froh #klang:aha
And two at once, that's the fork! #sprecher:lily #stimmung:froh #brett:springergabel
She makes the plastic horse hop along the whole sidewalk, all the way to the corner. #sprecher:erzaehler
{ambroseDa():
    Ambrose says nothing. But he watches her go. #sprecher:erzaehler #pause:2
}
-> END

=== lily_alltag ===
{~I showed my cousin a fork with the knight! He was mad.|The knight is my favorite animal. It really is.} #sprecher:lily #stimmung:froh
-> END

// ---------------------------------------------------------------- Mrs. Calloway

// Stufe A (Ankunft), Pflicht vor Juno: Sie spricht von Margaret Whitlock in der Gegenwart.
// Stimmung: fremd, dann überrumpelt. Klang: Die Musik nimmt sich zurück, Vögel und Wasserfall.
// Befund des Autors (28.11.2026): Bisher lief Stufe A, wenn man Juno ansprach; es redete dann
// Mrs. Calloway statt Juno. Jetzt ruft sie den Helden von ihrer Veranda gegenüber an, sobald er nach
// der ersten Nacht vor die Haustür tritt (Eingang der Karte, orte.json). Sie bleibt sitzen, der
// Held bleibt stehen; die Kamera fährt zu ihr (#schwenk) und am Ende zurück. Danach weist sie auf
// die Haltestelle, wo Juno wartet (nächstes Ziel).
=== calloway_ruft ===
~ angesprochen = true
-> calloway_a ->
~ angesprochen = false
Over at the bus stop, someone waves to you. #sprecher:erzaehler #schwenk:mfBushaltestelle
-> END

=== calloway ===
{saeckeBriefe and not briefCallowayZugestellt: -> calloway_brief}
{not amplatz: -> calloway_unterwegs}
{
- callowayLernt: -> calloway_lernt
- nadelIronwood > 0: -> calloway_d
- endeAkt1Gesehen: -> calloway_c
- nadelMapleFalls > 0: -> calloway_b
- callowayGetroffen: -> calloway_a_wieder
- else: -> calloway_a -> END
}

// Abenteuer 4 (docs/spiel/34_Nach_dem_Abspann.md): Der Brief aus Mr. Teagues Postsack ist an
// Hattie Calloway adressiert, die Urgroßtante. Er kommt an jedem Platz an, auf der Veranda sieht sie
// dabei auf ihre zwei Stühle (amplatz, Ortstreue).
=== calloway_brief ===
~ briefCallowayZugestellt = true
You give Mrs. Calloway the letter from the mailbag. The paper is yellow, the handwriting slanted and very neat. #sprecher:erzaehler
“To Miss Hattie Calloway, Maple Falls.” From eighteen sixty-six? #sprecher:calloway #stimmung:ueberrascht
Hattie was my great-grandfather's sister. In the only photo of her she looks like she's in a hurry. #sprecher:calloway #stimmung:laechelt
She reads quietly. Her lips move along. #sprecher:erzaehler #pause
“Every evening Mother and I play chess in front of the house. Two chairs, one board. I lose, but not so quickly anymore.” #sprecher:calloway #stimmung:nachdenklich
{amplatz:Mrs. Calloway looks at her two chairs.|Mrs. Calloway slowly folds the letter.} #sprecher:erzaehler
Two chairs, one board. So somebody's done that here before. #sprecher:calloway #stimmung:laechelt
Tell Mr. Teague thank you. And tell him I lose too. But not so quickly anymore. #sprecher:calloway #stimmung:froh
-> END

=== calloway_a ===
~ callowayGetroffen = true
{angesprochen:You've barely stepped out the door when someone calls from across the street. An old woman is sitting on her porch. She has two chairs.|Across the street an old woman sits on her porch. She has two chairs.} #sprecher:erzaehler #musik:aus #schwenk:calloway
No one is sitting in the second one. #sprecher:erzaehler
{angesprochen:Child! Yes, you. You're {held}. I'm Eunice Calloway.|You're {held}. I'm Eunice Calloway.} #sprecher:calloway #stimmung:laechelt
// Zuruf aus der Ferne (23.12.2026): Der Held antwortete ihr von der eigenen Haustür, 12 Felder weit; er geht hinüber,
// rechts an ihr vorbei, damit er nicht über sie hinwegläuft (Verifizierer, Teil 116).
I've lived here since sixty-four. #sprecher:calloway #stimmung:laechelt #gehe:held>5,28 #schwenk:calloway
I watched you all carry the boxes. All at once. #sprecher:calloway #stimmung:nachdenklich #gehe:held>4,31>nebenbei
That's bad for the back. #sprecher:calloway #stimmung:nachdenklich
* [{tageszeit == "morgen": “Good morning, Mrs. Calloway.”|“Good afternoon, Mrs. Calloway.”}]
* [“It was only a few boxes.”]
    Twenty-one. I counted. #sprecher:calloway #stimmung:laechelt
- Margaret never carries more than one. She says there's time. #sprecher:calloway #stimmung:laechelt
Every Sunday she plays chess. Against people she has never seen. #sprecher:calloway #stimmung:laechelt
By mail. One move, one stamp. #sprecher:calloway #stimmung:laechelt
She says “plays.” Not “played.” #sprecher:erzaehler #pause
Nobody has opened the crates in the attic for years. Not even her. #sprecher:calloway #stimmung:nachdenklich
Then she blinks, as if coming back from far away, and smiles. #sprecher:erzaehler
You'll be late for school, child. #sprecher:calloway #stimmung:froh
// Roman: Ambrose schweigt, bis sie außer Hörweite sind.
{ambroseDa():
    Ambrose stays silent until you are out of earshot. #sprecher:erzaehler #pause:3 #schwenk:held
    By mail. For sixty years. #sprecher:ambrose #stimmung:still
    At my table. #sprecher:ambrose #stimmung:still #musik:karte
}
->->

=== calloway_a_wieder ===
{~Margaret says there's time, and she's right. You always have more than you think.|Two boxes at once, at most. Remember that.|The mail comes late here on Sundays. Margaret waits at the window anyway.} #sprecher:calloway #stimmung:laechelt
-> END

// Stufe B (nach der Clubnadel): Auf dem leeren Stuhl liegt ein Kartenspiel.
=== calloway_b ===
{callowayBGesehen:
    Mrs. Calloway draws a card, looks at it and slips it back into the middle. #sprecher:erzaehler
    Go on and wear that pin, child. In a drawer nobody sees it. #sprecher:calloway #stimmung:laechelt
    -> END
}
~ callowayBGesehen = true
The second chair is still empty. Mrs. Calloway is shuffling a deck of cards now, without looking. #sprecher:erzaehler
I hear you took a pin off the teacher. #sprecher:calloway #stimmung:laechelt
* [“It was close.”]
    Close is good. Close means both sides tried. #sprecher:calloway #stimmung:laechelt
* [“I counted.”]
    Margaret would like that. She even counts the stamps. #sprecher:calloway #stimmung:laechelt
- Margaret would like you. She likes people who know how to lose. #sprecher:calloway #stimmung:froh
People who know how to lose. Then she would not have liked me. #sprecher:ambrose #stimmung:lacht
-> END

// Stufe C (nach Akt 1): Owen Fisk sitzt auf dem zweiten Stuhl und lernt Karten. Sie spricht von
// Margaret zum ersten Mal in der Vergangenheit.
=== calloway_c ===
{callowayCGesehen:
    Owen lays down three cards and grins. Mrs. Calloway looks at her own and sighs. #sprecher:erzaehler
    He learns too fast. I won't tell him that, of course. #sprecher:calloway #stimmung:froh
    -> END
}
~ callowayCGesehen = true
On the second chair sits a boy in a red T-shirt, holding five cards like a fan. Owen Fisk from across the street. #sprecher:erzaehler
I'm teaching him rummy. He's teaching me how to turn up the volume on a phone. #sprecher:calloway #stimmung:froh
Margaret never played cards. She thought cards were luck, and luck was too loud for her. #sprecher:calloway #stimmung:nachdenklich
She says “played.” Not “plays” anymore. #sprecher:erzaehler #pause
* [“You miss her.”]
    Every Sunday. But at least the chair isn't empty anymore. #sprecher:calloway #stimmung:laechelt
* [“Owen, you're holding the cards backwards.”]
    Owen turns the cards around. Mrs. Calloway laughs so loudly that a pigeon flies up. #sprecher:erzaehler
- -> END

// Stufe D (nach Akt 2): ein kleiner Tisch zwischen den Stühlen, darauf ein Schachbrett. Sie lernt
// es von Owen. Endet warm.
=== calloway_lernt ===
// Danach wechselnde Sätze statt derselben Szene (Prüfrunde 24.12.2026).
{~Owen says the queen stays home at first. If you ask me, she's been sitting indoors long enough.|Yesterday I sacrificed a rook. By accident, but the boy was amazed.|I lose every afternoon. I haven't had this much fun in a long time.} #sprecher:calloway #stimmung:laechelt
-> END

=== calloway_d ===
~ callowayLernt = true
Between the two chairs stands a small table with a chessboard on it. Owen, the boy from across the street, is explaining. #sprecher:erzaehler
Mrs. Calloway frowns. #sprecher:erzaehler #schwenk:calloway
The knight, the boy says, always jumps onto the other color. Is that true? #sprecher:calloway #stimmung:nachdenklich #brett:springerfarbe
* [“That's true. Always.”]
    {lilyGeholfen:
        Then he got it from Lily. And Lily got it from you. #sprecher:calloway #stimmung:froh
        That's how it goes around here. #sprecher:calloway #stimmung:froh
    - else:
        Then he got it from Lily across the street. She knows everything about horses. #sprecher:calloway #stimmung:froh
    }
* [“Who taught him that?”]
    {lilyGeholfen:Lily from across the street. And she says she got it from you.|Lily from across the street. She knows everything about horses.} #sprecher:calloway #stimmung:froh
- Since sixty-four I've lived across from a chessboard. Now I'm starting. #sprecher:calloway #stimmung:laechelt
Margaret would have laughed. She laughed a lot. #sprecher:calloway #stimmung:laechelt
Hardly anyone knows that. #sprecher:calloway #stimmung:laechelt
{ambroseDa():
    I did not know that. #sprecher:ambrose #stimmung:still
}
-> END

// ---------------------------------------------------------------- Carla Martínez

// Kleine Geschichte nach dem Ortsblatt: Carla tut, als hätte Schach sie nie interessiert, und kommt
// über die Akte zurück. Keine Aufgabe, keine Belohnung; jede Stufe ändert etwas Sichtbares.
=== carla ===
{not amplatz: -> carla_unterwegs}
{
- nadelIronwood > 0: -> carla_d
- endeAkt1Gesehen: -> carla_c
- nadelMapleFalls > 0: -> carla_b
- else: -> carla_a
}

// Stufe A (Ankunft): Sie repariert ein Fahrrad am Zaun und winkt ab, wenn es um Schach geht.
=== carla_a ===
{carlaAGesehen:
    The chain has come off again. Carla says a word that Juno isn't supposed to hear. #sprecher:erzaehler
    You didn't hear anything? Good. #sprecher:carla #stimmung:laechelt
    -> END
}
~ carlaAGesehen = true
In front of the house with the red roof stands a girl, {junoGetroffen:older than Juno|a few years older than you}, next to a bike turned upside down. #sprecher:erzaehler #schwenk:carla
{junoGetroffen:
    You're Juno's new fourth board? Good luck. #sprecher:carla #stimmung:laechelt
    She'll talk until you drop. #sprecher:carla #stimmung:laechelt
- else:
    You're from the Whitlock house, right? My sister Juno is looking for a fourth board for the chess team – she'll find you. #sprecher:carla #stimmung:laechelt
}
* [“Do you play chess too?”]
    Used to. Now I've almost got a car. #sprecher:carla #stimmung:laechelt
* {junoGetroffen} [“Juno says you were good.”]
    Juno says a lot. #sprecher:carla #stimmung:nachdenklich
- She waves it off and goes back to turning the chain. #sprecher:erzaehler
-> END

// Stufe B (nach der Clubnadel): Das Fahrrad ist fertig. Sie kennt die Eröffnung.
=== carla_b ===
{carlaBGesehen:
    Carla rings the bell twice, just to test it. #sprecher:erzaehler
    Don't tell Delgado about the bishop. You came up with that yourself. #sprecher:carla #stimmung:laechelt
    -> END
}
~ carlaBGesehen = true
The bike stands finished by the fence. Carla wipes her hands clean. #sprecher:erzaehler
So? How was the club match? #sprecher:carla #stimmung:laechelt
* {ausgangMapleFallsClubkampf != "remis"} [“Won. Against the coach.”]
    Really? Against Delgado? #sprecher:carla #stimmung:ueberrascht
* [“Close.”]
    Against Delgado it's always close. #sprecher:carla #stimmung:laechelt
- Italian, right? Bishop to c4, and then she just waits for her attack. #sprecher:carla #stimmung:nachdenklich
She realizes what she just said and turns to her bike. #sprecher:erzaehler
She knows the opening. And the coach. #sprecher:ambrose #stimmung:nachdenklich
One does not forget what one has loved. #sprecher:ambrose #stimmung:nachdenklich
-> END

// Stufe C (nach Akt 1): Sie steht von außen am Fenster des Clubraums und schaut zu. Sie geht,
// wenn man sie anspricht.
=== carla_c ===
Carla is standing in front of the school, looking over at the club room window. Inside, two sixth-graders are playing. #sprecher:erzaehler #schwenk:carlaSchule
* [“Don't you want to come in?”]
    Just looking. I gotta go in a minute anyway. #sprecher:carla #stimmung:nachdenklich
* [Stand next to her and watch]
    You watch together. Then she says, “The little one's hanging his bishop.” #sprecher:erzaehler
- Her eyes stay on the window. #sprecher:erzaehler
-> END

// Stufe D (nach Akt 2): Sie sitzt im Clubraum am Brett mit der fehlenden Dame und bringt Jüngeren
// das Zählen bei. Gehört dann in den Clubraum.
=== carla_d ===
// Nachspiel S5 (8.12.2026, Bündel B): Um 22 Uhr baute sie noch für Kinder auf, „die gleich kommen“.
{tageszeit == "nacht": -> carla_d_spaet}
Carla sits at the board with the eraser, tapping on a pawn. #sprecher:erzaehler
Who's attacking? Who's defending? #sprecher:carla #stimmung:laechelt
Count first, then capture. #sprecher:carla #stimmung:laechelt
She sees you and shrugs. #sprecher:erzaehler
Delgado asked. And I had nothing going on Saturdays anyway. #sprecher:carla #stimmung:laechelt
* [“Glad you're here.”]
    Don't tell Juno. Or it'll be in the journal tomorrow, with glitter. #sprecher:carla #stimmung:laechelt
* [“The eraser has already won two games.”]
    Three. One more this morning. #sprecher:carla #stimmung:froh
- {ambroseDa(): She is coming back. That is how it begins. #sprecher:ambrose #stimmung:still}
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): nicht bestanden ein Satz von Lily; bestanden wie bisher (lily_danke).
=== lily_lektion_danach ===
{springerLilyBestanden: -> lily}
Lily pushes the plastic horse across the sidewalk. Sometimes it hops two squares, sometimes three. #sprecher:erzaehler
Does it hop straight now or crooked? Show me again, okay? #sprecher:lily #stimmung:nachdenklich
// Vorher endete das Gespräch mit der Frage, ohne Wahl (rueckmeldung.cjs, 19.11.2026).
+ [“Once more.”]
    ~ beginneAufgaben("mapleFalls.springerLily")
    -> END
+ [“Not now.”]
    Okay. I'll practice with the horse till then. #sprecher:lily #stimmung:laechelt
    -> END

// ---------------------------------------------------------------- Einleitung

// Eingang der Hauptstraße (orte.json, Feld „eingang“ von mapleFalls.aussen): beim ersten Betreten
// die Einleitung, nach der ersten Nacht vor der Haustür der Ruf von Mrs. Calloway.
=== eingang ===
{
- not einleitungGesehen and not brettBeruehrt: -> einleitung
- stunde >= 23 or stunde < 7: -> END // Mrs. Calloway schläft; die Szene kommt am Morgen.
- not callowayGetroffen and not junoGetroffen and not clubBeigetreten: -> calloway_ruft
- else: -> END
}

=== einleitung ===
// Spielbeginn nach dem Roman, Kapitel 1 (docs/spiel/roman/akt1_teil1.md) und der Story-Bibel 2.3:
// Ende August, Mama hat eine neue Stelle im Kreiskrankenhaus, das Haus an der Birch Lane. Wunsch
// des Autors (19.11.2026): nicht in die Geschichte geworfen werden, sondern mit Mama ankommen und
// wissen, warum man auf den Dachboden geht. Die Bilder liefert Gemini (Auftrag
// docs/spiel/auftraege/gemini_einleitung_19-11.html); bis dahin steht nur der Text.
// Danach gehen beide hinein: Die Reise ins Wohnzimmer verhindert, dass man vor dem Dachboden
// schon durch die ganze Stadt läuft (Schule, Juno, Weg nach Cedar Creek).
~ einleitungGesehen = true
Late August. Three days of packing, one long day in the car. #sprecher:erzaehler #bild:einzug_fahrt #musik:aus
Past the Maple Falls town sign, water is rushing somewhere. #sprecher:erzaehler #bild:einzug_fahrt
Birch Lane. An old wooden house with a porch, a maple in front whose leaves are already red at the edges. #sprecher:erzaehler #bild:einzug_haus #schwenk:haustuer
The moving truck stands at the curb with its tailgate open. #sprecher:erzaehler #bild:einzug_haus #schwenk:mf43Umzugswagen
Mom turns off the engine. Then the two of you stand in front of the house. #sprecher:erzaehler #bild:aus #schwenk:held
This is it. Our house. #sprecher:mutter #stimmung:muede
I know it's not the old apartment. But it has a yard. #sprecher:mutter #stimmung:laechelt
And an attic as big as our whole old kitchen. #sprecher:mutter #stimmung:laechelt
* [“And a school full of people I don't know.”]
    You'll know them in a week. I start at the hospital on Monday, and I don't know anyone there either. #sprecher:mutter #stimmung:nachdenklich
* [“Are we staying this time?”]
    This time we're staying. The house is ours now. #sprecher:mutter #stimmung:laechelt
The bank sees it a little differently. #sprecher:mutter #stimmung:laechelt
- The movers carry the sofa inside, lopsided, like everything today. #sprecher:erzaehler #bild:einzug_sofa
Grab a box, any box. We'll go in together. #sprecher:mutter #stimmung:muede
-> einleitung_hinein

=== einleitung_hinein ===
// Geführte Wege (Wunsch des Autors, 20.11.2026): Beide gehen sichtbar zur Haustür, statt ins Haus
// gebeamt zu werden; Mama zuerst, {held} folgt ihr (#gehe, oberwelt/gefuehrterweg.ts).
// Mama bleibt neben der Tür stehen (4,21), statt durch sie zu verschwinden: Sonst folgte {held}
// niemandem und stand allein davor (Verifizierer, 22.12.2026).
* [Take a box and go inside with Mom]
    Mom goes ahead and holds the front door open. #sprecher:erzaehler #gehe:mutterAussen>4,21
    You take the box on top and follow her. #sprecher:erzaehler #gehe:held>3,21
    ~ reise("mapleFalls.wohnzimmer", "haustuer")
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt calloway zu manchen Stunden
// woanders hin (mit Owen auf der Parkbank unter dem Ahorn, nachts allein im Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== calloway_unterwegs ===
{ablauf == "nacht": In the diner Mrs. Calloway sits on a stool, laying out solitaire on the counter without looking.|On the park bench under the maple, Mrs. Calloway sits laying out cards on her knee.} #sprecher:erzaehler
On the porch you sit all day. In the evening you sit somewhere else, or you turn into furniture. #sprecher:calloway #stimmung:laechelt
-> END

// Probelauf Akt 1 (22.12.2026): Owen sprach überall mit Mrs. Calloways Dialog. Von 12 bis 14 Uhr sitzt
// er allein im Park, der Text erzählte aber von ihr. Auf der Veranda bleibt es das Gespräch zu dritt.
=== owen ===
{not amplatz: -> owen_unterwegs}
-> calloway

=== owen_unterwegs ===
Owen, the boy from across the street, sits on a bench in the park, fanning out five cards. #sprecher:erzaehler
He sees you and quickly turns them the right way around. #sprecher:erzaehler
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt carla zu manchen Stunden
// woanders hin (Parkbank an der Bushaltestelle, nachts Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== carla_d_spaet ===
Carla sits alone in the club room, putting the pieces back in the box, one by one. The sixth-graders went home long ago. #sprecher:erzaehler #schwenk:carla
Tomorrow at four again. Count first, then capture. I say it so often I could say it in my sleep. #sprecher:carla #stimmung:laechelt
-> END

=== carla_unterwegs ===
{ablauf == "nacht": Carla sits in a booth at the diner, a milkshake in front of her, drawing gears on a napkin.|Carla sits on the park bench at the bus stop, wiping the oil off her fingers with a rag.} #sprecher:erzaehler
Quitting time for the bike. Not quite for me. #sprecher:carla #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt lily zu manchen Stunden
// woanders hin (Bank im Park);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== lily_unterwegs ===
Lily sits on a bench in the park, drawing an L on the toe of her shoe with chalk. #sprecher:erzaehler
The horse is at home. It has to sleep. #sprecher:lily #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Nach dem Abspann: Was hängt?

// Abenteuer 1 (docs/spiel/34_Nach_dem_Abspann.md): Nach dem Epilog will Lily ihren Cousin Caleb
// schlagen und lernt bei {held}, was hängt. {held} sagt keine Züge vor, nur Fragen (Leitplanke 2,
// der Leitsatz des Epilogs). Quest mapleFalls.wasHaengt: Runde mapleFalls.lilyLektion (Thema
// „haengend“, Kapitel 1, Zählen von Angreifern und Verteidigern), Stellungsduell gegen Caleb
// (mapleFalls.caleb, Abbildung 1.41), dann Lily gegen Caleb, erzählt, mit dem hängenden Turm.
// Alles an Lilys Kreidebrett vor dem Nachbarhaus; das Brett im Park (Konzept) folgt mit der Karte.
// Caleb spricht nur in Erzählzeilen (Porträt nur in der Partie, keine Figur auf der Karte). Ambrose schweigt.
// Variablen: lilyLektionVersucht und mapleFallsLilyLektionBestanden setzt die Hülle nach der Runde,
// ausgangMapleFallsCaleb nach dem Duell (regeln/dialogvariablen.ts); die übrigen diese Datei.
=== lily_nachspiel ===
{
- wasHaengtFertig: -> lily_nachspiel_alltag
- not wasHaengtBegonnen: -> lily_was_haengt
- not mapleFallsLilyLektionBestanden: -> lily_lektion2_wieder
- ausgangMapleFallsCaleb == "" or ausgangMapleFallsCaleb == "abgebrochen": -> lily_samstag
- else: -> lily_samstag_ende
}

=== lily_was_haengt ===
~ wasHaengtBegonnen = true
Lily crouches in front of her chalk board, chalk in hand. Eight by eight squares, she explains; the rest you have to imagine. #sprecher:erzaehler
There you are! I rang your bell twice. #sprecher:lily #stimmung:froh
Caleb's coming on Saturday. My cousin. He still says girls can only do the horse. #sprecher:lily #stimmung:nachdenklich
I know all the pieces now. But stuff still keeps getting taken from me, and I only notice after. #sprecher:lily #stimmung:nachdenklich
Will you teach me what's hanging? For real? #sprecher:lily #stimmung:laechelt
* [“I won't tell you any moves. I'll only ask.”]
    Only ask? That's just like school. #sprecher:lily #stimmung:nachdenklich
    You notice that asking is harder than playing. The answer is on the tip of your tongue, and you swallow it. #sprecher:erzaehler
* [“You'll spot what's hanging yourself. I'll show you how.”]
    Spot it myself. Okay. How? #sprecher:lily #stimmung:nachdenklich
- You set up a position for her and point at the black rook in the middle. Who attacks it? Who's guarding it? #sprecher:erzaehler #brett:haengenderturm
Two attack it, the knight and the queen. And guarding it is … nobody! #sprecher:lily #stimmung:ueberrascht #brett:haengenderturm
Then it's hanging! You can just take it! #sprecher:lily #stimmung:froh
More! Set up more for me! #sprecher:lily #stimmung:froh
~ beginneAufgaben("mapleFalls.lilyLektion")
-> END

=== lily_lektion2_wieder ===
Lily has redrawn the chalk board. The pieces are already set up. #sprecher:erzaehler
Practice again? Saturday's soon. #sprecher:lily #stimmung:nachdenklich
+ [“Go on, set it up.”]
    ~ beginneAufgaben("mapleFalls.lilyLektion")
    -> END
+ [“In a minute.”]
    I'll count attackers till then. And guarders. #sprecher:lily #stimmung:laechelt #brett:haengenderturm
    -> END

// Rückmeldung nach der Runde (runden.json `danach`, rueckmeldung.cjs): nicht bestanden ein Satz von
// Lily und eine Wahl; bestanden kommt der Samstag.
=== lily_lektion2_danach ===
{mapleFallsLilyLektionBestanden: -> lily_lektion2_gut}
Lily chews on her chalk. Once she took too early, once she saw it too late. #sprecher:erzaehler
On that one I didn't count. Will you ask me again? #sprecher:lily #stimmung:nachdenklich
+ [“Once more.”]
    ~ beginneAufgaben("mapleFalls.lilyLektion")
    -> END
+ [“Later.”]
    Okay. I'll practice with my teddy till then. He always loses. #sprecher:lily #stimmung:laechelt
    -> END

=== lily_lektion2_gut ===
Who attacks, who guards. Who attacks, who guards. #sprecher:lily #stimmung:froh #klang:aha
Lily says it to herself like a counting rhyme. #sprecher:erzaehler
-> lily_samstag

=== lily_samstag ===
// Schlussrunde 8.12.2026: Der Samstag stellt die Uhr einmal auf den nächsten Tag (nach „Gleich“
// läuft der Knoten wieder, ohne noch einen Tag zu springen).
{samstagLilyGesehen:
    Caleb is standing by Lily's chalk board again, kicking the curb. #sprecher:erzaehler
- else:
    ~ samstagLilyGesehen = true
    You agree to meet on Saturday. That day the sun shines on Lily's chalk board. #sprecher:erzaehler #uhr:10+1 #szenenbild:brueckeKreideSamstag
    A boy in a cap stands next to it, kicking the curb. Caleb. #sprecher:erzaehler #szenenbild:aus
}
He looks at you. “You're the person from the newspaper. If you're so good, play me first.” #sprecher:erzaehler #szenenbild:aus
Caleb sets up a position he copied out of a book. Your move. Eight moves. #sprecher:erzaehler
* [“Deal.”]
    ~ beginnePartie("mapleFalls.caleb")
    -> END
* [“In a minute. I've got something to take care of first.”]
    Lily tugs Caleb by the sleeve. “Then let's play tag first.” #sprecher:erzaehler
    -> END

// Rückmeldung nach dem Duell (begegnungen.json `danach`): Jeder Ausgang führt weiter; danach Lily gegen
// Caleb, erzählt. {held} sieht zu und sagt nichts.
=== lily_samstag_ende ===
{
- ausgangMapleFallsCaleb == "sieg":
    Caleb stares at the board. “That was luck.” Lily giggles behind her hand. #sprecher:erzaehler
- ausgangMapleFallsCaleb == "remis":
    Caleb shrugs. “A draw. Not everyone manages that against me.” #sprecher:erzaehler
- else:
    Caleb grins. “See? Now you, Lily.” #sprecher:erzaehler
}
Lily scoots forward at the chalk board and gets to go first. You stand beside her, hands in your pockets. #sprecher:erzaehler
You say nothing. That's the hardest part of this Saturday. #sprecher:erzaehler
On move twelve Caleb puts his rook in the middle. Lily counts with her finger, very quietly. #sprecher:erzaehler #brett:haengenderturm
Then she takes the rook with her knight and glances over at you. #sprecher:erzaehler
For a while Caleb says nothing at all. Then: “Again.” #sprecher:erzaehler
That one was hanging! I saw it all by myself! #sprecher:lily #stimmung:froh
She presses a piece of chalk into your hand. #sprecher:erzaehler
For your board. So you don't forget who taught you. #sprecher:lily #stimmung:laechelt
~ gibFund("kreideLily")
~ schreibeTagebuch("wasHaengt")
// Erst jetzt: Mit der Variable geht Caleb von der Karte (orte.json).
~ wasHaengtFertig = true
-> END

=== lily_nachspiel_alltag ===
{~Caleb wants a rematch every Saturday. Sometimes I let him win. No, that's not true.|Who attacks, who guards. I always say that now.|I'm teaching it to my teddy now. He's still on the horse.} #sprecher:lily #stimmung:froh
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
