// Ambrose als Begleiter (Wunsch des Autors, 24.11.2026): Blickpunkte.
//
// Zweck: Ambrose Whitlock, der Geist von 1866, ist immer bei {held} und sieht die Welt von heute
// mit den Augen seiner Zeit. Diese Datei hält, was er an bestimmten Stellen der Karten dazu sagt.
// Warum eine eigene Datei: Die Ortsdateien erzählen die Geschichte; hier steht nur Beiwerk, das
// nichts auslöst, keine Quest berührt und kein Rätsel löst.
//
// Blickpunkte: Stellen auf einer Karte, an denen es für einen Mann von 1866 etwas Besonderes zu
// sehen gibt (kein Kommentar beim Betreten einer Karte: Da hat man noch nichts gesehen). Die
// Stellen stehen in inhalte/abenteuer/ambrose_blickpunkte.json (karte, feld, radius, knoten,
// optional wann); zu jedem Eintrag gehört hier genau ein Knoten `blick_<karte>_<stichwort>`
// (Punkt wird Unterstrich, also `blick_mapleFalls_park_skater` für die Karte mapleFalls.park).
// Zustandsfassungen einer Karte teilen sich die Knoten. Kommt {held} zum ersten Mal in die Nähe,
// erscheint Ambrose kurz daneben; die App spielt jeden Knoten einmal und merkt sich das selbst
// (`<knoten>_gesehen` im Spielstand). Form: ein bis drei Zeilen von Ambrose, eine Gedankenwahl von
// {held} (jede Wahl trägt `#gedanke`, nur Ambrose hört sie), dann höchstens eine Antwort von ihm.
// Ohne Knoten: die Erinnerungen (erinnerungLondon.strand, erinnerungLondon.kaffeehaus,
// erinnerungSiedlung.huette); dort lebt Ambrose und begleitet niemanden. Ebenso der Dachboden:
// Dort steht Ambrose selbst auf der Karte.
// Der zweite Teil der Datei sammelt die Dinge von heute (Auto, Automat, Leuchtschrift …), jedes
// an einer Stelle, an der es auf der Karte steht.
//
// Regeln (Story-Bibel, Abschnitte 5.2 und 5.3; Regelwerk R29, R29a; Entscheidung Q21-5):
// - Ambrose spricht erst nach der ersten Lektion auf dem Dachboden, nicht zwischen Tiefpunkt und
//   Versöhnung und nicht nach dem Abschied: Jeder Knoten fragt zuerst `ambroseFehlt()`. Das ist
//   dieselbe Regel wie `ambroseNichtDa` der App (regeln/abwesenheit.ts), dazu die erste Lektion.
// - In Akt 1 nennt er {held} nicht beim Namen (erst im Archiv, `ambroseNenntNamen`); die Knoten
//   der Karten von Akt 1 und die Dinge kommen deshalb ohne Namen aus.
// - Über Hale, das Match von 1858, die Reise und seinen Tod sagt er hier nichts, bevor die
//   Geschichte es erzählt hat. Wo ein Knoten in zwei Phasen spielen kann, steht eine Bedingung.
// - Kein Wissen aus Quests, keine Lösungen, keine Hinweise auf Funde.
// - Moderne Dinge umschreibt er (Taschenspiegel, Rechenmaschine, Telegraf ohne Draht).

// Winter im Süden (S3, 25.12.2026): vom Kauf des Werks bis zur Nadel in Desert Springs, hier nur gelesen.
VAR kaufGesehen = false
VAR nadelDesertSprings = 0
VAR rivertonMontagGesehen = false
VAR held = "Du"
// Aus maple-falls-dachboden.ink: Erst nach der ersten Lektion ist Ambrose erwacht. Hier nur gelesen.
VAR ersteLektionBesprochen = false
// Aus port-delacroix-turnhalle.ink und weg-delacroix-desert.ink: Tiefpunkt bis Versöhnung (R29).
VAR tiefpunktGesehen = false
VAR versoehnungGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus cedar-creek-archiv.ink: Die Erzählung von 1858 ist gefallen. Hier nur gelesen.
VAR erzaehlung1858Gesehen = false
// Aus port-delacroix-aussen.ink: Das Musikhaus ist wieder aufgebaut. Hier nur gelesen.
VAR musikhausOffen = false
VAR simultanGedankt = false
// Plausibilität (11.12.2026): Ambrose nennt Pruitt erst, wenn man ihn kennt (setzt ghost-town-aussen.ink).
VAR pruittGetroffen = false

// Ist Ambrose gerade nicht da? Vor der ersten Lektion, zwischen Tiefpunkt und Versöhnung, nach
// dem Abschied. Beispiel: tiefpunktGesehen ohne versoehnungGesehen → ja.
=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)

// ============================================================ Akt 1: Maple Falls


