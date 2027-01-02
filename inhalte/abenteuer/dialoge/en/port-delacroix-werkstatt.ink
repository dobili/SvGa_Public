// Ort: Klavierwerkstatt Whitlock-Duval in der Rue des Facteurs, Port Delacroix (Akt 3). Figuren:
// Henri und Céleste Whitlock-Duval; Gegenstand: die Werkbank (Story-Bibel 19.4).
//
// Szenen der Bibel (Abschnitt 20): 66 Flashback „Die Werkstatt“ (Runde
// portDelacroix.flashbackWerkstatt, Quest gleichen Namens, Partiefragment 5) und 68 Die Familie
// (Quest portDelacroix.nachfahren, O2): Henri zeigt das alte Foto, Ambrose bricht sein Schweigen,
// Céleste spielt eine Partie aus Neugier (Begegnung portDelacroix.celeste).
// Einstiege wie in orte.json: henri, celeste, werkbank.
//
// Runde 11 (13.11.2026): Kapitel 38 nach dem Roman (roman/akt3_teil2.md): das Schild
// Whitlock-Duval, „Hier war es“ aus dem Geigenkasten, die goldene Erinnerung 1840 (Klötzchen aus
// Tastenholz) und 1852 (Claire, „Dann eben, wenn du tot bist“), danach Ambroses einer Satz:
// „Deshalb bist du hier.“ Klang: ambrose.verstimmt, stimmton, ambrose.vierhaendig.
//
// Kapitel 40 nach dem Roman: der Leim umsonst, das ovale Foto („Das bin ich“), Céleste mit dem
// Skateboard spielt auf dem alten Brett, „Mit dir.“ Klang: ambrose.verstimmt, celeste, ambrose.held.
//
// Der Flashback läuft vorerst ohne eigene Sepia-Karte als Zugraten an der Werkbank (Bericht
// mittel-1, fünfzehnter Auftrag). Variablen: ausgangPortDelacroixCeleste und
// flashbackWerkstattBestanden setzt die Hülle (R42); ambroseSprichtWieder setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)

VAR odileClubkampfEingeleitet = false
VAR werkstattGoldGesehen = false
VAR celesteAngebotGesehen = false
VAR leimAuftrag = false
VAR odileHandGegeben = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR celesteNachPartieGesehen = false
VAR henriGetroffen = false
VAR fotoAmbroseGesehen = false
VAR ausgangPortDelacroixCeleste = ""
VAR flashbackWerkstattBestanden = false
VAR claireErzaehlt = false
VAR angesehenFotoWand = false
VAR angesehenLaptop = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus port-delacroix-musikhaus.ink: Das Schild hängt, das Musikhaus ist eröffnet. Hier nur gelesen.
VAR musikhausOffen = false
// Aus weg-delacroix-desert.ink: Die Versöhnung am Felsbogen. Lektorat 1.12.2026: Wer erst danach
// zu Henri kommt, hat Ambrose schon wieder; Schweigen und offene Antwort passen dann nicht mehr.
VAR versoehnungGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
// Stunde der Spieluhr (0 bis 23), setzt die App (regeln/dialogvariablen.ts).
VAR stunde = 14

// ---------------------------------------------------------------- Henri

=== henri ===
{not amplatz: -> henri_unterwegs}
{
- not tiefpunktGesehen: -> henri_vorher
- not odileHandGegeben: -> henri_vorher
- not fotoAmbroseGesehen: -> henri_foto
- else: -> henri_alltag
}

