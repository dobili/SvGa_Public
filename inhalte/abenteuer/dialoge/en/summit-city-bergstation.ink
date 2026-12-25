// Ort: Bergstation der Seilbahn über Summit City (Akt 4), Plattform mit Geländer über den Wolken
// (Story-Bibel Abschnitt 29, Weltbeschreibung 5.10).
//
// Szene 88 „An der Bergstation“: Victor nach seiner Niederlage gegen Ward; Wahl „Dann spielen wir“
// oder „Erzähl“, freie Partie (Begegnung summitCity.victorFrei, ohne Uhr, jeder Ausgang führt
// weiter), danach gibt Victor Hales Seite weiter (übergreifende Quest „Die fehlende Seite“, Akt 3
// Szene 57). Versteckter Fund Murmeltierpfeife.
// Einstiege wie in orte.json: victor, fund_pfeife.
//
// Variablen: ausgangSummitCityVictorFrei setzt die Hülle (R42), „abgebrochen“ zählt wie nicht
// gespielt; victorKriseGesehen setzt summit-city-huette.ink; die übrigen setzt diese Datei.
// Die Pfeife kommt über gibFund; Ink merkt sie sich selbst (pfeifeGefunden).

// Runde 11 (13.11.2026): Kapitel 51 nach dem Roman (roman/akt4_teil1.md): Victor im Hemd am
// Geländer über den Wolken, „Ich will einmal verlieren dürfen“, die Partie auf Junos Reisebrett
// (die Stellung der Fernpartie wird abgebaut und gemerkt), sein erstes Lachen, die Seite mit
// „40. … b5“ und Hales vier Zeilen, „Was sagt er?“ (Gutachten M2.2, M2.6: Buch, Vater weiß es nicht,
// „Wer?“, Ambrose nickt). Klang: bergstation, victor.warm,
// ambrose.hale.grundton.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
// Reisefenster der Monatskarte (ansehen-dinge.ink, Reisezeichen); hatMonatskarte setzt die App.
EXTERNAL zeigeReisen()
VAR hatMonatskarte = false

VAR tageszeit = "tag"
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
VAR nadelSummitCity = 0
VAR wardLaurieGesagt = false
VAR held = "Du"
VAR victorGelacht = false
VAR victorKriseGesehen = false
VAR victorBergstationGesprochen = false
VAR victorSeiteGegeben = false
VAR brueckeBergGebeten = false
VAR brueckeBergGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Das Reisebrett ist abgebaut und Victor überredet. Eine VAR, weil die App jeden Dialog neu
// beginnt und Besuchszähler von Knoten dann wieder auf null stehen.
VAR victorReisebrettBereit = false
VAR ausgangSummitCityVictorFrei = ""
VAR pfeifeGefunden = false
// Aus silicon-bay-lobby.ink, ironwood-aussen.ink und der Hülle (nur gelesen).
VAR notizbuchseiteFotografiert = false
VAR einladungGesehen = false
VAR ausgangCapitalArenaFinale = ""
// Spielberichte aus Silicon Bay (Quest siliconBay.spielberichte), die Victor dort mitgab.
VAR speicherstiftErhalten = false
VAR siliconBayAuswertungBestanden = false

// ---------------------------------------------------------------- Victor

=== victor ===
{
- not victorKriseGesehen: -> victor_vorher
// Quests verfehlen (20.11.2026): Wer die Auswertung in Silicon Bay aufgeschoben hat, kann sie hier
// nachholen; nach dem Ende von Akt 3 steht Victor nicht mehr in der Lobby.
- speicherstiftErhalten and not siliconBayAuswertungBestanden: -> victor_berichte_spaeter
}
-> victor_weiter

=== victor_berichte_spaeter ===
You still have my game reports. Look at them before everything else happens. #sprecher:victor #stimmung:nachdenklich
+ [Analyze the games]
    ~ beginneAufgaben("siliconBay.auswertung")
    -> END
+ [“Not now.”]
    -> victor_weiter

=== victor_weiter ===
{
- victorSeiteGegeben: -> victor_alltag
- ausgangSummitCityVictorFrei == "sieg" or ausgangSummitCityVictorFrei == "remis" or ausgangSummitCityVictorFrei == "niederlage": -> victor_vor_seite
- victorBergstationGesprochen: -> victor_angebot
- else: -> victor_bergstation
}

