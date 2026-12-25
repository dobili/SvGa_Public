// Nebenort N2 Schleusendorf Lockport, Außenkarte (Akt 2; 14_Akt2_Leben_teil1.md, Abschnitt 4).
//
// Sperre S3: Herbstwartung am Untertor, das Geländer des Stegs ist abgeschraubt. Imogen Rourke
// führt {held} erst hinüber, wenn die Rätseltafel am Nordufer gelöst ist (Runde
// lockport.tafelSchleuse, zwei Gabeln). Der Steg ist ein Übergang auf derselben Karte mit
// `wenn: lockportSteg`; diese Variable setzt der Knoten steg_s3 selbst, sobald die Tafel bestanden
// ist.
// Nebenaufgaben (alle klein): L1 Kahnrennen (Kapitän Ruben, Runde lockport.kahnrennen), L2 Taue
// (Henriks Boot, Runde lockport.taue, Gummistiefel über die Quest), L3 Post für den Kapitän
// (Brief von Big Joe aus Ironwood, Variable briefFuerRuben; danach lastkahnFrei).
// Lohn des ganzen Ortes: Imogen gibt die Karte „Auszeit“, wenn alle drei erledigt sind.
// Einstiege wie in orte.json: tafel_schleuse, steg_s3, kai, henriks_boot, lastkahn (Rückfahrt mit der
// Ashford Belle nach Riverton oder Ironwood, erst ab lastkahnFrei; Hinfahrt an den Anlegern dort).

EXTERNAL beginneAufgaben(runde)
EXTERNAL gibKarte(kennung)
EXTERNAL reise(karte, ausloeser)
EXTERNAL zahle(muenzen)

VAR held = "Du"
VAR lockportTafelSchleuseBestanden = false
VAR lockportKahnrennenBestanden = false
VAR lockportTaueBestanden = false
VAR lockportSteg = false
VAR imogenGetroffen = false
VAR rubenGetroffen = false
VAR kahnrennenErledigt = false
VAR taueAngenommen = false
VAR taueErledigt = false
VAR briefFuerRuben = false
VAR postErledigt = false
VAR lastkahnFrei = false
VAR muenzen = 0
VAR auszeitErhalten = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue: die App setzt amplatz und tageszeit beim Ansprechen (regeln/ortstreue.ts).
VAR amplatz = true
VAR tageszeit = "tag"
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Rätseltafel und Imogen (S3)

=== tafel_schleuse ===
{not amplatz: -> imogen_unterwegs}
{kahnrennenErledigt && taueErledigt && postErledigt && not auszeitErhalten: -> auszeit}
{lockportTafelSchleuseBestanden: -> tafel_geloest}
{imogenGetroffen: -> tafel_angebot}
~ imogenGetroffen = true
Next to the board stands a woman with a bunch of keys on her belt. #sprecher:erzaehler
Imogen Rourke, lockkeeper. First the water, then the boat. #sprecher:imogen #stimmung:nachdenklich
-> tafel_angebot

=== tafel_angebot ===
The footbridge is closed, autumn maintenance. Anyone who can keep an eye on two things at once may cross with me. #sprecher:imogen #stimmung:nachdenklich
Here's the board. #sprecher:imogen #stimmung:nachdenklich
+ [Solve the board]
    ~ beginneAufgaben("lockport.tafelSchleuse")
    -> END
+ [Later]
    The water waits. So do I. #sprecher:imogen #stimmung:nachdenklich
    -> END

=== tafel_geloest ===
// Probelauf act 3 (23.12.2026): afterwards she still said she was about to screw the railing back on.
{lockportSteg:
    The railing is back on, the footbridge is open. Go ahead, walk across. #sprecher:imogen #stimmung:laechelt
    -> END
}
~ lockportSteg = true
Two targets with one move. I'll screw the railing back on, then the footbridge is open. #sprecher:imogen #stimmung:nachdenklich
-> END

=== auszeit ===
~ auszeitErhalten = true
Imogen rings the bell at the lock house, once, for you. #sprecher:erzaehler
First the water, then the boat. Sometimes you have to wait until the chamber is full. #sprecher:imogen #stimmung:nachdenklich
~ gibKarte("auszeit")
-> END

