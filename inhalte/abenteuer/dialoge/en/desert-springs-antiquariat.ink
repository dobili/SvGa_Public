// Ort: Antiquariat im alten Bahnhof von Desert Springs (Akt 3). Figur: Mr. Okoro (Story-Bibel
// 18.4 und 19.6).
//
// Szene der Bibel (Abschnitt 20): 76 Der Brief (Quest desertSprings.brief, E4): das Siegel mit
// derselben Stellung wie auf dem Umschlag aus Ironwood (Runde desertSprings.siegel), Hales Brief
// von 1866, Partiefragment 7. Einstieg wie in orte.json: okoro.
//
// Hales Brief ist ein Fund (gibFund); Mr. Okoro hat den Laden desertSprings.antiquariat. Variablen: siegelBestanden und gefundenUmschlag setzt die Hülle (R42);
// dotOkoroErzaehlt setzt desert-springs-garage.ink; briefGelesen setzt diese Datei.

EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
EXTERNAL oeffneLaden(laden)
EXTERNAL beginnePartie(begegnung)

// Plausibilität Nebenquests (11.12.2026): Die Revanche hängt am Ausgang des Finales (setzt die Hülle, R42).
VAR ausgangCapitalArenaFinale = ""
VAR okoroGetroffen = false
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR tageszeit = "tag"
VAR dotOkoroErzaehlt = false
VAR siegelBestanden = false
VAR gefundenUmschlag = false
VAR umschlagGeoeffnet = false
VAR briefGelesen = false
VAR abschiedGesehen = false
VAR leihgabeErzaehlt = false
VAR angesprochen = false
VAR held = "Du"
// Gutachten M1.10: Wer „Nicht jetzt“ wählt, hört die Kellerszene nicht noch einmal.
VAR kisteGesehen = false
// Die Kisten stehen von da an im Bild auf dem Tresen (Text gegen Bild, 28.12.2026).
VAR kisteOben = false
VAR kisteSiebenOben = false
// Nach dem Abspann, Abenteuer 3 „Kiste sieben“ (Abschnitt am Ende der Datei).
VAR epilogGesehen = false
VAR kisteBegonnen = false
VAR kisteSiebenFertig = false
VAR ausgangDesertSpringsRevanche = ""
VAR desertSpringsKisteSiebenBestanden = false
VAR rivalin = false
VAR notizbuchseiteFotografiert = false
VAR rivale = "Victor"
VAR rv_er = "er"
VAR rv_Er = "Er"
VAR rv_ihn = "ihn"
VAR rv_Ihn = "Ihn"
VAR rv_ihm = "ihm"
VAR rv_Ihm = "Ihm"
VAR rv_sein = "sein"
VAR rv_Sein = "Sein"

=== okoro ===
{not amplatz: -> okoro_unterwegs}
{
- epilogGesehen and not kisteSiebenFertig: -> okoro_kiste_sieben
- briefGelesen: -> okoro_alltag
- siegelBestanden: -> okoro_brief
- dotOkoroErzaehlt: -> okoro_kiste
- okoroGetroffen: -> okoro_alltag
- else: -> okoro_erstes_treffen
}

=== okoro_erstes_treffen ===
~ okoroGetroffen = true
Books up to the ceiling, in stacks on the floor with narrow paths between them. Nothing gets wet here. #sprecher:erzaehler #geraeusch:antiquariat
Everything keeps here. #sprecher:erzaehler
Behind a desk that was once a ticket counter, a man is gluing a book spine. #sprecher:erzaehler
Okoro. Books, maps, old timetables. #sprecher:okoro #stimmung:laechelt
Everything here once belonged to somebody. #sprecher:okoro #stimmung:laechelt
-> okoro_laden

