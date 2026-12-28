// Erinnerung: London, 1851 (Akt 2, Szene 35 der Story-Bibel; Flashback F1 bis F3).
// Ort erinnerungLondon (art erinnerung): Sepia, der Held ist Ambrose mit zwanzig Jahren, kein
// Tagebuch, keine Münzen. Karten: erinnerungLondon.strand (Straße am Strand) und
// erinnerungLondon.kaffeehaus. Hinein führt die große Uhr in der Bahnhofshalle von Riverton
// (riverton-bahnhofshalle.uhr mit reise), hinaus die Uhr im Kaffeehaus (rueckkehr).
//
// Einstiege wie in orte.json: zeitungsjunge, kellner, zeitungsleser (Figuren), droschke,
// schachtisch (Gegenstände), rueckkehr (Dialog-Auslöser), kaffeehaus_betreten (Übergang zur Tür).
// Am schachtisch beginnt das Zugerraten der Unsterblichen Partie (Runde riverton.flashbackLondon,
// klassik-unsterbliche, mit Weiß ab Zug 19, vor 19. e5 wie im Roman); die Quest riverton.flashbackLondon startet weiter an
// der großen Uhr in Riverton.
// Sprecher: Ambrose als junger Mann (#sprecher:ambrose #stimmung:jung); {held} erscheint nur als
// Stimme aus der Gegenwart, als Erzählzeile mit dem Namen. Tabakrauch nur als Wort.
// Runde 11 (13.11.2026): an den Roman angeglichen (akt2_teil2.md, Kapitel 21): Anderssen als
// Mathematiklehrer aus Breslau, Kieseritzky gibt Unterricht; keine Turnierpartie; nach dem Matt
// läuft Kieseritzky zum Telegrafenamt. Das Nachgespräch in der Bahnhofshalle steht in
// riverton-bahnhofshalle.london_nachgespraech. Musik ambrose.london, Geräusch kaffeehaus.
//
// Gutachten Teil K (13.11.2026): Halt vor 19. e5 mit dem Satz von den zwei Türmen (K2.1), die
// Ankunft in fremden Händen an der Kaffeehaustür (K2.6, Pflichtweg zum Tisch), das Schlussbild der
// Partie vor Kieseritzkys Lauf (K2.7), der alte Ambrose erzählt vom Telegrafenamt (K2.20).
//
// Variablen: flashbackLondonBestanden setzt die Hülle (R42).

EXTERNAL beginneAufgaben(runde)
EXTERNAL reise(karte, ausloeser)

VAR londonTelegrafGesehen = false
VAR londonHaltGesehen = false
VAR held = "Du"
VAR flashbackLondonBestanden = false
VAR londonKaffeehausGesehen = false
VAR londonInnenGesehen = false
VAR zeitungsjungeGesehen = false
VAR londonSchlussGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen: Wer die Erinnerung
// erst danach besucht, geht ohne seine Stimme durch London.
VAR abschiedGesehen = false

// ---------------------------------------------------------------- Strand

=== zeitungsjunge ===
{zeitungsjungeGesehen:
    {~Extra, the Great Exhibition in the Crystal Palace! One penny, sir!|Chess tournament in London, the best players in the world! Read all about it!} #sprecher:zeitungsjunge #stimmung:laechelt
    -> END
}
~ zeitungsjungeGesehen = true
A boy in a flat cap waves a newspaper above his head. The wind carries the smell of the Thames. #sprecher:erzaehler
Extra! Extra! #sprecher:zeitungsjunge #stimmung:laechelt
The whole world is coming to London, for the Great Exhibition! And for the chess tournament! #sprecher:zeitungsjunge #stimmung:laechelt
{not abschiedGesehen:
    A tournament. The best players in the world, in one city. #sprecher:ambrose #stimmung:jung
    And here I am to buy piano wood. #sprecher:ambrose #stimmung:jung
    London, 1851. Stay with me, {held}. I'll show you what I saw. #sprecher:ambrose #stimmung:jung
}
-> END

=== droschke ===
A hansom cab waits at the curb; the horse snorts in the cold air. The driver shifts from one foot to the other. #sprecher:erzaehler
{not abschiedGesehen:
    My father always took a cab. I preferred to walk; you see more that way. #sprecher:ambrose #stimmung:jung
}
-> END

=== kaffeehaus_betreten ===
{londonKaffeehausGesehen:
    The coffeehouse door; the little bell jingles. #sprecher:erzaehler
    -> END
}
~ londonKaffeehausGesehen = true
You are standing in a street. Everything is brown and golden, like an old photograph someone has walked into. #sprecher:erzaehler
You look down at hands that aren't yours. Slender, ink-stained; the boots pinch. #sprecher:erzaehler #pause
{not abschiedGesehen:
    The Strand. That's the name of this street. #sprecher:ambrose #stimmung:jung
    There, the house with the cup on its sign. Go in. #sprecher:ambrose #stimmung:jung
    The voice comes from inside you. #sprecher:erzaehler
}
* [Go inside]
- -> END