=== victor_vorher ===
{rivale} is standing outside at the railing of the platform, listening to something through an earpiece. Seeing you, {rivale} takes it out. #sprecher:erzaehler
Not now. I have preparation. #sprecher:victor #stimmung:bitter
My trainer says I'm not allowed to play anyone who isn't in the plan. #sprecher:victor #stimmung:bitter
-> END

=== victor_bergstation ===
~ victorBergstationGesprochen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 8): im Bild nur Wolkenmeer, keine Gipfel.
Below the platform the clouds lie in the valley like milk in a bowl. The peaks rise out of them like islands. #sprecher:erzaehler #musik:aus #szenenbild:wolkenmeer
{rivale} is leaning on the railing, the white jacket open, as if {rv_er} weren't cold. #sprecher:erzaehler #szenenbild:aus
* [Lean on the railing a few feet away]
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 9): der Held stellt sich wirklich ein Stück weiter ans Geländer.
- You say nothing. Mrs. Okafor taught you how to do that. #sprecher:erzaehler #gehe:held>9,5
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 10): Seilrad und Gondel sind von der Plattform aus nicht zu sehen.
Behind you in the hall the cable hums; a gondola glides down. #sprecher:erzaehler
I was five when he put the first board in front of me. The one thing where you always know who's better. #sprecher:victor #stimmung:nachdenklich
At seven I beat him. He was so happy. #sprecher:victor #stimmung:bitter
After that he stopped playing with me. #sprecher:victor #stimmung:bitter
For eight years now he's only checked the numbers. Every game. #sprecher:victor #stimmung:bitter
He sends me the curve. #sprecher:victor #stimmung:bitter
* [“Seventy-one percent. Mine. Human, Theo said.”]
- {rivale} makes a sound that is almost a laugh. #sprecher:erzaehler
I saw the bridge and thought: that's too easy, it would have told me. #sprecher:victor #stimmung:nachdenklich
I don't know which moves are mine anymore. #sprecher:victor #stimmung:bitter
I want to be allowed to lose, just once. Just like that. #sprecher:victor #stimmung:bitter
Without anyone checking the numbers. Without a curve. #sprecher:victor #stimmung:bitter
+ [Take Juno's travel board out of your jacket]
    -> victor_spielen
+ [“In a minute.”]
    -> victor_angebot

=== victor_angebot ===
I'm staying here. Nobody calls up here, no signal. #sprecher:victor #stimmung:nachdenklich
+ [Take Juno's travel board out of your jacket]
    -> victor_spielen
+ [“In a minute.”]
    -> END

=== victor_spielen ===
// Zweiter Besuch (abgebrochene Partie): das Brett ist schon abgebaut, Victor schon überredet.
{victorReisebrettBereit: -> victor_spielen_wieder}
On the travel board stands the position nobody touches. #sprecher:erzaehler #musik:bergstation
You take the pieces off, one by one, and remember where each one belongs. #sprecher:erzaehler
+ [“No clock. No device. It counts for nothing.”]
- That's a kid's board. #sprecher:victor #stimmung:nachdenklich
+ [“Juno has been losing on it for years, and she's doing fine.”]
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 9): {rivale} kommt sichtbar herüber.
- {rivale} looks at you. Then {rv_er} comes over. #sprecher:erzaehler #gehe:victor>held
~ victorReisebrettBereit = true
~ beginnePartie("summitCity.victorFrei")
-> END

=== victor_spielen_wieder ===
The travel board is still lying between you, the pieces in the starting position. {rivale} scoots closer again. #sprecher:erzaehler
~ beginnePartie("summitCity.victorFrei")
-> END

=== victor_vor_seite ===
{brueckeBergGesehen: -> victor_seite}
{brueckeBergGebeten: -> victor_warten_wahl}
~ brueckeBergGebeten = true
Stay until sunset. I want to show you something. #sprecher:victor #stimmung:nachdenklich
-> victor_warten_wahl

=== victor_warten_wahl ===
{
- tageszeit == "abend" or tageszeit == "nacht":
    {rivale} looks out over the clouds. #sprecher:erzaehler #gehe:victor>held
    It's time now. #sprecher:victor #stimmung:nachdenklich
    -> victor_seite
}
The view is over there. It's better than any opening. #sprecher:victor #stimmung:laechelt
+ [Wait at the railing with {rivale}]
    -> aussicht_warten
+ [“Later.”]
    -> END

=== aussicht_warten ===
~ brueckeBergGesehen = true
You lean on the railing and watch the gondolas dip into the white and come up again. Down on the rock a marmot whistles. #sprecher:erzaehler #gehe:held>9,5
The clouds drift. You count gondolas, then peaks, then nothing at all. #sprecher:erzaehler
Behind you, {rivale} says: “Now.” #sprecher:erzaehler #uhr:abend #gehe:victor>held
-> victor_seite

=== victor_seite ===
~ victorSeiteGegeben = true
{victorGelacht:{rivale} laughed, right in the middle of the game. For the first time.|Who won doesn't matter. {rivale} looks lighter than before.} #sprecher:erzaehler #musik:victor.warm
A Hale who smiles. I waited too long to see that. #sprecher:ambrose #stimmung:still
* [Watch {rivale}]
- {tageszeit == "nacht":Above the clouds the first stars are out, and the white below glows blue.|The sun slips below the clouds, and everything turns red.} #sprecher:erzaehler #uhr:abend #licht:abendrot
{rivale} reaches into the jacket's inside pocket. A book, small and old, bound in linen. #sprecher:erzaehler
This belonged to my grandfather. He gave it to me when I was seven. #sprecher:victor #stimmung:nachdenklich
My father doesn't know I have it. #sprecher:victor #stimmung:nachdenklich
He said there's something in it I should keep. That it's worthless. #sprecher:victor #stimmung:nachdenklich
But that you keep it anyway. #sprecher:victor #stimmung:nachdenklich
* [Look closer]
- Between the last pages lies a sheet, torn out, cleanly, close to the spine. The handwriting is small and upright. #sprecher:erzaehler #musik:aus #pause:2
{
- notizbuchseiteFotografiert and einladungGesehen:
    In Silicon Bay you stared at the notebook. In Ironwood, at a railing. #sprecher:victor #stimmung:nachdenklich
- notizbuchseiteFotografiert:
    In Silicon Bay you stared at the notebook as if you knew it. #sprecher:victor #stimmung:nachdenklich
- einladungGesehen:
    In Ironwood you stared at a railing as if something were written there. #sprecher:victor #stimmung:nachdenklich
- else:
    Sometimes you look at things nobody else sees. #sprecher:victor #stimmung:nachdenklich
}
And you talk to a board. #sprecher:victor #stimmung:nachdenklich
I asked my father who the man from the South was. He didn't know. #sprecher:victor #stimmung:nachdenklich
I think you know. #sprecher:victor #stimmung:nachdenklich
-> victor_blatt

// Kapitel 51: Hales Antwort von 1867; Ambrose liest sie. Danach „Was sagt er?“.
=== victor_blatt ===
My grandfather said his grandfather had said it too. For the day someone plays on. #sprecher:victor #stimmung:nachdenklich
“March 1867. 40. … b5.” And below it, in the same hand, four lines. #sprecher:erzaehler
“Whitlock's fortieth move arrived with the news of his death. I have noted mine, as is proper.” #sprecher:erzaehler
“I shall never be able to send it to anyone. For the day someone plays on.” #sprecher:erzaehler
* [Look at Ambrose]
- He answered. #sprecher:ambrose #stimmung:still #pause:2 #musik:ambrose.hale.grundton
A dead man. As is proper. b5. #sprecher:ambrose #stimmung:laechelt
Of course b5. That conscientious, insufferable … #sprecher:ambrose #stimmung:laechelt
A Hale. Great-great-great … #sprecher:ambrose #stimmung:lacht
Good heavens. A Hale, through and through. #sprecher:ambrose #stimmung:lacht
What is he saying? #sprecher:victor #stimmung:ueberrascht #pause:2
* [“Who?”]
- The one you talk to. I wrote you that I believe you. #sprecher:victor #stimmung:nachdenklich
Because of the board. #sprecher:victor #stimmung:nachdenklich
You glance at Ambrose. He nods. #sprecher:erzaehler #pause #geist:ambrose
* [“He says your ancestor was conscientious and insufferable.”]
- “And that he waited a lifetime and longer for this move.” #sprecher:erzaehler
What's it like? The move. #sprecher:victor #stimmung:laechelt
Is it good? #sprecher:victor #stimmung:laechelt
Tell {rivale} it's exactly the one I would have played in his place. #sprecher:ambrose #stimmung:froh
And that it's the greatest piece of impudence I have ever come across. #sprecher:ambrose #stimmung:lacht
{rivale} carefully takes out the sheet and hands it to you. Then the book goes back into the pocket. #sprecher:erzaehler
// Plausibilität (11.12.2026): {rivale} kommt später nach Ghost Town; hier bittet {rv_er} darum, Bescheid zu bekommen.
If you find out where he died, write to me. I want to be there. #sprecher:victor #stimmung:nachdenklich
Shall we go down to the hut? Ward is waiting with your game, and I want to watch. #sprecher:victor #stimmung:laechelt
-> END

=== victor_alltag ===
// Lektorat 19.11.2026: Nach dem Weg zur Hütte sitzt Victor dort am Kamin (ward_laurie); hier oben
// ist er nur kurz, bis zum Clubkampf.
{
- wardLaurieGesagt and nadelSummitCity == 0:
    I only came up for a moment, for the view. Ward is waiting down below with your game. #sprecher:victor #stimmung:laechelt
- ausgangCapitalArenaFinale != "" and ausgangCapitalArenaFinale != "abgebrochen":
    {~There's no signal up here. I still come up.|My father rides up with me sometimes now and doesn't say anything. It's nice.} #sprecher:victor #stimmung:laechelt
- else:
    {~There's no signal up here. I come up more often now.|My father called three times. I'll call back tomorrow, maybe.|If we both get through, we'll play each other in the arena. I'm looking forward to it.} #sprecher:victor #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Fund

=== fund_pfeife ===
{pfeifeGefunden:
    Under the waiting bench there's only an empty candy wrapper now. #sprecher:erzaehler
    -> END
}
~ pfeifeGefunden = true
Under one of the waiting benches lies a small wooden whistle. You blow into it. #sprecher:erzaehler
Outside on the slope, something whistles back. #sprecher:erzaehler
{not abschiedGesehen:
    Whistle, and they whistle back. Marmots are more polite than most people. #sprecher:ambrose #stimmung:lacht
}
~ gibFund("murmeltierpfeife")
-> END

// >>> Runde 6 (mittel-4)
=== fahrplan ===
The cable car timetable: a gondola every half hour, none in a storm. Below it, a note: “Please do not leave chessboards in the gondola.” #sprecher:erzaehler
{hatMonatskarte:
    Your monthly pass is good for every town you've already been to. #sprecher:erzaehler
    ~ zeigeReisen()
}
-> END
// <<< Runde 6 (mittel-4)

// Aussicht vom Geländer der Plattform (Umbau 15.11.2026: Plattform mit Wolkenmeer, Wunsch des Autors).
=== aussicht ===
// Szenenbild Wolkenmeer (Spieltest P6 Akt 4, 8.12.2026): Abendlicht, nachts ohne Bild.
{brueckeBergGebeten and not brueckeBergGesehen: -> aussicht_warten}
{tageszeit != "nacht":
    Beyond the railing the rock drops straight down. Below, the sea of clouds rolls to the horizon, white and silent; a few peaks stand in it like pieces on an empty board. #sprecher:erzaehler #szenenbild:wolkenmeer
    A gondola glides down the cable and dips into the white as if it were sinking. #sprecher:erzaehler
- else:
    Beyond the railing the rock drops straight down. Below, the sea of clouds rolls to the horizon, white and silent; a few peaks stand in it like pieces on an empty board. #sprecher:erzaehler
    A gondola glides down the cable and dips into the white as if it were sinking. #sprecher:erzaehler
}
-> END

// Gutachten M2.9: geführter Moment in der freien Partie (begegnungen.json, summitCity.victorFrei, ab dem
// fünften Zug). Wie victor_gabel nur als Partiemoment erreichbar (anbindung/Momentzeile.tsx); die
// Gesamtsimulation spielt keine Züge und führt beide deshalb unter „Nie erreichte Knoten“.
=== victor_luftig ===
I just played that one, no plan at all. Why did I do that? #sprecher:victor #stimmung:ueberrascht
+ [“I don't know. How does it feel?”]
- {rivale} thinks about it, seriously, head tilted. #sprecher:erzaehler
Strange. Airy. #sprecher:victor #stimmung:laechelt
-> END

// Gutachten M2.9: Victors erstes Lachen bei einer Gabel in der freien Partie (Merkmal gabel).
=== victor_gabel ===
{victorGelacht: -> END}
~ victorGelacht = true
{rivale} stares at the board. And then laughs. #sprecher:erzaehler #musik:aus
A fork. A perfectly ordinary fork! #sprecher:victor #stimmung:lacht
I didn't see it! #sprecher:victor #stimmung:lacht
That's so dumb. That's so wonderfully dumb. #sprecher:victor #stimmung:lacht
-> END
