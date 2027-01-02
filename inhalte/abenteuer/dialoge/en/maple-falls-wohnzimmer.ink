// Ort: Wohnzimmer im Haus an der Birch Lane (Akt 1, Maple Falls). Figur: Mama.
//
// Szenen der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4):
// 1 Ankunft (akt1.ankunft), 4 Abend im neuen Haus (akt1.ersterAbend), 13 Aufbruch (akt1.aufbruch;
// nach dem Roman: zu Fuß am Freitag).
// Einstieg für die Figur ist der Knoten „mutter“ (orte.json, Figur mapleFalls.mutter); er verzweigt
// nach dem Spielstand. Wirkungen (Karten, Szenen) stehen in quests.json, nicht hier.
//
// Variablen: Die mit „Gesehen“ setzt diese Datei selbst. ausgangMapleFallsErsteLektion und
// nadelMapleFalls setzt die Hülle nach der Partie bzw. dem Clubkampf (regeln/dialogvariablen.ts); solange sie
// leer bzw. 0 sind, bleibt Mama beim Alltagsgespräch. Den Abend gibt es erst, wenn Ambrose die
// erste Partie besprochen hat (ersteLektionBesprochen aus maple-falls-dachboden.ink), weil die Quest
// mapleFalls.ersterAbend erst dort beginnt. Das Spiel beginnt heute auf dem Dachboden
// (regeln/spielstand.ts); wer das Brett schon berührt hat, bekommt eine kurze Begrüßung statt der
// Ankunft mit der Kiste.

EXTERNAL setzeSzene(kennung)
EXTERNAL reise(karte, ausloeser)

VAR fahrradErhalten = false
VAR held = "Du"
VAR brettBeruehrt = false
VAR ankunftGesehen = false
VAR ersterAbendGesehen = false
VAR ersteNachtGesehen = false
VAR aufbruchGesehen = false
// Mama weiß vom Fußweg am Freitag, {held} hat aber noch nicht geschlafen (aufbruch, 22.12.2026).
VAR aufbruchBesprochen = false
VAR kenntHale = false
VAR ausgangMapleFallsErsteLektion = ""
VAR ersteLektionBesprochen = false
VAR nadelMapleFalls = 0
// Neu nach dem Roman zu Akt 1 (Kapitel 7, Szene akt1.dinerAbend): joGetroffen setzt
// maple-falls-park.ink, dinerAbendGesehen diese Datei.
VAR joGetroffen = false
VAR dinerAbendGesehen = false
// Der Abend im Diner ist erlebt (Ende von diner_abend): Mama sitzt danach nicht mehr in der Nische,
// und der Eingang des Diners spielt die Szene nicht noch einmal (orte.json, mapleFalls.diner).
VAR dinerAbendErlebt = false
VAR tageszeit = "tag"
// Uhr des Spiels (0 bis 23): Nachts ruht die Geschichte (regeln/nachtsheim.ts, 23.12.2026).
VAR stunde = 12
VAR hectorGetroffen = false
// Eingang des Wohnzimmers (19.11.2026, Wunsch des Autors): Das Knarren der Treppe gehört zum
// Herunterkommen, nicht ins Gespräch mit Mama. treppeAbendGesehen setzt treppe_abend.
VAR treppeAbendGesehen = false
// Der erste Morgen mit Mama an der Haustür (morgen_mama, Eingang des Wohnzimmers).
VAR morgenMamaGesehen = false
// Akt 2, Szene 38 (Roman, Kapitel 23): nadelRiverton setzt die Hülle, verbotGesehen setzt diese
// Datei oder, wer ohne Heimweg nach Ironwood geht, ironwood-aussen.ankunft_zu_fuss (Anruf).
VAR nadelRiverton = 0
VAR verbotGesehen = false
VAR ankunftIronwoodGesehen = false
// Kapitel 27 (Roman): Das Foto aus der Elm Street liegt auf dem Küchentisch. fotoGefunden setzt
// ironwood-mamas-zimmer.ink, mamaFotoGesehen diese Datei (Quest ironwood.mamasFinale, Schritt 3).
VAR fotoGefunden = false
VAR mamaFotoGesehen = false
VAR mamaInKantine = false
// Mamas Alltag je Akt (Querschnitt 17.11.2026): endeAkt1Gesehen setzt cedar-creek-aussen.ink,
// mamaSpielt ironwood-kantine.ink, einladungGesehen ironwood-aussen.ink, tiefpunktGesehen
// port-delacroix-turnhalle.ink, endeAkt3Gesehen desert-springs-aussen.ink.
VAR endeAkt1Gesehen = false
VAR mamaSpielt = false
VAR einladungGesehen = false
VAR tiefpunktGesehen = false
VAR endeAkt3Gesehen = false
VAR abschiedGesehen = false
// Nach dem Abspann (docs/spiel/34_Nach_dem_Abspann.md, Leitplanke 7): epilogGesehen setzt
// maple-falls-dachboden.ink; postGesehen und die Briefvariablen setzt diese Datei (post_nach_epilog).
// steinAuftragGesehen setzt ghost-town-aussen.ink, kisteBegonnen desert-springs-antiquariat.ink:
// Wer schon bei Mr. Pruitt oder {rivale} war, bekommt den Brief nicht noch einmal als Auftrag.
VAR epilogGesehen = false
VAR postGesehen = false
VAR briefPruittGelesen = false
VAR briefRivaleGelesen = false
VAR steinAuftragGesehen = false
VAR kisteBegonnen = false
// Abenteuer 4 und 5 (Postkarte von Mr. Teague, Zettel von Hector): saeckeBegonnen setzt
// ironwood-museum.ink, pachtBegonnen maple-falls-diner.ink; wer schon dort war, liest ohne Auftrag.
VAR briefTeagueGelesen = false
VAR briefHectorGelesen = false
VAR saeckeBegonnen = false
VAR pachtBegonnen = false
// Abenteuer 6 und 7 (Karte von Tamsin, Postkarte von Theo): bitteKlopfenBegonnen setzt
// weg-riverton-ironwood.ink, kellerclubBegonnen silicon-bay-kellerclub.ink; wer schon dort war,
// liest ohne Auftrag.
VAR briefTamsinGelesen = false
VAR briefTheoGelesen = false
VAR bitteKlopfenBegonnen = false
VAR kellerclubBegonnen = false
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
VAR studientageGesehen = false
VAR joeAngerufen = false
VAR angelnOffen = false
VAR angelnGesehen = false
VAR weihnachtenGesehen = false
VAR dezemberGesehen = false
VAR siliconFahrtBesprochen = false
VAR abfahrtSiliconGesehen = false
VAR dinerLilyOffen = false
VAR lilyKreideGesehen = false
VAR dinerLos = false
VAR lilyGetroffen = false

