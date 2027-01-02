// Abzweig Hochebene an Weg 7 (Akt 4, Szene 82 der Story-Bibel, Landschaft L9, O5, Weltbeschreibung
// 5.9): Felstürme und eine gewöhnliche Schule mit Turnhalle, Bushaltestelle und Werkstatt.
//
// Die Vell-Familien sind erfunden: Familien, die seit über hundert Jahren auf der Hochebene leben
// und ein eigenes Spiel auf dem Schachbrett haben, „Falke und Bison“ (V5, Seirawan-Grundlage: Falke
// = Läufer + Springer, Bison = Turm + Springer). Leitplanken (O5, Antwort des Autors zu Q21-1):
// keine realen Gemeinschaften, Orte, Zeremonien oder Symbole; keine Federn, Kostüme, „weise Alte“
// oder Naturmystik; die Figuren sind Menschen von heute mit Berufen, Humor und eigener Meinung.
// Die Herkunft des Spiels ist Familiengeschichte, kein heiliges Wissen. Vor der Veröffentlichung
// liest jemand aus einer indigenen Gemeinschaft gegen (Sensibilitätslesung).
//
// Figuren: Kira Vell (13, Schülerin, am Steintisch bei den Felstürmen), Annek Vell (Lehrerin) und
// Joss Vell (Mechaniker) an der Schule. Quest hochebene.falkeUndBison: Kira erklärt das Spiel,
// {held} bringt Annek Schach bei, Kira schenkt den Falken aus Holz (Fund falkeAusHolz).
// Variante: „Falke und Bison“ (spiel/varianten/maerchenfiguren.ts, Fairy-Stockfish „seirawan“).
// Beim ersten Treffen zeigt Kira eine kurze Partie und muss zum Bus; danach spielt sie eine richtige
// Partie (Begegnung hochebene.falkeUndBison, Ergebnis in kira_danach).
// Einstiege wie in orte.json: zurueck, kira, annek, joss, steintisch, werkstatt, aushang.
// Variablen: alle setzt diese Datei; den Fund merkt sie sich selbst (falkeGeschenkt).

// Runde 11 (13.11.2026): Kapitel 47 nach dem Roman (roman/akt4_teil1.md): „Die kennst du nicht“,
// Kira gewinnt in vierzehn Zügen, Ambrose entzückt („Man lernt sie. Spiel noch eine.“), der Falke
// als verschnittenes Werkstück.

EXTERNAL gibFund(kennung)
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreFalkeUndBisonOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR held = "Du"
VAR kiraGetroffen = false
VAR annekGetroffen = false
VAR annekSchachGelernt = false
VAR diplomtagAufgebaut = false
VAR jossGetroffen = false
// Ortstreue (regeln/ortstreue.ts): abends sitzt Joss am Steintisch (Tagesablauf), nicht in der Werkstatt.
VAR amplatz = true
VAR tageszeit = "tag"
VAR jossAbendGetroffen = false
// Setzt die Hülle nach der Partie gegen Kira (R42).
VAR ausgangHochebeneFalkeUndBison = ""
VAR falkeGeschenkt = false
VAR varianteFalkeUndBisonGelernt = false
// Kira nennt den Abend am Steintisch einmal (hochebene-steintisch.ink, Wunsch des Autors 13.12.2026).
VAR familieAbendErwaehnt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Zähl-Merker der Sammelstücke (Chaos-Prüfung, 14.11.2026): gesetzt erst zusammen mit dem
// Zähler und dem Fund, damit Abbrechen oder Neuladen kein Stück verliert.
VAR seite03Gezaehlt = false
VAR finchTurmBGezaehlt = false

// ---------------------------------------------------------------- Kira am Steintisch

=== kira ===
{not amplatz: -> kira_unterwegs}
{
- not kiraGetroffen: -> kira_regel
- annekSchachGelernt and not falkeGeschenkt: -> kira_geschenk
- else: -> kira_alltag
}