=== okoro_kiste ===
{kisteGesehen:
    The sheet with the seal is still lying on the counter. #sprecher:erzaehler
    -> kiste_wahl
}
// Kapitel 44 (Roman): sieben Kisten im Keller, Ambroses eigene Briefe nach Jahren gebündelt,
// das Siegel mit einer Fesselung wie in Ironwood.
~ okoroGetroffen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 24): Der Held stand hinter dem Schalter neben Mr. Okoro; er geht davor.
Dot sent you? The bridge builder's stuff is in the cellar. #sprecher:okoro #stimmung:nachdenklich #geraeusch:antiquariat
My predecessor took it over from the railroad along with the building. #sprecher:okoro #stimmung:nachdenklich
Plans, invoices, a sextant. I always meant to go through it. #sprecher:okoro #stimmung:laechelt
Then a book always got in the way. #sprecher:okoro #stimmung:laechelt
{gefundenUmschlag:
    You lay the envelope from Ironwood on the counter. Mr. Okoro looks at it for a long time. #sprecher:erzaehler
}
Wait. I'll bring it up for you. #sprecher:okoro #stimmung:neutral
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 25, 26): Keine Kellertreppe, aber eine Bodenluke hinten im Laden; der Satz mit der Kiste war kaputt.
He goes to the floor hatch in the left corner, opens it and brings up a dusty crate. #sprecher:erzaehler
~ kisteOben = true
He sets it on the counter. In the crate, letters, bundled with string, one bundle per year: 1863, 1864, 1865 … #sprecher:erzaehler #bild:briefbuendel #moebel:ds28Kellerkiste
The handwriting on them is slanted and impatient. Mine. #sprecher:ambrose #stimmung:still #bild:aus
He kept them. Every one. #sprecher:ambrose #stimmung:still
Under the 1866 bundle lies a single sheet, folded twice, sealed with wax. A position is pressed into the wax. #sprecher:erzaehler #moebel:ds28BlattSiegel
// Lektorat 1.12.2026: Postsack und leerer Umschlag kennt nur, wer das Siegel in Ironwood gelöst hat
// (Nebenquest ironwood.postsack).
{umschlagGeoeffnet:A pin again. A different one, harder.|A pin, and not an easy one.} #sprecher:erzaehler
Whoever played by mail pressed a position into the seal for the other. If you couldn't solve it, you didn't deserve the letter. #sprecher:ambrose #stimmung:nachdenklich
{umschlagGeoeffnet:He sealed it and didn't put it in the envelope. The envelope went out empty.|He sealed it. And then it stayed here instead of traveling to me.} #sprecher:ambrose #stimmung:ueberrascht
Hale. The man who signs every rivet. #sprecher:ambrose #stimmung:ueberrascht
* [“A mistake.”]
- His only one, as far as I know. #sprecher:ambrose #stimmung:lachtOhneSpott
~ kisteGesehen = true
-> kiste_wahl

= kiste_wahl
+ [Solve the position]
    ~ beginneAufgaben("desertSprings.siegel")
    -> END
+ [“Not now.”]
    The letters have waited a long time. A few more days won't hurt. #sprecher:okoro #stimmung:laechelt
    -> END

=== okoro_brief ===
// Klangplan S57: Der Brief wird ohne Musik gelesen (nur die Glühbirne); nach „Ich warte.“
// mindestens fünf Sekunden Stille; dann ambrose.hale (Kanon, am Schluss einstimmig).
~ briefGelesen = true
You break the wax. #sprecher:erzaehler #klang:siegel #musik:aus #geist:ambrose #gehe:ambrose>14,5
Twelve lines. Upright, straight, each the same length. #sprecher:erzaehler #bild:hales_brief
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 27): Ambrose verschwand für das ganze Vorlesen.
You read aloud, by a single light bulb, for someone who has waited a very long time. #sprecher:erzaehler #geist:ambrose
“Whitlock, my thirty-ninth move has been on its way to you since Tuesday. You will have to recapture.” #sprecher:erzaehler
“After that we stand in an endgame, and I do not know how it ends. For the first time I do not know, and I like it.” #sprecher:erzaehler
“In 1859 I wrote you a word I have been ashamed of ever since. I took your play for recklessness.” #sprecher:erzaehler
“It took me seven years and this game to understand that it was courage. And that I have too little of it.” #sprecher:erzaehler
“One does not play an endgame by mail. Come north.” #sprecher:erzaehler
“We shall play the last moves at one board, face to face. I am having a room prepared.” #sprecher:erzaehler
“I am waiting.” #sprecher:erzaehler
“J. Hale” #sprecher:erzaehler #pause:5
Ambrose has put his hand over his mouth. His shoulders shake, and you hear nothing, which is worse. #sprecher:erzaehler #bild:aus #pause:3 #geist:ambrose #szenenbild:okoroBrief
He waited. #sprecher:ambrose #stimmung:riss #musik:ambrose.hale
He really waited. He had a room prepared. #sprecher:ambrose #stimmung:ueberrascht
Courage. He writes that it was courage. #sprecher:ambrose #stimmung:ueberrascht
The man who called it “remarkably unnecessary.” #sprecher:ambrose #stimmung:ueberrascht
* [“He was ashamed.”]
- For seven years. And I hated him for seven years, for a single word. #sprecher:ambrose #stimmung:bitter #szenenbild:aus #geist:ambrose
We were two stubborn mules, {held}. Two stubborn mules, and between us a whole country and {umschlagGeoeffnet:a postmaster with a fever|a letter that was never sent}. #sprecher:ambrose #stimmung:lachtOhneSpott
He waited for me and I for him. And each of us thought the other was keeping silent. #sprecher:ambrose #stimmung:nachdenklich
* [“Like Big Joe and Mom.”]
- Like half the world, I'm afraid. #sprecher:ambrose #stimmung:laechelt
On the back there are four moves, neatly one below the other. #sprecher:erzaehler
Twenty-nine to thirty-two. To be sure. #sprecher:ambrose #stimmung:nachdenklich
So that we'd set up the same position when I arrived. #sprecher:ambrose #stimmung:nachdenklich
Two envelopes on the same Tuesday. The one with the move arrived. #sprecher:ambrose #stimmung:bitter
{umschlagGeoeffnet:The one with the invitation sat empty in a mailbag.|The invitation was never sent.} #sprecher:ambrose #stimmung:bitter
He found the letter on his desk when it was too late, and never opened it. #sprecher:ambrose #stimmung:still
// Die fehlende Seite kennt nur, wer die Vitrine in Silicon Bay gesehen hat (24.12.2026).
{notizbuchseiteFotografiert:
    He never sent his answer to my last move. To whom would he have sent it? #sprecher:ambrose #stimmung:still
    It's on the page that's missing. #sprecher:ambrose #stimmung:still
- else:
    And no answer ever came to my last move. #sprecher:ambrose #stimmung:still
}
{gefundenUmschlag:
    You fold the letter and put it in the envelope from Ironwood. It fits exactly. #sprecher:erzaehler
}
~ gibFund("halesBrief")
Mr. Okoro sees your face and asks nothing. #sprecher:erzaehler
Some books sit on the shelf for fifty years until someone needs them. That's no misfortune. #sprecher:okoro #stimmung:laechelt
That's what a used bookstore is. #sprecher:okoro #stimmung:laechelt
-> END