=== mutter ===
{
- not ankunftGesehen and not brettBeruehrt: -> ankunft
- not ankunftGesehen: -> ankunft_kurz
// Einleitung (19.11.2026): Nach der Ankunft und vor dem Brett erinnert Mama an die Kiste.
- not brettBeruehrt and not ersteLektionBesprochen:
    The crate goes upstairs, with the rest of Mrs. Whitlock's things. Up these stairs, then the steep ones to the attic. #sprecher:mutter #stimmung:muede
    -> END
- ausgangMapleFallsErsteLektion != "" and ausgangMapleFallsErsteLektion != "abgebrochen" and not ersteLektionBesprochen:
    Done up there? The pizza's getting cold, but it's got a few minutes left. #sprecher:mutter #stimmung:laechelt
    -> END
- ersteLektionBesprochen and not ersterAbendGesehen: -> erster_abend
- aufbruchBesprochen and not aufbruchGesehen: -> aufbruch_bereit
- kenntHale and nadelMapleFalls > 0 and not aufbruchGesehen: -> aufbruch
- studientageGesehen and not joeAngerufen: -> joe_ruft_an_zuhause
- einladungGesehen and not weihnachtenGesehen: -> weihnachten_zuhause
- siliconFahrtOffen(): -> vor_silicon_bay
- fotoGefunden and not mamaFotoGesehen: -> mama_foto
- mamaFotoGesehen and not mamaInKantine: -> mama_fahrt
- nadelRiverton > 0 and not verbotGesehen and not ankunftIronwoodGesehen: -> nicht_ironwood
// Probelauf Akt 1 (22.12.2026): Der Abend erzählt, dass Mama heimlich mitspielt. Hat sie schon offen
// gespielt (mamaSpielt), passt er nicht mehr und fällt weg.
- joGetroffen and not dinerAbendGesehen and not mamaSpielt: -> diner_einladung
- dinerLilyOffen and not dinerLos and not mamaSpielt and (lilyKreideGesehen or tageszeit == "abend" or tageszeit == "nacht"): -> diner_los
- dinerLilyOffen and not dinerLos and not mamaSpielt: -> diner_warten
- epilogGesehen and not postGesehen: -> post_nach_epilog
- else: -> mutter_alltag
}

// Eingangsdialog des Wohnzimmers (orte.json, Feld „eingang“): beim ersten Betreten die Ankunft, am
// Abend nach der ersten Lektion das Herunterkommen über die Treppe.
=== eingang ===
{
- not ankunftGesehen: -> ankunft
- ersteNachtGesehen and (stunde >= 23 or stunde < 5): -> END // Mama schläft; die Szene kommt am Morgen.
- siliconFahrtOffen(): -> vor_silicon_bay
- ersteNachtGesehen and not morgenMamaGesehen: -> morgen_mama
- else: -> treppe_abend
}

// Der erste Morgen (vorher am Ende von maple-falls-dachboden.erste_nacht, im Zimmer ohne Mama;
// Anwesenheit 25.11.2026, Wortlaut nach Wunsch des Autors vom 26.11. erhalten): Wer herunterkommt,
// trifft Mama an der Haustür.
=== morgen_mama ===
~ morgenMamaGesehen = true
In the morning Mom is already heading for the door, car keys in her hand. #sprecher:erzaehler #licht:tag #uhr:morgen #gehe:mutter>5,10
The school's just down the street. Ask for Coach Delgado and the chess team in the club room, okay? #sprecher:mutter #stimmung:laechelt
-> END

// Wunsch des Autors (19.11.2026): Das Bild hält an, wenn {held} am Abend herunterkommt; das Knarren
// der neunten Stufe und wo Mama ist, stehen hier statt im Gespräch mit ihr (erster_abend).
=== treppe_abend ===
~ treppeAbendGesehen = true
You come down the stairs with the old board. The ninth step creaks. #sprecher:erzaehler #klang:knarren
That one creaked when the house was new. #sprecher:ambrose #stimmung:laechelt
Down in the kitchen Mom stands between the boxes, looking for the screws for a table. #sprecher:erzaehler #schwenk:mutter
-> END

