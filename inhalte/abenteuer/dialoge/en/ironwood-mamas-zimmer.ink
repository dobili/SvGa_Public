VAR wetter = ""
// Ort: Mamas altes Zimmer im Reihenhaus von Oma Ruth, Elm Street, Ironwood (Akt 2).
// Figur: Oma Ruth. Gegenstände: Medaille, Partieformular von 2001 (Auslöser partieformular2001).
//
// Szene 39 der Story-Bibel, zweiter Teil (akt2.fotoGefunden): Oma Ruth öffnet Mamas Zimmer; das
// Foto von 2001 ist der Gegenstand der Hauptquest ironwood.mamasFinale (Wirkung in quests.json)
// und zugleich ein Fund fürs Album (gibFund). {held} zeigt es Mama zu Hause in der Küche
// (maple-falls-wohnzimmer.mama_foto, Roman Kapitel 27); danach spielt Mama in der Kantine.
// Im selben Besuch gibt Oma Ruth Mamas Turnierheft (Szene 39a, oma_ruth_heft; Roman, Kapitel 25).
// Einstiege wie in orte.json: oma_ruth, medaille, partieformular.

EXTERNAL gibFund(kennung)
EXTERNAL reise(karte, ausloeser)

VAR held = "Du"
VAR fotoGefunden = false
VAR medailleGesehen = false
VAR partieformular2001Gesehen = false
VAR turnierheftBekommen = false
VAR mamaFotoGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue: die App setzt amplatz beim Ansprechen (regeln/ortstreue.ts).
VAR amplatz = true
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== oma_ruth ===
{not amplatz: -> oma_ruth_unterwegs}
// Kapitel 25 (Roman): Oma Ruth kennt {held}, zuletzt gesehen mit sechs (Mama meidet Ironwood;
// Entscheidung 17.11.2026, Dialogprüfung Akt 2); die Umarmung auf der Schwelle, dann Mamas Thema
// (Klangplan S36, `mama`), das am leeren Blatt nach vier Tönen abbricht. Das Heft gibt sie im
// selben Besuch (oma_ruth_heft); wer früher schon hier war, bekommt es beim nächsten Mal.
{fotoGefunden and not turnierheftBekommen: -> oma_ruth_heft}
{fotoGefunden and not mamaFotoGesehen:
    The evening bus leaves soon. Show her the photo. #sprecher:omaRuth #stimmung:laechelt
    -> oma_ruth_heft.heimfahrt
}
{fotoGefunden:
    {~Your mother was the quietest child on the street. Except when she won.|I've left her room the way it was, in case she ever wants to sleep here again.|You've grown again. That ought to be illegal.} #sprecher:omaRuth #stimmung:laechelt
    -> END
}
~ fotoGefunden = true
The woman who opens the door is small and has Mom's chin. #sprecher:erzaehler #gehe:omaRuth>held
She looks at you and says nothing. #sprecher:erzaehler #pause:2
Then she pulls you close. She smells of Mom's old laundry soap, the one from back then. #sprecher:erzaehler #musik:mama
The last time you were here, you were six. And look at you now. #sprecher:omaRuth #stimmung:laechelt
That ought to be illegal. #sprecher:omaRuth #stimmung:laechelt
She makes hot chocolate and asks Juno questions as if Juno were the guest of honor. Juno answers every one. #sprecher:erzaehler #gehe:omaRuth>4,4
// Spieltest Akt 2 (8.12.2026, Bündel G): Das Zimmer liegt neben der Küche (Szene ironwood-mamas-zimmer);
// Oma Ruth und {held} gehen hinüber, statt in der Küche vom Zimmer zu erzählen.
Come. I'll show you something. #sprecher:omaRuth #stimmung:laechelt
She'll be mad at me. Let her. #sprecher:omaRuth #stimmung:laechelt #gehe:omaRuth>11,10>nebenbei #schwenk:omaRuth
Mom's old room, right next to the kitchen. From back then you only remember the hot chocolate, not this door. #sprecher:erzaehler #gehe:held>10,10 #schwenk:held
A narrow bed with a purple blanket, a desk, a wardrobe. All still there. #sprecher:erzaehler
// Bild und Satz (Hauptchat, 23.12.2026): Das Bild zeigt das Foto gerahmt an der Wand, nicht in der Schublade.
Grandma Ruth points at a framed photo on the wall, then takes it down and hands it to you: a girl, hands tucked into her sleeves, bent over a board. #sprecher:erzaehler #bild:foto2001
“State Youth Championship 2001. Final. Laura M., Steelworkers' Club Ironwood.” #sprecher:erzaehler
~ gibFund("foto2001")
She looks so sure of herself. #sprecher:erzaehler #bild:aus #pause
// Lektorat Akt 2 (17.11.2026): Das Formular ist damit gesehen; beim Ansehen danach kommt nur
// noch der kurze Satz, nicht dieselbe Beschreibung ein zweites Mal.
~ partieformular2001Gesehen = true
On the wall, under glass, hangs a score sheet. Move thirty-three is circled, pressed so hard the paper is almost worn through. #sprecher:erzaehler #bild:partieformular2001
She framed it and never looked at it again. #sprecher:omaRuth #stimmung:nachdenklich #bild:aus
Your mother was the quietest child on the street. Except when she won. #sprecher:omaRuth #stimmung:laechelt
Then you could hear her all the way to the factory gate. #sprecher:omaRuth #stimmung:laechelt
Joe says in thirty years he never had another one like her. Then came the final. #sprecher:omaRuth #stimmung:nachdenklich
She missed something, a bishop. #sprecher:omaRuth #stimmung:nachdenklich
She came home and carried the case with the pieces down to the basement. #sprecher:omaRuth #stimmung:traurig
* [“And Big Joe?”]
- Joe waited three days, then he rang the bell. I told him she didn't want to see anyone. #sprecher:omaRuth #stimmung:bitter
He thought he was giving her time. She thought he was disappointed. #sprecher:omaRuth #stimmung:nachdenklich
That's how twenty-five years went by. Two stubborn mules. #sprecher:omaRuth #stimmung:nachdenklich
Take the photo with you. Show it to her. #sprecher:omaRuth #stimmung:nachdenklich
-> oma_ruth_heft