=== kira_regel ===
~ kiraGetroffen = true
{not varianteFalkeUndBisonGelernt:
    ~ lehreFalkeUndBisonOffen = true
}
~ varianteFalkeUndBisonGelernt = true
At the foot of the rock towers stands a flat stone table. A girl in a denim jacket with a basketball under her arm is setting up pieces on the squares carved into it. #sprecher:erzaehler
You don't know these. This is almost chess, only better. #sprecher:kira #stimmung:froh
I'm Kira. The bus leaves in half an hour, that's enough for one explanation. #sprecher:kira #stimmung:laechelt
* [“What kind of pieces are those?”]
- She holds up two pieces that don't belong in your chess set: a bird with angular wings and a broad animal with its head lowered. #sprecher:erzaehler
The falcon moves like a bishop or jumps like a knight. The bison moves like a rook or jumps like a knight. #sprecher:kira #stimmung:neutral
You bring them in when a piece on the back rank moves for the first time. Then they land on the square it leaves. #sprecher:kira #stimmung:neutral
Here we just call the game Falcon and Bison. My great-grandmother carved those two one winter when the road was snowed in and everyone knew school chess by heart. #sprecher:kira #stimmung:laechelt
The falcon, because there's always one circling over the rock towers. The bison, because her brother was so stubborn. #sprecher:kira #stimmung:lacht
That's what my grandma says, anyway. #sprecher:kira #stimmung:lacht
-> kira_vorfuehren

=== kira_vorfuehren ===
Kira shows you in a short game. You move carefully, she moves fast. #sprecher:erzaehler
She beats you in fourteen moves. The falcon comes from a direction you don't expect, and then from another. #sprecher:erzaehler
That happens to everyone the first time. Took my cousin a year. #sprecher:kira #stimmung:laechelt
{not abschiedGesehen:
    I'd like to explain how to play against it. But I don't know. #sprecher:ambrose #stimmung:froh
    I'm seeing these pieces for the first time. #sprecher:ambrose #stimmung:froh
    I've learned that you don't explain games. You learn them. #sprecher:ambrose #stimmung:froh
    Play another. #sprecher:ambrose #stimmung:froh
}
// Plausibilität Nebenquests (11.12.2026): Kira bleibt laut Tagesablauf am Steintisch; sie geht nicht zum Bus, sie schnitzt.
Now I have to carve, or the falcon will never get finished. A real game when you come back. #sprecher:kira #stimmung:laechelt
And ask my aunt at the school, she wants to learn chess. She's been saying so for ten years. #sprecher:kira #stimmung:ueberrascht
-> END

=== kira_geschenk ===
~ falkeGeschenkt = true
// Kira steht an ihrem Platz, wenn du sie ansprichst: nicht wegbeamen und herrennen (auftritt.py, beamt).
Kira spots you and beams all over her face. #sprecher:erzaehler
// Plausibilität Nebenquests (11.12.2026): Das Abendessen gab es erst, wenn eine Nacht vergangen ist (diplomtagAufgebaut, #uhr:morgen).
Aunt Annek said you taught her chess. {diplomtagAufgebaut:At dinner she talked about nothing but knights.|She just called me and talked about nothing but knights.} #sprecher:kira #stimmung:lacht
She presses a falcon into your hand, made of light wood, smaller than the ones on the table. The wings aren't quite finished. #sprecher:erzaehler
Shop class. I messed up the cut. #sprecher:kira #stimmung:laechelt
But it still moves. #sprecher:kira #stimmung:laechelt
~ gibFund("falkeAusHolz")
-> END