// ---------------------------------------------------------------- Steg über das Untertor (S3)

=== steg_s3 ===
{lockportTafelSchleuseBestanden:
    ~ lockportSteg = true
    // Befund 41 des Autors (10.12.2026): Seit S2 den Steg begehbar machte, läuft dieser Zweig nur noch
    // in der gesperrten Fassung; ohne Imogen und ohne Sprung.
    The footbridge is open again. Under the planks, the water rushes through the gate. #sprecher:erzaehler
    -> END
}
The footbridge railing lies unscrewed on the wall. A sign: “Autumn maintenance. Crossing only with the lockkeeper.” #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Kapitän Ruben am Kai (L1, L3)

=== kai ===
{not amplatz: -> ruben_unterwegs}
{rubenGetroffen: -> kai_auswahl}
~ rubenGetroffen = true
A man in a skipper's cap stands on the quay, looking over at his barge. #sprecher:erzaehler
Ruben Castellano. Captain of the Ashford Belle. #sprecher:ruben #stimmung:laechelt
A barge that doesn't sail is a house without people. #sprecher:ruben #stimmung:laechelt
-> kai_auswahl

=== kai_auswahl ===
{briefFuerRuben && not postErledigt: -> post_abgeben}
{lockportKahnrennenBestanden && not kahnrennenErledigt: -> kahnrennen_geloest}
{not kahnrennenErledigt: -> kahnrennen_angebot}
{lastkahnFrei:
    // Befund 37 des Autors (10.12.2026): Wer Ruben anspricht, bekommt die Fahrt von ihm selbst.
    The Belle has work again. Riverton, Lockport, Ironwood, like the old days. #sprecher:ruben #stimmung:laechelt
    -> lastkahn_fahrt
  - else:
    Two targets, one shot. That's how you take aim. #sprecher:ruben #stimmung:laechelt
    That's also how you fork. #sprecher:ruben #stimmung:laechelt
}
-> END

=== kahnrennen_angebot ===
// Prüfrunde 25.12.2026 (N36): Kähne und Kinder sind nicht im Bild; Ruben erzählt, was nachher kommt.
Later on, the kids from the quay are racing three toy barges, made of wood. #sprecher:ruben #stimmung:laechelt
Finn built the big one. I'm the referee. Whoever hits two barges with one move at the board gets to fire the starting signal. #sprecher:ruben #stimmung:laechelt
+ [To the chalkboard]
    ~ beginneAufgaben("lockport.kahnrennen")
    -> END
+ [Later]
    The barges aren't going anywhere. Except downstream. #sprecher:ruben #stimmung:laechelt
    -> END

=== kahnrennen_geloest ===
~ kahnrennenErledigt = true
Three for three. Then you get to give the signal later. #sprecher:ruben #stimmung:froh
Once all the kids are there, you clap your hands. The barges drift off; Finn's barge spins once and wins anyway. #sprecher:erzaehler
-> END

=== post_abgeben ===
A letter? For me? #sprecher:ruben #stimmung:ueberrascht
* [Give him the letter from Big Joe]
    -> post_geloest