=== okoro_alltag ===
{abschiedGesehen and briefGelesen and not leihgabeErzaehlt: -> okoro_leihgabe}
{~A train ticket from 1923, a cookbook without a cover. Everything has its price, except the stories.|{briefGelesen:The sextant from the cellar is sold. To a woman who has never seen the sea.|Down in the cellar there are crates from the railroad. Plans, invoices, a sextant.}|Read slowly. Books don't run away.} #sprecher:okoro #stimmung:laechelt
-> okoro_laden

=== okoro_leihgabe ===
~ leihgabeErzaehlt = true
{angesprochen:Okoro nods over at the new display case under the station clock.|Under the station clock stands a new display case.} Inside lies Hale's letter from 1866, open under glass. #sprecher:erzaehler #schwenk:11,3
I've put the letter on display, on loan. People should be able to read it, not just me. #sprecher:okoro #stimmung:laechelt #schwenk:held
-> okoro_laden

=== okoro_laden ===
~ oeffneLaden("desertSprings.antiquariat")
// Spielverlauf X8 (1.1.2027): Der Laden öffnet nach dem Gespräch; vorher sagt Okoro noch, dass man stöbern darf.
{~Go ahead and look around.|You may leaf through things. You may also put them back.|Pick something out, I'll keep gluing here.} #sprecher:okoro #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Nach dem Abspann: Kiste sieben

// Abenteuer 3 (docs/spiel/34_Nach_dem_Abspann.md): Der Anrufer aus Silicon Bay, bei dem Mr. Okoro
// immer auflegt, war {rivale}. {rivale} will nichts kaufen, nur sehen, was der alte Hale
// hinterlassen hat. Mr. Okoro lässt niemanden in den Keller, der wie ein Vertrag redet, und will
// die beiden erst spielen sehen. Quest desertSprings.kisteSieben: Revanche (desertSprings.revanche,
// jeder Ausgang führt weiter), Studie im Keller (Runde desertSprings.kisteSieben, Endspiele),
// Hales Heft für {rivale}, der Rechenschieber für {held}. Ambrose schweigt (Leitplanke 1).
// Abweichung vom Konzept: {rivale} wartet im Antiquariat (Figur desertSprings.victor, orte.json),
// nicht vor der Tür; die Studie ist eine Aufgabenrunde statt Zugerraten aus einer Abbildung.
// Variablen: ausgangDesertSpringsRevanche und desertSpringsKisteSiebenBestanden setzt die Hülle;
// epilogGesehen maple-falls-dachboden.ink; kisteBegonnen und kisteSiebenFertig diese Datei.
=== victor ===
{
- not kisteBegonnen: -> kiste_beginn
- ausgangDesertSpringsRevanche == "" or ausgangDesertSpringsRevanche == "abgebrochen": -> kiste_revanche_angebot
- not desertSpringsKisteSiebenBestanden: -> kiste_keller_angebot
- else: -> kiste_ende
}

=== kiste_beginn ===
~ kisteBegonnen = true
{rivale} stands in front of the counter, backpack still on, and looks around for you. #sprecher:erzaehler
You came. Good. He won't talk to me alone. #sprecher:victor #stimmung:froh
Mr. Okoro looks up from his book spine, first at {rivale}, then at you. #sprecher:erzaehler #schwenk:okoro
Silicon Bay. The voice on the phone. I thought it was the company. #sprecher:okoro #stimmung:nachdenklich
They call every year wanting to buy the cellar. With everything in it. #sprecher:okoro #stimmung:nachdenklich
I don't want to buy anything. I just want to see what old Hale left behind. #sprecher:victor #stimmung:ernst
That's what they all say. And then they talk like a contract. #sprecher:okoro #stimmung:nachdenklich
Mr. Okoro sets down the glue brush and points to the reading table. #sprecher:erzaehler
Play a game. The two of you. Then I'll see who you are. #sprecher:okoro #stimmung:laechelt
-> kiste_revanche_angebot

=== kiste_revanche_angebot ===
{ausgangCapitalArenaFinale == "sieg":A rematch. You've owed me one since the final.|Another one. Since the final I've wanted to know if it was luck.} #sprecher:victor #stimmung:laechelt
* [“Set them up.”]
    ~ beginnePartie("desertSprings.revanche")
    {rivale} sits down opposite you, as straight as the handwriting on the card. #sprecher:erzaehler
    -> END
* [“In a moment.”]
    I'll wait. I've had plenty of practice at that by now. #sprecher:victor #stimmung:laechelt
    -> END

// Rückmeldung nach der Revanche (begegnungen.json `danach`, rueckmeldung.cjs): jeder Ausgang führt
// weiter; Mr. Okoro hat zugesehen.
=== kiste_nach_revanche ===
{
- ausgangDesertSpringsRevanche == "sieg":
    {ausgangCapitalArenaFinale == "sieg":Again.|Your turn this time.} You play as if you knew beforehand where I wanted to go. #sprecher:victor #stimmung:lacht
- ausgangDesertSpringsRevanche == "remis":
    A draw. I'm writing that down. Against you, that's a result. #sprecher:victor #stimmung:laechelt
- else:
    {ausgangCapitalArenaFinale == "sieg":Rematch won.|It wasn't luck.} But you made me work for it. #sprecher:victor #stimmung:laechelt
}
Mr. Okoro has been watching from behind his counter the whole time. Now he takes off his glasses. #sprecher:erzaehler
You play like people, not like companies. #sprecher:okoro #stimmung:laechelt
Wait here. I'll bring crate seven up. #sprecher:okoro #stimmung:laechelt
-> kiste_keller

=== kiste_keller_angebot ===
Crate seven. The notebook is still there. #sprecher:victor #stimmung:ernst
-> kiste_keller_wahl

=== kiste_keller ===
~ kisteSiebenOben = true
Mr. Okoro sets the seventh crate on the counter. It is the heaviest of them all. #sprecher:erzaehler #schwenk:okoro #moebel:ds28Kellerkiste
On top lies a cloth-bound notebook: bridge calculations, load cases, rivets. In between, endgame studies, neat as if drawn with a ruler. #sprecher:erzaehler
On one page there is a study with no solution. Just one sentence beneath it: “Whoever is to move, wins. For whoever comes after me.” #sprecher:erzaehler
{rivale} slides the notebook over to you. #sprecher:erzaehler
Together? #sprecher:victor #stimmung:laechelt
-> kiste_keller_wahl

=== kiste_keller_wahl ===
+ [Solve the study]
    ~ beginneAufgaben("desertSprings.kisteSieben")
    -> END
+ [“Later.”]
    The notebook has waited a long time. It can manage a little longer. #sprecher:victor #stimmung:laechelt
    -> END

// Rückmeldung nach der Studie (runden.json `danach`): nicht gelöst ein Satz und eine Wahl,
// gelöst das Ende.
=== kiste_keller_danach ===
{desertSpringsKisteSiebenBestanden: -> kiste_ende}
{rivale} taps the board. #sprecher:erzaehler
Something's still missing. The old man would have seen it. #sprecher:victor #stimmung:nachdenklich
Again. With a ruler, like him. #sprecher:victor #stimmung:ernst
+ [“One more time.”]
    ~ beginneAufgaben("desertSprings.kisteSieben")
    -> END
+ [“Later.”]
    I'll stay at the reading table till then. It's cool in here, and nobody calls. #sprecher:victor #stimmung:laechelt
    -> END

=== kiste_ende ===
{kisteSiebenFertig: -> END}
~ kisteSiebenFertig = true
Solved. The king goes first, not the pawn. In the margin old Hale has written: Opposition. #sprecher:erzaehler #brett:opposition
{rivale} leafs through to the last page and reads it. Then {rv_er} says nothing for a long time. #sprecher:erzaehler #pause:3
Mr. Okoro hasn't taken his eyes off the notebook the whole time. #sprecher:erzaehler #schwenk:okoro
Take it with you. A legacy belongs to whoever plays on. #sprecher:okoro #stimmung:laechelt
{rivale} hugs the notebook close. “Thank you.” Nothing more comes, but it's enough. #sprecher:erzaehler
// Plausibilität (11.12.2026): Der Nachlass gehört {rivale}; {rv_er} gibt den Rechenschieber selbst weiter, mit Grund.
There's something else under the notebook. {rivale} takes it out and holds it out to you. #sprecher:erzaehler
A wooden slide rule, with a notch on the edge where a thumb held it for a hundred years. #sprecher:erzaehler
You take it. You solved the study, I only watched. #sprecher:victor #stimmung:laechelt
~ gibFund("rechenschieber")
I'm taking the bus back to Silicon Bay. I'll write you another card. #sprecher:victor #stimmung:laechelt
{rivale} walks out with the notebook. #sprecher:erzaehler #gehe:victor>antiquariatAusgang>nebenbei
-> END

=== okoro_kiste_sieben ===
// Solange die Kiste offen ist: Mr. Okoro verweist auf {rivale} (Figur im Laden).
{
- not kisteBegonnen: Someone from Silicon Bay is waiting for you. Talks like a contract. Or maybe not, we'll see. #sprecher:okoro #stimmung:nachdenklich
- else: First you play, then the cellar. Talk to {rivale}. #sprecher:okoro #stimmung:laechelt
}
-> okoro_laden

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== okoro_unterwegs ===
{
- tageszeit == "morgen":
    {okoroGetroffen:Mr. Okoro|A man with glasses and a bow tie} is standing outside the general store, counting change in his hand. #sprecher:erzaehler
    I open the store at nine. Books are early risers. I'm not. #sprecher:okoro #stimmung:laechelt
- tageszeit == "tag":
    {okoroGetroffen:Mr. Okoro|A man with glasses and a bow tie} is standing at the old station, looking along the tracks. #sprecher:erzaehler
    Lunch. At one I'm back in the shop. #sprecher:okoro #stimmung:laechelt
- else:
    {okoroGetroffen:Mr. Okoro|A man with glasses and a bow tie} is standing outside the diner, reading a book in the last of the light. #sprecher:erzaehler
    In the evening I read what I sell during the day. Tomorrow at nine in the shop. #sprecher:okoro #stimmung:laechelt
}
-> END
