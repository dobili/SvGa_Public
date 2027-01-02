// Ort: Heimatmuseum im alten Bahnhof von Ironwood (Akt 2). Figur: Mr. Teague. Gegenstände:
// Postsack (Quest ironwood.postsack, Runde ironwood.siegelStellung, Fund umschlag), Vitrine mit
// der Zeitung von 1858 (Quest ironwood.erinnerungBird, Runde ironwood.erinnerungBird), Fund
// „Funke aus Glas“.
// Szenen der Story-Bibel: 41 Der leere Umschlag (E4.3, Auflösung erst in Akt 3), 47 Erinnerung:
// Die Zeitung von 1858 (Zugerraten Bird gegen Morphy, mit Schwarz).
// Einstiege wie in orte.json: teague, postsack, vitrine, fund_glasfunke.
// Nach dem Abspann, Abenteuer 4 „Die übrigen Säcke“ (Abschnitt am Ende der Datei).
// Variablen: siegelStellungBestanden und erinnerungBirdBestanden setzt die Hülle (R42).

EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)

VAR teagueGetroffen = false
VAR siegelStellungBestanden = false
VAR umschlagGeoeffnet = false
VAR erinnerungBirdBestanden = false
VAR glasfunkeGefunden = false
// Kapitel 26 (Roman): das Gespräch über den Mut nach der Erinnerung, einmal.
VAR birdNachgesprochen = false
VAR held = "Du"
VAR hankGetroffen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
// Abenteuer 4 (docs/spiel/34_Nach_dem_Abspann.md): epilogGesehen setzt maple-falls-dachboden.ink,
// ironwoodSaeckeSiegelBestanden die Hülle nach der Runde ironwood.saeckeSiegel; saeckeBegonnen,
// saeckeBriefe und saeckeFertig diese Datei. Die Briefe stellen maple-falls-aussen.ink (Calloway),
// cedar-creek-aussen.ink (Kettering) und herausforderer-4.ink (Opa Heinz) zu.
VAR epilogGesehen = false
VAR saeckeBegonnen = false
VAR saeckeBriefe = false
VAR saeckeFertig = false
VAR ironwoodSaeckeSiegelBestanden = false
VAR briefCallowayZugestellt = false
VAR briefKetteringZugestellt = false
VAR briefHeinzZugestellt = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== teague ===
{not amplatz: -> teague_unterwegs}
{epilogGesehen and not saeckeFertig: -> saecke}
{saeckeFertig: -> saecke_danach}
{teagueGetroffen:
    {~I set the station clock every day. It runs slow every day.|Joe has been playing the Queen's Gambit for forty years. Don't tell him I told you.|You don't break a seal. You solve it.} #sprecher:teague #stimmung:laechelt
    -> END
}
~ teagueGetroffen = true
// Kapitel 26 (Roman): Mr. Teague führt durch den Schalterraum, als wäre es ein Schloss.
A hand-painted sign hangs on the door: “Open when Mr. Teague is here.” #sprecher:erzaehler #geraeusch:standuhr
Mr. Teague is here. Eighty, so thin that his vest hangs off him. #sprecher:erzaehler
Timetables from 1890. A lineman's lamp. And a station clock that I set every day. #sprecher:teague #stimmung:laechelt
It runs slow every day. #sprecher:teague #stimmung:laechelt
And those sacks over there in the corner {umschlagGeoeffnet:were my sorrow for a long time. Since you opened one, I sleep better.|are my sorrow.} #sprecher:teague #stimmung:nachdenklich
-> END

=== postsack ===
{
- saeckeFertig:
    Two sacks have been unsealed and neatly tied shut again. The third still bears its seal. #sprecher:erzaehler
    -> END
- umschlagGeoeffnet:
    The mailbags lie in the corner. You opened one; Mr. Teague has carefully tied it shut again. #sprecher:erzaehler
    -> END
- siegelStellungBestanden: -> postsack_offen
}
Sacks of canvas, stiff with age, piled on top of each other, each one sealed with a lump of wax. #sprecher:erzaehler
{not teagueGetroffen:
    A very old man in a vest comes over. He looks after the museum. #sprecher:erzaehler #gehe:teague>held
}
Mail from eighteen sixty-six. The line was closed for three months, and the postmaster had the fever. #sprecher:teague #stimmung:nachdenklich #schwenk:12,8
Then came a new postmaster, then a new railroad, then me. Nobody has ever opened them. #sprecher:teague #stimmung:nachdenklich
+ [“Why not?”]
- Because you don't break a seal, my child. You solve it. #sprecher:teague #stimmung:laechelt
Little pieces in a grid are pressed into the wax. #sprecher:erzaehler #bild:siegel_stellung
The old postmaster was mad about chess. Whoever solves the puzzle may open the sack. #sprecher:teague #stimmung:laechelt
I'm too old for puzzles. #sprecher:teague #stimmung:laechelt
{hankGetroffen:
    A pin. Hank showed you one: “Pinned. Can't move. Like me after the night shift.” #sprecher:erzaehler
- else:
    A pin. A piece that can't get away because something more valuable stands behind it. #sprecher:erzaehler
}
+ [Solve the position]
    ~ beginneAufgaben("ironwood.siegelStellung")
    -> END
+ [Not now]
    -> END

=== postsack_offen ===
// Klangplan S37: Beim Absender fällt auch das Ticken weg; mindestens fünf Sekunden Stille,
// nicht füllen. Danach Ambroses Thema auf dem Cello (`ambrose.cello`).
~ umschlagGeoeffnet = true
Mr. Teague loosens the wax with his thumbnail, very carefully. It crumbles. #sprecher:erzaehler #klang:wachs #gehe:teague>held
Letters, bundled with string. Bills. #sprecher:erzaehler
A postcard with a steamboat. #sprecher:erzaehler
At the very bottom, an envelope of thick, yellowish paper. The handwriting is small and upright, as if drawn with a ruler. #sprecher:erzaehler #bild:umschlag_hale
“To Mr. A. Whitlock, Esq., New Orleans, Louisiana.” #sprecher:erzaehler
In the corner, smaller still: “J. Hale.” #sprecher:erzaehler #geraeusch:aus #musik:aus
The flap is open. The envelope is empty. #sprecher:erzaehler
Strange. The letter must have fallen out. #sprecher:teague #stimmung:ueberrascht
There was an ordinance back then, in case of fever … #sprecher:teague #stimmung:ueberrascht
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr: gleich weiter mit Mr. Teague.
{not ambroseDa(): -> umschlag_leer}
Ambrose stands stiller than you have ever seen him. #sprecher:erzaehler #pause:5
He wrote to me. #sprecher:ambrose #stimmung:still #musik:ambrose.cello
After I … Eighteen sixty-six. #sprecher:ambrose #stimmung:nachdenklich
In the winter. I was already on my way. #sprecher:ambrose #stimmung:nachdenklich #pause
He wrote, and I was already on my way. #sprecher:ambrose #stimmung:bitter
* [“What did it say?”]
- I don't know. #sprecher:ambrose #stimmung:nachdenklich
He reaches for the envelope. His hand passes through it. #sprecher:erzaehler #bild:aus
I don't know, {held}. For a hundred and sixty years I believed he had kept silent. #sprecher:ambrose #stimmung:traurig
-> umschlag_leer

= umschlag_leer
Mr. Teague looks at you over his glasses. #sprecher:erzaehler #bild:aus
You know the name. #sprecher:teague #stimmung:ueberrascht
* [“A little.”]
- He nods slowly. #sprecher:erzaehler
Take it with you. An empty envelope belongs to no one. #sprecher:teague #stimmung:nachdenklich
Maybe you'll find what belongs in it. #sprecher:teague #stimmung:nachdenklich
~ gibFund("umschlag")
-> END

=== vitrine ===
{erinnerungBirdBestanden and not birdNachgesprochen: -> vitrine_mut}
// Die Hülle öffnet vitrine_mut nach der Runde von selbst (runden.json, danach), auch ohne Bestehen.
{erinnerungBirdBestanden:
    In the display case lies the newspaper from 1858. {ambroseDa():Ambrose doesn't look at it anymore.} #sprecher:erzaehler
    -> END
}
// Zwischen Tiefpunkt und Versöhnung schweigt Ambrose (22.12.2026): Seine Erinnerung wartet, bis er wieder spricht.
{not ambroseDa() and not abschiedGesehen: -> vitrine_still}
In the display case lies a yellowed newspaper, open at a small printed chessboard. #sprecher:erzaehler
{not ambroseDa(): -> allein}
I read that one. The night after the match – four to three. #sprecher:ambrose #stimmung:alt #szenenbild:vitrineBird
I never wanted to touch a piece again. On the table lay this newspaper, six weeks old, from London. #sprecher:ambrose #stimmung:bitter
Young Morphy against a man named Bird. I played it through. #sprecher:ambrose #stimmung:nachdenklich
Twenty times. Until it grew light. #sprecher:ambrose #stimmung:nachdenklich
+ [“Show me.”]
    ~ beginneAufgaben("ironwood.erinnerungBird")
    -> END
+ [“Not now.”]
    -> END

// Nach dem Abschied (abschiedGesehen) erzählt Ambrose nicht mehr; {held} spielt die Partie aus der
// Zeitung allein nach.
= allein
Under the board are the moves: Morphy against Bird, London 1858. #sprecher:erzaehler
+ [Play through the game]
    ~ beginneAufgaben("ironwood.erinnerungBird")
    -> END
+ [Move on]
    -> END

=== vitrine_still ===
In the display case lies a yellowed newspaper, open at a small printed chessboard. You wait a moment. Not a word comes from the backpack. #sprecher:erzaehler
-> END

// Kapitel 26, Schluss: was Ambrose in dieser Nacht gelernt hat.
// Kapitel 26, Schluss: was Ambrose in dieser Nacht gelernt hat (Gutachten L1.10).
=== vitrine_mut ===
// Nachgespielt ein zweites Mal (Rückmeldung, Wunsch des Autors, 19.11.2026): ein Satz statt Stille.
{birdNachgesprochen:
    You look through the glass of the display case once more. You see the rook dropped into nowhere faster now. #sprecher:erzaehler
    -> END
}
~ birdNachgesprochen = true
A rook, put there to be taken, into the middle of nowhere. Then the queen, across the whole board, to the edge. #sprecher:erzaehler
It takes three moves before you see why. #sprecher:erzaehler
{not ambroseDa(): -> END}
He never lost heart. That is what I learned that night. #sprecher:ambrose #stimmung:nachdenklich
Not how to sacrifice. How to get up the next morning. #sprecher:ambrose #stimmung:nachdenklich
{umschlagGeoeffnet: He looks at the envelope in your hand. #sprecher:erzaehler}
I did. I lost heart – for one evening. #sprecher:ambrose #stimmung:bitter
* [“Only one?”]
- He doesn't answer right away. #sprecher:erzaehler #pause
No. If I am honest. #sprecher:ambrose #stimmung:still
Longer. #sprecher:ambrose #stimmung:still
-> END

=== fund_glasfunke ===
{glasfunkeGefunden:
    There's nothing on top of the display case anymore. Inside, only old glass. #sprecher:erzaehler
    -> END
}
// Plausibility act 2 (11.12.2026): a keeper gives nothing away from the collection; the splinter
// lies on top of the display case (S3, 23.12.2026).
Something sparkles on top of a display case: a small splinter of glass, cut like a gem. A spark of glass. #sprecher:erzaehler
Mr. Teague nods: “Take it. It's not part of the collection, a visitor must have left it there.” #sprecher:erzaehler #schwenk:teague
~ gibFund("glasfunke")
// Erst hier (23.12.2026): Die Variable nimmt den Funken auf der Karte aus dem Schaukasten.
~ glasfunkeGefunden = true
{ambroseDa():
    Pretty. But in my coffeehouse it would not have burned. #sprecher:ambrose #stimmung:laechelt #schwenk:held
}
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== siegel_rueckmeldung ===
{siegelStellungBestanden: -> postsack}
The wax still holds. #sprecher:erzaehler
Take your time, my child. The seal has waited this long, it can wait for one more try. #sprecher:teague #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt teague zu manchen Stunden
// woanders hin (Bank draußen, nachts an der Theke der Kantine);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== teague_unterwegs ===
{ablauf == "nacht": In the cafeteria Mr. Teague stands at the end of the row of tables, a mug of tea in his hand, telling stories from the old days.|Mr. Teague is sitting outside on a bench, the museum key on a string around his neck.} #sprecher:erzaehler
The museum is closed. It's only open when I'm there, after all. #sprecher:teague #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Nach dem Abspann: die übrigen Säcke

// Abenteuer 4 (docs/spiel/34_Nach_dem_Abspann.md): Mr. Teague will die Post von 1866 endlich
// zustellen, an die Familien von heute. Quest ironwood.uebrigeSaecke: das Siegel des zweiten Sacks
// lösen (Runde ironwood.saeckeSiegel, Spieß und Abzug, Kapitel 7), drei Briefe zustellen (Reihenfolge
// frei, Ziele als Umwege in quests.json), zurück zu Mr. Teague: Dankschreiben an der Wand (Möbel mit
// wenn saeckeFertig in szenen/ironwood-museum.json), Sanduhr und Siegelwachs. Der dritte Sack bleibt
// zu, für das nächste Kind. Ambrose schweigt (Leitplanke 1); die Sanduhr liegt nur als Ding im Sack.
=== saecke ===
{
- not saeckeBegonnen: -> saecke_beginn
- not ironwoodSaeckeSiegelBestanden: -> saecke_siegel_angebot
// Ohne die Briefe ginge die Quest nicht weiter (pfeilneben.cjs, 25.12.2026: abgebrochene Rückmeldung).
- not saeckeBriefe: -> saecke_offen
- briefCallowayZugestellt and briefKetteringZugestellt and briefHeinzZugestellt: -> saecke_ende
- else: -> saecke_unterwegs
}

=== saecke_beginn ===
~ saeckeBegonnen = true
~ teagueGetroffen = true
Mr. Teague is just winding his pocket watch. When he sees you, he snaps it shut. #sprecher:erzaehler
You came back. I didn't tell anyone, but I've been waiting. #sprecher:teague #stimmung:laechelt
Two sacks are still sealed. The postmaster pressed a position into every bit of wax. #sprecher:teague #stimmung:nachdenklich
The first one had a pin. This one has something nastier. #sprecher:teague #stimmung:nachdenklich
Pressed into the wax is a rook giving check. The king has to step aside, and behind it stands the second rook, unprotected. #sprecher:erzaehler #brett:turmspiess.1
A skewer. The valuable thing in front, and behind it the thing you were really after. #sprecher:teague #stimmung:laechelt
I want to deliver the letters. To the families of today. A hundred and sixty years late, that's a lot even for the mail. #sprecher:teague #stimmung:laechelt
-> saecke_siegel_angebot

=== saecke_siegel_angebot ===
Will you solve it? I'll hold the light. #sprecher:teague #stimmung:laechelt
+ [Solve the seal]
    ~ beginneAufgaben("ironwood.saeckeSiegel")
    -> END
+ [“Later.”]
    The seal has waited a long time. A few more days won't hurt it. #sprecher:teague #stimmung:laechelt
    -> END

// Rückmeldung nach der Runde (runden.json `danach`): nicht gelöst ein Satz und eine Wahl, gelöst
// öffnet Mr. Teague den Sack und nennt die drei Empfänger (nächste Ziele).
=== saecke_siegel_danach ===
{ironwoodSaeckeSiegelBestanden: -> saecke_offen}
The wax still holds. Mr. Teague turns the sack a little toward the light. #sprecher:erzaehler
+ [“One more time.”]
    ~ beginneAufgaben("ironwood.saeckeSiegel")
    -> END
+ [“Later.”]
    Take your time, my child. I have plenty of it too. #sprecher:teague #stimmung:laechelt
    -> END

=== saecke_offen ===
~ saeckeBriefe = true
Mr. Teague loosens the wax with his thumbnail. Inside the sack are bills, waybills and three letters with addresses you can still read. #sprecher:erzaehler #klang:wachs
He holds them up to the light one by one and reads them out. #sprecher:erzaehler
“To Miss Hattie Calloway, Maple Falls.” There's still a Calloway living there today, across from the old Whitlock house. #sprecher:teague #stimmung:nachdenklich
“To Mr. Amos Kettering, Surveyor, Cedar Creek.” In Cedar Creek a Kettering drives the bus. #sprecher:teague #stimmung:nachdenklich
“To the Skipper of the Margarethe, Lockport.” Ask on the south quay in Lockport for an old skipper. They know who owned which barge. #sprecher:teague #stimmung:nachdenklich
He places the three letters in your hand as if they were made of glass. #sprecher:erzaehler
I'm too old for the train. But not too old to wait. #sprecher:teague #stimmung:laechelt
-> END

=== saecke_unterwegs ===
Mr. Teague counts off on his fingers who is still waiting for a letter. #sprecher:erzaehler
{not briefCallowayZugestellt: Miss Hattie Calloway, Maple Falls. Ask across from the old Whitlock house. #sprecher:teague #stimmung:nachdenklich}
{not briefKetteringZugestellt: Kettering the surveyor, Cedar Creek. The bus driver there has the same name. #sprecher:teague #stimmung:nachdenklich}
{not briefHeinzZugestellt: The skipper of the Margarethe, Lockport. Ask on the south quay. #sprecher:teague #stimmung:nachdenklich}
I'll wait here. I'm good at that. #sprecher:teague #stimmung:laechelt
-> END

=== saecke_ende ===
~ saeckeFertig = true
Mr. Teague listens as you tell him about the three letters. At the crate that went missing, he has to laugh. #sprecher:erzaehler
A whole crate of chessmen, lost along the way. The old postmaster would have been delighted. #sprecher:teague #stimmung:lacht
This came yesterday. Mrs. Calloway wrote it, the other two signed. #sprecher:teague #stimmung:laechelt
He points to the next room. Where the old information board used to hang, the frame is going up: a letter from today, three signatures, and at the bottom “Thank you for the mail.” #sprecher:erzaehler
There was something else in the second sack, at the very bottom, under the waybills. A playing card with an hourglass, almost empty. #sprecher:erzaehler
// Plausibilität (11.12.2026): Teague hat die Karten des Helden beim Sortieren gesehen.
Who knows what that was doing in the mail. You pulled cards like that out of your pocket while sorting, I saw it. It belongs to you. #sprecher:teague #stimmung:laechelt
Along with it, he slides a crumb of red wax across the desk to you. #sprecher:erzaehler
~ gibFund("siegelwachs")
He puts the last sack back in the corner, its seal untouched. #sprecher:erzaehler
We'll keep that one. For the next child. #sprecher:teague #stimmung:laechelt
-> END

=== saecke_danach ===
{~The thank-you letter hangs straight. I check it every morning, right after the clock.|I'm not opening the third sack. It's waiting for someone who doesn't know yet that they're coming.|Mrs. Calloway wrote to me. She loses more slowly now, she says.} #sprecher:teague #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