=== post_geloest ===
~ postErledigt = true
~ lastkahnFrei = true
Ruben reads, then laughs so loud the gulls take off. #sprecher:erzaehler
A load of steel girders. As long as Joe's in charge, the Belle sails again. #sprecher:ruben #stimmung:froh
{ambroseDa():
    A letter can move a whole ship. #sprecher:ambrose #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Henriks Boot (L2)

=== henriks_boot ===
{taueErledigt: -> boot_danach}
{lockportTaueBestanden: -> taue_geloest}
{taueAngenommen: -> boot_taue}
A rowboat, tied up with four ropes every which way. Someone knotted those with a lot of patience. #sprecher:erzaehler
-> END

=== boot_taue ===
Henrik's rowboat hangs on four ropes. Untie the wrong one and it all tips over. #sprecher:erzaehler
+ [Look at the ropes]
    ~ beginneAufgaben("lockport.taue")
    -> END
+ [Later]
    -> END

=== taue_geloest ===
One rope after another, and the boat is free. #sprecher:erzaehler
Henrik has run over from the inn and is already standing next to the boat. #sprecher:erzaehler #schwenk:henrikKai
So you won't get wet feet next time you're in a boat. I've got two pairs. #sprecher:henrik #stimmung:laechelt
He presses a pair of rubber boots into your hands. #sprecher:erzaehler #gehe:henrikKai>held
Then you pull the boat up onto the quay together. #sprecher:erzaehler
// Erst jetzt erledigt: Henrik steht als Figur am Boot, solange die Taue offen sind (12.12.2026).
~ taueErledigt = true
-> END

=== boot_danach ===
Henrik's boat lies keel-up on the quay, ready for winter. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ansehen

=== pumpe ===
The old village well with a crank. Turn it and you get cold water and squeaking ears. #sprecher:erzaehler
-> END

=== glocke ===
A brass bell hangs from a post on the bank. Imogen rings it for every barge that comes. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Lastkahn (nach L3)

=== lastkahn ===
{not lastkahnFrei:
    The Ashford Belle lies moored at the quay. Without a job she's going nowhere. #sprecher:erzaehler
    -> END
}
Ruben calls over from the quay. #sprecher:erzaehler
-> lastkahn_fahrt

=== lastkahn_fahrt ===
The Belle's about to cast off. 5 coins a trip. Where to? #sprecher:ruben #stimmung:laechelt
* {muenzen < 5} [Come aboard (5 coins)]
    You don't have enough coins. Ruben shrugs. #sprecher:erzaehler
    Come back when you've got the fare. #sprecher:ruben #stimmung:laechelt
    -> END
* {muenzen >= 5} [To Riverton (5 coins)]
    ~ zahle(5)
    The barge glides out of the lock into the canal. The poplars drift slowly past. #sprecher:erzaehler #szenenbild:kahnPappeln
    ~ reise("riverton.aussen", "anlegerSchild")
    -> END
* {muenzen >= 5} [To Ironwood (5 coins)]
    ~ zahle(5)
    The barge follows the canal east until the smokestacks of the works appear. #sprecher:erzaehler #szenenbild:kahnWerk
    ~ reise("ironwood.aussen", "anleger")
    -> END
* [Stay here]
    The Belle won't wait forever. But today she will. #sprecher:ruben #stimmung:laechelt
    -> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== kahnrennen_rueckmeldung ===
{lockportKahnrennenBestanden: -> kai}
Missed. Like that, the barges would drift every which way. #sprecher:ruben #stimmung:laechelt
Try the board again if you like. No starting signal, no race. #sprecher:ruben #stimmung:laechelt
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== tafel_rueckmeldung ===
{lockportTafelSchleuseBestanden: -> tafel_schleuse}
Only one of the two in sight. That's not enough for the footbridge. #sprecher:imogen #stimmung:nachdenklich
The board's still hanging. So am I. #sprecher:imogen #stimmung:nachdenklich
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== taue_rueckmeldung ===
{lockportTaueBestanden: -> henriks_boot}
A rope slips, the boat nearly tips. Held just in time. #sprecher:erzaehler
Take another look at the knots before you untie the next one. #sprecher:erzaehler
-> END

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Imogen und der Schiffer essen mittags im
// Gasthaus und sitzen abends noch eine Weile dort. Dort erzählt ihr Dialog nicht von Schleuse und Kai.
=== imogen_unterwegs ===
Imogen sits in the inn over a bowl of soup, her key ring beside it. #sprecher:erzaehler
{tageszeit == "abend":Quitting time. The lock is asleep, the board's still hanging outside. I'll be back there first thing tomorrow.|Lunch. The lock can wait, and so can the board. Come and find me at the board later.} #sprecher:imogen #stimmung:laechelt
-> END

=== ruben_unterwegs ===
The skipper stands in the inn, a mug of coffee in his hand, looking over at the bowling lane. #sprecher:erzaehler
The barge won't run off. More's the pity. We'll talk more outside on the quay. #sprecher:ruben #stimmung:nachdenklich
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
