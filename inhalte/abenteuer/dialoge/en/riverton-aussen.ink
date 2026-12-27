// Ort: Riverton außen (Akt 2): Bahnhof, Brücke, Park mit Pavillon und Bildschirmtischen,
// Handyladen, geschlossene Fahrradwerkstatt (Story-Bibel, Abschnitt 10.2; Weltbeschreibung 5.4).
//
// Szenen der Bibel: 28 Ankunft (akt2.ankunftRiverton, Quest riverton.parkclub), 29 Die
// Bildschirmtische (Nova, Victor, Ambrose `fern`), 33 Der verrostete Schlüssel (Quest
// riverton.schuppen, Mrs. Albescu), Fund „Läufer aus Holz“ unter der Brücke.
// Einstiege wie in orte.json: Figuren albescu, nova, victor; Gegenstände bildschirmtische,
// handyladen, fund_laeufer; Übergänge ankunft_zu_fuss (vom Bahndamm, vor dem Wechsel), bahndamm
// (zurück), kanalweg (wenn nadelRiverton), wohnwagen_zu (wenn clubkampfRivertonBesprochen),
// schuppen_zu (wenn schuppenOffen).
// Die Ankunft läuft auch beim ersten Gespräch draußen, falls der Übergang sie nicht gezeigt hat.
//
// Runde 11 (13.11.2026): an den Roman zu Akt 2 angeglichen (roman/akt2_teil1.md und
// akt2_teil2.md, Kapitel 18 bis 22), Klang nach 21_Klangplan.md (Akt 2). Stufen der kleinen
// Geschichten in Riverton (Ortsblatt Riverton, Dokument 20): A bis zur Nadel von Riverton, B danach,
// C nach der Nadel von Ironwood, D nach dem Ende von Akt 3 (endeAkt3Gesehen).
//
// Variablen: nadelRiverton setzt die Hülle (Zahl, R42). schuppenOffen setzt albescu_schluessel,
// clubkampfRivertonBesprochen setzt riverton-pavillon.ink. gefundenSchluessel setzt die Hülle,
// sobald der Schlüssel am Steg in Cedar Creek gefunden ist (cedar-creek-aussen.fund_schluessel).

EXTERNAL gibFund(kennung)

EXTERNAL reise(karte, ausloeser)
EXTERNAL zahle(muenzen)
// Lastkahn (L3, 14_Akt2_Leben_teil1 4.3): lastkahnFrei setzt Lockport, wenn Ruben Big Joes Brief liest.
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
VAR lastkahnFrei = false
VAR muenzen = 0
VAR held = "Du"
VAR rivertonMontagGesehen = false
VAR ankunftRivertonGesehen = false
// Wer mit {held} geht (regeln/gefolge.ts), gesetzt in cedar-creek-aussen.ink (ende_akt1_bus).
VAR begleiter = ""
VAR novaGesehen = false
VAR victorRivertonGesehen = false
VAR bildschirmtischeGesehen = false
VAR albescuGetroffen = false
VAR gefundenSchluessel = false
VAR schuppenOffen = false
VAR fahrradErhalten = false
VAR holzlaeuferGefunden = false
VAR nadelRiverton = 0
VAR nadelCedarCreek = 0
VAR clubkampfRivertonBesprochen = false
// verbotGesehen setzt maple-falls-wohnzimmer.nicht_ironwood (Lektorat Akt 2).
VAR verbotGesehen = false
VAR ankunftIronwoodGesehen = false
VAR nadelIronwood = 0
VAR endeAkt3Gesehen = false
VAR eliGesehen = false
VAR tamsinEliErzaehlt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
// Wetter der Karte (oberwelt/kartenjahreszeit.ts): „schnee“ nach dem Kauf des Werks, sonst „regen“.
VAR wetter = ""
VAR ablauf = "szene"
VAR ausgangCapitalArenaFinale = ""
// Im letzten Sommerteil von Akt 3 (Fassung riverton-aussen-unterschriften) sind die Bildschirme aus (27.12.2026).
VAR nadelDesertSprings = 0
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Ankunft