=== kira_alltag ===
{~My cousin says chess is Falcon and Bison for people with no imagination. I say it's Falcon and Bison with fewer pieces.|I want to be a basketball coach or an engineer. Or both.|{ausgangHochebeneFalkeUndBison == "":If you want, we can play a real game. You know the rules now.|If you want, we can play another one. My falcon is waiting.}} #sprecher:kira #stimmung:laechelt
+ [“Let's play a real game.”]
    -> kira_angebot
+ [“Explain the rules again.”]
    Falcon: bishop or knight. Bison: rook or knight. #sprecher:kira #stimmung:laechelt
    Bring them in when a piece on the back rank moves for the first time. Done. #sprecher:kira #stimmung:laechelt
    -> END
+ [“See you soon, Kira.”]
    -> END

// Angebot der Partie: Start der Nebenquest hochebene.falkeUndBisonPartie (25 Münzen bei Sieg
// oder Remis; Dokument 10, Abschnitt 3a: Münzen, Funde, ein Extra; der Fund ist Kiras Falke, das
// Extra die Partie am Varianten-Tisch in Crossroads).
=== kira_angebot ===
With a clock? Not today. Clocks are for people in a hurry. #sprecher:kira #stimmung:froh
She pushes the falcon and the bison over to you. Yours come onto the board when you bring them in. #sprecher:erzaehler
{lehreFalkeUndBisonOffen: -> lehre_kira}
~ beginnePartie("hochebene.falkeUndBison")
-> END

// Nach der Partie gegen Kira (Begegnung hochebene.falkeUndBison, „danach“).
=== kira_danach ===
{lehrpartieGespielt: -> lehre_kira_danach}
{ausgangHochebeneFalkeUndBison:
- "sieg":
    // Lektorat 27.11.2026: Der Erzählsatz stand in Kiras Sprechzeile.
    Kira stares at the board, then laughs out loud. #sprecher:erzaehler
    You trapped my bison. Only my grandma ever does that. #sprecher:kira #stimmung:lacht
    {not abschiedGesehen:
        You learn them, I said. You've learned it. #sprecher:ambrose #stimmung:froh
    }
- "remis":
    A draw. #sprecher:kira #stimmung:laechelt
    Kira nods. #sprecher:erzaehler
    Against me, that's really good. #sprecher:kira #stimmung:laechelt
- else:
    Kira gathers up the pieces. #sprecher:erzaehler
    The falcon came from behind again, didn't it? It always does. #sprecher:kira #stimmung:laechelt
    Next time bring it in earlier. Then you'll have it when you need it. #sprecher:kira #stimmung:neutral
}
{not familieAbendErwaehnt:
    ~ familieAbendErwaehnt = true
    In the evening the whole family comes out here to the stone table. Rafe, Uncle Joss, my grandma. #sprecher:kira #stimmung:laechelt
    If you wait that long, you can play all of them. You'll lose to Grandma, though. #sprecher:kira #stimmung:lacht
}
+ [“One more.”]
    ~ beginnePartie("hochebene.falkeUndBison")
    -> END
+ [“Thanks, Kira.”]
    -> END

// ---------------------------------------------------------------- Annek an der Schule

=== annek ===
{not amplatz: -> annek_unterwegs}
{
- not annekGetroffen: -> annek_erstes_treffen
- kiraGetroffen and not annekSchachGelernt: -> annek_schach
- else: -> annek_alltag
}

=== annek_erstes_treffen ===
~ annekGetroffen = true
// Befund des Autors 13.12.2026 (Foto 23): Annek steht vor der Schule, nicht am Basketballplatz. Die Steintische
// kommen erst mit dem Diplomtag (Fassung hochebene-schule-vor-diplom, 24.12.2026).
In front of the school, a woman in a track jacket is spinning a basketball on one finger. It doesn't fall, and she acts like that's normal. #sprecher:erzaehler
Annek Vell. Math and P.E., summer school in July, and bus duty on Tuesdays – looking for someone? #sprecher:annek #stimmung:laechelt
{kiraGetroffen:
    // Plausibilität Nebenquests (11.12.2026): Annek weiß von Kira, weil der Held es sagt.
    -> annek_kira_schickt
- else:
    If you've got a board in your backpack, go to the rock towers. My niece sits there every afternoon and beats everybody. #sprecher:annek #stimmung:laechelt
    -> END
}

=== annek_kira_schickt ===
* [“Kira sent me. She says her aunt wants to learn chess.”]
- -> annek_schach

=== annek_schach ===
~ annekSchachGelernt = true
So Kira's already made you lose. Good. #sprecher:annek #stimmung:lacht
Then it's your turn. #sprecher:annek #stimmung:lacht
// Befund des Autors (13.12.2026): Falke und Bison ist Seirawan-Schach mit der gewöhnlichen
// Grundstellung; Annek kennt Springer und Turm seit ihrer Kindheit. Neu ist für sie das Spiel ohne Tasche.
I've played Falcon and Bison since I could walk. But chess with nothing in hand? Everyone who tried to explain it started talking about openings after five minutes. #sprecher:annek #stimmung:nachdenklich
You sit down in front of the old hall with “Gym” over its door. You set up the pieces and leave out the falcon and the bison. #sprecher:erzaehler
* [Explain what changes without the extra pieces]
- Annek picks up the knight and at once reaches beside the board, where the falcon usually lies. Nothing there. #sprecher:erzaehler
Poor knight. All alone, no falcon coming in behind it. #sprecher:annek #stimmung:lacht
And the rook has to do the work the bison is usually there for. Poor thing. #sprecher:annek #stimmung:lacht
You explain why every piece is worth more without reinforcements in hand, and why the game starts more slowly. #sprecher:erzaehler
After a quarter of an hour she plays her first game with nothing in hand. She loses, laughs and sets up again right away. #sprecher:erzaehler
Tomorrow is Diploma Day. Come by again, you won't recognize the schoolyard. #sprecher:annek #stimmung:froh
{not abschiedGesehen:
    Two games on the same board. I always thought there was only one. #sprecher:ambrose #stimmung:friedlich
}
-> END

=== annek_alltag ===
// Vor der Schachstunde nur der Hinweis auf Kira: Die übrigen Sätze setzen voraus, dass Annek schon spielt.
{not annekSchachGelernt:
    Kira sits by the rock towers until the bus comes. She'll explain the game to you whether you want her to or not. #sprecher:annek #stimmung:laechelt
    -> END
}
{~I gave my class the knight's tour today, every square exactly once. They hate me.|Kira says I play chess like basketball. I think that's a compliment.|If the bus breaks down again, I'll call Joss. He fixes everything except a bad mood.} #sprecher:annek #stimmung:lacht
-> END

// ---------------------------------------------------------------- Joss in der Werkstatt

// Abends am Steintisch (Varianten-Gegner, 13.12.2026): Partie hochebene.falkeJoss, Rückmeldung in
// hochebene-steintisch.joss_danach.
=== joss_unterwegs ===
// Tagesablauf mit Leben (16.12.2026): mittags isst Joss an den Felstürmen, abends spielt er am Steintisch.
{tageszeit == "tag": -> joss_mittag}
{not jossAbendGetroffen:
    ~ jossAbendGetroffen = true
    Joss sits at the stone table, hands freshly scrubbed. Only under his nails is there still oil. #sprecher:erzaehler
    {jossGetroffen: Done for the day. The bus runs, the heating heats, now I play. #sprecher:joss #stimmung:laechelt|Joss Vell. By day I keep the bus alive, in the evening I play. #sprecher:joss #stimmung:laechelt}
    ~ jossGetroffen = true
}
{~I play the way I fix things: slowly, and afterward it holds.|The bison is a tractor. You just have to get it into the right gear.|One game, then I still have to check on the school bus.} #sprecher:joss #stimmung:laechelt
+ [Sit down and play]
    {lehreFalkeUndBisonOffen: -> lehre_joss}
    ~ beginnePartie("hochebene.falkeJoss")
    -> END
+ [“Later.”]
    -> END


=== joss ===
{not amplatz: -> joss_unterwegs}
{jossGetroffen: -> joss_alltag}
~ jossGetroffen = true
Next to the school is an old workshop. Something clatters under the school bus out front. #sprecher:erzaehler
Just a sec! #sprecher:joss #stimmung:ueberrascht
A man rolls out on a creeper, oil on his forehead. #sprecher:erzaehler
Joss Vell. I keep the bus alive, the tractors and the school's heating. #sprecher:joss #stimmung:laechelt
Everything that's older than me. #sprecher:joss #stimmung:laechelt
* [Listen]
- Last year a guy from Perfect Move came up here. Suit, new shoes. #sprecher:joss #stimmung:nachdenklich
He wanted to turn Falcon and Bison into an app. With a rating after every move. #sprecher:joss #stimmung:nachdenklich
I told him: around here your great-aunt tells you after every move what you did wrong. That's enough. #sprecher:joss #stimmung:lacht
He didn't laugh. His shoes weren't new anymore afterward, either. #sprecher:joss #stimmung:lacht
Up here everything's dust. #sprecher:joss #stimmung:lacht
{not abschiedGesehen:
    A man who knows what he won't sell. Rare. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== joss_alltag ===
{annekSchachGelernt:
    {~Chess has too many rules for too few pieces. But Annek has a board in the teachers' lounge now, and I lose every lunch.|The bus needs a new starter. The starter needs a miracle.|Kira made the falcon in shop class, better than mine back then. Don't tell her.} #sprecher:joss #stimmung:lacht
- else:
    {~Chess has too many rules for too few pieces. At least Falcon and Bison has animals.|The bus needs a new starter. The starter needs a miracle.} #sprecher:joss #stimmung:lacht
}
-> END

// ---------------------------------------------------------------- Gegenstände

=== steintisch ===
{kiraGetroffen:
    The squares are carved into the stone table, half weathered away. Next to them someone has written in chalk: “Kira 14, Cousin 3.” #sprecher:erzaehler
- else:
    A flat stone like a table, with carved squares. Eight by eight. #sprecher:erzaehler
}
-> END

=== werkstatt ===
// Befund des Autors 13.12.2026 (Foto 21): nur, was man von außen sieht, hört und riecht.
{~The workshop door is shut. A radio plays faintly through the plank wall.|Outside the door it smells of oil and fresh wood shavings.|A strip of light falls through the cracks in the plank wall. Inside, tools clatter.} #sprecher:erzaehler
-> END

=== aushang ===
Notes hang on the school bulletin board: “Basketball Tuesdays,” “Summer bus schedule,” and “School Falcon and Bison tournament, sign up with Ms. Vell.” #sprecher:erzaehler
{annekSchachGelernt:
    Below them, brand new and in marker: “Chess club, Fridays. Beginners welcome. The teacher too.” #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Rückweg

=== zurueck ===
The gravel road leads back to Summit City. Behind you a falcon circles over the rock towers. #sprecher:erzaehler
-> END

// >>> Runde 6 (mittel-4)
VAR finchFiguren = 0
VAR buchseiten = 0
EXTERNAL beginneAufgaben(runde)
VAR diplomBegonnen = false
VAR diplomFertig = false
VAR diplomBestanden = false
VAR gefundenSeite03 = false
VAR gefundenFinchTurmB = false
VAR ambroseSprichtWieder = false

// ---------------------------------------------------------------- Ereignis: Das Bauerndiplom (Dokument 15, 2.9)
// Nach der Begegnung mit den Vells, sobald Annek Schach gelernt hat. Vorher hängt nur das Plakat
// „Diplomtag“ auf dem Schulhof. Die Aufgabenwahl je Kind (drei Aufgaben zur Wahl) kommt mit einer
// eigenen Partieform; bis dahin stellt Annek eine Aufgabenrunde (hochebene.diplom).
// Buchbezug der Aufgabenwahl: Kapitel 12 (Trainingsmethodik), nicht Kapitel 3 wie in Dokument 15; die
// Buchseite Kapitel 3 (Gambits) an der Fahnenstange ist ein eigener Fund.

=== ereignis_diplom ===
{
- not annekSchachGelernt:
    The poster says “Diploma Day – coming soon!” Nothing is set up yet. #sprecher:erzaehler
    -> END
- not diplomtagAufgebaut:
    The poster now says “Diploma Day – tomorrow!” #sprecher:erzaehler
    -> END
- diplomFertig:
    Kira has taped her diploma to the bleachers. With a falcon and a bison. #sprecher:erzaehler
    -> END
- diplomBestanden: -> diplom_ende
- diplomBegonnen: -> diplom_nochmal
}
-> diplom_start

=== diplom_start ===
~ diplomBegonnen = true
Today is Diploma Day. And I'm still a beginner myself. #sprecher:annek #stimmung:laechelt
Do you want to be the examiner? #sprecher:annek #stimmung:laechelt
Three kids, three puzzles. Pick one for each that they can manage, not the hardest one. #sprecher:annek #stimmung:nachdenklich
I drew the diplomas! With a falcon and a bison. #sprecher:kira #stimmung:laechelt
-> diplom_runde

// Wiederkehr nach der Runde (Rückmeldung, Wunsch des Autors, 19.11.2026): Vorher startete die Runde
// ohne Wahl sofort neu, nach einem Fehlversuch also gleich noch einmal.
=== diplom_nochmal ===
One kid got stuck on their puzzle. Maybe it was too hard after all. #sprecher:annek #stimmung:nachdenklich
Pick again. Not the hardest, remember? #sprecher:annek #stimmung:laechelt
+ [Examine again]
    -> diplom_runde
+ [“Later.”]
    The kids are waiting. They'll play Falcon and Bison in the meantime. #sprecher:kira #stimmung:lacht
    -> END

=== diplom_runde ===
~ beginneAufgaben("hochebene.diplom")
-> END

=== diplom_ende ===
{diplomFertig: -> END}
~ diplomFertig = true
All three passed. And I learned something too. #sprecher:annek #stimmung:laechelt
I drew one extra. For the examiner. #sprecher:kira #stimmung:laechelt
~ gibFund("diplomKira")
{ambroseSprichtWieder:
    {not abschiedGesehen:
        Three diplomas, and the teacher learns along with them. At my school they'd have called that disorder. #sprecher:ambrose #stimmung:lacht
    }
}
-> END

// ---------------------------------------------------------------- Funde und Ansehen

=== seite03 ===
{seite03Gezaehlt:
    There's nothing left at the foot of the flagpole. #sprecher:erzaehler
    -> END
}
At the foot of the flagpole a loose page flutters in the wind, with a single chess diagram. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Underneath, in pencil: “A pawn given away so the pieces come into play faster.” #sprecher:erzaehler #brett:fund.seite03
~ seite03Gezaehlt = true
~ buchseiten = buchseiten + 1
~ gibFund("seite03")
-> END

=== finch_turm_b ===
{finchTurmBGezaehlt:
    There are only balls and jump ropes in the box. #sprecher:erzaehler
    -> END
}
A chalk finch is drawn on the pavement in front of the crates. Between the crates lies a white boxwood rook. #sprecher:erzaehler
~ finchTurmBGezaehlt = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchTurmB")
-> END

=== pferd ===
A brown horse stands at the fence eating hay. It looks at you as if it's about to jump the fence. #sprecher:erzaehler
But it doesn't. #sprecher:erzaehler
-> END

=== schild_schule ===
A notice says: “School, 1/4 mile.” Someone has drawn a little bison underneath. #sprecher:erzaehler
-> END

=== bus ===
The yellow school bus. A forgotten pocket chess set lies on the back seat. #sprecher:erzaehler
-> END
// <<< Runde 6 (mittel-4)

// Ereignisfolge (Wunsch des Autors, 8.12.2026): Der Schulhof wird über Nacht umgebaut. Die Fassung
// gilt erst beim nächsten Betreten (orte.json `fassung_beim_betreten`); dieser Eingang erzählt es.
=== diplomtag_aufgebaut ===
Overnight they have rebuilt the schoolyard: a grandstand of planks, stone tables with boards. #sprecher:erzaehler #uhr:morgen #szenenbild:brueckeSchulhofNacht
Kira comes running across the yard, a stack of painted diplomas in her hands. #sprecher:erzaehler #szenenbild:aus #schwenk:30,28 #gehe:kiraSchule>30,28>rennt
~ diplomtagAufgebaut = true
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== annek_unterwegs ===
{
- tageszeit == "abend":
    {annekGetroffen:Annek|A woman in a track jacket} is standing by the rock towers, watching the light on the stone. #sprecher:erzaehler
    In the evening I don't calculate. I look. Tomorrow morning at the school. #sprecher:annek #stimmung:laechelt
- else:
    {annekGetroffen:Annek|A woman in a track jacket} is standing in the gym, picking the balls up off the floor. #sprecher:erzaehler
    The board won't run away. Balls first, then fractions. #sprecher:annek #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== kira_unterwegs ===
{
- tageszeit == "tag":
    {kiraGetroffen:Kira|A girl in a denim jacket} is standing in the schoolyard, eating an apple down to the stem. #sprecher:erzaehler
    Lunch. At one I'm back at the rock towers. #sprecher:kira #stimmung:froh
- else:
    {kiraGetroffen:Kira|A girl in a denim jacket} is standing in the gym, throwing a ball against the wall, always at the same spot. #sprecher:erzaehler
    Forty-eight. Forty-nine. Tomorrow at the rock towers, we'll play there. #sprecher:kira #stimmung:froh
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== joss_mittag ===
{jossGetroffen:Joss|A man with oil on his forehead} is standing by a red stone at the rock towers, eating a sandwich out of its paper. #sprecher:erzaehler
Lunch. The bus can manage an hour without me. Then back to the workshop by the school. #sprecher:joss #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_kira ===
A practice game first? Then my falcon will behave, and it doesn't count. #sprecher:kira #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginneLehrpartie("hochebene.falkeUndBison")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginnePartie("hochebene.falkeUndBison")
    -> END

=== lehre_kira_danach ===
{lehrpartieAusgang:
- "sieg": You used both of them well. Don't tell my cousin. #sprecher:kira #stimmung:froh
- "remis": A draw. That took my cousin months. #sprecher:kira #stimmung:laechelt
- "abgebrochen":
    ~ lehreFalkeUndBisonOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:kira #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Had enough already? The falcon hasn't really flown yet.|It almost behaved. Bring your falcon in earlier, then you'll have it when you need it.} #sprecher:kira #stimmung:nachdenklich
}
Ready for one that counts? #sprecher:kira #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("hochebene.falkeUndBison")
    -> END
+ [“Not now.”]
    -> END

=== lehre_joss ===
When an engine is new, you break it in. Just one slow game, and it doesn't count. #sprecher:joss #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginneLehrpartie("hochebene.falkeJoss")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginnePartie("hochebene.falkeJoss")
    -> END