// Szene 39a: Mamas Turnierheft (Gegenstand notizbuch, Quest ironwood.turnierheft gibt ihn).
=== oma_ruth_heft ===
~ turnierheftBekommen = true
She pulls open the desk drawer. A notebook, thick, blue, its corners worn. #sprecher:erzaehler
Every page a game. Date, opponent, result. #sprecher:erzaehler #bild:blaues_heft
Below that, three sentences: “What I learned.” #sprecher:erzaehler
“Not with the queen first.” #sprecher:erzaehler
“When I attack, I don't see anything else. Watch out!!” #sprecher:erzaehler
“Patience isn't waiting. Patience is looking.” #sprecher:erzaehler
The handwriting grows up. The last page written on: “Final. May 12, 2001.” Below it the heading. #sprecher:erzaehler
And below that, nothing. After it only empty pages. #sprecher:erzaehler #musik:aus #szenenbild:omaRuthHeft
More than half the notebook. #sprecher:erzaehler #pause:2
She left it here with me. I think she wanted someone to keep writing. #sprecher:omaRuth #stimmung:nachdenklich
// Plausibility act 2 (11.12.2026): the notebook was never handed over, yet the journal carries it afterwards.
She puts it in your hands. #sprecher:erzaehler #szenenbild:aus
Take it with you. Maybe you'll keep writing. Or she will. #sprecher:omaRuth #stimmung:laechelt
Outside, the sky over the steelworks flares orange. The roar arrives a breath later. #sprecher:erzaehler #licht:ironwood #klang:hochofen
{not ambroseDa(): -> heimfahrt}
Three sentences after every game. Your mother was a tidy player, {held}. #sprecher:ambrose #stimmung:still
I never was. I didn't write my defeats down. #sprecher:ambrose #stimmung:nachdenklich
I learned them by heart. #sprecher:ambrose #stimmung:nachdenklich
* [“What do you do with it?”]
- With a half-empty notebook? You write in it. #sprecher:ambrose #stimmung:laechelt
What else. #sprecher:ambrose #stimmung:laechelt
-> heimfahrt

// Kapitel 27 beginnt zu Hause: Das Foto gehört auf den Küchentisch (maple-falls-wohnzimmer.mama_foto).
// Szenenbild (30.11.2026): der Abendbus vor dem Glühen des Werks, dann die Küche zu Hause.
= heimfahrt
* [Take the evening bus home]
    Until the bus leaves, the old museum guide takes you into the hall. In a new display case stands a miner's lamp; the little card in front of it is still blank. #sprecher:erzaehler #szenenbild:brueckeMuseumVitrine
    Juno stands in front of the steam engine for a long time and writes nothing in her journal. That is rare for her. #sprecher:erzaehler #szenenbild:brueckeMuseumHalle
    The evening bus rumbles along the country road. The sky over the steelworks glows orange for a long time. #sprecher:erzaehler #szenenbild:abendbusIronwood #uhr:abend
    ~ reise("mapleFalls.wohnzimmer", "haustuer")
    -> END
* [Stay a little longer]
    -> END

=== medaille ===
// Lektorat 19.11.2026: Vor der Begrüßung führt Oma Ruth erst herein (oma_ruth); vorher wäre die
// Beschreibung danach doppelt und die Führung ins Zimmer falsch.
{not fotoGefunden:
    Grandma Ruth is waiting in the kitchen. Say hello first. #sprecher:erzaehler #schwenk:omaRuth
    -> END
}
{medailleGesehen:
    The silver medal turns slowly on its ribbon as you walk past. #sprecher:erzaehler
    -> END
}
~ medailleGesehen = true
A medal hangs on the wardrobe from a blue ribbon. Silver. #sprecher:erzaehler
{ambroseDa():
    Silver. A defeat you hang on the wall is a brave one. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== partieformular ===
{not fotoGefunden:
    Grandma Ruth is waiting in the kitchen. Say hello first. #sprecher:erzaehler #schwenk:omaRuth
    -> END
}
{partieformular2001Gesehen:
    Under the glass, the circle around move thirty-three. #sprecher:erzaehler
    -> END
}
~ partieformular2001Gesehen = true
Under glass, a score sheet. Moves in two columns, in a handwriting you know, only rounder, younger. #sprecher:erzaehler #bild:partieformular2001
Move thirty-three is circled. Pressed so hard the paper is almost worn through. #sprecher:erzaehler
-> END

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Nachmittags sitzt Oma Ruth auf einer Bank am
// Platz in der Sonne. Ihr erster Besuch mit dem Foto hält sie mit fest_wenn zu Hause.
=== oma_ruth_unterwegs ===
Grandma Ruth sits {wetter == "schnee":all bundled up on a bench|on a bench in the sun}, knitting something gray. #sprecher:erzaehler
An hour here every afternoon. It's cramped inside, not out here. Come by later, there'll be hot chocolate. #sprecher:omaRuth #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