=== ankunft_zu_fuss ===
{ankunftRivertonGesehen:
    The dirt road ends at Riverton station. {wetter == "schnee":It is snowing.|It is drizzling, as it almost always is here.} #sprecher:erzaehler #schwenk:bahnhof
    -> END
}
The dirt road beside the tracks ends at a red-brick station. It starts to rain. #sprecher:erzaehler #schwenk:bahnhof
-> ankunft

=== ankunft ===
// Kapitel 18: laut, nass, lebendig. Musik und Regen kommen von der Karte (riverton, regen).
~ ankunftRivertonGesehen = true
// Ab hier regelt orte.json (riverton.begleiter), wo Juno mitgeht; in Maple Falls ist sie wieder zu Hause.
~ begleiter = ""
Riverton smells of rain on stone. Beyond the park, brick row houses, red and sooty. #sprecher:erzaehler #schwenk:rv01ReihenhausZiegel
Somewhere a bus honks. Someone shouts across the street for an Earl. #sprecher:erzaehler
Two kinds of music come out of two windows and argue. #sprecher:erzaehler
I was born here. Well, almost. #sprecher:juno #stimmung:froh #schwenk:held
My cousin. She was born here. #sprecher:juno #stimmung:froh
On every lamppost a poster, clean and glossy against the wet stone: “Perfect Move Park. Chess for everyone. No waiting.” #sprecher:erzaehler #schwenk:rv12LaternePlakat
No waiting. As if the waiting weren't the best part. #sprecher:ambrose #stimmung:laechelt
// Wiedereinstieg (20.11.2026): Wer nach einer Pause mit Akt 2 beginnt, hört hier, worum es geht.
{nadelCedarCreek > 0:
    We've already got two pins. The third one's hanging somewhere here in the rain. #sprecher:juno #stimmung:froh
- else:
    The next pin is here. This time we're getting it. #sprecher:juno #stimmung:froh
}
My cousin says the real club plays in the park pavilion by the river. The boss is called Slick, and he talks faster than he moves. #sprecher:juno #stimmung:froh
-> END

// ---------------------------------------------------------------- Übergänge

=== bahndamm ===
Back onto the dirt road along the railroad embankment. The train would be faster, but the path is nicer. #sprecher:erzaehler
-> END