=== ankunft ===
// Szene 1 nach dem Roman, Kapitel 1, und der Dialogprüfung (docs/spiel/22, VM1 bis VM6).
// Stimmung: fremd, müde, Sommerende. Keine Musik bis zur Pizza; Wasserfall fern.
~ ankunftGesehen = true
~ setzeSzene("akt1.ankunft")
// Erstspieler-Durchgang 20.11.2026: kürzer bis zum ersten Schritt; Sofa und Rauschen erzählt schon die Einleitung.
By evening the moving truck is gone. Boxes everywhere, the light falling in long, dusty stripes. #sprecher:erzaehler #musik:aus #bild:einzug_wohnzimmer #uhr:abend #schwenk:mf4KartonStapel
Most of the boxes have just one name on them, yours or hers. #sprecher:erzaehler #bild:aus #schwenk:mutter
Anything with just one name on it goes in the living room. #sprecher:mutter #stimmung:muede #schwenk:mutter
// Der Held geht zu ihr, bevor er antwortet (Zuruf aus der Ferne, 23.12.2026: Er stand noch an der Tür).
Hear that? The waterfall. That's where the name comes from. #sprecher:mutter #stimmung:laechelt #gehe:held>mutter>nebenbei #schwenk:mutter
You get used to it, the realtor says. After a week you don't hear it anymore. #sprecher:mutter #stimmung:nachdenklich
* [“It's pretty big.”]
    Big. And old. #sprecher:mutter #stimmung:nachdenklich
* [“I miss the old apartment.”]
    Me too. #sprecher:mutter #stimmung:bitter #pause
- Mom doesn't ask how you're doing. You're grateful to her for that. #sprecher:erzaehler
She nudges one more crate toward you with her foot. Wood, not cardboard. #sprecher:erzaehler #bild:kiste_whitlock #schwenk:held
On the lid, in steep, old-fashioned handwriting: “Whitlock – do not throw away.” #sprecher:erzaehler #bild:kiste_whitlock
It was in the hall. The previous owner's. She lived here since … forever, I think. #sprecher:mutter #stimmung:nachdenklich #bild:aus
The attic is still full of her things. That's why the house was so cheap, and everything up there belongs to us now. #sprecher:mutter #stimmung:nachdenklich
* [“And what do we do with it?”]
    Nothing, for now. #sprecher:mutter #stimmung:nachdenklich
* [“Pizza first?”]
    In a minute. #sprecher:mutter #stimmung:nachdenklich
- Take this one up to the others, okay? I can't look at another staircase today. #sprecher:mutter #stimmung:muede
Up these stairs, and at the top keep going up the steep ones to the attic. I'll warm up the pizza meanwhile. #sprecher:mutter #stimmung:laechelt
Something inside slides as you lift it. A soft wooden clack, like bowling pins knocking together. #sprecher:erzaehler #klang:holzklacken #musik:karte
-> END

=== ankunft_kurz ===
~ ankunftGesehen = true
~ setzeSzene("akt1.ankunft")
// Lektorat der Lesefassung, 17.11.2026: Wer nach der ersten Lektion herunterkommt (der übliche Weg,
// seit die Haustür bis dahin zu bleibt), beginnt gleich mit dem Abend. Sonst fragte Mama „Warst du
// schon auf dem Dachboden?“, und erst danach kam {held} mit dem Brett die Treppe herunter.
{not ersteLektionBesprochen:
    There you are. Have you been up to the attic yet? #sprecher:mutter #stimmung:muede
    Dusty, isn't it? #sprecher:mutter #stimmung:muede
    Hear that rushing? The waterfall. #sprecher:mutter #stimmung:laechelt
    After a week you don't hear it anymore, the realtor says. #sprecher:mutter #stimmung:laechelt
}
-> mutter

=== erster_abend ===
// Szene 4 nach dem Roman, Kapitel 4, und der Dialogprüfung (VM20 bis VM26). Mamas Können zeigt
// sich ohne Worte; „Weiß steht besser“ (Entscheidung 13.11.2026, roman/akt1_befunde.md, 7).
// Klang: Bei Mamas Satz setzt die Musik zwei Sekunden aus. Porträt „ertappt“ fehlt noch als Tag.
// Das Herunterkommen über die knarrende Treppe steht seit dem 19.11.2026 in treppe_abend (Eingang).
You stand next to her with the board. Mom tears open the box with the table and keeps searching. #sprecher:erzaehler
Her eyes fall on the board. She isn't looking at you, but at the position. #sprecher:erzaehler #pause:2
White is better. #sprecher:mutter #stimmung:nachdenklich #pause:2 #musik:aus
Then she hears what she said. Her face closes, like a door someone shuts quietly. #sprecher:erzaehler #musik:karte
I read it somewhere. That White often … oh, no idea. #sprecher:mutter #stimmung:ertappt
Where did you get that? #sprecher:mutter #stimmung:ertappt
* [“From the attic.”]
    Nice. It's old, isn't it? #sprecher:mutter #stimmung:laechelt
    Make sure none of the pieces go missing. #sprecher:mutter #stimmung:laechelt
* [“Do you play chess?”]
    Me? No. #sprecher:mutter #stimmung:ueberrascht
    She laughs, a little too briefly. #sprecher:erzaehler
    I can't even do this table. #sprecher:mutter #stimmung:ueberrascht
- Your mother, if I may say so, is a poor liar. #sprecher:ambrose #stimmung:laechelt
By the way, there's a chess team at school. There was a flyer in the mailbox, signed by a Coach Delgado. #sprecher:mutter #stimmung:laechelt
In case you want to meet people. #sprecher:mutter #stimmung:laechelt
* [“Maybe I'll check it out.”]
    Do that. #sprecher:mutter #stimmung:froh
* [“Chess is just for nerds.”]
    Never mind, then. Hold this table leg. #sprecher:mutter #stimmung:nachdenklich
- A chess team. How refined these times are. #sprecher:ambrose #stimmung:laechelt
Tomorrow we go. #sprecher:ambrose #stimmung:laechelt
// Roman, Kapitel 4 (neu): Der Tisch wackelt, ein Pizzakarton kommt unter das Bein. Wärme ohne
// Worte; das Wohnzimmer bekommt dafür eine Zustandsfassung (Karten, eigener Auftrag). Danach der
// Hinweis auf die Nacht auf dem Dachboden (maple-falls-dachboden.erste_nacht).
When the table is standing, it wobbles. You slide a folded pizza box under one leg. #sprecher:erzaehler
That's just how it is now. #sprecher:mutter #stimmung:froh
* [“That's just how it is now.”]
    For a moment it's almost like home. #sprecher:erzaehler
* [Say nothing, just nod]
    Mom laughs. For a moment it's almost like home. #sprecher:erzaehler
// Querschnitt Textereignisse (B7, 14.12.2026): Der Tisch erscheint erst mit dem Zeitsprung in die Nacht
// (Fassung maple-falls-wohnzimmer-tisch nach ersterAbendGesehen), nicht schon in der ersten Zeile, bevor
// Mama das Paket aufreißt; bis dahin erzählt der Text den Aufbau.
-
~ ersterAbendGesehen = true
That night, when the house is quiet, you can't sleep. The board is waiting upstairs in your room. #sprecher:erzaehler #uhr:nacht
-> END

=== aufbruch ===
// Szene 13 nach dem Roman, Kapitel 10 (zu Fuß mit Juno, Nacht im Lesesaal; Entscheidung 13.11.2026)
// und der Dialogprüfung (Szene 13, ohne Nummer). Der Schulbus mit dem Team fährt am Samstag.
// Übergänge Akt 1 (Autor, 22.12.2026): Bis zum Freitagmorgen fehlte der Abend, Juno stand gleich danach
// am Park. {held} packt den Rucksack (oder erledigt vorher noch etwas), und die Nacht vergeht unter zwei
// Bildern. aufbruchGesehen kommt deshalb erst am Morgen (aufbruch_morgen); aufbruchBesprochen heißt:
// Mama weiß Bescheid.
~ aufbruchBesprochen = true
Coach Delgado called. You're playing in Cedar Creek on Saturday? #sprecher:mutter #stimmung:laechelt
* [“Juno and I are leaving on Friday. On foot.”]
    On foot. #sprecher:mutter #stimmung:ueberrascht
* [“I'm playing fourth board!”]
    Fourth board. And Juno says you're leaving Friday already – on foot. #sprecher:mutter #stimmung:ueberrascht
// Lektorat Akt 1, 17.11.2026: der Grund für Freitag und zu Fuß, für jeden Spieler (Roman, Kapitel 10:
// „in einem Atemzug“; der Bus fährt nur samstags, Zettel an der Haltestelle im Park).
- You say it all in one breath: the bus doesn't leave until early Saturday, Juno knows the way, and the advance party always sleeps in the library. #sprecher:erzaehler
She looks at you for a long moment. The table doesn't wobble anymore; the pizza box is still under the leg. #sprecher:erzaehler
You've talked more in these few days here than in the whole of last year. #sprecher:mutter #stimmung:laechelt
* [“Two hours. Along the river.”]
* [“There are even mats.”]
- She looks at the board. She wants to say something and doesn't. #sprecher:erzaehler #pause:2
With Juno. Good. #sprecher:mutter #stimmung:laechelt
She presses a bag into your hand, sandwiches, as if she'd known all along. #sprecher:erzaehler
Don't lose the board. #sprecher:mutter #stimmung:froh
* [“How do you know I'm taking it?”]
    You've been carrying it around for days. Like a pet. #sprecher:mutter #stimmung:lacht
* [“Promise.”]
- Don't stay up too late. Tomorrow morning Juno will be at the park, where the country road begins. #sprecher:mutter #stimmung:laechelt
-> aufbruch_abend

// Wer noch etwas vorhatte: Mama fragt nur kurz, bis {held} schlafen geht.
=== aufbruch_bereit ===
All done? Then get your things together. #sprecher:mutter #stimmung:laechelt
-> aufbruch_abend

=== aufbruch_abend ===
* [Pack your backpack and go to bed]
    -> aufbruch_morgen
* [“There's something I want to do first.”]
    -> END

=== aufbruch_morgen ===
You wrap the board in its towel and slide it down to the very bottom of the backpack. The sandwiches go on top. #sprecher:erzaehler #szenenbild:brueckeRucksackAbend #uhr:nacht #licht:nacht
Downstairs, Mom is still clattering with the dishes. Then it goes dark down there, too. #sprecher:erzaehler
On Friday the kitchen smells of toast. Mom already has her coat on and holds out an apple to you. #sprecher:erzaehler #szenenbild:brueckeFreitagMorgen #uhr:morgen #licht:tag
~ aufbruchGesehen = true
At the park, where the country road to Cedar Creek begins, Juno is waiting. #sprecher:erzaehler #szenenbild:aus
-> END

=== mama_foto ===
// Kapitel 27, erster Teil (Roman). Mamas Erzählung ohne Musik; bei „jede Nacht“ Mamas Thema,
// vier Töne, abgebrochen (Klangplan `mama`). Porträt „erzählt“, dann „denkt nach“.
~ mamaFotoGesehen = true
You don't say anything yet. You put the photo on the kitchen table, where the note used to lie, and go upstairs. #sprecher:erzaehler #musik:aus #geraeusch:kuehlschrank #bild:foto2001
The next afternoon Mom comes home from the early shift. Coat still on, bag over her shoulder, asking if you've eaten. #sprecher:erzaehler #uhr:15+1 #bild:foto2001
Then she sees it. #sprecher:erzaehler #bild:aus
* [“Grandma Ruth gave me this.”]
- She feels for something to hold on to. #sprecher:erzaehler
She doesn't see the chair beside her. She stays standing. #sprecher:erzaehler #pause:2
{held}. You were in Ironwood, at Grandma Ruth's. #sprecher:mutter #stimmung:verschlossen
* [“And at Big Joe's. He says hi.”]
- And that he's sorry. You say that too. #sprecher:erzaehler
He's sorry. Joe. #sprecher:mutter #stimmung:riss
That stubborn, silly … He's sorry. #sprecher:mutter #stimmung:riss
She picks up the photo. The girl with her hands in her sleeves. #sprecher:erzaehler #pause:2
I was seventeen. I was good, you know. #sprecher:mutter #stimmung:erzaehlt
I'm not saying that to show off. #sprecher:mutter #stimmung:erzaehlt
In the final I was winning. Joe stood at the back by the wall and didn't dare breathe. #sprecher:mutter #stimmung:nachdenklich
Move thirty-three. All I see is my attack. #sprecher:mutter #stimmung:nachdenklich
I push my rook forward, behind my queen, onto the same diagonal. #sprecher:mutter #stimmung:nachdenklich #brett:mamaspiess
And way back, at the other end of the board, stands his bishop, behind his own knight. Has been for twenty moves. #sprecher:mutter #stimmung:nachdenklich #brett:mamaspiess.1
The knight jumps away, and the bishop looks down the diagonal. The queen has to move, and the rook behind her falls. A skewer. #sprecher:mutter #stimmung:bitter #brett:mamaspiess.2
The simplest thing there is. #sprecher:mutter #stimmung:bitter
I didn't see the bishop. Twenty-five years, and I see it every night. #sprecher:mutter #stimmung:bitter #musik:mama #pause:2
“When I attack, I don't see anything else. Watch out!!” She wrote it in the blue notebook when she was thirteen. #sprecher:erzaehler
Everyone said it happens. It happens to everyone. #sprecher:mutter #stimmung:bitter
Joe said it, my mother, even my opponent. A nice boy. #sprecher:mutter #stimmung:nachdenklich
He apologized. #sprecher:mutter #stimmung:nachdenklich
I didn't want it to happen to everyone. I wanted it not to happen to me. #sprecher:mutter #stimmung:bitter #musik:aus
I carried the pieces down to the basement. School, training. #sprecher:mutter #stimmung:nachdenklich
You. It worked out. #sprecher:mutter #stimmung:nachdenklich
* [“You said: White is better.”]
- She looks at you. #sprecher:erzaehler
* [“The first evening. Three seconds.”]
- Two. It was two. #sprecher:mutter #stimmung:lachtOhneSpott
I scared myself half to death. #sprecher:mutter #stimmung:lachtOhneSpott
You lay the blue notebook next to the photo, open at the last page. Mom looks at the empty space. #sprecher:erzaehler #bild:blaues_heft
She goes to the window and pushes her hands into the sleeves of her cardigan. #sprecher:erzaehler #bild:aus #pause:2 #gehe:mutter>14,3
All right. One game. #sprecher:mutter #stimmung:denktNach
In Ironwood. I want to see the room. #sprecher:mutter #stimmung:laechelt
And if I win, you empty the dishwasher. #sprecher:mutter #stimmung:laechelt
-> mama_fahrt

=== mama_fahrt ===
// Bewusst ohne Satz und Szenenbild (30.11.2026): Die Fahrt erzählt der Eingangsdialog der Kantine
// (ironwood-kantine.mama_ankunft, #szenenbild:autofahrtIronwood), der genau dann kommt
// (mamaFotoGesehen und nicht mamaInKantine, wie dieser Knoten); hier stünde sie doppelt.
* [Drive to Ironwood with Mom on Saturday]
    Every night this week the kitchen light is still on. Mom sits at the table in her bathrobe, the blue notebook open, a pocket chess set beside it. #sprecher:erzaehler #szenenbild:brueckeMamaKuechentisch #uhr:nacht #licht:nacht
    On the ward she plays against herself on her break, her coffee beside her on the bench. #sprecher:erzaehler #szenenbild:brueckeMamaStation #uhr:tag+3 #licht:tag
    ~ reise("ironwood.kantine", "kantineAusgang")
    -> END
* [“Not now.”]
    Saturday. I'm off. #sprecher:mutter #stimmung:laechelt
    -> END

=== joe_ruft_an_zuhause ===
~ joeAngerufen = true
Mom's phone rings. She just listens and picks up her coat. #sprecher:erzaehler #musik:aus
Joe. They're selling the works. #sprecher:mutter #stimmung:verschlossen
I'm driving over. Now. #sprecher:mutter #stimmung:verschlossen
* [“I'm coming.”]
- Juno squeezes onto the back seat, next to Mom's bag. Mom says nothing the whole drive. Only at the iron bridge does she take one deep breath. #sprecher:erzaehler #szenenbild:autofahrtIronwood
~ reise("ironwood.aussen", "pfoertnerTuer")
-> END

=== weihnachten_zuhause ===
Grandma Ruth is asking if we'll come for Christmas. Joe too. He says the steel board is already in the garage. #sprecher:mutter #stimmung:laechelt
* [“We're coming.”]
- ~ weihnachtenGesehen = true
Christmas is still a few weeks away. The days get short, and every morning it's a little colder. #sprecher:erzaehler
-> dezember_treppe ->
On Christmas Eve Grandma Ruth shows Mom how to cut out cinnamon stars. Mom still knows how. Juno has flour on her nose. #sprecher:erzaehler #szenenbild:brueckeWeihnachtenKueche #uhr:abend+25 #licht:abend
The day after Christmas, Mom and Joe play at the steel board in the garage until after midnight. Half the street watches. #sprecher:erzaehler #szenenbild:brueckeWeihnachtenStahlbrett #uhr:nacht+2 #licht:nacht
On New Year's Eve the fireworks go up over the smokestacks. Juno writes a J in the air with a sparkler. #sprecher:erzaehler #szenenbild:brueckeSilvesterWerk #uhr:nacht+5
// Ort nach dem Zeitsprung (Autor, 25.12.2026): Man landet, wo die Erzählung endet, also zu Hause.
After New Year's you all drive back home. #sprecher:erzaehler #uhr:morgen+3 #licht:tag
~ reise("mapleFalls.wohnzimmer", "start")
-> END

// Nach Weihnachten und Neujahr, vor der Abfahrt nach Silicon Bay: Steht das Gespräch zu Hause noch aus?
=== function siliconFahrtOffen() ===
~ return weihnachtenGesehen and not siliconFahrtBesprochen and not abfahrtSiliconGesehen

// Zu Hause nach den Feiertagen (Eingang des Wohnzimmers, Autor 25.12.2026): Mama nennt den Weg und
// geht dann aus dem Haus (orte.json, mapleFalls.mutter); sie wartet als ironwood.mamaBus.
=== vor_silicon_bay ===
At home you pack your backpack for Silicon Bay. Mom already has her coat on. #sprecher:erzaehler #gehe:mutter>held
The bus to Silicon Bay leaves from Ironwood, from the stop by the highway. #sprecher:mutter #stimmung:nachdenklich
I have to take Grandma Ruth's cookie tin back to her first. I'll meet you at the stop. #sprecher:mutter #stimmung:laechelt
Take the bus by the park, through Cedar Creek and Riverton. Juno will get on along the way. #sprecher:mutter #stimmung:laechelt
~ siliconFahrtBesprochen = true
-> END

=== dezember_treppe ===
// The same scene as ironwood-aussen.dezember_treppe (separate Ink file, hence repeated here).
~ dezemberGesehen = true
In December, on the steps outside school, Juno asks for the third time what else happened on the bridge. #sprecher:erzaehler #musik:mama.schnee #szenenbild:brueckeDezemberTreppe
And why you stared at a railing for so long afterward. #sprecher:erzaehler
* [“Somebody lives in the board.”]
- She doesn't laugh. She leafs far back in the journal, all the way to September, and turns it around to face you. #sprecher:erzaehler
In pink ink, between a lost game and a sticker: “{held} talks to the board. Don't ask. Not yet.” #sprecher:erzaehler #bild:tagebuch_september
I waited. What's his name? #sprecher:juno #stimmung:froh #bild:aus
Is he nice? Can he see me? #sprecher:juno #stimmung:froh
Does he think my moves are terrible? #sprecher:juno #stimmung:froh
Tell her that her rook died an honorable death in Cedar Creek. #sprecher:ambrose #stimmung:lachtOhneSpott
She beams for a week. #sprecher:erzaehler
->->

=== diner_warten ===
At seven. Lily is waiting outside by her chalk board. #sprecher:mutter #stimmung:laechelt
-> END

=== mutter_alltag ===
// Je Akt eine Stufe (Querschnitt 17.11.2026), damit Mama nie hinter der Geschichte zurückbleibt:
// Akt 4 Stolz, Akt 3 Nähe am Telefon (nach dem Vorwurf: sie glaubt {held}), nach Ironwood das
// Taschenschach, Akt 2 Sorge und das Verbot, Akt 1 der Einzug.
{
// Lektorat 19.11.2026: Nach der Meisterschaft spricht Mama nicht mehr davor.
- abschiedGesehen:
    {~Your score sheet is on the fridge. Next to mine from back then.|Joe put your photo from the Arena in a steel frame. It hangs in his garage now, above the steel board.|I'm proud of you, you know that? Not because of the trophy.} #sprecher:mutter #stimmung:froh
- endeAkt3Gesehen:
    {~I told everyone on the ward you're playing a grandmaster. Half the night shift knows now.|Your score sheet is on the fridge. Next to mine from back then.|Back rank, and then play however you like. I'm proud of you, you know that?} #sprecher:mutter #stimmung:froh
- tiefpunktGesehen:
    {~What they said in Port Delacroix, I don't believe for a second. I know your moves.|Call when you get there, no matter how late. I keep the phone in my scrubs pocket.|Anyone who accuses you of that again will have me to deal with. And Joe.} #sprecher:mutter #stimmung:nachdenklich
- einladungGesehen:
    {~Call when you get there, no matter how late. I keep the phone in my scrubs pocket.|Juno promised you'd eat. I don't always believe her.|Night shift. But if you call, I'll pick up, always.} #sprecher:mutter #stimmung:laechelt
- mamaSpielt:
    {~I bought myself a pocket chess set. For the night shift.|The blue notebook is on the kitchen table. Write in it when you've played.|Twenty-five years. And the pieces feel like yesterday.} #sprecher:mutter #stimmung:laechelt
- endeAkt1Gesehen:
    {verbotGesehen:
        {~Not Ironwood. I know you want to ask. Please don't.|Riverton is fine. Call if the train's late.|{tageszeit == "abend":I've got night shift soon.|I'm on night shift this week.} Lock up when you go.} #sprecher:mutter #stimmung:nachdenklich
    - else:
        {~Riverton, right? {tageszeit == "tag" or tageszeit == "morgen":Back on the train, before dark.|Next time back on the train, before dark.}|You're walking through forests all the way to Riverton now. I'm not saying anything about it, almost nothing.|{tageszeit == "abend":I've got night shift soon.|I'm on night shift this week.} There's still pizza in the fridge.} #sprecher:mutter #stimmung:nachdenklich
    }
// Lektorat 20.11.2026: Am Einzugsabend fängt Mama noch nicht an, und Mrs. Calloway kennt man nicht.
- not ersteNachtGesehen:
    Go to bed, sweetheart. Tomorrow everything will look less like boxes. #sprecher:mutter #stimmung:muede
- else:
    {~{dinerAbendErlebt and not aufbruchGesehen:There are still fries from the diner in the fridge.|{tageszeit == "abend":I've got night shift soon.|I'm on night shift this week.} There's still pizza in the fridge.}|{aufbruchGesehen:Your room looks almost lived-in. Almost.|Have you unpacked the boxes in your room yet? At least one?}|If you go out: just be home before ten.|Mrs. Calloway from across the street brought cake. It's already gone. People here are nice.} #sprecher:mutter #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Haustür am ersten Tag

// Übergang „haustuer“ nach draußen (orte.json, `wenn: ersteLektionBesprochen`): Der Dialog läuft vor
// dem Wechsel, die Hülle prüft die Bedingung danach. Bis Ambrose die erste Partie besprochen hat
// („Nimm das Brett mit, Kind“, maple-falls-dachboden.nach_erster_partie), bleibt {held} im Haus;
// sonst spräche Ambrose draußen (Lily, Mr. Abernathy, Mrs. Calloway, Jo), obwohl das Brett noch auf
// dem Dachboden liegt (Dialogprüfung 17.11.2026). Danach kommt hier keine Zeile, die Tür geht
// einfach auf. Ambrose spricht in diesem Knoten nie: Vorher ist er nicht erwacht oder nicht dabei.
=== haustuer ===
// Lektorat 19.11.2026: Die Tür bleibt bis nach der ersten Nacht zu; vorher stimmten draußen
// Tageszeit (Guten Morgen, Schule) und Reihenfolge (Mama erzählt vom Schachteam) nicht.
{ersteNachtGesehen: -> END}
{
- ersterAbendGesehen:
    It's dark outside. Upstairs in your room the board is waiting. #sprecher:erzaehler
    -> END
- ersteLektionBesprochen:
    It's almost time for pizza. The town isn't going anywhere. #sprecher:erzaehler
    -> END
}
{brettBeruehrt:
    Your hand is already on the door handle. But up in the attic there's the board, and it won't let you go. #sprecher:erzaehler
- else:
    The town isn't going anywhere. Today is moving day. #sprecher:mutter #stimmung:muede #schwenk:mutter
    Better take a look around the attic first, it's still full of stuff up there. #sprecher:mutter #stimmung:muede
}
-> END

// ---------------------------------------------------------------- Abend im Diner

// Szene akt1.dinerAbend (Roman, Kapitel 7; neu gegenüber der Story-Bibel), etwa vier Minuten,
// freigeschaltet nach der ersten Begegnung mit Jo. Mama findet die Lösung vor {held}, nur als
// Erzählerzeile (ihr Geheimnis ein zweites Mal ohne Worte); Hector erzählt vom Mann im Anzug
// (Graham Hale als Vorzeichen). Stimmung: warm, am Ende ein Schatten. Klang: eigenes kleines
// Diner-Stück wie aus einer Musikbox, Bratgeräusche, Geschirr; bei Hectors Bericht fällt die
// Musik einen Takt aus.
// Die Szene spielt im Dialog; der Ort Diner bekommt für Hector eine Figur, wenn die Karten so weit
// sind (maple-falls-diner.ink, kleine Geschichte Hector).
=== diner_einladung ===
~ dinerAbendGesehen = true
{not kenntHale:
    ~ setzeSzene("akt1.dinerAbend")
}
I've got the day off. And so far our stove only does pizza. #sprecher:mutter #stimmung:laechelt
Diner? My treat. #sprecher:mutter #stimmung:froh
* [“Fries?”]
    Fries. And maybe even a salad – maybe. #sprecher:mutter #stimmung:lacht
* [“Sure.”]
// Anwesenheit (Befund des Autors, 25.11.2026): Der Abend spielte im Wohnzimmer, Hector redete
// dort, und Mama fragte „Gibt es hier Ketchup?“. Jetzt geht ihr ins Diner; dort sitzt Mama in der
// Nische (mapleFalls.mutterDiner), Hector steht hinter der Theke, und der Eingang des Diners
// spielt den Abend (diner_abend).
- {tageszeit == "abend" or tageszeit == "nacht": -> diner_los}
We'll go at seven. Until then: {lilyGetroffen:Lily|The little girl with the chalk} was asking for you earlier. She's sitting outside the house by her chalk board. #sprecher:mutter #stimmung:laechelt
~ dinerLilyOffen = true
-> END

=== diner_los ===
~ dinerLos = true
In the evening Mom takes her jacket off the hook. You walk down Main Street until the diner's neon sign is humming above you. #sprecher:erzaehler #szenenbild:dinerWeg #uhr:abend
~ reise("mapleFalls.diner", "dinerAusgang")
-> END

// Mama in der Nische, falls {held} den Abend abgebrochen hat und sie anspricht.
=== mutter_diner ===
Sit down, sweetheart. The fries are coming. #sprecher:mutter #stimmung:laechelt
-> diner_abend

=== diner_abend ===
The diner on Main Street is small and bright. Red booths, red stools, a long red counter. #sprecher:erzaehler #musik:diner #geraeusch:diner_kueche #klang:tuerglocke #schwenk:hector
It smells of onions and coffee. An old song plays softly from the jukebox. #sprecher:erzaehler #gehe:held>mutterDiner
Order in! #sprecher:hector #stimmung:froh #stelle:held>14,3>sitzt:links #schwenk:hector
{hectorGetroffen:Hector calls it into the kitchen, even though there's nobody in the kitchen but him.|He calls it into the kitchen, even though there's nobody in the kitchen but him. His apron says “Hector.”} #sprecher:erzaehler #schwenk:hector
He sets paper placemats in front of you. On them, a chessboard: “Puzzle of the Week: White to move and mate in one.” #sprecher:erzaehler #gehe:hector>mutterDiner #schwenk:held
Take two. It's a hard one this week. #sprecher:hector #stimmung:nachdenklich
I can't figure it out. #sprecher:hector #stimmung:nachdenklich
* [Look at the puzzle]
* [Order fries first]
    Fries are coming. The puzzle isn't going anywhere. #sprecher:hector #stimmung:laechelt
- Next to the register lies a stack of placemats, at least twenty. Not one has anything drawn on it. #sprecher:erzaehler
You search. What's hanging? #sprecher:erzaehler
Where can the queen go? #sprecher:erzaehler #pause
Mom watches. She doesn't say anything. #sprecher:erzaehler
But her finger moves, half an inch above the paper, to a square. Half a second ahead of your pen. #sprecher:erzaehler #pause:3
You pretend you didn't see it. Then you draw in the arrow. #sprecher:erzaehler
Hector holds the placemat up to the light like a banknote. #sprecher:erzaehler
Mate in one! On the first evening! #sprecher:hector #stimmung:froh
This is going on the wall. #sprecher:hector #stimmung:froh
Your mother was faster. I only mention it so you know. #sprecher:ambrose #stimmung:laechelt
* [Shake your head, ever so slightly]
    Very well. I shall keep quiet. #sprecher:ambrose #stimmung:lacht
    A gentleman keeps quiet about ladies. #sprecher:ambrose #stimmung:lacht
* [“Shh.”]
    Mom looks up. “What?” You point at the jukebox. #sprecher:erzaehler
- The fries arrive. Hector stays standing with you, the dish towel over his shoulder. #sprecher:erzaehler
Yesterday a guy sat here. Suit, two phones, a smile that doesn't reach his eyes. #sprecher:hector #stimmung:nachdenklich
Ordered coffee and just stared at numbers. Wanted to know who owns the school building. #sprecher:hector #stimmung:nachdenklich
I said: the school. #sprecher:hector #stimmung:lacht
Then he stops laughing. The jukebox skips a beat. #sprecher:erzaehler #pause #musik:aus
He didn't think it was funny. #sprecher:hector #stimmung:laechelt #musik:diner
* {not kenntHale} [“Who was that?”]
    No idea. Didn't even leave a tip. #sprecher:hector #stimmung:bitter
    Black coffee. No sugar, no nothing. #sprecher:hector #stimmung:bitter
* {kenntHale} [“Graham Hale. He came to the school.”]
    Hale. I'll remember that. Didn't even leave a tip. #sprecher:hector #stimmung:bitter
* [Say nothing]
- Is there ketchup here? #sprecher:mutter #stimmung:laechelt
Outside it has gotten dark. Beyond the window, Main Street, a row of streetlights, black trees behind them. #sprecher:erzaehler
It's a good evening. You only notice when it's almost over. #sprecher:erzaehler
You haven't thought about the old apartment all day. #sprecher:erzaehler #musik:karte #geraeusch:aus
~ dinerAbendErlebt = true
Mom pays. You walk home together, hands in your jacket pockets. #sprecher:erzaehler #szenenbild:heimwegNacht
~ reise("mapleFalls.wohnzimmer", "haustuer")
-> END

// ---------------------------------------------------------------- Akt 2: Nicht Ironwood

// Szene 38 nach dem Roman, Kapitel 23 („Frag nicht“). Stimmung: häuslich, dann eine geschlossene
// Tür. Das Verbot kommt trocken: bei „Nein“ keine Musik und keine Pause, der Dialog geht einfach
// weiter. Danach Tür, Wagen, das Thema von Maple Falls nur auf dem Klavier. Mamas Porträt
// „verschlossen“ (fällt auf die Grundfassung zurück, solange es das Bild nicht gibt).
=== nicht_ironwood ===
~ verbotGesehen = true
~ setzeSzene("akt2.verbot")
// Spieltest 2 (17.11.2026): Juno hat den Zettel in Riverton schon angekündigt (riverton-wohnwagen.turnier_nachricht), deshalb liegt er hier nur noch da.
Coach Delgado's flyer is on the kitchen table, just like Juno said. #sprecher:erzaehler #musik:aus #geraeusch:kuehlschrank #uhr:abend
Copied crooked: “Friendly tournament at the Steelworkers' Club Ironwood. Four boards. We're going!!!” #sprecher:erzaehler #bild:zettel_ironwood
At the bottom there's a blank line for a signature. You put it next to Mom's mug. #sprecher:erzaehler #bild:aus
Mom reads it standing up, coat already on, keys in her hand. Her eyes stop. #sprecher:erzaehler
No. #sprecher:mutter #stimmung:verschlossen
Not Ironwood. #sprecher:mutter #stimmung:verschlossen
* [“But the coach has …”]
    The coach can go wherever she likes. #sprecher:mutter #stimmung:verschlossen
* [“Why?”]
- She puts the flyer down, writing side down. #sprecher:erzaehler
You go to Riverton, you walk through forests, I say yes to everything. This one time I'm saying no. #sprecher:mutter #stimmung:bitter
Don't ask. Please, not today. #sprecher:mutter #stimmung:verschlossen #gehe:mutter>haustuer
Then she's at the door, and the door is shut. The car starts and rolls down the street – night shift. #sprecher:erzaehler #klang:wagen
Your mother is afraid. Of a town, which is rare. #sprecher:ambrose #stimmung:nachdenklich #musik:mapleFalls.klavier
People are afraid of other people, of debts, of the dentist. But of a town. #sprecher:ambrose #stimmung:nachdenklich
// Lektorat 27.11.2026: Mama sagt „Nicht Ironwood.“, nicht „nicht zum Turnier“. Die Unterscheidung
// des Advokaten ist deshalb: Nein zur Stadt, nicht Nein zum Turnier.
* [“She said no to Ironwood. Not to the tournament.”]
* [Turn the flyer over]
    You turn it over. “No to Ironwood,” you murmur. #sprecher:erzaehler
    “Not no to the tournament.” #sprecher:erzaehler
- Not to the tournament, you say. That is a distinction lawyers make. #sprecher:ambrose #stimmung:laechelt
He doesn't sound reproachful. He sounds curious. #sprecher:erzaehler
For the first time since Riverton, something interests him more than the tables. #sprecher:erzaehler
// Der Weg (Entscheidung des Autors, 22.12.2026): Wer gleich loslief, ging zehn Karten zu Fuß.
There is still time until Saturday. Juno will surely know how to get to Ironwood. #sprecher:erzaehler
// Anwesenheit (Befund des Autors, 25.11.2026): Juno sprach hier im Wohnzimmer, stand aber draußen
// vor der Tür. Jetzt klingelt sie, {held} geht hinaus, und das Gespräch mit dem Rad führt sie vor
// dem Haus (maple-falls-aussen.juno_fahrrad).
// Lektorat 1.12.2026: Das rote Rad ist {held}s eigenes, wenn Mrs. Albescu es geschenkt hat (Nebenquest).
~ angelnOffen = true
-> END

// ---------------------------------------------------------------- Nach dem Abspann: ein Jahr Post

// Dokument 34 (Nach dem Abspann, Leitplanke 7; Konzept vom 5.12.2026): Nach dem Epilog liegt bei
// Mama ein Stapel Post. Je Brief eine Zeile, eine Variable und eine Quest (quests.json:
// ghostTown.postPruitt, desertSprings.postRivale, ironwood.postTeague, mapleFalls.postHector,
// wegRivertonIronwood.postTamsin, siliconBay.postTheo); Lily (Abenteuer 1) braucht keinen Brief,
// Mama nennt sie nur. Wer schon bei Mr. Pruitt, {rivale}, Mr. Teague, Hector, am Wärterhaus oder im
// Kellerclub war, liest den Brief ohne neuen Auftrag (steinAuftragGesehen, kisteBegonnen,
// saeckeBegonnen, pachtBegonnen, bitteKlopfenBegonnen, kellerclubBegonnen), sonst bliebe die
// Briefquest offen. Ambrose spricht hier nie (Q21-5), keine Jahreszeit (Leitplanke 6). Quest des
// Einstiegs: mapleFalls.post.
=== post_nach_epilog ===
~ postGesehen = true
Mom takes a stack of mail from the table, held together with a rubber band, and holds it out to you. Letters, cards, a flyer from the hardware store in Riverton. #sprecher:erzaehler #szenenbild:mamaPost #stelle:held>17,8
A year of mail. I didn't open anything. It's all for you. #sprecher:mutter #stimmung:laechelt
I didn't know what was important. With you, you never know. #sprecher:mutter #stimmung:lacht
* [Pull off the rubber band]
- -> post_brief_pruitt

=== post_brief_pruitt ===
{steinAuftragGesehen: -> post_brief_pruitt_bekannt}
~ briefPruittGelesen = true
On top, an envelope addressed in pencil. The stamp is crooked, and the return address just says: Ghost Town. #sprecher:erzaehler #szenenbild:aus
From Mr. Pruitt? The one with the beans? Juno left him our address. #sprecher:mutter #stimmung:ueberrascht
One sheet, one line: “I am the population. I need a name. Pruitt.” #sprecher:erzaehler
// Plausibilität Nebenquests (11.12.2026): Die Post kommt nach dem Epilog; Mama war mit in Ghost Town und kennt Pruitt. Die Adresse hat Juno ihm dagelassen.
For the stone by the fence, I suppose. Go back if you can. #sprecher:mutter #stimmung:laechelt
-> post_brief_rivale

=== post_brief_pruitt_bekannt ===
On top, an envelope from Ghost Town, in pencil. So Mr. Pruitt wrote to you before you went there. #sprecher:erzaehler #szenenbild:aus
-> post_brief_rivale

=== post_brief_rivale ===
{kisteBegonnen: -> post_brief_rivale_bekannt}
~ briefRivaleGelesen = true
Underneath, a card with a photo of Silicon Bay at night. The handwriting is small and very straight. #sprecher:erzaehler
“I'm going to Desert Springs. The man at the used bookstore hangs up when I call. Are you coming? {rivale}” #sprecher:erzaehler
From {rivale}? On paper? #sprecher:mutter #stimmung:ueberrascht
Mom turns the card over and back again. #sprecher:erzaehler
Go ahead. Anyone who writes that straight means it. #sprecher:mutter #stimmung:laechelt
-> post_brief_teague

=== post_brief_rivale_bekannt ===
Underneath, a card from {rivale} in Silicon Bay: Desert Springs, the used bookstore. You've already been there. #sprecher:erzaehler
-> post_brief_teague

// Abenteuer 4 „Die übrigen Säcke“: Teagues Satz aus dem Ortsblatt (Ironwood, offene Stufe).
=== post_brief_teague ===
{saeckeBegonnen: -> post_brief_teague_bekannt}
~ briefTeagueGelesen = true
A postcard with an old railroad station on it. The handwriting trembles a little, but every letter stands straight. #sprecher:erzaehler
“The other sacks stay closed. I'm too old for puzzles. Will you come back? – T.” #sprecher:erzaehler
Who's T.? #sprecher:mutter #stimmung:ueberrascht
* [“Mr. Teague. From the museum in Ironwood.”]
    Then go. Anyone who asks like that has been waiting a long time. #sprecher:mutter #stimmung:laechelt
- -> post_brief_hector

=== post_brief_teague_bekannt ===
A postcard from Ironwood, with an old railroad station on it. Mr. Teague. You've already been to see him. #sprecher:erzaehler
-> post_brief_hector

// Abenteuer 5 „Die Pacht“: Hectors Zettel statt des Gutscheins.
=== post_brief_hector ===
{pachtBegonnen: -> post_brief_hector_bekannt}
~ briefHectorGelesen = true
At the very bottom, a placemat from the diner, folded. On the back, in ballpoint: “Chess night at the diner. We need everyone. You especially. – Hector” #sprecher:erzaehler
Hector. He's worried about the lease, everybody here says so. #sprecher:mutter #stimmung:nachdenklich
I'm on the late shift all week. Tell me afterward who paid the most. #sprecher:mutter #stimmung:lacht
-> post_brief_tamsin

=== post_brief_hector_bekannt ===
At the very bottom, a placemat from the diner, written on in ballpoint. So Hector wrote the chess night down for you too. #sprecher:erzaehler
-> post_brief_tamsin

// Abenteuer 6 „Bitte klopfen“: Eli traut sich nicht zu schreiben, also schreibt Tamsin für ihn.
=== post_brief_tamsin ===
{bitteKlopfenBegonnen: -> post_brief_tamsin_bekannt}
~ briefTamsinGelesen = true
In between, a card from Riverton, written in felt-tip marker, the letters as big as pawns. #sprecher:erzaehler
“Eli from the park stays with his grandpa in the bridge keeper's house on the way to Ironwood a lot now. He wants to write to you but doesn't dare. So I'm doing it. Just knock! – Tamsin” #sprecher:erzaehler
A boy in a little house by a bridge. Sounds like someone who likes being alone. #sprecher:mutter #stimmung:nachdenklich
But not as much as he thinks. Otherwise nobody would have written for him. #sprecher:mutter #stimmung:laechelt
-> post_brief_theo

=== post_brief_tamsin_bekannt ===
In between, a card from Tamsin in Riverton: Eli, the bridge keeper's house, “Just knock!” You've already knocked. #sprecher:erzaehler
-> post_brief_theo

// Abenteuer 7 „Unter dem Heizlüfter“: Theos Postkarte aus Silicon Bay.
=== post_brief_theo ===
{kellerclubBegonnen: -> post_brief_theo_bekannt}
~ briefTheoGelesen = true
A postcard from Silicon Bay. On the front, the old harbor; on the back, a table with neatly filled-in boxes. #sprecher:erzaehler
“Eight kids, one space heater, no screens. Come by. At the harbor, in the shop with the ‘Coming soon’ sign, down the stairs. – Theo” #sprecher:erzaehler
Underneath, smaller: “I measured. It's worth it.” #sprecher:erzaehler
A basement full of kids and only one space heater. Bring something warm. #sprecher:mutter #stimmung:lacht
-> post_rest

=== post_brief_theo_bekannt ===
A postcard from Theo in Silicon Bay, with a table on the back. You've already been to the basement club. #sprecher:erzaehler
-> post_rest

=== post_rest ===
The rest is junk mail. #sprecher:erzaehler
// Nachspiel S5 (8.12.2026, Bündel C): Nach dem Epilog war Lily eben auf dem Dachboden; dann
// klingelt sie nicht mehr „dringend“, sondern kommt wieder.
{epilogGesehen: -> post_rest_lily_war_da}
Oh, and Lily from across the street rang the bell twice. She wouldn't say why. Just that it's urgent. #sprecher:mutter #stimmung:laechelt
* [“I'll go over right away.”]
    She's probably drawing on the sidewalk in front of the house again. #sprecher:mutter #stimmung:laechelt
* [Put the letters in your pocket]
    You put the letters in your pocket. You put {rivale}'s card on top. #sprecher:erzaehler
- -> END

=== post_rest_lily_war_da ===
And Lily wants to know if there's chess again tomorrow. She has already pushed her chair to the window. #sprecher:mutter #stimmung:laechelt
* [“Tomorrow again.”]
    Then I'll tell her. #sprecher:mutter #stimmung:laechelt
* [Put the letters in your pocket]
    You put the letters in your pocket. You put {rivale}'s card on top. #sprecher:erzaehler
- And now out with you. They're waiting for you out there. #sprecher:mutter #stimmung:lacht
-> END