=== blick_mapleFalls_wohnzimmer_kartons ===
{ambroseFehlt(): -> END}
A whole house in pasteboard boxes. In my day that took two wagons and a cousin. #sprecher:ambrose #stimmung:nachdenklich
* [We had a truck. #gedanke]
    A wagon without horses that carries a house. I don't believe a word of it, and yet the boxes are here. #sprecher:ambrose #stimmung:ueberrascht
* [Mom will unpack all this in a week. #gedanke]
    Your mother sounds like someone who keeps her word. The boxes just don't know it yet. #sprecher:ambrose #stimmung:laechelt
* [I miss my old room. #gedanke]
    I believe you. A new house has to be played in first, like a new board. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_mapleFalls_zimmer_fenster ===
{ambroseFehlt(): -> END}
A bed, a table, a window. A chess player needs nothing more. #sprecher:ambrose #stimmung:laechelt
Put the board by the window, if you'd be so kind. I like to look out. #sprecher:ambrose #stimmung:nachdenklich
* [You can look out? #gedanke]
    I see what the board sees. Don't ask me how. I don't know myself. #sprecher:ambrose #stimmung:nachdenklich
* [But I need my peace at night. #gedanke]
    Certainly. I'll only clear my throat if you hang a bishop in your dreams. #sprecher:ambrose #stimmung:lacht
* [The window faces the street. #gedanke]
    All the better. A street is a theater you don't pay admission for. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_mapleFalls_aussen_veranda ===
{ambroseFehlt(): -> END}
A quiet street. No horses, no muck, and still everyone gets where they're going. #sprecher:ambrose #stimmung:ueberrascht
Only the porches I recognize. You sit on a porch the same way in every century. #sprecher:ambrose #stimmung:laechelt
* [Cars drive here. #gedanke]
    Cars. I'll remember that word. It sounds like something that runs by itself. #sprecher:ambrose #stimmung:nachdenklich
* [What do you miss most? #gedanke]
    The clatter of hooves in the morning. That's how you knew the town was awake. #sprecher:ambrose #stimmung:nachdenklich
* [Everything here is still strange to me. #gedanke]
    Then that makes two of us. That's a start. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_mapleFalls_park_skater ===
{ambroseFehlt(): -> END}
A pond, a maple, a bench. That's what a place looks like where one may lose in peace. #sprecher:ambrose #stimmung:laechelt #schwenk:21,26
And there lies a little board on four small wheels. Good heavens. Who plays on that? #sprecher:ambrose #stimmung:ueberrascht #schwenk:16,24
* [That's a skateboard. #gedanke]
    A board you ride instead of thinking. I'll stick with mine. #sprecher:ambrose #stimmung:lacht
* [There's a river over there, too. #gedanke]
    The Mississippi would drink it for breakfast. But it babbles prettily. #sprecher:ambrose #stimmung:stolz
* [Shall we play a game here? #gedanke]
    Always. Find us a spot in the shade; one thinks better there. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_mapleFalls_clubraum_bretter ===
{ambroseFehlt(): -> END}
Six boards in one room. It's not a coffeehouse, but it comes close. #sprecher:ambrose #stimmung:laechelt
All that's missing is the smoke, the coffee and three gentlemen who know everything better. #sprecher:ambrose #stimmung:nachdenklich
* [We have know-it-alls here too. #gedanke]
    Then it's a real club. I feel at home already. #sprecher:ambrose #stimmung:lacht
* [Did you go to the coffeehouse often? #gedanke]
    Every day, in New Orleans. My coffee went cold, my positions never did. #sprecher:ambrose #stimmung:stolz
* [I'm a little nervous. #gedanke]
    As it should be. Whoever feels nothing at the board has nothing to win, either. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_mapleFalls_diner_theke ===
{ambroseFehlt(): -> END}
An inn where nearly everything is red. And nobody minds. #sprecher:ambrose #stimmung:ueberrascht
And they refill the coffee without being asked. This century has its good sides too. #sprecher:ambrose #stimmung:laechelt
* [But you can't drink anything. #gedanke]
    Dear me, no. But I like watching others enjoy it. #sprecher:ambrose #stimmung:laechelt
* [What would you have ordered? #gedanke]
    Coffee with chicory, black as a dark square. And then another. #sprecher:ambrose #stimmung:nachdenklich
* [There are chess puzzles on the placemats. #gedanke]
    Chess on the tablecloth. I take back everything I've thought about this age. #sprecher:ambrose #stimmung:lacht
- -> END

// ------------------------------------------------------------ Akt 1: Weg nach Cedar Creek

=== blick_wegMapleCedar_landstrasse_kuehe ===
{ambroseFehlt(): -> END}
A country road, smooth as a table. In my day you'd lose a wheel and half a day on roads like this. #sprecher:ambrose #stimmung:nachdenklich
The cows have stayed the same. That reassures me. #sprecher:ambrose #stimmung:laechelt
* [The cows are looking at us. #gedanke]
    Like spectators at a long game. Patient, and without understanding a word. #sprecher:ambrose #stimmung:lacht
* [How long would it have taken you? #gedanke]
    By coach, an hour, if no wheel broke. On foot as long as us, only in worse shoes. #sprecher:ambrose #stimmung:nachdenklich
* [There's a bus, too. #gedanke]
    The yellow box full of children? I'd rather walk. One thinks better walking. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_wegMapleCedar_flussweg_steg ===
{ambroseFehlt(): -> END}
Water, boats, a dock. Truly, I can breathe here, as far as I still can. #sprecher:ambrose #stimmung:froh
All I miss is the paddle wheel. Not a steamer in sight. #sprecher:ambrose #stimmung:nachdenklich
* [What's a paddle wheel? #gedanke]
    A wheel as tall as a house. It pushes a steamer through the water and roars like a weir. #sprecher:ambrose #stimmung:stolz
* [Boats have motors today. #gedanke]
    Without smoke and without boilers? Then they lack dignity, but certainly not haste. #sprecher:ambrose #stimmung:lacht
* [Did you travel by ship often? #gedanke]
    As often as I could. One plays well on deck, as long as the wind leaves the pawns standing. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_wegMapleCedar_zedernpfad_wald ===
{ambroseFehlt(): -> END}
A forest that smells like a freshly opened cigar box. Cedars, I presume. #sprecher:ambrose #stimmung:laechelt
Go on ahead. I don't stumble anymore; that's one of the few advantages. #sprecher:ambrose #stimmung:lacht
* [Are you scared in the woods? #gedanke]
    I'm the ghost here. If anyone has to be afraid, it's the woods. #sprecher:ambrose #stimmung:lacht
* [The stairs are really steep. #gedanke]
    Steep is good. Whoever climbs sees more of the board in the end. #sprecher:ambrose #stimmung:nachdenklich
* [Why don't you carry the board for once? #gedanke]
    With pleasure, as soon as I have hands again. Until then I'll praise yours. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_kuerbishof_hof_irrgarten ===
{ambroseFehlt(): -> END}
{kaufGesehen and nadelDesertSprings < 1:A maze made of stubble. In summer people come here to get lost?|A maze made of corn. People come here to get lost?} #sprecher:ambrose #stimmung:ueberrascht
In my day one got lost for free and wasn't proud of it. #sprecher:ambrose #stimmung:lacht
* [You need a plan in a maze. #gedanke]
    As at the board. Whoever just follows the next path soon stands before a wall. #sprecher:ambrose #stimmung:nachdenklich
* {kaufGesehen and nadelDesertSprings < 1} [Only a few pumpkins left. #gedanke]
    The last ones on the board. In the end, those are often the most important. #sprecher:ambrose #stimmung:nachdenklich
* {not (kaufGesehen and nadelDesertSprings < 1)} [So many pumpkins. #gedanke]
    Round, contented fellows. They lie there like pawns who never had to move. #sprecher:ambrose #stimmung:laechelt
* [Did you have scarecrows too? #gedanke]
    Certainly. Ours wore my uncle's old top hat. The crows had great respect for him. #sprecher:ambrose #stimmung:lacht
- -> END

// ------------------------------------------------------------ Akt 1: Cedar Creek

=== blick_cedarCreek_aussen_bibliothek ===
{ambroseFehlt(): -> END}
A place that smells of wood and paper. I'd happily spend a week here doing nothing but reading. #sprecher:ambrose #stimmung:laechelt
That brick building there is younger than I am. And it looks older. I like that. #sprecher:ambrose #stimmung:stolz
* [That's the library. #gedanke]
    A house just for books, open to every child? Dear me. I'd have given my best knight for that. #sprecher:ambrose #stimmung:ueberrascht
* [You don't look old at all. #gedanke]
    Very kind. Being transparent smooths the wrinkles. #sprecher:ambrose #stimmung:lacht
* [It's so quiet here. #gedanke]
    Silence is no flaw. In silence you see more easily what's hanging. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_cedarCreek_bibliothek_buecher ===
{ambroseFehlt(): -> END}
So many books, and nobody guards them. In my day you borrowed a book and owed a favor for it. #sprecher:ambrose #stimmung:ueberrascht
Think quietly, please. Not on my account, nobody hears me anyway. For the books' sake. #sprecher:ambrose #stimmung:laechelt
* [I'm already thinking quietly. #gedanke]
    You think rather loudly sometimes. Especially when you regret a move. #sprecher:ambrose #stimmung:lacht
* [Are there chess books here? #gedanke]
    I hope so. In my day all the good ones fit on a single shelf. #sprecher:ambrose #stimmung:nachdenklich
* [Which book would you read? #gedanke]
    One about the last hundred and sixty years. I've missed a few things, it seems to me. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_cedarCreek_archiv_jahrgaenge ===
{ambroseFehlt(): -> END}
Down here time lies in stacks. Every year neatly bound, as if you could open it once more. #sprecher:ambrose #stimmung:nachdenklich
{erzaehlung1858Gesehen:
    We opened one of them. I'd rather let the others sleep today. #sprecher:ambrose #stimmung:still
- else:
    I don't know whether I'm curious or would rather go back upstairs. #sprecher:ambrose #stimmung:nachdenklich
}
* [Old newspapers are exciting. #gedanke]
    For you. For me they're yesterday morning's news. #sprecher:ambrose #stimmung:laechelt
* [We can go back up. #gedanke]
    No. A gentleman doesn't run from paper. #sprecher:ambrose #stimmung:stolz
* [It's cold down here. #gedanke]
    Is it? Then for once I notice an advantage to my condition. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_cedarCreek_drechslerei_spaene ===
{ambroseFehlt(): -> END}
Shavings, a lathe, half-finished knights. That's how a chess set comes into being: first out of wood, then out of patience. #sprecher:ambrose #stimmung:laechelt
I could watch in here for hours. #sprecher:ambrose #stimmung:nachdenklich
* [The knight is the hardest, isn't it? #gedanke]
    Certainly. Any apprentice can turn a rook. A horse's face takes a master. #sprecher:ambrose #stimmung:stolz
* [Your board is made of wood too. #gedanke]
    Of good wood, and it has endured a great deal. Me, for instance. #sprecher:ambrose #stimmung:lacht
* [It smells nice in here. #gedanke]
    Of fresh cuts. That's the smell of things still becoming. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_cedarCreek_waschsalon_bullaugen ===
{ambroseFehlt(): -> END}
Cabinets with portholes where the laundry rides a carousel. And nobody stands at the washtub? #sprecher:ambrose #stimmung:ueberrascht
Our washerwoman would have wept. For joy, I presume. #sprecher:ambrose #stimmung:laechelt
* [The machine does everything by itself. #gedanke]
    By itself. I hear that word a great deal in your age. #sprecher:ambrose #stimmung:nachdenklich
* [You just have to wait. #gedanke]
    Waiting I can do. I've had more practice at it than anyone in this room. #sprecher:ambrose #stimmung:nachdenklich
* [You can play chess while you wait. #gedanke]
    At last a sensible thought in this century. Set up the board. #sprecher:ambrose #stimmung:froh
- -> END

// ============================================================ Akt 2: Weg nach Riverton, Riverton

=== blick_wegCedarRiverton_zedernwald_bach ===
{ambroseFehlt(): -> END}
We're walking to the next town. My shoes would have liked that, my pride less so. #sprecher:ambrose #stimmung:lacht
And the cedars keep pace. A road under trees is never quite lonely. #sprecher:ambrose #stimmung:laechelt
* [You see more on foot. #gedanke]
    So it is. From the coach I only ever saw the coachman's back. #sprecher:ambrose #stimmung:lacht
* [My feet hurt. #gedanke]
    Mine don't. I'd gladly trade, believe me. #sprecher:ambrose #stimmung:nachdenklich
* [Why do you like traveling so much? #gedanke]
    Because at the end of every journey there's a board I haven't played at yet. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_wegCedarRiverton_bahndamm_schienen ===
{ambroseFehlt(): -> END}
Rails. At last something I know. #sprecher:ambrose #stimmung:froh
The railroad was the newest of the new in my day. We stood at the embankment and held on to our hats. #sprecher:ambrose #stimmung:nachdenklich
* [Trains are totally normal today. #gedanke]
    Normal! An iron horse that carries you across half the country in a day. Never get used to it. #sprecher:ambrose #stimmung:streng
* [They run without steam today. #gedanke]
    Without steam, without sparks, without soot on your face? Then you arrive clean. What a pity. #sprecher:ambrose #stimmung:lacht
* [Did you travel by train? #gedanke]
    A few times. In the compartment I played a cattle dealer and nearly lost, because of the curves. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_riverton_aussen_wasserturm ===
{ambroseFehlt(): -> END}
That water tower once gave locomotives their drink. I recognize an old colleague. #sprecher:ambrose #stimmung:laechelt
And their station wears a clock tower. This town knows what's proper. #sprecher:ambrose #stimmung:stolz
* [You like train stations. #gedanke]
    I like places where everyone is waiting for something. There I don't stand out. #sprecher:ambrose #stimmung:nachdenklich
* [The town is bigger than Cedar Creek. #gedanke]
    Bigger and louder. The good players sit in big towns; it was always so. #sprecher:ambrose #stimmung:laechelt
* [Do you know the river? #gedanke]
    Every river is a cousin of the Mississippi. This one's a distant cousin, but you can see the family. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_riverton_bahnhofshalle_zeitungen ===
{ambroseFehlt(): -> END}
A hall like a church, except everyone looks at the departures board instead of to the front. #sprecher:ambrose #stimmung:nachdenklich
And there are still newspapers. Printed, on paper. I'm touched. #sprecher:ambrose #stimmung:laechelt
* [Most people read on their phones. #gedanke]
    In the pocket mirror, I know. But you can hide behind a newspaper when you've lost. #sprecher:ambrose #stimmung:lacht
* [Should I buy you one? #gedanke]
    A noble offer. Just hold it so I can read along, and don't turn the pages too fast. #sprecher:ambrose #stimmung:laechelt
* [Where would you go? #gedanke]
    Wherever the strongest game is being played tonight. I wouldn't care about the ticket. #sprecher:ambrose #stimmung:stolz
- -> END

=== blick_riverton_pavillon_bodenbrett ===
// Nach dem Montag liegt das Bodenbrett unter dem Teppich von Perfect Move.
{ambroseFehlt() or rivertonMontagGesehen: -> END}
A pavilion by the river with a chessboard set into the floor. Whoever built this had their heart in the right place. #sprecher:ambrose #stimmung:froh
The wind blows through. Back then the gentlemen would have put their hats on their notes. #sprecher:ambrose #stimmung:laechelt
* [People have played here for decades. #gedanke]
    You can feel that. Boards that have been played on for a long time are like broken-in boots. #sprecher:ambrose #stimmung:nachdenklich
* [Almost like your coffeehouse? #gedanke]
    Better aired. And nobody blows cigar smoke in my face, I must admit. #sprecher:ambrose #stimmung:lacht
* [Do you like it here? #gedanke]
    Very much. Don't tell anyone, or they'll think I'm easily impressed. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_riverton_schuppen_plane ===
{ambroseFehlt(): -> END}
A shed full of things someone meant to fix someday. #sprecher:ambrose #stimmung:nachdenklich
Under every tarp lies a good intention. It was no different in my day. #sprecher:ambrose #stimmung:laechelt
* [We have a corner like that too. #gedanke]
    Every house has one. Ours was the space under the stairs. #sprecher:ambrose #stimmung:laechelt
* [What did you never fix? #gedanke]
    A pocket watch that always ran fast. It suited me well, some said. #sprecher:ambrose #stimmung:lacht
* [It's dusty in here. #gedanke]
    Dust doesn't bother me. We're well acquainted by now. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_riverton_wohnwagen_pokale ===
{ambroseFehlt(): -> END}
A whole house on wheels, and a chessboard fits inside. A house needn't do more than that. #sprecher:ambrose #stimmung:laechelt
In my day that's how the showmen lived. They weren't the worst players. #sprecher:ambrose #stimmung:nachdenklich
* [The trophies are made of cans. #gedanke]
    And they shine anyway. A trophy is worth as much as the game behind it. #sprecher:ambrose #stimmung:stolz
* [Would you want to live like this? #gedanke]
    I live in a wooden board. Compared with that, this is a palace. #sprecher:ambrose #stimmung:lacht
* [It's cramped in here. #gedanke]
    Cramped is good for chess. There's simply no room for foolish thoughts. #sprecher:ambrose #stimmung:laechelt
- -> END

// ------------------------------------------------------------ Akt 2: Kanalweg, Lockport

=== blick_wegRivertonIronwood_kanalweg_treidelpfad ===
{ambroseFehlt(): -> END}
A towpath! Here mules pulled the barges, step by step, on a long rope. #sprecher:ambrose #stimmung:froh
The mules are gone, the path has stayed. That's how it goes for some of us. #sprecher:ambrose #stimmung:nachdenklich
* [And who pulls the barges today? #gedanke]
    Nobody, it seems. They hum and go by themselves. The mules would be offended. #sprecher:ambrose #stimmung:lacht
* [But you stayed too. #gedanke]
    Exactly. The path and I understand each other. #sprecher:ambrose #stimmung:laechelt
* [Did you have canals too? #gedanke]
    We had the river. It did the work for free, and nobody had to dig. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_wegRivertonIronwood_bruecke_hoehe ===
{ambroseFehlt(): -> END}
So high above the water, and nothing sways. I'll walk in the middle all the same, if you don't mind. #sprecher:ambrose #stimmung:ueberrascht #schwenk:24,50
* [But you can't even fall. #gedanke]
    I know that. My knees don't know it yet. #sprecher:ambrose #stimmung:lacht
* [It's been holding for over a hundred years. #gedanke]
    Then it's nearly my age. We old folks can take more than people think. #sprecher:ambrose #stimmung:stolz
* [The wind really whistles up here. #gedanke]
    It whistles right through me. Odd, but not unpleasant. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_lockport_aussen_schleuse ===
{ambroseFehlt(): -> END}
A lock. You shut the water in, lift a ship as if on a hand and set it free again. #sprecher:ambrose #stimmung:froh
On my travels I once stood at one for half a day. It's the most patient structure I know. #sprecher:ambrose #stimmung:nachdenklich
* [You, patient? #gedanke]
    I said the structure is patient. Nobody mentioned me. #sprecher:ambrose #stimmung:lacht
* [Like a pawn on its way to becoming a queen. #gedanke]
    Good heavens. In at the bottom as a barge, out at the top as something greater. I'll remember that. #sprecher:ambrose #stimmung:ueberrascht
* [It's peaceful here. #gedanke]
    Yes. Nobody's in a hurry here, not even the water. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_lockport_aussen_kai_brief ===
{ambroseFehlt(): -> END}
The letter in your pocket. Ruben, Big Joe said. A man who hasn't had cargo since summer. #sprecher:ambrose #stimmung:nachdenklich
-> END


=== blick_lockport_gasthaus_kegelbahn ===
{ambroseFehlt(): -> END}
An inn with a bowling alley. That rumble I know; it hasn't changed in a hundred and sixty years. #sprecher:ambrose #stimmung:laechelt
Back then a boy set the pins up again and got a cent for it. #sprecher:ambrose #stimmung:nachdenklich
* [Can you bowl? #gedanke]
    I was miserable at it. A ball doesn't listen to good arguments. #sprecher:ambrose #stimmung:lacht
* [Today a machine often does that. #gedanke]
    Of course. And the boy? I hope he plays chess now. #sprecher:ambrose #stimmung:nachdenklich
* [It smells like food here. #gedanke]
    Then eat for me too. But slowly, so I get something out of it. #sprecher:ambrose #stimmung:laechelt
- -> END

// ------------------------------------------------------------ Akt 2: Ironwood, Steinbruch

=== blick_ironwood_aussen_werk ===
{ambroseFehlt(): -> END}
A town of iron and soot, and it isn't ashamed of it. I respect that. #sprecher:ambrose #stimmung:nachdenklich
Here they make something you can touch. Towns like this play honest chess. #sprecher:ambrose #stimmung:laechelt
* [How would you know? #gedanke]
    Whoever bends steel all day makes no moves out of vanity in the evening. He's too tired for that. #sprecher:ambrose #stimmung:lacht
* [Those smokestacks are taller than any church. #gedanke]
    In my day the church was always the tallest. Now it's work. A sermon of its own. #sprecher:ambrose #stimmung:nachdenklich
* [I don't feel quite right here. #gedanke]
    I know. We go one move at a time, {held}. As always. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_ironwood_kantine_suppe ===
{ambroseFehlt(): -> END}
A chess club in a cafeteria. Soup on the left, boards on the right. That's how paradise must be furnished. #sprecher:ambrose #stimmung:froh
In New Orleans, chess came with nothing but coffee and hard biscuits. #sprecher:ambrose #stimmung:nachdenklich
* [The soup smells good. #gedanke]
    Then eat before you play. An empty stomach sacrifices too early. #sprecher:ambrose #stimmung:laechelt
* [And who ate the biscuits? #gedanke]
    The loser. That was the real punishment. #sprecher:ambrose #stimmung:lacht
* [Everyone here is so big and broad. #gedanke]
    At the board everyone is the same size. That's the beauty of sixty-four squares. #sprecher:ambrose #stimmung:stolz
- -> END

=== blick_ironwood_mamasZimmer_kinderzimmer ===
{ambroseFehlt(): -> END}
Your mother was a child here. You can't see it in anything in particular, and yet in everything. #sprecher:ambrose #stimmung:nachdenklich
I'll stay by the door, if you allow. In other people's childhood rooms a gentleman is only a guest. #sprecher:ambrose #stimmung:laechelt
* [You can come in. #gedanke]
    Thank you. I won't touch anything. As you know, that comes easily to me. #sprecher:ambrose #stimmung:lacht
* [Did you have a room like this too? #gedanke]
    A garret under the roof, with a window onto the harbor. I counted ships instead of sheep. #sprecher:ambrose #stimmung:nachdenklich
* [It's strange being here. #gedanke]
    I believe it. You only get to know your parents once you see their childhood rooms. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_ironwood_museum_schalter ===
{ambroseFehlt(): -> END}
A museum. They put things behind glass here that I still used. #sprecher:ambrose #stimmung:ueberrascht
Dear me, this ticket window is younger than I am and already counts as an antiquity. #sprecher:ambrose #stimmung:lacht
* [Then you belong behind glass too. #gedanke]
    By all means. But with good light and a sign that says “Master.” #sprecher:ambrose #stimmung:stolz
* [Do you recognize anything? #gedanke]
    The little locomotive there. A big one like it once blew the hat right off my head. #sprecher:ambrose #stimmung:lacht
* [The clock is running slow. #gedanke]
    Then we have something in common, it and I. #sprecher:ambrose #stimmung:still
- -> END

=== blick_ironwood_umkleide_spinde ===
{ambroseFehlt(): -> END}
Tin cabinets with locks, each one like the next. What does one keep in them? Secrets? #sprecher:ambrose #stimmung:nachdenklich
* [Just work clothes. #gedanke]
    A pity. I was hoping for love letters and secret openings. #sprecher:ambrose #stimmung:lacht
* [And sandwiches. #gedanke]
    That's more honest than a secret. Whoever packs a sandwich plans ahead. #sprecher:ambrose #stimmung:laechelt
* [It smells like soap here. #gedanke]
    Of soap and quitting time. A good smell for a place. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_steinbruch_grube_stufen ===
{ambroseFehlt(): -> END}
They carried off half a mountain here, step by step. And somewhere it now stands as a town hall. #sprecher:ambrose #stimmung:nachdenklich
* [Or as a train station. #gedanke]
    Or as a train station. Stone gets around, if you let it. #sprecher:ambrose #stimmung:laechelt
* [That's really deep. #gedanke]
    Stay away from the edge. One of us can still fall. #sprecher:ambrose #stimmung:streng
* [Like a staircase for giants. #gedanke]
    For patient giants. Every step was a year's work, I'd wager. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_steinbruch_stollen_dunkel ===
{ambroseFehlt(): -> END}
Dark, narrow and quiet. I feel almost at home here, and that worries me. #sprecher:ambrose #stimmung:nachdenklich
* [Is it this dark in the board too? #gedanke]
    Darker. But there I have thirty-two old friends around me. #sprecher:ambrose #stimmung:laechelt
* [I'm glad you're here. #gedanke]
    So am I, {held}. A mine tunnel is no place to be alone. #sprecher:ambrose #stimmung:laechelt
* [Can you see in the dark? #gedanke]
    No better than you. But at least I don't bump my head. #sprecher:ambrose #stimmung:lacht
- -> END

// ============================================================ Akt 3: Weg nach Silicon Bay, Silicon Bay

=== blick_wegIronwoodSilicon_raststaette_schnee ===
{ambroseFehlt(): -> END}
Sand. In Ironwood there was still snow, and here lies sand. This country fits into no season. #sprecher:ambrose #stimmung:ueberrascht
Down south, where I grew up, it snowed once in ten years, and then the whole town stayed home. #sprecher:ambrose #stimmung:laechelt
* [You never built a snowman? #gedanke]
    Never. I wouldn't even know where to start. With the king, I suppose. #sprecher:ambrose #stimmung:lacht
* [Are you cold? #gedanke]
    No. But out of habit I hunch my shoulders. #sprecher:ambrose #stimmung:laechelt
* [The cars up there are racing past. #gedanke]
    And nobody looks to the side. Whoever travels that fast arrives and has been nowhere. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_wegIronwoodSilicon_glasbruecke_glas ===
{ambroseFehlt(): -> END}
A bridge of glass. I can see straight down between my feet. Usually the only thing I can see through is myself. #sprecher:ambrose #stimmung:ueberrascht
Down there a river of wagons flows. Eight rows, and nobody greets anybody. #sprecher:ambrose #stimmung:nachdenklich
* [Just don't look down. #gedanke]
    Excellent advice. I'll give it back to you at the next bad endgame. #sprecher:ambrose #stimmung:lacht
* [That's a freeway. #gedanke]
    A road just for these wagons. And where do they all want to go? Don't say to work. #sprecher:ambrose #stimmung:nachdenklich
* [Glass can take more than you think. #gedanke]
    They say that of bold plans too. My experience with both is mixed. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_siliconBay_aussen_lieferroboter ===
{ambroseFehlt(): -> END}
A town of glass. You can see in everywhere, and still I don't know what the people are doing. #sprecher:ambrose #stimmung:ueberrascht
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 21): nachts ist kein Lieferroboter im Ausschnitt; er erzählt davon, statt hinzuzeigen.
Boxes roll across this square by themselves; I've seen them. They get out of everyone's way except mine. #sprecher:ambrose #stimmung:nachdenklich
* [That's a delivery robot. #gedanke]
    An errand boy without legs and without tips. The poor fellow. #sprecher:ambrose #stimmung:laechelt
* [You like the old hotel, don't you? #gedanke]
    The one with the green roof? Indeed. The only house here that wears a hat. #sprecher:ambrose #stimmung:laechelt
* [This is all too slick for me. #gedanke]
    For me too. No story sticks to slick walls. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_siliconBay_lobby_empfang ===
{ambroseFehlt(): -> END}
A reception desk where nobody smiles. Only that polite tin man stands there. #sprecher:ambrose #stimmung:nachdenklich
He says the same thing to everyone. A good hotel would have dismissed him for it. #sprecher:ambrose #stimmung:streng
* [Robots don't get tired. #gedanke]
    That's exactly what's eerie. Whoever never tires doesn't know when it's enough. #sprecher:ambrose #stimmung:nachdenklich
* [Why don't you say hello to him? #gedanke]
    Good day, sir. You see? Nothing. And I even bowed. #sprecher:ambrose #stimmung:lacht
* [I don't understand the numbers on the wall. #gedanke]
    Nor do I. But they're all rising, and that seems to be what matters most here. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_siliconBay_akademie_saal ===
{ambroseFehlt(): -> END}
There is not a single wooden board in this hall. No clack, no sigh, no creaking chair. #sprecher:ambrose #stimmung:nachdenklich
And yet they play here, very precisely too. I have to watch whether I want to or not. #sprecher:ambrose #stimmung:gebannt
* [You like it, though. #gedanke]
    It draws me in. Whether I like it, I don't know yet. #sprecher:ambrose #stimmung:gebannt
* [I miss the clack. #gedanke]
    So do I. You have to be able to set a piece down so your opponent hears it. #sprecher:ambrose #stimmung:laechelt
* [It's so quiet here. #gedanke]
    Too quiet for chess. In New Orleans someone was always coughing, mostly on purpose. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_siliconBay_serverraum_schraenke ===
{ambroseFehlt(): -> END}
So this is where it lives, the calculating machine. In cabinets, in the cold, by blue light. #sprecher:ambrose #stimmung:gebannt
I live in a board. I should be the last to marvel at its lodgings. #sprecher:ambrose #stimmung:nachdenklich
* [You two are alike. #gedanke]
    No. I have lost, {held}. Whoever has never lost lives differently. #sprecher:ambrose #stimmung:still
* [It needs the cold to think. #gedanke]
    I needed coffee and an opponent who annoyed me. Each to his own. #sprecher:ambrose #stimmung:laechelt
* [This gives me the creeps. #gedanke]
    The humming? Me too. It sounds like a hall full of people who never say anything. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_siliconBay_altstadt_laeden ===
{ambroseFehlt(): -> END}
// Rückmeldung Hauptchat (23.12.2026): Der Schwenk zeigte Feinkost und Plattenladen, aber weder das Postamt
// noch {held}. Jetzt liegt der Punkt zwischen Postamt und Feinkost, ohne Schwenk.
Ah. A post office, a delicatessen. Here the town has kept its old face. #sprecher:ambrose #stimmung:froh
For the first time since the glass bridge, I know where I am. #sprecher:ambrose #stimmung:laechelt
* [It's cozier here. #gedanke]
    Cozy means: someone made mistakes and left them standing. Crooked doors, winding alleys. #sprecher:ambrose #stimmung:laechelt
* [Shall we look in at the record shop next door? #gedanke]
    Gladly. Music on black discs you can hold in your hand. I like that better than boxes that hum. #sprecher:ambrose #stimmung:froh
* [Even here a robot is cleaning. #gedanke]
    It sweeps very thoroughly and greets nobody. Our street sweeper could do both. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_siliconBay_hafen_netze ===
{ambroseFehlt(): -> END}
Nets, fish crates, a harbormaster's office. Now I'm almost home. #sprecher:ambrose #stimmung:laechelt
A harbor smells the same everywhere: of tar, of fish and of people who'll soon be gone. #sprecher:ambrose #stimmung:nachdenklich
* [Did you grow up by the water? #gedanke]
    With my feet in it, whenever my mother wasn't looking. #sprecher:ambrose #stimmung:laechelt
* [The ships have no sails. #gedanke]
    And no paddle wheels. They lie there like shoe boxes. But they float, you have to give them that. #sprecher:ambrose #stimmung:lacht
* [Where does the ferry go? #gedanke]
    Out, I suppose. For a ship, that's information enough for me. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_pelikaninsel_dorf_pelikane ===
{ambroseFehlt(): -> END}
Pelicans! Look at those beaks. Back home they sat on every piling and acted as if the harbor belonged to them. #sprecher:ambrose #stimmung:froh
They haven't changed. The same dignity, the same bad temper. #sprecher:ambrose #stimmung:lacht
* [They look like old gentlemen. #gedanke]
    Like the spectators in the coffeehouse. They say nothing and disapprove of every move. #sprecher:ambrose #stimmung:lacht
* [Everything's gray out here. #gedanke]
    Gray is the color of the sea when it's thinking. Don't disturb it. #sprecher:ambrose #stimmung:nachdenklich
* [Houses on stilts? #gedanke]
    Whoever builds by the water builds on stilts or builds twice. My grandparents knew that already. #sprecher:ambrose #stimmung:laechelt
- -> END

// ------------------------------------------------------------ Akt 3: Fähre, Port Delacroix

=== blick_wegSiliconDelacroix_faehre_schornstein ===
{ambroseFehlt(): -> END}
A ship! Planks under your feet, wind in your face. Truly, I have missed this. #sprecher:ambrose #stimmung:laechelt
No sail, no smoke, and no wheel turns anywhere. She moves as if by a ghostly hand, and it wasn't me. #sprecher:ambrose #stimmung:lacht
* [Do you get seasick? #gedanke]
    Never used to. And now I lack the stomach for it, which simplifies matters. #sprecher:ambrose #stimmung:lacht
* [It has an engine. #gedanke]
    An engine. I nod as if I understood. As long as it knows the way. #sprecher:ambrose #stimmung:laechelt
* [How fast were the steamers? #gedanke]
    Slow enough for three games before the next port. That was the right measure. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_wegSiliconDelacroix_deich_zypressen ===
{ambroseFehlt(): -> END}
Cypresses in the water and a levee of earth. This is what the land looked like where I was a child, {held}. #sprecher:ambrose #stimmung:fern
Every spring we looked at the levee like an opponent with a plan. #sprecher:ambrose #stimmung:nachdenklich
* [Did it hold? #gedanke]
    Mostly. And when it didn't, the whole town shoveled, the banker next to the fisherman. #sprecher:ambrose #stimmung:nachdenklich
* [You sound different than usual. #gedanke]
    Do I? That's the water. Here it speaks with an accent I know. #sprecher:ambrose #stimmung:fern
* [The sea is pushing against the levee. #gedanke]
    The sea always attacks the weakest point. Nobody ever had to teach it that. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_portDelacroix_aussen_rueDuPort ===
{ambroseFehlt(): -> END}
The Rue du Port. I ran down it a thousand times, always late and always with a board under my arm. #sprecher:ambrose #stimmung:fern
The houses are different. But the street still bends in the same place, as if it had waited for me. #sprecher:ambrose #stimmung:still
* [Do you recognize anything? #gedanke]
    The wind off the quay. And the paving stones under your shoes, I like to think. #sprecher:ambrose #stimmung:fern
* [The storm destroyed a lot. #gedanke]
    It always did. And afterward there were always people standing there with hammers. Just look. #sprecher:ambrose #stimmung:nachdenklich
* [How does it feel? #gedanke]
    Like a position I once played. I no longer know the moves, but the hand remembers. #sprecher:ambrose #stimmung:still
- -> END

=== blick_portDelacroix_musikhaus_klavier ===
{ambroseFehlt(): -> END}
{musikhausOffen or (simultanGedankt and nadelDesertSprings > 0):
    New floorboards, a new roof, and it smells of paint instead of rain. The house has a voice again. #sprecher:ambrose #stimmung:froh
- else:
    Rain on the floorboards, and the piano under a tarp like a sick animal. But it's still standing. #sprecher:ambrose #stimmung:traurig
}
In this hall I heard applause for the first time as a boy. It wasn't for me, but I remembered it. #sprecher:ambrose #stimmung:fern
* [Who was it for? #gedanke]
    A singer from Paris. I was nine and decided I'd be able to do something too one day. #sprecher:ambrose #stimmung:laechelt
* [The piano survived. #gedanke]
    Pianos are tougher than they look. You just have to tune them again, and they forgive everything. #sprecher:ambrose #stimmung:laechelt
* [People will play here again. #gedanke]
    Chess and music under one roof. Certainly. That's how it was always meant to be. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_portDelacroix_turnhalle_linien ===
{ambroseFehlt(): -> END}
Chess on a ball court, between colorful lines. The club has no house anymore and plays anyway. #sprecher:ambrose #stimmung:nachdenklich
* [The lines confuse me. #gedanke]
    Then look only at the sixty-four squares. All the other lines are none of our business. #sprecher:ambrose #stimmung:laechelt
* [The people here don't give up. #gedanke]
    That's my town. It was always too stubborn to go under. #sprecher:ambrose #stimmung:stolz
* [It's drafty in here. #gedanke]
    A gym is no salon. But a board is a board, and nobody ever needed more. #sprecher:ambrose #stimmung:nachdenklich
- -> END

// Die Werkstatt betritt {held} zum ersten Mal im Tiefpunkt (Szenen 66 und 68); der Blick spielt
// deshalb erst bei einem Besuch nach der Versöhnung.
=== blick_portDelacroix_werkstatt_klaviere ===
{ambroseFehlt(): -> END}
Shavings on the floorboards and glue in the air. I may stay a little longer here every time, yes? #sprecher:ambrose #stimmung:friedlich
They still build pianos. Nobody plays chess here, and everyone is happy. I had to learn that first. #sprecher:ambrose #stimmung:laechelt
* [Stay as long as you like. #gedanke]
    Thank you. Just a moment. A guest should leave while people are still glad to see him. #sprecher:ambrose #stimmung:friedlich
* [Does that make you sad? #gedanke]
    No. Astonished. Apparently one can be a good Whitlock without me. #sprecher:ambrose #stimmung:laechelt
* [It smells like the woodturner's shop. #gedanke]
    Wood is wood, whether it becomes a knight or a piano. Both need a good ear. #sprecher:ambrose #stimmung:laechelt
- -> END

// ------------------------------------------------------------ Akt 3: Canyon, Sternwarte, Desert Springs

// Den Canyonpfad geht {held} zuerst im Tiefpunkt; mit Ambrose erst wieder nach der Versöhnung.
=== blick_wegDelacroixDesert_canyonpfad_fels ===
{ambroseFehlt(): -> END}
{versoehnungGesehen:
    We walked this path once before, and I hardly said a word. #sprecher:ambrose #stimmung:still
    Only now do I see how red the rock is. Back then I was too busy sulking to look at anything. #sprecher:ambrose #stimmung:laechelt
- else:
    Red rock as far as I can see. As if someone had poured the evening sun into stone. #sprecher:ambrose #stimmung:ueberrascht
}
* [I'm glad you're here. #gedanke]
    {versoehnungGesehen:I'm glad too. Alone, I was poor company for myself.|Where else would I be? You carry my house under your arm.} #sprecher:ambrose #stimmung:laechelt
* [It's quiet here. #gedanke]
    Quiet, but not empty. Just listen to the wind brushing along the walls. #sprecher:ambrose #stimmung:friedlich
* [The cacti are blooming. #gedanke]
    In the middle of the stone, with nobody to water them. Truly, a brave plant. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_wegDelacroixDesert_felsbogen_bogen ===
{ambroseFehlt(): -> END}
A gate of stone, and nobody built it. Wind and time, that's all it took. #sprecher:ambrose #stimmung:friedlich
So time can leave something beautiful behind too. That comforts someone like me. #sprecher:ambrose #stimmung:laechelt
* [It left you behind as well. #gedanke]
    As an arch or as rubble? Don't answer. I choose the arch. #sprecher:ambrose #stimmung:lacht
* [It's quiet up here. #gedanke]
    A good quiet. The kind in which you can tell a friend something. #sprecher:ambrose #stimmung:friedlich
* [Shall we sit on the bench? #gedanke]
    Gladly. I've been standing long enough, about a hundred and sixty years. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_sternwarte_felsnase_sterne ===
{ambroseFehlt(): -> END}
So much sky. In New Orleans the gas lamps swallowed half the stars at night. #sprecher:ambrose #stimmung:ueberrascht
Up here, I daresay, not one is missing. One wants to take off one's hat. #sprecher:ambrose #stimmung:friedlich
* [Do you know the constellations? #gedanke]
    The Big Dipper, and two I made up myself. One was called the Hanging Bishop. #sprecher:ambrose #stimmung:lacht
* [Does anyone play chess up there? #gedanke]
    If so, then boldly, I hope. With so much room, caution would be a disgrace. #sprecher:ambrose #stimmung:stolz
* [I feel so small. #gedanke]
    So do I. It's pleasant, for once, not to be the oldest thing for miles around. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_sternwarte_kuppel_fernrohr ===
{ambroseFehlt(): -> END}
A brass telescope. At last an instrument that looks the way an instrument ought to look. #sprecher:ambrose #stimmung:froh
You turn a screw, and the sky comes closer. Without any humming or blinking. #sprecher:ambrose #stimmung:laechelt
* [Do you want to look through it? #gedanke]
    You look for me. And describe it slowly, I'm in no hurry. #sprecher:ambrose #stimmung:friedlich
* [You don't like screens. #gedanke]
    I like things where you can see how they do it. This one has nothing to hide. #sprecher:ambrose #stimmung:nachdenklich
* [The stars are ancient. #gedanke]
    Older than I am, and still punctual. I could take a lesson from them. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_desertSprings_aussen_strasse ===
{ambroseFehlt(): -> END}
A road, a track and a great deal of sky. Whoever arrives here either wanted to move on or stay forever. #sprecher:ambrose #stimmung:nachdenklich
The station has a porch. A house with a porch means well by people. #sprecher:ambrose #stimmung:laechelt
* [Would you stay? #gedanke]
    A week. Then I'd miss the water. I'm a child of the river, {held}. #sprecher:ambrose #stimmung:laechelt
* [The cars are dusty right up to the roof. #gedanke]
    Like the stagecoaches back then. The dust is the same; they've only done away with the horses. #sprecher:ambrose #stimmung:lacht
* [So much space and so few people. #gedanke]
    Space is the only thing here that costs nothing. You can see an opponent coming three days ahead. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_desertSprings_antiquariat_buecher ===
{ambroseFehlt(): -> END}
Old books up to the ceiling. Here, for once, I'm not the oldest thing in the room. #sprecher:ambrose #stimmung:froh
Just smell. Leather, glue and dust: that's what a thought smells like that someone kept. #sprecher:ambrose #stimmung:laechelt
* [Are you looking for a particular book? #gedanke]
    One with a game of mine in it. Don't tell anyone, it's pure vanity. #sprecher:ambrose #stimmung:lacht
* [The tickets in the display case are old. #gedanke]
    Old! Those are from yesterday. Mine were made of pasteboard, with a hole from the conductor. #sprecher:ambrose #stimmung:lacht
* [I like it here. #gedanke]
    So do I. In a shop like this, nothing is ever quite over. #sprecher:ambrose #stimmung:friedlich
- -> END

=== blick_desertSprings_garage_reifenstapel ===
{ambroseFehlt(): -> END}
A chess club between oil drums and a wagon that won't go. I've played in grander places. #sprecher:ambrose #stimmung:lacht
But rarely more honest ones. Whoever trains on a stack of tires means it. #sprecher:ambrose #stimmung:laechelt
* [Chess works anywhere. #gedanke]
    Anywhere two people and a board have room. The rest we only talked ourselves into. #sprecher:ambrose #stimmung:friedlich
* [What's with the car? #gedanke]
    It's being operated on, it seems. The doctor has hands full of oil; that inspires confidence. #sprecher:ambrose #stimmung:lacht
* [The trophy is made from a can. #gedanke]
    Tin shines like silver when you've earned it. #sprecher:ambrose #stimmung:stolz
- -> END

// ============================================================ Akt 4: Wüstenstraße, Hochebene, Summit City

=== blick_wegDesertSummit_diner_strasse ===
{ambroseFehlt(): -> END}
A road as straight as a rook's file. You can see all the way to the day after tomorrow. #sprecher:ambrose #stimmung:friedlich
And in the middle of it a silver dining car with a crown of light. The desert doesn't lack humor. #sprecher:ambrose #stimmung:laechelt
* [It's almost all trucks out here. #gedanke]
    Enormous wagons with a parlor up front. The drivers sleep in them, I've seen. Very sensible. #sprecher:ambrose #stimmung:laechelt
* [The air is shimmering. #gedanke]
    Like over a board just before a sacrifice. I like that. #sprecher:ambrose #stimmung:froh
* [There's nobody out here. #gedanke]
    Yes, there is. The two of us, a board and a great deal of time. I never wished for more. #sprecher:ambrose #stimmung:friedlich
- -> END

=== blick_wegDesertSummit_hinterzimmer_tafel ===
{ambroseFehlt(): -> END}
A back room with three boards and a chalkboard. Nothing has changed here since my day. #sprecher:ambrose #stimmung:froh
The best games were always played in the back, where nobody was watching. #sprecher:ambrose #stimmung:laechelt
* [Why in the back? #gedanke]
    In front you play for the people. In the back you play for the board. #sprecher:ambrose #stimmung:nachdenklich
* [Do you feel at home? #gedanke]
    Truly. All that's missing is someone keeping score and miscounting. #sprecher:ambrose #stimmung:lacht
* [They play for nothing here. #gedanke]
    For honor. That's not nothing; it's the most expensive stake there is. #sprecher:ambrose #stimmung:stolz
- -> END

=== blick_wegDesertSummit_bergstrasse_kehren ===
{ambroseFehlt(): -> END}
The road winds upward like a knight in no hurry. #sprecher:ambrose #stimmung:laechelt
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 42): Am Blickpunkt weder Kakteen noch Kiefern: Felsstufe und Erde.
Sand below, earth already up here. We're changing seasons on foot. #sprecher:ambrose #stimmung:friedlich
* [I'm running out of breath. #gedanke]
    Breathe for me too. Then at least one of us gets something out of this good air. #sprecher:ambrose #stimmung:lacht
* [It's getting cooler. #gedanke]
    Good. A cool head calculates further, they say. I never tried it. #sprecher:ambrose #stimmung:lacht
* [What is the gate by the road for? #gedanke]
    For cows, and it's wide open. Either they are very polite, or they left long ago. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_hochebene_felsentuerme_pferde ===
{ambroseFehlt(): -> END}
At last, horses! I thought you'd done away with them all. #sprecher:ambrose #stimmung:froh #schwenk:64,18
And over there, towers of red rock, and nobody has ever moved them. The biggest board I've ever seen. #sprecher:ambrose #stimmung:ueberrascht #schwenk:88,19
* [The rooks are badly placed, though. #gedanke]
    Each one stands in the other's way. But they've stood for ages and don't complain. #sprecher:ambrose #stimmung:lacht
* [Can you ride? #gedanke]
    Passably. The horse and I rarely agreed on which of us was leading. #sprecher:ambrose #stimmung:lacht
* [Do you think falcons live here? #gedanke]
    Certainly. From up there they see the whole board at once. I envy them that more than their wings. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_hochebene_schule_schulbus ===
{ambroseFehlt(): -> END}
A school in the middle of nowhere, and at this sign a yellow wagon stops that brings the children from everywhere. #sprecher:ambrose #stimmung:ueberrascht
In my day you walked an hour or stayed ignorant. Most walked. #sprecher:ambrose #stimmung:laechelt
* [I'd rather take the bus too. #gedanke]
    Of course. But whoever walks can turn a position over in their head along the way. #sprecher:ambrose #stimmung:laechelt
* [Were you good at school? #gedanke]
    At arithmetic, yes; at sitting still, no. My teacher said I hopped about like a knight on a chessboard, and it wasn't praise. #sprecher:ambrose #stimmung:lacht
* [There's a flagpole in front of the school. #gedanke]
    All alone and undefended. On the board I would have put a pawn beside it long ago. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_summitCity_aussen_seilbahn ===
{ambroseFehlt(): -> END}
A town on a meadow beneath a rock face. The air is so thin I almost feel stout. #sprecher:ambrose #stimmung:lacht
And there a room hangs from a wire and rides up the mountain. I see it and don't believe it. #sprecher:ambrose #stimmung:ueberrascht
* [That's a cable car. #gedanke]
    A car on a cable. You always name things exactly the way they frighten me. #sprecher:ambrose #stimmung:lacht
* [The fountain has a dragon. #gedanke]
    A dragon that spits water. Good. Fire would only have caused trouble at a market. #sprecher:ambrose #stimmung:laechelt
* [It's beautiful up here. #gedanke]
    Yes. You can see far. From up here even my old worries look small. #sprecher:ambrose #stimmung:friedlich
- -> END

=== blick_summitCity_bergladen_seile ===
{ambroseFehlt(): -> END}
Ropes, hooks, helmets. The people here gear up for a mountain the way we gear up for a tournament. #sprecher:ambrose #stimmung:laechelt
Except the mountain never resigns. An unpleasant opponent. #sprecher:ambrose #stimmung:nachdenklich
* [The mountain doesn't make mistakes either. #gedanke]
    Then it's a poor teacher. From the flawless you only learn to marvel. #sprecher:ambrose #stimmung:nachdenklich
* [Do we need a rope? #gedanke]
    You might. For a long time now I've only fallen through walls. #sprecher:ambrose #stimmung:lacht
* [The map is huge. #gedanke]
    And we're the little dot on it that moves. That's what I always liked about maps. #sprecher:ambrose #stimmung:friedlich
- -> END

=== blick_summitCity_huette_kamin ===
{ambroseFehlt(): -> END}
A fireplace, two armchairs, a wooden board that looks used. Someone lives here who has understood. #sprecher:ambrose #stimmung:friedlich
* [You like it here. #gedanke]
    I respect anyone who prefers an endgame to applause. I never managed it myself. #sprecher:ambrose #stimmung:laechelt
* [It's so peaceful here. #gedanke]
    Peaceful like a position with few pieces. Every step counts double there. #sprecher:ambrose #stimmung:nachdenklich
* [Can you smell the tea? #gedanke]
    Smoke and tea. If patience has a smell, it's this one. #sprecher:ambrose #stimmung:friedlich
- -> END

=== blick_summitCity_bergstation_wolken ===
{ambroseFehlt(): -> END}
We're standing above the clouds. {held}, I'm a man from the delta. I was never higher than a church steeple. #sprecher:ambrose #stimmung:ueberrascht
From above they look like cotton before the harvest. #sprecher:ambrose #stimmung:friedlich
* [Are you scared? #gedanke]
    My knees are shaking, the ones I don't have. But I wouldn't go back down for anything in the world. #sprecher:ambrose #stimmung:lacht
* [You've never seen this far. #gedanke]
    Never. I had to wait a hundred and sixty years and find a child to carry me up here. #sprecher:ambrose #stimmung:friedlich
* [Hold on to the railing. #gedanke]
    I'll try, out of politeness. My hand goes right through, but the gesture counts. #sprecher:ambrose #stimmung:laechelt
- -> END

// ------------------------------------------------------------ Akt 4: Geysire, Prärie, Crossroads, Jahrmarkt

=== blick_wegSummitCrossroads_geysirbecken_geysir ===
{ambroseFehlt(): -> END}
The earth is boiling. It's boiling, and you lay a wooden boardwalk over it and go for a stroll! #sprecher:ambrose #stimmung:ueberrascht
Back home they'd have sent for a priest. #sprecher:ambrose #stimmung:lacht
* [That's a geyser. #gedanke]
    A fountain with a will of its own. It leaps whenever it pleases. A romantic, no doubt. #sprecher:ambrose #stimmung:froh
* [It smells like rotten eggs. #gedanke]
    Sulfur. That's how people used to imagine hell, and now there's a signpost in front of it. #sprecher:ambrose #stimmung:lacht
* [Stay on the boardwalk. #gedanke]
    I float a hand's breadth above it anyway. But thank you for thinking of me. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_wegSummitCrossroads_praerie_weizen ===
{ambroseFehlt(): -> END}
Wheat to the edge of the world. When the wind gets into it, it looks like the river in flood. #sprecher:ambrose #stimmung:friedlich
I know this country only from letters. It's bigger than the letters said. #sprecher:ambrose #stimmung:nachdenklich
* [Who wrote to you? #gedanke]
    An engineer who got around a lot. He wrote little, but he never exaggerated. #sprecher:ambrose #stimmung:friedlich
* [There are tornadoes here. #gedanke]
    Storms I know, from the sea. That they spin in circles here I consider showing off. #sprecher:ambrose #stimmung:lacht
* [A yellow sea. #gedanke]
    Truly. And that humming thing back there is its steamer. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_crossroads_aussen_kreuzung ===
{ambroseFehlt(): -> END}
All the roads of the country cross here, and everyone stays only as long as their wagon drinks. #sprecher:ambrose #stimmung:nachdenklich
In my day this was called a post station. You changed horses and news. #sprecher:ambrose #stimmung:laechelt
* [Today you just get gas. #gedanke]
    And everyone already has the news in their pocket mirror. A shame about the talk at the trough. #sprecher:ambrose #stimmung:nachdenklich
* [The trucks are huge. #gedanke]
    Whole houses on wheels. And the drivers back them into place, which I consider the real art. #sprecher:ambrose #stimmung:lacht
* [So many people, and all strangers to each other. #gedanke]
    At a crossroads everyone's a stranger. That makes everyone equally polite. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_crossroads_raststaette_tresen ===
{ambroseFehlt(): -> END}
A counter, stools, endless coffee. This century hasn't abolished the coffeehouse, only renamed it. #sprecher:ambrose #stimmung:froh
* [They have postcards too. #gedanke]
    Pictures of the place you're at, for people who aren't there. I'd have written dozens. #sprecher:ambrose #stimmung:laechelt
* [Do you like rest stops? #gedanke]
    I like any place where travelers sit. They tell stories better than people who are at home. #sprecher:ambrose #stimmung:friedlich
* [The owner knows everyone here. #gedanke]
    A good landlady knows who was last here and when. That's a way of keeping score, too. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_jahrmarkt_festplatz_riesenrad ===
{ambroseFehlt(): -> END}
A fair! Lights, music, sticky children. We had that too, only it smelled more of horse. #sprecher:ambrose #stimmung:froh
But that wheel there, as tall as a church steeple, with people on it? That's new, and it's glorious. #sprecher:ambrose #stimmung:ueberrascht
* [Shall we ride the Ferris wheel? #gedanke]
    Absolutely. I pay nothing and take up no seat. I'm the ideal passenger. #sprecher:ambrose #stimmung:lacht
* [Cotton candy is spun sugar. #gedanke]
    A cloud on a stick. Whoever invented it was a poet or a dentist. #sprecher:ambrose #stimmung:lacht
* [The band plays with a fiddle. #gedanke]
    A fiddle sounds like Saturday night in every century. That reassures me greatly. #sprecher:ambrose #stimmung:friedlich
- -> END

// ------------------------------------------------------------ Akt 4: Fernwanderweg, Pinewood Camp

=== blick_wegCrossroadsPinewood_huetten_huette ===
{ambroseFehlt(): -> END}
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 28): die Hütte am Blickpunkt hat keinen Kamin, kein Bach im Ausschnitt.
Firs, ferns, a cabin with firewood against the wall. That's how the land looked before we all got so industrious. #sprecher:ambrose #stimmung:friedlich
* [You could get lost here. #gedanke]
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 28): kein Bach im Ausschnitt.
    Stick to the trail. A trail always knows where it wants to go. It has that over us. #sprecher:ambrose #stimmung:laechelt
* [I think better in the woods. #gedanke]
    So do I. A tree doesn't interrupt your variation. #sprecher:ambrose #stimmung:lacht
* [Who lives in a cabin like that? #gedanke]
    Someone for whom a stove and a window are enough. I've envied such people since I've had time to think. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_wegCrossroadsPinewood_riesenbaeume_lebendschach ===
{ambroseFehlt(): -> END}
These trees were standing when I was born. And when my grandfather was born. And his. #sprecher:ambrose #stimmung:friedlich
Next to them I'm a young man. Nobody has shown me that in a long time. #sprecher:ambrose #stimmung:laechelt
* [Then you're not that old after all. #gedanke]
    A youth of barely two hundred years. I thank the tree and you. #sprecher:ambrose #stimmung:lacht
* [The kids over there are playing chess as the pieces. #gedanke]
    Living pieces! I hope the pawn doesn't cry when it's captured. Mine never did. #sprecher:ambrose #stimmung:froh
* [I feel tiny. #gedanke]
    A pawn feels tiny too. And then it walks all the way to the other end of the board. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_pinewoodCamp_aussen_lagerfeuer ===
{ambroseFehlt(): -> END}
A camp full of children by a lake. It sounds like a flock of starlings, only with more opinions. #sprecher:ambrose #stimmung:laechelt
And in the evening a fire. The best games were told around the fire, long before anyone wrote them down. #sprecher:ambrose #stimmung:friedlich
* [Were you ever at a camp like this? #gedanke]
    No. In my day that was simply called sleeping outside, and you only did it when the coach broke down. #sprecher:ambrose #stimmung:lacht
* [Will you tell one tonight? #gedanke]
    If you like. I have one about a river pilot who beat his captain on a barrel. #sprecher:ambrose #stimmung:froh
* [They're all so loud. #gedanke]
    Let them be. Noise is what's left over when children are happy. #sprecher:ambrose #stimmung:friedlich
- -> END

// ------------------------------------------------------------ Akt 4: Canyonrand, Staubstraße, Ghost Town

=== blick_wegPinewoodGhost_canyonrand_kletterer ===
{ambroseFehlt(): -> END}
There is a rope hanging on the rock face. People climb up there. Voluntarily, on a thread! #sprecher:ambrose #stimmung:ueberrascht #schwenk:79,18
And I thought I was daring at the board. #sprecher:ambrose #stimmung:lacht
* [That's called climbing. #gedanke]
    That's called recklessness with equipment. But I admit I like to watch. #sprecher:ambrose #stimmung:lacht
* [They secure themselves with ropes. #gedanke]
    A sacrifice with insurance, then. Sensible. That never occurred to me. #sprecher:ambrose #stimmung:laechelt
* [Don't look over the edge. #gedanke]
    Too late. It's very deep and very red, and now I'm staying behind you. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_wegPinewoodGhost_staubstrasse_telegraf ===
{ambroseFehlt(): -> END}
Telegraph poles. Well, well, a piece of my world that's still standing. #sprecher:ambrose #stimmung:laechelt
Over wires like these, news ran faster than any horse. We thought it was magic. #sprecher:ambrose #stimmung:nachdenklich
* [Today that works without wires. #gedanke]
    I know, I know. The telegraph without a wire. Leave an old man his poles. #sprecher:ambrose #stimmung:lacht
* [How did people travel back then? #gedanke]
    In a covered wagon, west, week after week. Every wheel was a prayer. #sprecher:ambrose #stimmung:nachdenklich
* [You're quieter than usual. #gedanke]
    This road seems familiar to me, {held}. Leave me alone with it for a moment. #sprecher:ambrose #stimmung:still
- -> END

=== blick_wegPinewoodGhost_tankstelle_greifarm ===
{ambroseFehlt(): -> END}
An iron arm at a chessboard, in the middle of the dust. It's waiting for an opponent, by the look of it. #sprecher:ambrose #stimmung:nachdenklich
I know about waiting. Only it has nobody who listens to it. #sprecher:ambrose #stimmung:still
* [Do you feel sorry for it? #gedanke]
    A little. Don't tell anyone. Pity for a machine, where will that lead? #sprecher:ambrose #stimmung:laechelt
* [It has no eyes. #gedanke]
    And yet it never misses, I'd wager. I'd like to see it drop a piece just once. #sprecher:ambrose #stimmung:nachdenklich
* [Who forgot it here? #gedanke]
    Someone who found something newer. That's how it goes for machines. For us ghosts too, by the way. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_ghostTown_aussen_fassaden ===
{ambroseFehlt(): -> END}
The facades are taller than the houses behind them. It was like that back then too: first you built the pride, then the roof. #sprecher:ambrose #stimmung:laechelt
Back then mules stood all the way to the end of the street. Today only {pruittGetroffen:Mr. Pruitt's|an} old horse stands here. #sprecher:ambrose #stimmung:still
* [Do you want to be alone? #gedanke]
    No. I've been alone here before. Stay beside me. #sprecher:ambrose #stimmung:friedlich
* [It's just an empty town. #gedanke]
    For you. For me there's still a hat hanging on every post. #sprecher:ambrose #stimmung:nachdenklich
* [We'll go whenever you want. #gedanke]
    Not yet. I owe it to this place to look at it once in peace. #sprecher:ambrose #stimmung:friedlich
- -> END

=== blick_ghostTown_laden_kasse ===
{ambroseFehlt(): -> END}
The register is still here, the scale too. Only the storekeeper is missing, and he was rarely missing. #sprecher:ambrose #stimmung:nachdenklich
He sold me candles and looked at my board as if it were a dog that bites. #sprecher:ambrose #stimmung:laechelt
* [Did he play chess? #gedanke]
    Checkers, he said, and that was hard enough. An honest man. #sprecher:ambrose #stimmung:lacht
* [The shelves are empty. #gedanke]
    They were never full back then either. Whatever came up the hill was sold the same day. #sprecher:ambrose #stimmung:nachdenklich
* [Are you all right here? #gedanke]
    Better than I thought. It's just a store. I didn't know that before. #sprecher:ambrose #stimmung:friedlich
- -> END

=== blick_ghostTown_saloon_klavier ===
{ambroseFehlt(): -> END}
A saloon. The piano is out of tune; I can hear it without anyone playing. #sprecher:ambrose #stimmung:laechelt
At that table they played for gold dust. Cards, not chess. I held back a great deal. #sprecher:ambrose #stimmung:nachdenklich
* [You, holding back? #gedanke]
    I watched and played along in my head. At cards I only win when I don't take part. #sprecher:ambrose #stimmung:lacht
* [Could you tune the piano? #gedanke]
    With hands, in an hour. My father would have managed it in half that, grumbling all the while. #sprecher:ambrose #stimmung:laechelt
* [It's cool in here. #gedanke]
    The only cool room in town. That's why it was always full, people said. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_goldmine_stollen_hacke ===
{ambroseFehlt(): -> END}
Down here men sought their fortune with a pick, one blow after another. #sprecher:ambrose #stimmung:nachdenklich
Most found stone. And dug on the next morning anyway. I respect that. #sprecher:ambrose #stimmung:friedlich
* [Like learning chess. #gedanke]
    Just so. Lots of stone, now and then a gleam. You come back for the gleam. #sprecher:ambrose #stimmung:laechelt
* [Did you ever look for gold? #gedanke]
    Only on the board. It didn't lie any thicker there, but you stayed cleaner. #sprecher:ambrose #stimmung:lacht
* [I don't like mine shafts. #gedanke]
    Nor do I, anymore. Stay close to the lamps, then we'll both see something. #sprecher:ambrose #stimmung:friedlich
- -> END

// ------------------------------------------------------------ Akt 4: Große Seen, Capital Arena, Bayou

=== blick_wegGhostCapital_seeufer_strand ===
{ambroseFehlt(): -> END}
A lake so big it thinks it's a sea. And umbrellas in the sand, where one lies down and does nothing. #sprecher:ambrose #stimmung:friedlich
Doing nothing as a pleasure. I should have learned that sooner. #sprecher:ambrose #stimmung:laechelt
* [Then learn it now. #gedanke]
    I'm practicing. You see? I'm standing here wanting nothing at all. It's going quite well. #sprecher:ambrose #stimmung:friedlich
* [The umbrellas are against the sun. #gedanke]
    In my day only ladies carried parasols. Now you stick them in the sand. That's fine too. #sprecher:ambrose #stimmung:lacht
* [I wish you could swim. #gedanke]
    I was a good swimmer, {held}. Swim a lap for me. #sprecher:ambrose #stimmung:friedlich
- -> END

=== blick_wegGhostCapital_leuchtturm_turm ===
{ambroseFehlt(): -> END}
A lighthouse. It has always done the same thing: it stands there and shows the ships where it gets dangerous. #sprecher:ambrose #stimmung:friedlich
A better teacher than I. It talks less. #sprecher:ambrose #stimmung:lacht
* [You talk just the right amount. #gedanke]
    That's the kindest thing anyone has said to me since 1866. And it isn't true. #sprecher:ambrose #stimmung:lacht
* [You're one too. #gedanke]
    Then remember: a lighthouse never sails along. The ship steers into harbor on its own. #sprecher:ambrose #stimmung:still
* [The light just goes round and round. #gedanke]
    And each time it finds something new in the dark. Patience with a lamp; I like that. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_capitalArena_innenstadt_kaffeebecher ===
{ambroseFehlt(): -> END}
A real city! Houses shoulder to shoulder, shops, a city hall. Like New Orleans, only taller and freshly washed. #sprecher:ambrose #stimmung:froh
And the coffee comes from a house that itself looks like a cup. They clearly want no misunderstandings here. #sprecher:ambrose #stimmung:lacht
* [You'll never find your way around here. #gedanke]
    Yes, you will. In every city the widest street leads to the most important house. It was always so. #sprecher:ambrose #stimmung:stolz
* [There are stairs going underground. #gedanke]
    To a railroad in the cellar, I presume. You bury your trains. I won't ask why. #sprecher:ambrose #stimmung:ueberrascht
* [Are you excited? #gedanke]
    The way I was before my first tournament. Don't tell anyone. Nobody can ask you anyway. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_capitalArena_ubahnhof_zug ===
{ambroseFehlt(): -> END}
A station under the earth, and the train is painted like a circus wagon. #sprecher:ambrose #stimmung:ueberrascht
And between the pillars there are chessboards on folding tables. That's the most beautiful thing I've seen in this city. #sprecher:ambrose #stimmung:froh
* [Almost like a coffeehouse. #gedanke]
    Better. In the coffeehouse you played to be seen. Here you play though nobody sees. #sprecher:ambrose #stimmung:friedlich
* [They play insanely fast here. #gedanke]
    A move in a single breath. In that time my opponents would have polished their spectacles. #sprecher:ambrose #stimmung:lacht
* [Everything echoes down here. #gedanke]
    Then every move sounds like a drumbeat. It should always be so. #sprecher:ambrose #stimmung:froh
- -> END

=== blick_capitalArena_aussen_kuppeln ===
{ambroseFehlt(): -> END}
Domes, flags, a staircase for kings. And all this for a board game. #sprecher:ambrose #stimmung:stolz
I always said so. Nobody believed me for a hundred and sixty years. #sprecher:ambrose #stimmung:lacht
* [Now everyone believes it. #gedanke]
    Then go in and show them they're right. #sprecher:ambrose #stimmung:froh
* [I'm sick with nerves. #gedanke]
    Good. That means it matters to you. Breathe, count to four, and then ask the one question. #sprecher:ambrose #stimmung:laechelt
* [Would you have liked to play here? #gedanke]
    Every day of my life. But you know what? Watching is nicer than I thought. #sprecher:ambrose #stimmung:friedlich
- -> END

=== blick_capitalArena_halle_fanshop ===
{ambroseFehlt(): -> END}
Nine boards, a stage, and everyone whispering. That's how a hall sounds that knows what's at stake. #sprecher:ambrose #stimmung:nachdenklich
Over there they're selling souvenirs of a tournament that isn't even over. You are a confident century. #sprecher:ambrose #stimmung:laechelt
* [Should I buy you something? #gedanke]
    A scarf, please. Wear it when you play. By my standards I was never vain enough. #sprecher:ambrose #stimmung:lacht
* [Everyone's looking over here. #gedanke]
    Let them look. You see only sixty-four squares. The rest is wallpaper. #sprecher:ambrose #stimmung:stolz
* [Will you stay close? #gedanke]
    I'll stand at the back by the wall. You don't need to hear me to know I'm there. #sprecher:ambrose #stimmung:friedlich
- -> END

=== blick_bayou_steg_zypressen ===
{ambroseFehlt(): -> END}
Cypresses with beards of moss, water lilies, and somewhere something croaks, offended. The bayou. #sprecher:ambrose #stimmung:friedlich
As a boy I was forbidden to come here. So I came every week. #sprecher:ambrose #stimmung:lacht
* [Are there alligators here? #gedanke]
    Certainly. They lie there like logs and wait. Nobody plays more patiently than they do. #sprecher:ambrose #stimmung:laechelt
* [What did you do here? #gedanke]
    Caught frogs and drew positions in the mud. The mud always held the draw. #sprecher:ambrose #stimmung:lacht
* [The water is completely black. #gedanke]
    Black as coffee with chicory. You can't see into it, and that's exactly why you look. #sprecher:ambrose #stimmung:nachdenklich
- -> END

// ============================================================ Teil 2: Dinge von heute
//
// Jedes Ding ist ein Blickpunkt an der Stelle, an der es auf der Karte steht; der Kommentar fällt
// einmal im ganzen Spiel, auch wenn es das Ding auf mehreren Karten gibt.

=== blick_desertSprings_aussen_auto ===
{ambroseFehlt(): -> END}
A carriage someone has stolen the horses from. And it drives anyway, I've seen it. #sprecher:ambrose #stimmung:ueberrascht
The coachman sits up front on the left behind glass. At least he doesn't freeze. #sprecher:ambrose #stimmung:nachdenklich
* [The horses are in the engine. #gedanke]
    How many? A hundred? Dear me, and not one of them neighs. #sprecher:ambrose #stimmung:lacht
* [You need a license to drive. #gedanke]
    A permit to drive a coach. Sensible. I knew coachmen who should have had theirs taken away. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_mapleFalls_aussen_lastwagen ===
{ambroseFehlt(): -> END}
So this is where the wagon stood that brought your things here. Four wheels and not a single horse, you say? In my day a rich man had four wheels too, and two of them squeaked. #sprecher:ambrose #stimmung:ueberrascht
* [All our things were in it. #gedanke]
    A whole life on four wheels. And nothing broke? Then I respect the driver. #sprecher:ambrose #stimmung:laechelt
* [That was a small one. #gedanke]
    A small one! Dear me. Then I'd rather not meet the big one. #sprecher:ambrose #stimmung:lacht
- -> END


=== blick_riverton_bahnhofshalle_getraenkeautomat ===
{ambroseFehlt(): -> END}
A cabinet that sells lemonade, with no shopkeeper at all. Whom does one say good day to here? #sprecher:ambrose #stimmung:ueberrascht
* [Nobody. You put money in. #gedanke]
    And it gives the right change? Then it's more honest than many an innkeeper I knew. #sprecher:ambrose #stimmung:lacht
* [Which would you take? #gedanke]
    The one with the green label, purely out of curiosity. Drink it for me and tell me what it tastes like. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_siliconBay_akademie_kaffeeautomat ===
{ambroseFehlt(): -> END}
Coffee at the push of a button, in a paper cup. I'm a polite man, so I'll only say: it's hot. #sprecher:ambrose #stimmung:streng
* [It doesn't taste good. #gedanke]
    I thought as much. Good coffee needs someone who brews it with care. #sprecher:ambrose #stimmung:laechelt
* [But it's fast. #gedanke]
    Fast. As if waiting for the coffee weren't half the pleasure. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_wegDesertSummit_diner_neonschild ===
{ambroseFehlt(): -> END}
Writing made of light, bent as if by a glassblower. Back then a painted board hung at the door, and in the evening you couldn't see it anymore. #sprecher:ambrose #stimmung:ueberrascht
Now you can find the tavern even at midnight. Whether that's progress, the innkeepers may decide. #sprecher:ambrose #stimmung:lacht
* [That's called neon. #gedanke]
    Neon. It sounds like a star, and it looks like one too. #sprecher:ambrose #stimmung:laechelt
* [At night you can see it for miles. #gedanke]
    A lighthouse for the hungry. That's the first invention I understand right away. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_riverton_aussen_handyladen ===
{ambroseFehlt(): -> END}
A whole shop full of pocket mirrors with voices. That's how we used to stand at the jeweler's. #sprecher:ambrose #stimmung:ueberrascht
* [Everyone has one. #gedanke]
    Everyone carries half the world in their pocket and checks the weather in it. I had a window for that. #sprecher:ambrose #stimmung:lacht
* [You can play chess on it too. #gedanke]
    I know. With someone at the other end of the country, without a letter and without waiting. I'd have liked that. Very much. #sprecher:ambrose #stimmung:still
- -> END

=== blick_siliconBay_akademie_bildschirmtisch ===
{ambroseFehlt(): -> END}
You tap, and the piece glides. No weight, no felt, no hesitation in the hand. #sprecher:ambrose #stimmung:nachdenklich
A piece without weight can't be held for one more moment before you let go. I would miss that. #sprecher:ambrose #stimmung:nachdenklich
* [But a piece never falls over. #gedanke]
    Exactly. Once a king rolled off my table, and the whole hall laughed. It was a good evening. #sprecher:ambrose #stimmung:laechelt
* [I miss the wood too. #gedanke]
    Then that makes two of us. Wood remembers the hands that have touched it. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_mapleFalls_wohnzimmer_fernseher ===
{ambroseFehlt(): -> END}
A black mirror on a little cabinet. Pictures that move live in it, you say? #sprecher:ambrose #stimmung:ueberrascht
I believe you. I live in a chessboard; I have no right to doubt. #sprecher:ambrose #stimmung:lacht
* [In the evening there are movies on it. #gedanke]
    Theater in the living room, without a carriage and without a cloakroom. Your age is comfortable, you have to give it that. #sprecher:ambrose #stimmung:laechelt
* [It's not even plugged in yet. #gedanke]
    Then we're both waiting for something to happen. I'm good at that. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_mapleFalls_wohnzimmer_kuehlschrank ===
{ambroseFehlt(): -> END}
A cabinet with its own winter. Back home the ice came packed in straw by ship from the north and cost a fortune. #sprecher:ambrose #stimmung:ueberrascht
* [And the light turns on by itself. #gedanke]
    And how do you know it goes off again when the door is shut? You see. You simply believe it. #sprecher:ambrose #stimmung:lacht
* [There's only juice in there. #gedanke]
    Cold juice whenever you like. In New Orleans a banker would have given his hat for that. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_mapleFalls_diner_jukebox ===
{ambroseFehlt(): -> END}
A musician in a box. You put in a coin, and it plays, without a break and without thirst. #sprecher:ambrose #stimmung:ueberrascht
My father would have unscrewed it to see where the piano was hidden. #sprecher:ambrose #stimmung:lacht
* [There's no piano in there. #gedanke]
    No piano, no musician? Then it's magic, and I'll ask no further. #sprecher:ambrose #stimmung:ueberrascht
* [Which song would you pick? #gedanke]
    A waltz. But I fear the box doesn't have one anymore. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_siliconBay_hafen_faehre ===
{ambroseFehlt(): -> END}
That ferry there: no paddle wheel, no boiler, no stoker covered in soot. It just hums and goes. #sprecher:ambrose #stimmung:nachdenklich #schwenk:41,34
A steamer panted like an animal. You knew it was making an effort. This one is more polite, but I trust it less. #sprecher:ambrose #stimmung:laechelt
* [But it's on time. #gedanke]
    On time. A steamer came when the river allowed it. You learned patience or card games. #sprecher:ambrose #stimmung:lacht
* [Do you like it anyway? #gedanke]
    It floats, and it has a railing. Yes. I ask no more of a ship. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_bayou_steg_luftboot ===
{ambroseFehlt(): -> END}
A boat with a windmill at the stern. It doesn't go through the water, it goes over it. #sprecher:ambrose #stimmung:ueberrascht
The alligators must be very offended. #sprecher:ambrose #stimmung:lacht
* [It's terribly loud. #gedanke]
    Then at least you hear it coming. A polite monster. #sprecher:ambrose #stimmung:lacht
* [Do you want to ride along? #gedanke]
    Absolutely. I'll hold on to my hat, and you hold on to the board. #sprecher:ambrose #stimmung:froh
- -> END

=== blick_siliconBay_lobby_aufzug ===
{ambroseFehlt(): -> END}
A room that climbs the stairs so you don't have to. And it plays music too, in case you're afraid. #sprecher:ambrose #stimmung:ueberrascht
* [Are you afraid? #gedanke]
    I'm a ghost in a moving cupboard. The question is who's afraid of whom. #sprecher:ambrose #stimmung:lacht
* [Forty floors in ten seconds. #gedanke]
    Nobody rose that fast in my day, not even in rank. And there was no music either. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_riverton_bahnhofshalle_abfahrtsmonitor ===
{ambroseFehlt(): -> END}
A board that rewrites itself. Back home a man came with chalk and a ladder, and he was never more punctual than the trains. #sprecher:ambrose #stimmung:ueberrascht
“Five minutes later,” it says there. So they kept that word too. #sprecher:ambrose #stimmung:bitter
* [It's just a word. #gedanke]
    For most people. I once waited a very long time on that word. #sprecher:ambrose #stimmung:still
* [Five minutes isn't bad. #gedanke]
    No. Five minutes isn't. Just make sure it stays at five minutes. #sprecher:ambrose #stimmung:nachdenklich
- -> END


=== blick_wegPinewoodGhost_staubstrasse_solarpaneel ===
{ambroseFehlt(): -> END}
A table lying in the sun and getting full from it. It catches light the way a barrel catches rain. #sprecher:ambrose #stimmung:ueberrascht
No boiler, no smoke, no noise. You can't tell anything by looking at it, and in the end it wins anyway. That's how the patient play. #sprecher:ambrose #stimmung:nachdenklich
* [That makes electricity from sunlight. #gedanke]
    And the sun sends no bill? Then it's the best business I've ever heard of. #sprecher:ambrose #stimmung:lacht
* [It always shines here. #gedanke]
    Indeed. This land has more sun than people. At last someone knows what to do with it. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_wegSummitCrossroads_praerie_strommast ===
{ambroseFehlt(): -> END}
Wires from horizon to horizon. But they carry no messages, you say, but power? #sprecher:ambrose #stimmung:ueberrascht
Power by post. And nobody has to pick it up. I'll sit down for a moment. #sprecher:ambrose #stimmung:lacht
* [Go ahead and sit. #gedanke]
    Thank you. I float a little above the grass, but it's the thought that counts. #sprecher:ambrose #stimmung:laechelt
* [Nothing works without electricity today. #gedanke]
    In my day nothing worked without candles. One gets used to any light, it seems. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_crossroads_aussen_zapfsaeule ===
{ambroseFehlt(): -> END}
A watering trough for wagons. They drink something that stinks and then run a hundred miles. #sprecher:ambrose #stimmung:nachdenklich
A horse wanted oats, water and a kind word. This one only wants money. Simpler, I admit. #sprecher:ambrose #stimmung:lacht
* [Cars don't get a kind word. #gedanke]
    That explains why they hum so grumpily. #sprecher:ambrose #stimmung:lacht
* [Some already run on electricity. #gedanke]
    On what comes through the wires? Then they drink lightning. I'll take the horse. #sprecher:ambrose #stimmung:ueberrascht
- -> END

=== blick_wegIronwoodSilicon_glasbruecke_laptop ===
{ambroseFehlt(): -> END}
A book that glows and turns its own pages. And the writing never blots. #sprecher:ambrose #stimmung:ueberrascht
My father's clerk would have given away his pen for that. He had very bad handwriting. #sprecher:ambrose #stimmung:lacht
* [You can write letters with it in seconds. #gedanke]
    In seconds. And how long does it take until you think of something worth writing? You see. #sprecher:ambrose #stimmung:lacht
* [You can delete everything again. #gedanke]
    A move you're allowed to take back. At the board that would be dishonorable. In a letter I'd often have welcomed it. #sprecher:ambrose #stimmung:nachdenklich
- -> END


=== blick_crossroads_raststaette_spielautomat ===
{ambroseFehlt(): -> END}
A game of chance with nobody across from you. You lose, and nobody tips their hat. #sprecher:ambrose #stimmung:streng
Chess, then. At least you lose to someone. #sprecher:ambrose #stimmung:laechelt
* [Some people play it for hours. #gedanke]
    Against a box that never tires and never congratulates. Poor souls. #sprecher:ambrose #stimmung:nachdenklich
* [Try it once? #gedanke]
    Keep your coins. If you want to lose, play against me. That costs nothing. #sprecher:ambrose #stimmung:stolz
- -> END


=== blick_wegIronwoodSilicon_glasbruecke_funkmast ===
{ambroseFehlt(): -> END}
A steeple without a church. And it doesn't ring, it whispers, with all the pocket mirrors at once. #sprecher:ambrose #stimmung:nachdenklich
The telegraph without a wire. I don't understand it, but I tip my hat. #sprecher:ambrose #stimmung:laechelt
* [The internet runs through it. #gedanke]
    All the letters in the world through the air at once. I hope they don't collide. #sprecher:ambrose #stimmung:lacht
* [You can't hear it whisper, can you? #gedanke]
    No. And I'm glad of it. I already hear enough that isn't meant for me. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_steinbruch_grube_bagger ===
{ambroseFehlt(): -> END}
An iron arm with a hand as big as a rowboat. In an hour it lifted what took us thirty men and a week. #sprecher:ambrose #stimmung:ueberrascht
I hope the thirty men had time for something nicer after that. #sprecher:ambrose #stimmung:nachdenklich
* [Someone sat inside and steered. #gedanke]
    One man who replaced thirty, and he sat while doing it. I don't know whether I envy him or pity him. #sprecher:ambrose #stimmung:nachdenklich
* [It looks like an animal. #gedanke]
    Like an iron heron searching the mud for something. Only less graceful. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_siliconBay_hafen_hafenkran ===
{ambroseFehlt(): -> END}
Back home men carried the sacks over a plank, one behind the other, and sang as they went. #sprecher:ambrose #stimmung:nachdenklich
The crane doesn't sing. But then nothing falls into the water, either. #sprecher:ambrose #stimmung:laechelt
* [What did they sing? #gedanke]
    Songs with many verses and little decency. As a boy I secretly sang along. #sprecher:ambrose #stimmung:lacht
* [The crane is faster. #gedanke]
    Certainly. But a harbor without singing is just a warehouse by the water. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_wegGhostCapital_seeufer_eiswagen ===
{ambroseFehlt(): -> END}
Frozen cream, on every corner, for a few coins. In my town ice cream was a feast announced long in advance. #sprecher:ambrose #stimmung:ueberrascht
* [Which flavor would you take? #gedanke]
    Vanilla. At the board I'm a romantic, but at dessert a cautious man. #sprecher:ambrose #stimmung:lacht
* [I'll eat one for you. #gedanke]
    That's true friendship. Eat slowly and describe it to me. #sprecher:ambrose #stimmung:friedlich
- -> END

=== blick_cedarCreek_waschsalon_radio ===
{ambroseFehlt(): -> END}
A voice from a box, and the man it belongs to sits in another city. He doesn't even know I'm listening. #sprecher:ambrose #stimmung:ueberrascht
But then, nobody knows that about me. #sprecher:ambrose #stimmung:laechelt
* [I hear you. #gedanke]
    Yes. And that is enough for me, I find. #sprecher:ambrose #stimmung:laechelt
* [There's music on the radio too. #gedanke]
    An orchestra in a box. Where do they all sit? Don't tell me, I want to imagine it. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_mapleFalls_clubraum_schachuhr ===
{ambroseFehlt(): -> END}
A clock with two faces. You give each player their own time and then take it away again. #sprecher:ambrose #stimmung:ueberrascht
In my day a gentleman could sit over a move for two hours. We called it thinking. The opponent called it something else. #sprecher:ambrose #stimmung:lacht
* [How long did you think? #gedanke]
    Never long. I was too impatient to annoy anyone. Sadly also too impatient for some positions. #sprecher:ambrose #stimmung:nachdenklich
* [With a clock it's fairer. #gedanke]
    Fairer, certainly. And crueler. I like it and fear it, like every good opponent. #sprecher:ambrose #stimmung:laechelt
- -> END

// ============================================================ Teil 3: Weitere Stellen
//
// Mehrere Stellen je Karte (Wunsch des Autors, 24.11.2026): was es neben dem ersten Blickpunkt
// einer Karte noch zu bestaunen gibt.

=== blick_cedarCreek_aussen_briefkasten ===
{ambroseFehlt(): -> END}
A box for letters, one at every house. So the postman comes right to the door? #sprecher:ambrose #stimmung:ueberrascht
I had to walk to the post office for every letter. And then again, to see whether one had come. #sprecher:ambrose #stimmung:nachdenklich
* [These days it's almost all junk mail. #gedanke]
    Letters nobody ordered? Then the box is more patient than I am. #sprecher:ambrose #stimmung:lacht
* [Did you get many letters? #gedanke]
    Enough. I always waited longest for the important ones. #sprecher:ambrose #stimmung:still
* [Do you like writing? #gedanke]
    Very much. A letter is a move you may make in peace. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_mapleFalls_aussen_spielplatz ===
{ambroseFehlt(): -> END}
A frame just for children to climb on. And a slide, blue as a stream running around a bend. #sprecher:ambrose #stimmung:ueberrascht
We had trees and roofs for that, and afterward there was trouble. #sprecher:ambrose #stimmung:lacht
* [Did you fall off often? #gedanke]
    Twice. After the second time I decided to learn chess instead. #sprecher:ambrose #stimmung:lacht
* [There's trouble here too. #gedanke]
    Good. Some things shouldn't change. #sprecher:ambrose #stimmung:laechelt
* [I'm too old for the swing. #gedanke]
    Nobody is too old for a swing. I'm not, to this day. #sprecher:ambrose #stimmung:froh
- -> END

=== blick_mapleFalls_park_wasserfall ===
{ambroseFehlt(): -> END}
So there it is, the falls the town is named after. No giant, but it tries hard. #sprecher:ambrose #stimmung:laechelt
Falling water sounds the same in every century. That's comforting. #sprecher:ambrose #stimmung:nachdenklich
* [It roars all day long. #gedanke]
    And all night, when nobody's listening. That's what I call a sense of duty. #sprecher:ambrose #stimmung:lacht
* [What are you thinking about? #gedanke]
    A mill wheel by the river. As a boy I sat in front of it and played moves in my head. #sprecher:ambrose #stimmung:nachdenklich
* [I like the sound. #gedanke]
    So do I. You can think to it without it getting silent. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_kuerbishof_hof_traktor ===
{ambroseFehlt(): -> END}
An iron draft horse. It eats no oats and shies at nothing. #sprecher:ambrose #stimmung:ueberrascht
* [That's a tractor. #gedanke]
    Tractor. It sounds the way it looks: broad and determined. #sprecher:ambrose #stimmung:lacht
* [It pulls more than ten horses. #gedanke]
    Ten! And it doesn't want to be groomed in the evening? The farmer is to be envied. #sprecher:ambrose #stimmung:laechelt
* [Horses are prettier anyway. #gedanke]
    Certainly. But a horse has a mind of its own. This one at least doesn't argue. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_riverton_aussen_zebrastreifen ===
{ambroseFehlt(): -> END}
White stripes across the road, like a carpet for people on foot. Who thought of that? #sprecher:ambrose #stimmung:ueberrascht
* [That's a crosswalk. Some people call it a zebra crossing. #gedanke]
    After the striped animal? I see it. You have more humor than I thought. #sprecher:ambrose #stimmung:lacht
* [Whoever's on foot goes first. #gedanke]
    The man on foot before the wagon. No coachman back home would have believed that. #sprecher:ambrose #stimmung:laechelt
* [Not everyone stops. #gedanke]
    Then look twice. First see, then move, on the street as at the board. #sprecher:ambrose #stimmung:streng
- -> END

=== blick_riverton_bahnhofshalle_rollkoffer ===
{ambroseFehlt(): -> END}
A suitcase with wheels. Dear me. Why did nobody think of that in my day? #sprecher:ambrose #stimmung:ueberrascht
I hauled mine by a strap and paid three porters. #sprecher:ambrose #stimmung:nachdenklich
* [Some even have four wheels. #gedanke]
    Four! Then the suitcase travels better than many a traveler. #sprecher:ambrose #stimmung:lacht
* [What was in your suitcase? #gedanke]
    A chessboard, a razor and two shirts. In that order of importance. #sprecher:ambrose #stimmung:lacht
* [There are hardly any porters anymore. #gedanke]
    A pity about the porters. They always knew which train was late. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== blick_lockport_aussen_lastkahn ===
{ambroseFehlt(): -> END}
A barge, broad and flat as a frying pan. I know this sort of ship. #sprecher:ambrose #stimmung:laechelt
They never go fast and always arrive. It took me a long time to respect that. #sprecher:ambrose #stimmung:nachdenklich
* [You prefer fast ships. #gedanke]
    I preferred fast attacks. But the barge is still here, and some attacks are not. #sprecher:ambrose #stimmung:lacht
* [What do you think it's carrying? #gedanke]
    Coal, grain or gravel, I'd wager. A barge doesn't take anything shiny for a ride. #sprecher:ambrose #stimmung:laechelt
* [A boat like that is never in a hurry. #gedanke]
    No. And it isn't ashamed of it. I could learn from it. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_ironwood_aussen_schranke ===
{ambroseFehlt(): -> END}
A barrier that rises and falls by itself. No keeper pulls the rope. #sprecher:ambrose #stimmung:ueberrascht
* [Did someone use to stand there? #gedanke]
    A man with a cap and a very loud voice. He knew every carter by his first name. #sprecher:ambrose #stimmung:laechelt
* [The barrier is never wrong. #gedanke]
    They say that about many machines. I still look left and right myself. #sprecher:ambrose #stimmung:nachdenklich
* [You have to wait in front of it. #gedanke]
    Waiting, again. This century asks a lot of me. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_siliconBay_aussen_foodtruck ===
{ambroseFehlt(): -> END}
A cookshop on wheels. It comes to the hungry instead of waiting for them. #sprecher:ambrose #stimmung:laechelt
* [That's a food truck. #gedanke]
    Back home they pushed a cart of oysters through the alleys. The idea is the same; only the cart has grown. #sprecher:ambrose #stimmung:lacht
* [What would you eat? #gedanke]
    Anything that steams. I've saved up a hundred and sixty years of appetite. #sprecher:ambrose #stimmung:froh
* [You can smell it all the way down the street. #gedanke]
    A good sign. A bad kitchen keeps its window shut. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_portDelacroix_aussen_rohbau ===
{ambroseFehlt(): -> END}
A house that's only half there. You can still see what it's meant to be. #sprecher:ambrose #stimmung:nachdenklich
That's how I like the town best: getting back on its feet. #sprecher:ambrose #stimmung:laechelt
* [That'll take a long time. #gedanke]
    A house is like a long game. You build move by move, and at some point it stands. #sprecher:ambrose #stimmung:laechelt
* [Will it be like before? #gedanke]
    No. It will be the way people need it now. That's better than before. #sprecher:ambrose #stimmung:nachdenklich
* [I'd like to help. #gedanke]
    Then ask where there's a board to carry. Carrying boards you can do, I know that. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_desertSprings_aussen_motel ===
{ambroseFehlt(): -> END}
An inn where every guest parks their wagon outside their own room door. #sprecher:ambrose #stimmung:ueberrascht
Back home the horse went into the stable and the guest to the table. Here both sleep door to door. #sprecher:ambrose #stimmung:lacht
* [That's called a motel. #gedanke]
    A short word for a long house. It fits. #sprecher:ambrose #stimmung:laechelt
* [Nobody here knows anybody. #gedanke]
    On the road that's a mercy. People tell each other more when they'll never meet again. #sprecher:ambrose #stimmung:nachdenklich
* [Every door is a different color. #gedanke]
    Then remember yours. I once woke up in the wrong room, and the gentleman there was not pleased. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_jahrmarkt_festplatz_karussell ===
{ambroseFehlt(): -> END}
A carousel! I know that one. Back home a mule walked in a circle and pulled it until it was dizzy. #sprecher:ambrose #stimmung:froh
* [Today a motor turns it. #gedanke]
    Then the mule finally has the day off. I wish it that with all my heart. #sprecher:ambrose #stimmung:lacht
* [Did you ever ride one? #gedanke]
    On a wooden white horse, at seven. I felt like a knight. #sprecher:ambrose #stimmung:laechelt
* [The horses go up and down. #gedanke]
    But none of them ever gets anywhere. Pretty to look at, but at the board I'd have no use for it. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_pinewoodCamp_aussen_kanu ===
{ambroseFehlt(): -> END}
A canoe. At last a boat that hasn't changed: a hull, a paddle, a wet sleeve. #sprecher:ambrose #stimmung:froh
* [Can you paddle? #gedanke]
    Passably. I went in circles more often than straight ahead, but with great dignity. #sprecher:ambrose #stimmung:lacht
* [It tips over easily. #gedanke]
    Like a position with the king in the center. You sit still and hope. #sprecher:ambrose #stimmung:laechelt
* [Tomorrow I'll take it out. #gedanke]
    Do that. I'll stay on the shore and give advice. I've had practice at that. #sprecher:ambrose #stimmung:lacht
- -> END

=== blick_capitalArena_aussen_hochhaus ===
{ambroseFehlt(): -> END}
I count the windows of this house and never reach the end. Does a whole village live in it? #sprecher:ambrose #stimmung:ueberrascht
* [That's a high-rise. #gedanke]
    A village stood on end. Practical. But where's the village square? #sprecher:ambrose #stimmung:nachdenklich
* [The view from the top is great. #gedanke]
    I believe it. And a long way to the mailbox. #sprecher:ambrose #stimmung:lacht
* [There's not much room in the city. #gedanke]
    Then you build into the air. That costs nothing; it always has been so. #sprecher:ambrose #stimmung:laechelt
- -> END

=== blick_capitalArena_innenstadt_taxi ===
{ambroseFehlt(): -> END}
A yellow hackney carriage. I know those, only ours had a coachman in a top hat and a tired horse. #sprecher:ambrose #stimmung:laechelt
* [That's a taxi. #gedanke]
    You raise your hand, and it stops? Then at least that hasn't changed. #sprecher:ambrose #stimmung:froh
* [A meter inside counts the money. #gedanke]
    A clock that does the sums. Our coachman estimated the fare by the passenger's hat. #sprecher:ambrose #stimmung:lacht
* [We'd rather walk. #gedanke]
    A wise decision. On foot you miss nothing, and it costs only shoes. #sprecher:ambrose #stimmung:laechelt
- -> END