=== henri_vorher ===
{henriGetroffen:
    Henri is tuning a piano. He raises a hand briefly without looking up. #sprecher:erzaehler
    -> END
}
~ henriGetroffen = true
A man with sawdust in his eyebrows nods to you. He laughs a lot and keeps working while he does. #sprecher:erzaehler
Henri Whitlock-Duval. {leimAuftrag:Glue for the club? Of course, for the club. Free of charge.|Piano maker, six generations running.} #sprecher:henri #stimmung:laechelt
// Durchsicht Akt 3 (2.1.2027): {held} stutzt beim Namen; wer Henris Vorfahr ist, zeigt erst das Foto (henri_foto).
{not tiefpunktGesehen:
    Whitlock? You look at Ambrose. He looks at the workbench and doesn't say a word. #sprecher:erzaehler #geist:ambrose #pause:2
- else:
    Whitlock. That's Ambrose's name, too. But he's not here to ask. #sprecher:erzaehler #pause:2
}
My grandmother used to play piano in the music hall while the gentlemen had their games. The only audience that never claps and never leaves. #sprecher:henri #stimmung:laechelt
A piano has two hundred and thirty strings, and your game only has sixty-four squares? Sounds restful. #sprecher:henri #stimmung:lacht
-> END

=== henri_foto ===
~ fotoAmbroseGesehen = true
~ henriGetroffen = true
Blue light falls through a hole in the roof with a tarp stretched over it. The workbench stands in the same spot. #sprecher:erzaehler
{leimAuftrag: The glue for the club? I'll take it over to Miss Odile myself later. #sprecher:henri #stimmung:laechelt}
This'll interest you, if you like chess. #sprecher:henri #stimmung:laechelt
An oval photograph, very old, brown. A young man in a high-collared coat, a chessboard in front of him. #sprecher:erzaehler
An ancestor. Nobody knows who anymore. #sprecher:henri #stimmung:nachdenklich
Somebody's brother. #sprecher:henri #stimmung:nachdenklich
They say he went away, to New Orleans, and never came back. #sprecher:henri #stimmung:nachdenklich
The family didn't like to talk about him. A gambler, they said. #sprecher:henri #stimmung:laechelt
I thought he looked nice. #sprecher:henri #stimmung:laechelt
* [Look at the photo]
-
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr: {held} erkennt ihn selbst, dann
// kommt Céleste.
{abschiedGesehen:
    You know that face. #sprecher:erzaehler #musik:aus #pause:2
    -> tuer
}
{versoehnungGesehen:
    Ambrose stands beside you in front of the photo. For a long time he says nothing. #sprecher:erzaehler #musik:aus #pause:2 #geist:ambrose
- else:
    The lid of the violin case is closed. You haven't touched it. #sprecher:erzaehler #musik:aus #pause:2
}
That's me. #sprecher:ambrose #stimmung:still #musik:ambrose.verstimmt
* [Look closer]
- {versoehnungGesehen:You look from the photo to him and back: the same narrow face, the same high collar.|You see him, for the first time in six days: narrow, buttoned up high, paler than before.} #sprecher:erzaehler
I remember that day. You had to hold your breath for a whole minute. #sprecher:ambrose #stimmung:nachdenklich
I was thinking about a move. #sprecher:ambrose #stimmung:nachdenklich
Henri doesn't hear him. He's gluing. #sprecher:erzaehler
Nobody knows who anymore. A gambler. #sprecher:ambrose #stimmung:traurig
They didn't like to talk about me. #sprecher:ambrose #stimmung:traurig
* [“Ambrose …”]
- No. Leave it. #sprecher:ambrose #stimmung:bitter
Six generations. They carried on. #sprecher:ambrose #stimmung:bitter
Every string has to be in tune. #sprecher:ambrose #stimmung:bitter
My father would have liked him very much. #sprecher:ambrose #stimmung:still
* [Say nothing]
- -> tuer

= tuer
At the laptop, the girl pushes one headphone off her ear. Fifteen, maybe, a skateboard leaning against the table beside her. #sprecher:erzaehler #musik:celeste
Dad, where's my charger … chess? #sprecher:celeste #stimmung:ueberrascht
Isn't that for old people? #sprecher:celeste #stimmung:ueberrascht
{abschiedGesehen: -> END}
For very old people. #sprecher:ambrose #stimmung:lacht
You can't help laughing. {versoehnungGesehen:Ambrose too.|It's the first time since the gym.} #sprecher:erzaehler
-> END