// Eingang der Karte (orte.json; Prüfrunde 25.12.2026, N40): Vorher liefen diese Zeilen noch auf der Straße.
=== kaffeehaus_innen ===
~ londonInnenGesehen = true
The door is heavy. Behind it, it's warm and crowded, many voices all speaking in hushed tones. #sprecher:erzaehler #musik:ambrose.london #geraeusch:kaffeehaus
Newspapers on wooden poles. Coffee in thick cups. #sprecher:erzaehler
Men with sideburns bent over boards, and around the middle table stand onlookers. #sprecher:erzaehler
{not abschiedGesehen:
    Back then I went in because I was cold. My father told me not to stay long. #sprecher:ambrose #stimmung:jung
    I stayed a long time. #sprecher:ambrose #stimmung:jung
}
-> END

// ---------------------------------------------------------------- Kaffeehaus

=== kellner ===
{londonSchlussGesehen:
    The little gentleman ran out without his hat. He didn't pay for his coffee. #sprecher:kellnerLondon #stimmung:laechelt
    -> END
}
A waiter in a white apron balances a tray of cups between the tables. #sprecher:erzaehler
{~Coffee, young sir? Or would you just like to watch like everyone else?|Quietly, please, the gentlemen at the middle table are playing.|The tall gentleman in the middle is a teacher, they say. He plays as if he's afraid of nothing.} #sprecher:kellnerLondon #stimmung:laechelt
-> END

=== zeitungsleser ===
{londonSchlussGesehen:
    The gentleman lowers his newspaper for the first time. #sprecher:erzaehler
    The other one lost, and he's laughing. #sprecher:zeitungsleser #stimmung:bitter
    -> END
}
An elderly gentleman holds a newspaper as big as a tablecloth and doesn't look up. #sprecher:erzaehler
{~The tournament is nonsense. I'm reading the stock report.|The German at the middle table is about to lose everything. Just look, he's giving his pieces away.|Young man, you're standing in my light.} #sprecher:zeitungsleser #stimmung:bitter
-> END

=== schachtisch ===
// Lektorat Akt 2 (17.11.2026): Aufgebaut wird erst, wenn das Schlussbild an der Uhr erzählt ist;
// sonst stünden die Figuren schon wieder, bevor das Matt fällt.
{flashbackLondonBestanden and londonSchlussGesehen:
    At the middle table the tall man is setting up the pieces again. Nobody speaks. #sprecher:erzaehler
    Everyone knows what they have seen. #sprecher:erzaehler
    -> END
}
{flashbackLondonBestanden:
    At the middle table nobody moves. Only the big clock on the wall ticks. #sprecher:erzaehler
    -> END
}
// Lektorat 20.11.2026: Nach „Noch einen Moment warten“ zieht Anderssen den Läufer nicht noch einmal.
{londonHaltGesehen:
    At the middle table White's second rook is still hanging. Everyone is waiting for the tall man. #sprecher:erzaehler
    -> schachtisch_wahl
}
In the middle, a table surrounded by silence. Two men. #sprecher:erzaehler
One tall, with a high forehead, sitting very straight. The other smaller, nervous. #sprecher:erzaehler
{not abschiedGesehen:
    Anderssen. From Breslau. #sprecher:ambrose #stimmung:jung
    A mathematics teacher. They say he's the best in Europe. #sprecher:ambrose #stimmung:jung
    The other one is Kieseritzky. He gives lessons in Paris, five francs an hour. #sprecher:ambrose #stimmung:jung
    It isn't a tournament game. They're just playing for fun. #sprecher:ambrose #stimmung:jung
}
It looks like an accident. White has already given up a bishop, and Black's queen is deep in White's position, gobbling things up. #sprecher:erzaehler
* [Watch]
- The tall man moves a bishop. Right into the middle, deep into Black's camp. #sprecher:erzaehler
A murmur. #sprecher:erzaehler
Black takes a rook. Just like that, a whole rook. #sprecher:erzaehler #pause:2
{abschiedGesehen:
    White is a rook down, and the second rook is hanging too. #sprecher:erzaehler
- else:
    Now. Stop – look. #sprecher:ambrose #stimmung:jung
    He's a rook down, and his second rook is hanging too. What would you have done? #sprecher:ambrose #stimmung:jung
}
-> schachtisch_wahl

=== schachtisch_wahl ===
* [Watch and guess along]
    ~ beginneAufgaben("riverton.flashbackLondon")
    -> END
* [Wait a moment longer]
    ~ londonHaltGesehen = true
    The clock on the wall ticks. The game won't wait forever, but it will wait a while. #sprecher:erzaehler
    -> END

// ---------------------------------------------------------------- Rückkehr

// Author's finding 13.12.2026 (London memory): after guessing along nothing happened; the closing
// scene and the way back hung on the wall clock, and nothing led there. This knot is now the
// `danach` of the round (runden.json): result, mate at the table, Kieseritzky visibly runs out of the
// south door (#gehe into the exit, orte.json wenn "nicht londonTelegrafGesehen"), Ambrose points to the clock.
=== schlussbild ===
{not flashbackLondonBestanden:
    {not abschiedGesehen:
        Almost. Look again before he moves. #sprecher:ambrose #stimmung:jung
    - else:
        At the table in the middle everyone is waiting for the next move. #sprecher:erzaehler
    }
    -> schachtisch_wahl
}
{londonTelegrafGesehen: -> uhr_zeigen}
{not abschiedGesehen:
    Exactly. You saw it before he moved. #sprecher:ambrose #stimmung:jung
}
~ londonSchlussGesehen = true
The tall man moves his king one square forward, as if stepping out to meet a visitor. #sprecher:erzaehler
A knight check, then he gives up the queen. Finally a bishop glides a single square, and it is over. #sprecher:erzaehler #musik:aus
Mate. With three small pieces, against an entire army that never woke up. #sprecher:erzaehler #pause:2
Nobody says anything. #sprecher:erzaehler
* [Wait]
- -> rueckkehr_telegraf

=== rueckkehr ===
A big clock on the wall of the coffeehouse. Its ticking sounds exactly like the station clock in Riverton. #sprecher:erzaehler
{not flashbackLondonBestanden:
    {not abschiedGesehen:
        Not yet, {held}. First you should see what happens at the middle table. #sprecher:ambrose #stimmung:jung
    }
    -> rueckkehr_wahl
}
// Lektorat 20.11.2026: Kieseritzky läuft nur einmal hinaus (nach „Noch bleiben“ zurück zur Uhr).
{londonTelegrafGesehen:
    The coffeehouse door is still swinging. Kieseritzky is long gone around the corner. #sprecher:erzaehler
    -> rueckkehr_wahl
}
{londonSchlussGesehen: -> rueckkehr_telegraf}
~ londonSchlussGesehen = true
The tall man moves his king one square forward, as if stepping out to greet a visitor. #sprecher:erzaehler
A knight check, then he gives up the queen. Finally a bishop glides a single square, and it's over. #sprecher:erzaehler #musik:aus
Checkmate. With three small pieces, against an entire army that never woke up. #sprecher:erzaehler #pause:2
Nobody says a word. #sprecher:erzaehler
* [Wait]
- -> rueckkehr_telegraf

=== rueckkehr_telegraf ===
The loser stands up, the nervous little man, and he is beaming all over his face. #sprecher:erzaehler #klang:lachen_kieseritzky
He shakes the other man's hand with both of his, calls out something in French and runs to the door without his hat. #sprecher:erzaehler #musik:london.lauf #gehe:kieseritzky>tuer
{abschiedGesehen:
    He's running to the telegraph office to report his own defeat to Paris. Because it was so beautiful. #sprecher:erzaehler #pause:2
- else:
    Ambrose's voice is his old one again. It trembles. #sprecher:erzaehler #pause
    He ran to the telegraph office. To report his own defeat to Paris. #sprecher:ambrose #stimmung:laechelt
    Because it was so beautiful. #sprecher:ambrose #stimmung:laechelt
    I stood where you're standing now. I was twenty. #sprecher:ambrose #stimmung:nachdenklich
    And I thought: That. That's what I want. #sprecher:ambrose #stimmung:nachdenklich
    A game the loser runs to the telegraph office for. #sprecher:ambrose #stimmung:laechelt #pause:2
}
~ londonTelegrafGesehen = true
-> uhr_zeigen

=== uhr_zeigen ===
{not abschiedGesehen:
    The clock there on the wall. It ticks like the one in Riverton. Come, it will take us back. #sprecher:ambrose #stimmung:laechelt #schwenk:rueckkehr
- else:
    A large clock ticks on the wall, just like the station clock in Riverton. #sprecher:erzaehler #schwenk:rueckkehr
}
-> rueckkehr_wahl

=== rueckkehr_wahl ===
* [Back to the present]
    The brown grows paler. The voices turn into echoes. #sprecher:erzaehler #musik:aus #geraeusch:aus
    -> rueckkehr_zurueck
* [Stay a little longer]
    -> END

// Questschritt 2 von flashbackLondon (13.12.2026): Zurück in die Gegenwart.
=== rueckkehr_zurueck ===
~ reise("riverton.bahnhofshalle", "grosseUhr")
-> END

=== kieseritzky ===
The smaller of the two men does not look up. He only has eyes for the board. #sprecher:erzaehler
-> END