=== kanalweg ===
// Lektorat Akt 2 (17.11.2026): Der Kanalweg öffnet erst, wenn Mama den Zettel gesehen hat
// (orte.json, wenn nadelRiverton und verbotGesehen); so läuft Szene 38 zu Hause für alle.
{nadelRiverton > 0 and not verbotGesehen:
    A towpath runs along the canal toward Ironwood. #sprecher:erzaehler
    Home first. The coach's note is waiting for your mom. #sprecher:juno #stimmung:laechelt
    -> kanalweg_heim
}
{nadelRiverton > 0:
    The towpath along the canal leads to Ironwood. It's a good walk. #sprecher:erzaehler
    // Spieltest Akt 2 (8.12.2026, Bündel G): Wer schon in Ironwood war, hört keinen Erstbesuch.
    {ambroseDa() and not ankunftIronwoodGesehen:
        Ironwood. They say the air there smells of iron. #sprecher:ambrose #stimmung:laechelt
        Let's go. #sprecher:ambrose #stimmung:laechelt
    }
- else:
    A towpath runs along the canal toward Ironwood. #sprecher:erzaehler
    The pavilion first, {held}. If you leave a town before you've played there, you were never really there. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== kanalweg_heim ===
// Szenenbild (30.11.2026): dieselbe Zugfahrt im Regen wie aus der Bahnhofshalle (zugRegen).
* [To the station, and home by train]
    The train rolls along the embankment toward Cedar Creek, past fields and cedars. #sprecher:erzaehler #szenenbild:zugRegen
    That is the end of the line. The bus takes care of the last stretch to Maple Falls. #sprecher:erzaehler
    ~ reise("mapleFalls.wohnzimmer", "haustuer")
    -> END
* [Stay a while]
    -> END

=== wohnwagen_zu ===
// Spieler-Durchlauf (19.11.2026): Nach dem Clubkampf schickt die Quest zu Slick, der Wohnwagen
// öffnet aber erst nach dem Montag im Pavillon (riverton-pavillon.slick_alltag). Die Tür sagt
// deshalb, wo Slick jetzt ist, statt nur „niemand da“.
{
- rivertonMontagGesehen:
    The trailer door stands ajar. There's a light on inside. #sprecher:erzaehler
- nadelRiverton > 0:
    A trailer by the river. The door is shut; nobody's inside. #sprecher:erzaehler
    Slick is still over at the pavilion. You're more likely to find him there than here. #sprecher:erzaehler
- else:
    A trailer by the river. The door is shut; nobody's inside. #sprecher:erzaehler
}
-> END

=== schuppen_zu ===
{schuppenOffen:
    The shed door squeaks on its hinges. #sprecher:erzaehler
- else:
    A wooden shed behind the closed workshop. A rusty padlock keeps the door shut. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Mrs. Albescu

=== albescu ===
{not amplatz: -> albescu_unterwegs}
{
- not ankunftRivertonGesehen: -> ankunft
- not albescuGetroffen: -> albescu_erstes_treffen
- gefundenSchluessel and not schuppenOffen: -> albescu_schluessel
- schuppenOffen: -> albescu_alltag
- else: -> albescu_wartet
}

=== albescu_erstes_treffen ===
// Kapitel 20: Der Wandel trifft nicht nur das Schach (Räder kommen jetzt im Karton aus dem
// Handyladen); ihr Mann lebt nicht mehr. Juno fragt, weil sie mit jedem redet.
~ albescuGetroffen = true
Behind the park, a workshop with its shutter pulled down: “Albescu. Bicycles. Same-day repair.” The letters are peeling. #sprecher:erzaehler
In front of it a woman sits on a stool, her broom leaning against her knees, watching the wind push {wetter == "schnee":the snow|the leaves} across the square. #sprecher:erzaehler
Juno asks the way to a shop she isn't even looking for. The woman rests her chin on the broom handle. #sprecher:erzaehler
I closed in the spring. People order their bikes at the phone store now. #sprecher:albescu #stimmung:bitter
You type in a number, and three days later a box shows up. #sprecher:albescu #stimmung:bitter
Out back in the shed, everything is still the way my husband left it. I can't get in. #sprecher:albescu #stimmung:bitter
* [“Why not?”]
* [Listen]
- The key. He always kept it on his fishing vest. #sprecher:albescu #stimmung:nachdenklich
Two years ago he comes back from the creek near Cedar Creek, and the key is gone. #sprecher:albescu #stimmung:nachdenklich
He searched all summer. Then he said we'd get a new lock made. #sprecher:albescu #stimmung:nachdenklich
She pushes a leaf aside with the broom. #sprecher:erzaehler
We never got around to it. #sprecher:albescu #stimmung:bitter #pause:2
{gefundenSchluessel: -> albescu_schluessel}
-> END

=== albescu_wartet ===
{~The key is big and rusty, with a round handle. If you see it, you'll know it.|My husband fished everywhere, Cedar Creek most of all. He said the fish bite friendlier there.} #sprecher:albescu #stimmung:nachdenklich
-> END

=== albescu_schluessel ===
~ schuppenOffen = true
The key from the reeds. You'd forgotten it, the way you forget things that weigh nothing. #sprecher:erzaehler
You hold it out to her. She looks at it. #sprecher:erzaehler
She doesn't take it right away. #sprecher:erzaehler #pause:2
That's his. The round handle. #sprecher:albescu #stimmung:froh
I'd know it anywhere. #sprecher:albescu #stimmung:froh
She laughs, and at the same time wipes her eyes with the back of her hand. #sprecher:erzaehler
The lock sticks. It takes both of you and a drop of oil from a little can in her shirt pocket. #sprecher:erzaehler #klang:schloss
Then the door opens. #sprecher:erzaehler
// Anwesenheit (28.11.2026): Sie wartet im Schuppen am Rad (riverton.albescuSchuppen), bis du es
// genommen hast; draußen steht sie erst danach wieder (orte.json, wenn).
Mrs. Albescu goes ahead into the shed. #sprecher:erzaehler #gehe:albescu>schuppenTuer
-> END

=== albescu_alltag ===
// Kleine Geschichte Mrs. Albescu (Ortsblatt Riverton): B Schuppen offen, C sie repariert wieder
// Räder vor der Tür, D ein handgemaltes Schild.
{
- endeAkt3Gesehen:
    Mrs. Albescu waves a wrench. #sprecher:erzaehler
    I painted a sign: “Same-day repair.” It's still drying. #sprecher:albescu #stimmung:froh
    Chain slipping? Come here. #sprecher:albescu #stimmung:froh
- nadelIronwood > 0:
    In front of the workshop a bike stands upside down. Mrs. Albescu sits on a stool in front of it, turning the chain. #sprecher:erzaehler
    I don't need knees for this. Just time. #sprecher:albescu #stimmung:laechelt
- else:
    {fahrradErhalten:
        {~Does it ride well? I just adjusted the brakes again, in my head.|Oil the chain after it rains. It always rains here.} #sprecher:albescu #stimmung:laechelt
    - else:
        The shed is open. Go on in; at the back, under the tarp, there's something for you. #sprecher:albescu #stimmung:laechelt
    }
}
-> END

// ---------------------------------------------------------------- Nova und Victor

=== nova ===
// Kapitel 18: zwei Gesichter, Kamera an und aus; sie setzt sich in den Regen (Porträtfassung
// „Kamera aus“ gibt es noch nicht).
{
- not ankunftRivertonGesehen: -> ankunft
- novaGesehen:
    Nova stands in front of the stage, the microphone beside her. The cameras are gone. #sprecher:erzaehler
    She doesn't look up. #sprecher:erzaehler
    -> END
}
~ novaGesehen = true
At the microphone in front of the stage stands a girl in a white jacket with the company logo, smiling into the cameras. #sprecher:erzaehler
With Perfect Move, everyone trains like a champion! No waiting for an opponent, no bad days. #sprecher:nova #stimmung:froh
The table is always ready, always patient, always exactly as strong as you need it. #sprecher:nova #stimmung:froh
Then the red lights on the cameras go out. Her smile drops like something let go. #sprecher:erzaehler #pause:2
Can I just be quiet for a moment now? #sprecher:nova #stimmung:nachdenklich
* [Look at Juno]
* [Keep watching]
- She doesn't ask anyone. She steps back from the microphone and just stands there, hands in her pockets, {wetter == "schnee":in the snow|in the rain}. #sprecher:erzaehler
Nova Sinclair. State champion. #sprecher:juno #stimmung:ueberrascht
High school. She's never lost. #sprecher:juno #stimmung:ueberrascht
-> END

=== victor ===
// Kapitel 18: Victor spricht die Sätze des Vaters; kein freundlicher Satz vor Akt 3.
{
- not ankunftRivertonGesehen: -> ankunft
- victorRivertonGesehen: -> victor_alltag
}
~ victorRivertonGesehen = true
Next to the stage stands {rivale}, in the same white, hands clasped behind {rv_sein} back. Printed on {rv_sein} jacket: {rv_sein} name. #sprecher:erzaehler
{rv_Er} steps up to the microphone and says three sentences. They are {rv_sein} father's sentences. #sprecher:erzaehler #gehe:victor>41,20
Then {rv_er} comes over, not quickly. #sprecher:erzaehler #gehe:victor>held
{held}. #sprecher:victor #stimmung:kalt
{rv_Er} looks at your jacket. #sprecher:erzaehler
Two. #sprecher:victor #stimmung:bitter
* [“Two.”]
* [Say nothing]
- {rv_Er} nods, as if {rv_er} were entering a number in a list. Then {rv_er} looks over at the tables. #sprecher:erzaehler
They don't make mistakes. That's the point. #sprecher:victor #stimmung:bitter
// Gutachten K2.14: Victors Satz fällt in beiden Zweigen.
* [“And that's good?”]
    {rv_Er} doesn't answer right away. Those seconds again. #sprecher:erzaehler #pause:2
    My father says yes. #sprecher:victor #stimmung:nachdenklich
* [Look at the tables]
    You don't ask anything. {rv_Er} says it anyway, more quietly. #sprecher:erzaehler #pause:2
    My father says that's good. #sprecher:victor #stimmung:nachdenklich
- -> END

=== victor_alltag ===
{rivale} stands next to the stage, tapping on a tablet. Once {rv_er} glances over at the pavilion, then quickly away again. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Gegenstände

=== bildschirmtische ===
// Kapitel 18: sechs weiße Tische in einer Reihe, das einzige Gerade im Park. Ambrose sieht hin
// (Stimmung fern), nennt sie einen Rechenschieber mit Beleuchtung und sieht weiter hin.
{
- not ankunftRivertonGesehen: -> ankunft
// Im Nachspiel (orte.json, Fassung riverton-aussen-nachspiel) sind die Bildschirme fort (24.12.2026).
- ausgangCapitalArenaFinale != "":
    Wooden tables stand on the lawn now, a board with pieces on each. No cables, no screens. #sprecher:erzaehler
    -> END
- nadelDesertSprings >= 1:
    The screens on the lawn are dark. Nobody is sitting at them. #sprecher:erzaehler
    ~ bildschirmtischeGesehen = true
    -> END
- bildschirmtischeGesehen: -> bildschirmtische_wieder
}
Tables with screens stand on the lawn, {wetter == "schnee":in the driving snow|in the rain}.{nadelIronwood >= 1: Two of the screens are shattered.} #sprecher:erzaehler #musik:konzern.flaeche
Games are running on {nadelIronwood >= 1:the others|all of them}. {tamsinEliErzaehlt:Hardly anybody|Nobody} is sitting in front of them. #sprecher:erzaehler
The pieces move by themselves, like water running down a slope. #sprecher:erzaehler
* [“Ambrose?”]
    He doesn't turn around. #sprecher:erzaehler #geist:ambrose
* [Look]
- It didn't hesitate. Not once. #sprecher:ambrose #stimmung:fern
Twenty-eight moves. And in not one … #sprecher:ambrose #stimmung:fern #pause:2
A calculating machine that never doubts is no player. It's a slide rule with lights. #sprecher:ambrose #stimmung:bitter
He says it loudly, in his old voice. But he keeps watching. #sprecher:erzaehler
// Erst am Ende: Danach darf Eli an seinen Tisch kommen (orte.json, eli).
~ bildschirmtischeGesehen = true
-> END

=== bildschirmtische_wieder ===
Games run on {nadelIronwood >= 1:the unbroken screens|every screen}, move after move, without a pause. #sprecher:erzaehler #musik:konzern.flaeche
{ambroseDa():
    Ambrose watches. For a long time. #sprecher:erzaehler #geist:ambrose
}
-> END

// ---------------------------------------------------------------- Eli (kleine Geschichte)
// Neu im Roman (Kapitel 19, Dokument 19, Abschnitt 3): Der Tisch ist geduldig mit einem, der nicht
// reden mag. Eli spricht nicht; Stufen nach dem Ortsblatt Riverton. Seit 24.12.2026 sitzt er auf der
// Karte: am Bildschirmtisch (eli), am Rand bei der Brücke (eliBruecke), am Holztisch (eliHolztisch).
// Die Karte zeigt die Brücke von oben, deshalb „bei“ und nicht „unter“ der Brücke.
=== eli ===
~ eliGesehen = true
{
- endeAkt3Gesehen:
    Today Eli is playing at the wooden table by the bridge. {ausgangCapitalArenaFinale == "":Yesterday he sat at the screen; both are fine.|He doesn't miss the screen.} #sprecher:erzaehler
- nadelIronwood > 0:
    Eli sits off to the side by the bridge, looking over at the board on the wooden table. He says nothing. #sprecher:erzaehler
    He doesn't leave, either. #sprecher:erzaehler
- nadelRiverton > 0:
    Eli is sitting at the glowing table again. #sprecher:erzaehler
    Tamsin brought him a lemonade a while ago. #sprecher:erzaehler
- else:
    A small boy now sits at one of the tables, alone. The screen throws light on his face. #sprecher:erzaehler
    He doesn't look up. The table waits patiently for him to move. #sprecher:erzaehler
    Patient, that table, I'll give it that. More patient than me. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== handyladen ===
// Spieltest 8.12.2026 abends (Bildhelfer): Ambroses Blickpunkt beschreibt den Laden schon; hier nur
// noch das Schaufenster, ohne zweite Beschreibung.
In the window, under the Perfect Move logo: “Your personal trainer, starting today.” #sprecher:erzaehler
-> END

=== fund_laeufer ===
{holzlaeuferGefunden:
    It's quiet at the bridgehead. The street musician is playing somewhere else today. #sprecher:erzaehler
    -> END
}
~ holzlaeuferGefunden = true
At the bridgehead, where a street musician usually plays guitar, a bishop of pale wood lies on a crate. #sprecher:erzaehler
Next to it, a note in scrawly handwriting: “Found it here. Keep it, I only play guitar.” #sprecher:erzaehler
~ gibFund("holzlaeufer")
{ambroseDa():
    A bishop of pale wood, all alone. Someone has lost a whole set. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

// ---------------------------------------------------------------- Anleger am Kanalbecken (Runde 6)

=== anleger_schild ===
A tin sign hangs at the landing: “Barge Ashford Belle: Riverton – Lockport – Ironwood. Departures as announced.” #sprecher:erzaehler
-> anleger_fahrt

// Kapitän Ruben am Anleger (Figur mit wenn lastkahnFrei, 12.12.2026): direkt in den Fahrtteil.
=== ruben_anleger ===
-> anleger_fahrt

=== anleger_fahrt ===
{lastkahnFrei:
    The Belle lies at the landing. Captain Ruben sits on the quay next to the barge and raises a hand. #sprecher:erzaehler
    The trip costs 5 coins. #sprecher:ruben #stimmung:laechelt
    * {muenzen >= 5} [Take the Ashford Belle to Lockport (5 coins)]
        ~ zahle(5)
        // Szenenbild (Wunsch des Autors 30.11.2026): Die Fahrt bekommt einen Satz und ein Bild statt des stummen Sprungs.
        The Belle casts off. Poplars drift past until the Lockport lock comes into view. #sprecher:erzaehler #szenenbild:kahnPappeln
        ~ reise("lockport.aussen", "kai")
        -> END
    * {muenzen < 5} [Ride along (5 coins)]
        You don't have enough coins. Ruben grumbles. #sprecher:erzaehler
        Come back when you've got the fare. #sprecher:ruben #stimmung:laechelt
        -> END
    * [Stay here]
        -> END
- else:
    A boat is tied up at the landing, but nobody is on board. Nobody has announced anything. #sprecher:erzaehler
    -> END
}

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt albescu zu manchen Stunden
// woanders hin (Bank an der Kaimauer, nachts Bahnhofshalle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== albescu_unterwegs ===
{ablauf == "nacht": In the station hall Mrs. Albescu sits on a bench reading the timetable as if it were a novel. There's still chain grease on her fingers.|Mrs. Albescu sits on a bench by the quay wall, watching the boats. There's still chain grease on her fingers.} #sprecher:erzaehler
The workshop is closed. A bike that doesn't get finished today gets finished tomorrow. #sprecher:albescu #stimmung:nachdenklich
-> END

=== unterschriftenliste ===
Two old programs from the park tournament lie on the picnic table. On their backs Slick has written a petition against the takeover. Lots of names, some in children's handwriting. #sprecher:erzaehler
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