=== henri_alltag ===
// Nach der Eröffnung (musikhausOffen) steht sein Klavier schon im Musikhaus (Ansprechprobe, 19.11.2026).
{musikhausOffen:
    {~My old piano is in the music hall now. It still sounds like a thunderstorm, but a friendly one.|The roof holds. I go over in the evenings and listen to the pieces clatter.|Céleste makes music on her laptop. I don't understand it, but it's got a beat.} #sprecher:henri #stimmung:laechelt
    -> END
}
{~The roof is almost watertight. The pianos thank us for it.|I'm donating a piano to the music hall. That old one back there, it sounds like a thunderstorm.|Céleste makes music on her laptop. I don't understand it, but it's got a beat.} #sprecher:henri #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Céleste

=== celeste ===
{not amplatz: -> celeste_unterwegs}
{
- not fotoAmbroseGesehen:
    A girl with headphones is typing on a laptop. She nods to you and keeps typing. #sprecher:erzaehler
    // Befund des Autors (25.12.2026, IMG_3077): mittags war Henri fort, und hier stand man ohne Erklärung.
    {
    - odileHandGegeben:
        “Dad's over there,” she says without looking up. #sprecher:erzaehler
    - stunde >= 7 and stunde < 9:
        “Dad's still out getting coffee,” she says without looking up. “He'll be back at nine.” #sprecher:erzaehler
    - stunde >= 12 and stunde < 13:
        “Dad's getting a beignet,” she says without looking up. “He'll be back at one.” #sprecher:erzaehler
    }
    -> END
- ausgangPortDelacroixCeleste == "" or ausgangPortDelacroixCeleste == "abgebrochen": -> celeste_angebot
// Eigener Merker statt ambroseSprichtWieder: Den setzt auch der Canyon (weg-delacroix-desert.ink);
// wer vorher dorthin ging, sah das Gespräch nach der Partie nie, und die Quest hing (Chaos-Prüfung).
- not celesteNachPartieGesehen: -> celeste_nach_partie
- else: -> celeste_alltag
}

=== celeste_angebot ===
// Lektorat 20.11.2026: Nach „Noch nicht“ läuft die Einleitung nicht noch einmal.
{celesteAngebotGesehen:
    Céleste is already waiting at the table next to the laptop. #sprecher:erzaehler
    -> wahl
}
~ celesteAngebotGesehen = true
Céleste looks at your hands. {abschiedGesehen:You opened Juno's travel board|You opened the violin case} without noticing. #sprecher:erzaehler
{not abschiedGesehen:That looks cool. That's really old. #sprecher:celeste #stimmung:ueberrascht}
Can I? #sprecher:celeste #stimmung:ueberrascht
{not abschiedGesehen:She runs a finger over the letters on the edge: A. W. 1857. She has his chin, and his hands. #sprecher:erzaehler}
* [“Do you know how to play?”]
- I know how the things move. Sort of. #sprecher:celeste #stimmung:laechelt
So, I just push the horses around, okay? #sprecher:celeste #stimmung:laechelt
But with a clock. Ten minutes each. #sprecher:celeste #stimmung:lacht
My track on the laptop runs another twenty, then I gotta go. #sprecher:celeste #stimmung:lacht
{not abschiedGesehen:You copied the position nobody touches onto Juno's travel board. Ambrose nodded. #sprecher:erzaehler}
- (wahl)
+ [“Okay. One game.”]
    ~ beginnePartie("portDelacroix.celeste")
    -> END
+ [“Another time.”]
    No stress. I'm mixing anyway. #sprecher:celeste #stimmung:laechelt
    -> END

=== celeste_nach_partie ===
~ celesteNachPartieGesehen = true
~ ambroseSprichtWieder = true
Once, purely by accident, Céleste puts a knight on exactly the square where it belongs. #sprecher:erzaehler
{not abschiedGesehen:
    Did you see that? She got that from … #sprecher:ambrose #stimmung:froh
    He breaks off. He smiles at himself. #sprecher:erzaehler
}
// Je nach Ausgang (vorher derselbe Satz, auch wenn Céleste gewann; rueckmeldung.cjs, 19.11.2026).
{ausgangPortDelacroixCeleste:
- "niederlage":
    I won? Seriously? #sprecher:celeste #stimmung:ueberrascht
    With the horses? Then I'm going skating while I'm ahead. #sprecher:celeste #stimmung:ueberrascht
- "remis":
    A draw. Sounds fair. #sprecher:celeste #stimmung:laechelt
    But I'm going skating now. #sprecher:celeste #stimmung:laechelt
- else:
    Okay. That wasn't so bad. #sprecher:celeste #stimmung:laechelt
    But I'm going skating now. #sprecher:celeste #stimmung:laechelt
}
// Befund 16 des Autors (10.12.2026): Sie sagt, sie geht skaten, und geht dann auch sichtbar hinaus
// (Tagesablauf ab celesteNachPartieGesehen draußen auf der Bank an den Gleisen).
She tucks the skateboard under her arm and is out the door. #sprecher:erzaehler #gehe:celeste>werkstattAusgang
// Nach dem Abschied (abschiedGesehen) endet die Szene mit Céleste; Ambroses Gespräch entfällt.
{abschiedGesehen:
    Outside, the skateboard rattles over the cobblestones, growing fainter. #sprecher:erzaehler
    -> END
}
Outside, the skateboard rattles over the cobblestones, growing fainter. Ambrose watches her go. #sprecher:erzaehler
* [Wait]
- She doesn't have to love it. It's enough that she played once. #sprecher:ambrose #stimmung:froh
On this board. #sprecher:ambrose #stimmung:froh
I wanted everything I was to be chess. A footnote, six words, and I was offended. #sprecher:ambrose #stimmung:nachdenklich
And here my face hangs on the wall, nobody knows whose it is, and they build pianos and they're happy. #sprecher:ambrose #stimmung:nachdenklich
* [“Doesn't that bother you?”]
- It does. A little. #sprecher:ambrose #stimmung:lacht
But less than I thought. #sprecher:ambrose #stimmung:lacht
{not versoehnungGesehen:
    He looks at you, really looks, for the first time since a white, flickering night. #sprecher:erzaehler
}
It's enough that there are people who carry on. With pianos. #sprecher:ambrose #stimmung:laechelt #pause
With you. #sprecher:ambrose #stimmung:froh #musik:ambrose.held
* [Find no words]
- {versoehnungGesehen: -> antwort_gegeben}
I owe you an answer. To a question. #sprecher:ambrose #stimmung:nachdenklich
I don't have it yet. #sprecher:ambrose #stimmung:nachdenklich
But now I know I was looking for it in the wrong place. #sprecher:ambrose #stimmung:nachdenklich
-> END

// Lektorat 1.12.2026: Nach der Versöhnung am Felsbogen ist die Antwort schon gegeben.
= antwort_gegeben
At the rock arch I told you what is more beautiful. Here I see that it's true. #sprecher:ambrose #stimmung:nachdenklich
-> END

=== celeste_alltag ===
{~Céleste is out skating. A note is stuck to her laptop: “Gone. Pushing horses around was okay.”|Céleste is listening to music, tapping her foot. She gives you a quick thumbs-up.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Werkbank und Flashback

=== werkbank ===
{
- not leimAuftrag:
    An old workbench covered in shavings. {henriGetroffen:Henri works here.|Someone works here every day.} #sprecher:erzaehler
    You have no reason to touch it. #sprecher:erzaehler
    -> END
- flashbackWerkstattBestanden and not claireErzaehlt: -> werkbank_nach_flashback
- flashbackWerkstattBestanden:
    Shavings lie on the workbench. They smell the way they did a hundred and eighty years ago. #sprecher:erzaehler
    -> END
- else: -> werkbank_flashback
}

=== werkbank_flashback ===
On the wall hangs a sign, newer than the others, the lettering old: “Whitlock-Duval. Facteurs de pianos depuis 1826.” #sprecher:erzaehler
It smells of planed wood and warm glue. A smell you know without knowing it. #sprecher:erzaehler
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr; die Werkstatt erinnert sich allein.
{abschiedGesehen: -> golden}
// Lektorat 20.11.2026: Nach „Zurück in die Gegenwart“ nicht noch einmal „Hier war es“; „zum ersten
// Mal seit fünf Tagen“ nur, wenn er vorher nicht im Clubkampf („Spiel deine Partie.“) sprach.
{werkstattGoldGesehen: -> golden_wieder}
~ werkstattGoldGesehen = true
{fotoAmbroseGesehen or odileClubkampfEingeleitet:Nothing stirs in the violin case under your arm. But you hear him.|Nothing stirs in the violin case under your arm. You hear him, for the first time in five days.} #sprecher:erzaehler
Here. This is where it was. #sprecher:ambrose #stimmung:fern #musik:ambrose.verstimmt
-> golden

= golden
// Auch nach dem Abschied: Beim zweiten Mal beginnt sie nicht mehr von selbst (orte.json, vorbei).
~ werkstattGoldGesehen = true
{abschiedGesehen:The workshop turns golden.|Nothing more. But the workshop turns golden.} #sprecher:erzaehler #erinnerung
-> gold_wahl

= golden_wieder
The workshop turns golden again. #sprecher:erzaehler #erinnerung
-> gold_wahl

= gold_wahl
+ [Go with it]
    -> werkstatt_1840
+ [Back to the present]
    The gold fades. You're back in the workshop of today. #sprecher:erzaehler #erinnerung:aus
    -> END

// Rückblende in vier Bildern (Wunsch des Autors, 25.12.2026, IMG_3076: viel Erzähltext, während der
// Held nur dasteht): Späne 1840, Tastenholz 1840, das neue Brett 1852, Claire klatscht. Je Bild ein,
// zwei Sätze. Der Läufer auf dem vierten Bild ist Ambroses eigener: Er führt Weiß in der Unsterblichen vor.
=== werkstatt_1840 ===
You are small. Around you lie shavings, pale curls, ankle-deep. #sprecher:erzaehler #musik:stimmton #szenenbild:erinnerungWerkstattSpaene
“Sweep, Ambrose. Don't play.” Your father strikes a string, listens, turns something. #sprecher:erzaehler
* [“Papa. What are you doing?”]
- “I'm looking for the note. It's in there. You just have to help it out.” #sprecher:erzaehler
He scratches eight by eight squares into a scrap board. Your little blocks of key wood become pieces: the biggest one is the king, the crooked one the horse. #sprecher:erzaehler #szenenbild:erinnerungWerkstattTastenholz
“A piano and a chessboard have one thing in common, Ambrose. Every key, every piece has to know its place. Then it sounds right.” #sprecher:erzaehler
* [The shavings fly up]
    -> werkstatt_1852

// Erinnerung 1852: das neue Brett, noch ohne die Buchstaben am Rand; Claire auf dem Schemel.
=== werkstatt_1852 ===
You are grown. The boots from London pinch, and your father has gray hair. #sprecher:erzaehler #musik:ambrose.vierhaendig #szenenbild:erinnerungWerkstattClaire
On the worktable stands your new board, the corners still sharp, the edge blank. “Show it again,” says your little sister from the stool. “The thing with the rook.” #sprecher:erzaehler
+ [Play the game for them]
    ~ beginneAufgaben("portDelacroix.flashbackWerkstatt")
    -> END
+ [Back to the present]
    The gold fades. You're back in the workshop of today. #sprecher:erzaehler #erinnerung:aus #szenenbild:aus
    -> END

=== werkbank_nach_flashback ===
// Gutachten L3.6: startet nach der Runde von selbst (runden.json „danach“).
{not flashbackWerkstattBestanden: The gold fades. You're back in the workshop of today. #sprecher:erzaehler #erinnerung:aus #szenenbild:aus}
{not flashbackWerkstattBestanden: -> END}
{claireErzaehlt: -> END}
~ claireErzaehlt = true
“He just leaves it there? The whole bishop?” your father asks. “That's music, Papa,” you say. Claire claps at every sacrifice. #sprecher:erzaehler #musik:ambrose.vierhaendig #erinnerung #szenenbild:erinnerungWerkstattKlatscht
* [Watch Claire]
- “When I'm grown up, I want that board.” – “It's mine. I only just built it.” #sprecher:erzaehler
“Then when you're dead.” #sprecher:erzaehler #pause
“Claire!” says your father. You laugh. You are twenty-one, and you have all the time in the world. #sprecher:erzaehler
* [“Deal. But you have to take care of it.”]
- “I always take care of things,” says Claire. #sprecher:erzaehler
The gold fades. You're standing in the workshop, your face is wet, and you don't know whether the tears are yours. #sprecher:erzaehler #erinnerung:aus #szenenbild:aus #musik:aus
// Nach dem Abschied (abschiedGesehen) sagt es der Erzähler: Was Ambrose über Claire erzählt hätte.
{abschiedGesehen:
    Claire took care of it. Today the board stands in the North, in a town with a waterfall. #sprecher:erzaehler
    -> END
}
Claire. She married and moved north. #sprecher:ambrose #stimmung:still
To a town with a waterfall. She inherited the board. #sprecher:ambrose #stimmung:still
She took care of it. And so did her daughter. #sprecher:ambrose #stimmung:still
And her daughter's daughter. Down to an old woman who dusted it for sixty years. #sprecher:ambrose #stimmung:still
* [Wait]
- That's why you're here. #sprecher:ambrose #stimmung:still #pause:2
{ambroseSprichtWieder:Then he's quiet for a long time.|Then he falls silent again. That was all he had for this day.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== foto_wand ===
{
- fotoAmbroseGesehen:
    The oval photo: a young man in a high-collared coat, a chessboard in front of him. He can hardly wait for the sitting still to be over. #sprecher:erzaehler
- angesehenFotoWand:
    The photo is faded. {henriGetroffen:Henri surely knows who's in it.|The piano maker surely knows who's in it.} #sprecher:erzaehler
- else:
    ~ angesehenFotoWand = true
    On the wall hangs an old photo in an oval frame, brown and faded. {henriGetroffen:Henri surely knows who's in it.|The piano maker surely knows who's in it.} #sprecher:erzaehler
}
-> END

=== laptop ===
{angesehenLaptop:
    {celesteNachPartieGesehen:There's a game on the screen now. Céleste's pieces are very far forward.|The colorful stripes on the screen keep scrolling. One bar repeats.} #sprecher:erzaehler
    -> END
}
~ angesehenLaptop = true
A laptop among the wood shavings. On the screen, audio tracks in colorful stripes, and next to it a note: “Don't touch. I know where everything is.” #sprecher:erzaehler
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt celeste zu manchen Stunden
// woanders hin (Bank an den Gleisen draußen);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== celeste_unterwegs ===
{
- tageszeit == "morgen":
    Céleste is standing in the coffee shop, headphones around her neck, waiting for a hot chocolate. #sprecher:erzaehler
    My laptop's charging in the workshop. I'm charging here. #sprecher:celeste #stimmung:laechelt
- else:
    Céleste is sitting outside on the bench by the tracks, headphones on her head, her skateboard under her feet. #sprecher:erzaehler
    My laptop's charging in the workshop. So am I, a little. #sprecher:celeste #stimmung:laechelt
}
-> END

// Spieltest Akt 3 (237, 257): Der Laptop bleibt in der Werkstatt (Ansehen „laptop“); draußen sitzt
// sie erst nach ihrer Partie (fest_wenn in tagesablaeufe.json), vorher wäre sie hier eine Fremde.
Céleste is sitting outside on the bench by the tracks, headphones on her head, her skateboard under her feet. #sprecher:erzaehler
My laptop's charging in the workshop. So am I, a little. #sprecher:celeste #stimmung:laechelt
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== henri_unterwegs ===
{
- tageszeit == "morgen":
    {henriGetroffen:Henri|A laughing man in a leather apron} is standing in the coffee shop, a mug in his hand. #sprecher:erzaehler
    Without coffee I tune every piano a quarter tone flat. Come by the Rue des Facteurs later. #sprecher:henri #stimmung:lacht
- else:
    {henriGetroffen:Henri|A laughing man in a leather apron} is standing by the pastry stand eating a beignet. Powdered sugar drifts onto his apron. #sprecher:erzaehler
    Lunch. The strings won't run away. Come by the Rue des Facteurs later. #sprecher:henri #stimmung:laechelt
}
-> END
