// Ort: Stadtbibliothek von Cedar Creek mit dem Schachclub (Akt 1). Figuren: Mrs. Okafor, Dex, Mae.
//
// Szenen der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4): 15 Der Bibliotheksclub
// (akt1.bibliotheksclub), 16 Aufgabenreihe (Runden cedarCreek.reiheDex, cedarCreek.reiheMae),
// 22 Einladung zur Sternennacht (Quest cedarCreek.sternennacht), 24 Clubkampf
// (Begegnung cedarCreek.clubkampf). Einstiege wie in orte.json: „okafor“, „dex“, „mae“.
// Die Quest-Auswertung meldet den Knoten, in dem die erste Zeile steht; Quests warten deshalb auf
// die Knoten mit Text (okafor_erstes_treffen, mae_einladung), nicht auf die Verteiler.
//
// Variablen: reiheDexBestanden, reiheMaeBestanden, ausgangCedarCreekClubkampf und nadelCedarCreek
// setzt die Hülle (regeln/dialogvariablen.ts); die übrigen setzt Ink selbst.
// sternennachtGesehen setzt cedar-creek-aussen.ink.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreAtomschachOffen = false
VAR lehreRaeuberschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Erstszene erlebt: Beim nächsten Ansprechen genügt ein kurzer Satz (wiederholszene.cjs, 22.12.2026).
VAR zuegeCedarCreekDexPartie = 0
VAR serieCedarCreekClubkampf = 0
VAR hatKarteFingerzeig = false
VAR zwillingeCGesehen = false
VAR held = "Du"
VAR zuegeCedarCreekClubkampf = 0
VAR okaforGetroffen = false
VAR archivGeordnet = false
// Gesetzt auch in cedar-creek-archiv.ordnen; mit ihr bietet der Karton das Ordnen nach der Nadel an.
VAR ordnenAngeboten = false
VAR erzaehlung1858Gesehen = false
VAR dexGetroffen = false
// Atomschach bei Dex (Wunsch des Autors, 27.12.2026: Varianten schon in Akt 1). atomVonDex lesen Silicon
// Bay (Theo), der Weg zum Geysir (Bell) und Crossroads: Dort kennt {held} es dann schon.
VAR varianteAtomschachGelernt = false
VAR atomVonDex = false
VAR raeuberVonZwillingen = false
VAR nadelMapleFalls = 0
VAR ausgangCedarCreekAtomschach = ""
VAR endeCedarCreekAtomschach = ""
VAR maeGetroffen = false
VAR maeEingeladen = false
VAR sternennachtGesehen = false
VAR reiheDexBestanden = false
VAR reiheDexFehlerfrei = false
VAR reiheMaeBestanden = false
VAR reiheMaeFehlerfrei = false
VAR ausgangCedarCreekClubkampf = ""
// Pflichtpartie gegen Dex vor dem Clubkampf (Auftrag des Autors, 14.12.2026): nach beiden
// Aufgabenreihen, gewonnen oder remis (Begegnung cedarCreek.dexPartie). Mae lädt erst danach zur
// Sternennacht ein, damit die Partie am Tag liegt (nachts im Lesesaal ist Dex nicht da).
VAR ausgangCedarCreekDexPartie = ""
VAR siegeCedarCreekDexPartie = 0
VAR remisCedarCreekDexPartie = 0
VAR nadelCedarCreek = 0
VAR clubkampfCedarCreekBesprochen = 0
VAR teamAngekommen = false
// Auswärtsspiel an drei Brettern (Auftrag 23.12.2026): der Coach hat die Bretter verteilt; Juno sitzt an
// ihrem Brett (orte.json cedarCreek.juno) und geht erst nach dem Ergebnis wieder mit (begleiter).
VAR bretterVerteilt = false
VAR begleiter = ""
VAR nadelRiverton = 0
VAR nadelIronwood = 0
// Alltag nach Akt 1 (Querschnitt 17.11.2026): tiefpunktGesehen setzt port-delacroix-turnhalle.ink.
VAR tiefpunktGesehen = false
VAR ambroseNenntNamen = false
VAR clubkampfBauerGesehen = false
VAR nachtImLesesaal = false
VAR clubkampfBauerAbgelehnt = false
VAR clubkampfZaehlGesagt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert okafor_nach_revanche auf den Ausgang.
VAR revancheCedarCreek = false
// Bücherbasar (Q27-5): den Besitz setzt die Hülle (hat + Gegenstand), den Merker diese Datei.
VAR hatSchachbuch = false
VAR schachbuchErkannt = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR lesesaalMorgen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Mrs. Okafor

=== okafor ===
{not amplatz: -> okafor_unterwegs}
{
- not okaforGetroffen: -> okafor_erstes_treffen
- hatSchachbuch and not schachbuchErkannt: -> okafor_schachbuch
- not (reiheDexBestanden and reiheMaeBestanden): -> okafor_reihe_offen
- nadelCedarCreek == 0 and not dexPartieGeschafft(): -> okafor_dex_partie_offen
- nadelCedarCreek > clubkampfCedarCreekBesprochen: -> okafor_nach_sieg
- revancheCedarCreek: -> okafor_nach_revanche
- nadelCedarCreek == 0 and ausgangCedarCreekClubkampf == "niederlage": -> okafor_nach_niederlage
- nadelCedarCreek == 0 and not nachtImLesesaal: -> okafor_bis_morgen
- nadelCedarCreek == 0 and not teamAngekommen: -> okafor_wartet_team
- nadelCedarCreek == 0: -> okafor_clubkampf
// Quests verfehlen (20.11.2026): Wer vor der Nadel nie im Archiv war, bekam das Ordnen nie
// angeboten (cedarCreek.archivOrdnen). Einmal nach der Nadel bittet Mrs. Okafor darum.
- not archivGeordnet and not ordnenAngeboten: -> okafor_archiv_bitte
- else: -> okafor_alltag
}

// Das Schachbuch vom Bücherbasar (Q27-5): Mrs. Okafor kennt es. Einmal, dann weiter wie sonst.
=== okafor_schachbuch ===
~ schachbuchErkannt = true
Mrs. Okafor notices the dog-eared chess book in your bag. #sprecher:erzaehler
The one from the sale? That sat in the basement for thirty years, with the donations. #sprecher:okafor #stimmung:laechelt
There are pencil notes in the margins. I never found out whose. Read them too. #sprecher:okafor #stimmung:nachdenklich
-> okafor

=== okafor_archiv_bitte ===
~ ordnenAngeboten = true
One more request. Down in the archive there are the wet boxes, and I can't manage them alone. #sprecher:okafor #stimmung:nachdenklich
-> END

=== okafor_erstes_treffen ===
// Runde 11 (VC33 bis VC39, Roman Kapitel 11): Mrs. Okafor auf der Leiter, ihre Kennfrage an Juno,
// das lange Ansehen, „Whitlock.“ mit Stille (Klang: alles setzt aus bis auf die Uhr), die sechs
// Wörter, „Aha.“ und kein Weiterfragen. Klang: Stille S13 bei „Whitlock“.
~ okaforGetroffen = true
Tall shelves, green reading lamps, two boards with nobody sitting at them. A small woman stands on tiptoe, putting a book back on the top shelf. #sprecher:erzaehler
Then she turns around, unhurried. #sprecher:erzaehler
{teamAngekommen: The team from Maple Falls. Grace Okafor. #sprecher:okafor #stimmung:laechelt|You're the advance party. Grace Okafor. I have sleeping bags for you. #sprecher:okafor #stimmung:laechelt}
Juno Martínez. This spring against Mae you put your queen on a square where a knight was standing. #sprecher:okafor #stimmung:nachdenklich
I thought it was mine for the taking. #sprecher:juno #stimmung:ueberrascht
And why do you suppose it was standing there? #sprecher:okafor #stimmung:nachdenklich
* [Nudge Juno]
* [Say nothing]
- Then she looks at you. Then at your backpack, with a corner of the board sticking out. #sprecher:erzaehler
For a long time she says nothing. #sprecher:erzaehler #pause:2
May I? #sprecher:okafor #stimmung:laechelt
* [Hand her the board]
* [Nod]
- She holds it in the light of the green lamp and runs her thumb along the edge. #sprecher:erzaehler
A. W. #sprecher:okafor #stimmung:nachdenklich
Eighteen fifty-seven. #sprecher:okafor #stimmung:nachdenklich
Whitlock. #sprecher:okafor #stimmung:ueberrascht #musik:aus #pause:3
* [“You know the name?”]
* [Stay quiet]
- It's in a footnote. In an old chess almanac, down in the archive. #sprecher:okafor #stimmung:nachdenklich
Nobody writes about him. A footnote, six words. #sprecher:okafor #stimmung:nachdenklich
Where did you get this? #sprecher:okafor #stimmung:ueberrascht
* [“From the attic. We moved into the house.”]
* [“It was in a box.”]
- I see. #sprecher:okafor #stimmung:nachdenklich #musik:karte
She hands the board back to you, with both hands. Then she takes off her glasses and polishes them. #sprecher:erzaehler
She doesn't ask any more. #sprecher:erzaehler
Some things you tell when you're ready. #sprecher:okafor #stimmung:laechelt
Six words. #sprecher:ambrose #stimmung:bitter #pause
A footnote. #sprecher:ambrose #stimmung:bitter
{teamAngekommen: After the match we'll go down and have a look. Or right away, if you help me carry things.|After the match tomorrow we'll go down and have a look. Or today, if you help me carry things.} #sprecher:okafor #stimmung:laechelt
* [“I'll help carry.”]
    We had water in the basement. The stairs at the back lead down. #sprecher:okafor #stimmung:nachdenklich
    I'll be right behind you. And after that it's Dex and Mae's turn. They test every guest here. #sprecher:okafor #stimmung:laechelt
* [“I want to play first.”]
    First Dex, then Mae. One thing at a time; the basement will wait. #sprecher:okafor #stimmung:laechelt
- -> END

=== okafor_reihe_offen ===
{
- not reiheDexBestanden: Start with Dex. Then Mae. #sprecher:okafor #stimmung:neutral
One thing at a time. #sprecher:okafor #stimmung:neutral
- else: You've done Dex. Now Mae. #sprecher:okafor #stimmung:laechelt
She knows more mating patterns than I do. #sprecher:okafor #stimmung:laechelt
}
{not archivGeordnet:
    And down in the basement the wet boxes are waiting, if you like. #sprecher:okafor #stimmung:laechelt
}
-> END

// Ablauf nach dem Roman (Kapitel 10 bis 15): Der Clubkampf ist am Samstag, nach der Nacht im
// Lesesaal. Geschlafen wird erst nach der Sternennacht (cedar-creek-aussen.sterne_ende): Sie ist
// nicht zu verpassen (19.11.2026); wer schlafen will, schickt Mrs. Okafor erst zum Steg.
=== okafor_bis_morgen ===
The puzzles are solved. The match is tomorrow. Your team is coming on the first bus. #sprecher:okafor #stimmung:laechelt
{maeEingeladen and not sternennachtGesehen: Tonight the children are watching the stars at the dock. After that: the sleeping bags in the reading room. #sprecher:okafor #stimmung:laechelt}
// Wer schlafen ginge, bevor Mae eingeladen hat, bekäme die Sternennacht nie angeboten (die Quest
// beginnt in mae_einladung, und nach der Nacht lädt Mae nicht mehr ein). Deshalb schickt
// Mrs. Okafor erst zu Mae; schlafen geht man danach.
{not maeEingeladen: Mae is looking for you, by the way. It's about stars, I think. #sprecher:okafor #stimmung:laechelt}
* {not maeEingeladen} [“I'll ask her.”]
    Do that. Otherwise she'll burst. #sprecher:okafor #stimmung:laechelt
    -> END
* {maeEingeladen} [“I'm going down to the dock.”]
    Go on. It gets cold by the water in the evening. #sprecher:okafor #stimmung:laechelt
    -> END
* {maeEingeladen} [“I'm going to bed.”]
    Stars first. Mae has talked about nothing else for days, and I've made cocoa. #sprecher:okafor #stimmung:laechelt
    The sleeping bags aren't going anywhere. #sprecher:okafor #stimmung:laechelt
    -> END

=== okafor_wartet_team ===
I won't start without your team. The bus from Maple Falls stops outside at the bus stop. #sprecher:okafor #stimmung:laechelt
-> END

=== lesesaal_morgen ===
~ lesesaalMorgen = true
// Spieltest 8.12.2026 abends: Im Lesesaal liegen zwei Schlafsäcke (Fassung lesesaal), keine Matten;
// Szenenbild lesesaalNacht (S3, 8.12.2026): Juno schläft im grünen Schlafsack, der graue ist leer.
Two sleeping bags lie in front of the chess table, a green one and a gray one. #sprecher:erzaehler #musik:aus #schwenk:11,11
Juno is yawning before you've got your shoes off. #sprecher:erzaehler #schwenk:held
Moonlight falls through the tall windows. Juno is already asleep in the green sleeping bag, one hand on the pillow. #sprecher:erzaehler #szenenbild:lesesaalNacht
Above you the clock in the little tower ticks. Then you hear nothing more. #sprecher:erzaehler #pause:2
In the morning, light falls through the tall windows. Outside, a bus honks. #sprecher:erzaehler #szenenbild:aus #uhr:morgen #licht:tag #klang:bus_hupe #musik:karte
The team! #sprecher:juno #stimmung:froh
-> END

=== bibliothek_eingang ===
// Zwei Szenen beim Betreten: der Morgen nach der Nacht im Lesesaal, danach die Aufstellung mit dem Team.
{teamAngekommen:
    // Aus der schmalen Nische hinaus, sonst steht der Held Juno auf dem Weg zu ihrem Brett im Weg.
    It's quiet inside. You and Juno walk in between the shelves. #sprecher:erzaehler #gehe:held>6,6
    -> bretter_verteilen
}
-> lesesaal_morgen

=== bretter_verteilen ===
{bretterVerteilt: -> END}
There is a board on each of the two reading tables. Sam is already sitting there, with Dex across from him. #sprecher:erzaehler #schwenk:samBibliothek
Cedar Creek can field three boards, so we're playing on three. #sprecher:coachDelgado #stimmung:laechelt #schwenk:coachBibliothek
// Junos Stuhl ist nur über das Feld von Mrs. Okafor (13,7) zu erreichen: Sie tritt zur Seite und zurück.
Sam plays board one, Juno board two. {held}, you take the last one. #sprecher:coachDelgado #stimmung:froh #gehe:okafor>13,6>nebenbei
Mae again. This time I'm counting her knights. #sprecher:juno #stimmung:laechelt #schwenk:held
Mrs. Okafor steps aside, and Juno runs past her to her chair. #sprecher:erzaehler #gehe:juno>16,7
The last board is mine. Let the young ones play up front. #sprecher:okafor #stimmung:laechelt #schwenk:okafor #gehe:okafor>13,7
~ bretterVerteilt = true
~ begleiter = ""
-> END

=== okafor_clubkampf ===
// Alte Stände und wer den Coach vorher nicht gehört hat (Partie gegen Dex erst nach dem Betreten).
{teamAngekommen and not bretterVerteilt: -> bretter_verteilen}
// Runde 11 (VC86 bis VC88, Roman Kapitel 15): still gespannt, die Uhr zählt mit. Keine Ansage der
// Falle vor der Partie. Mrs. Okafor nach der Sternennacht in der Fassung „müde“ (gibt es noch
// nicht). Die Partie spielt cedarCreek.clubkampf; die Momente darin stehen in begegnungen.json.
In the library you whisper even at chess. The long table has been cleared except for one board. #sprecher:erzaehler
// Spieltest 8.12.2026 abends (streng-akt1-051-100, Nr. 29, 30): keine Nadel auf dem Tisch; der Coach
// pfeift außer Bild (nur Ton), Miss Ashby steht auf keiner Karte.
Mrs. Okafor shows you the pin and puts it away again: a little metal book, open, with a knight on it. #sprecher:erzaehler
{teamAngekommen: At the reading tables they are already playing. #sprecher:erzaehler}
{sternennachtGesehen:
    I stayed up too late last night. That's your fault, and the stars'. #sprecher:okafor #stimmung:laechelt
    I'm not complaining. #sprecher:okafor #stimmung:laechelt
}
Sit down. #sprecher:okafor #stimmung:laechelt
* [“I'm ready.”]
    The clock in the little tower ticks. You can hear it through the ceiling. #sprecher:erzaehler
    -> okafor_partie
* [“Not yet.”]
    Patience is a move too. #sprecher:okafor #stimmung:laechelt
    -> END

=== okafor_partie ===
~ beginnePartie("cedarCreek.clubkampf")
-> END

=== okafor_nach_sieg ===
~ revancheCedarCreek = false
// Runde 11 (VC91, VC92, Roman Kapitel 15): Ambrose schweigt nach der Partie („Er sagt nichts.
// Aber er ist da.“); die Karte Mentor-Zug vergibt die Quest ohne Kommentar; zum Steg schickt Juno.
// Klang: Stille S24 (zwölf Uhrschläge), dann die Fanfare.
// Lektorat 19.11.2026: Eine Revanche, die eine bessere Nadel bringt, spielt nicht die ganze Szene
// des ersten Siegs noch einmal (Glocken, Kantine, „Noch mal. Jetzt.“).
{clubkampfCedarCreekBesprochen > 0:
    ~ clubkampfCedarCreekBesprochen = nadelCedarCreek
    She hands you the better pin across the board. #sprecher:erzaehler #klang:fanfare
    You came back. I like that more than the win. #sprecher:okafor #stimmung:laechelt
    -> END
}
// clubkampfCedarCreekBesprochen erst am Ende von okafor_nadel: Wer mitten im Ergebnis neu lädt, hört es
// noch einmal (Verifizierer, 24.12.2026).
{ausgangCedarCreekClubkampf == "remis":
    A draw. That was close. #sprecher:okafor #stimmung:laechelt
    The bronze pin is yours. #sprecher:okafor #stimmung:laechelt
    -> okafor_nadel
}
She folds her hands and looks at you over her glasses. #sprecher:erzaehler
{clubkampfBauerGesehen and not clubkampfBauerAbgelehnt:You wanted the pawn. Afterward you looked, and that counts.|That wasn't worth a trap. You saw them all.} #sprecher:okafor #stimmung:laechelt
* [“Not all of them.”]
* [Nod]
- Enough of them. #sprecher:okafor #stimmung:laechelt
-> okafor_nadel

=== okafor_nadel ===
Above you the clock strikes, stroke after stroke. #sprecher:erzaehler #klang:turmuhr #musik:aus #pause:3
// Lektorat der Lesefassung, 17.11.2026: Der Erzählsatz stand in Mrs. Okafors Sprechzeile.
She hands you the pin across the board. #sprecher:erzaehler #klang:fanfare
{sternennachtGesehen:Rematch, once I've had some sleep.|Again, if you like.} #sprecher:okafor #stimmung:laechelt
// Ergebnis des Auswärtsspiels: Sam gewinnt, Juno spielt remis; mit einem Remis des Helden 2:1, sonst 2½:½.
{bretterVerteilt:
    The others are finished and come over to your board. #sprecher:erzaehler #gehe:coachBibliothek>9,6;samBibliothek>11,10;dex>8,6;juno>12,10;mae>10,10
    Won. Dex miscounted. Once. #sprecher:sam #stimmung:laechelt
    Draw. And my queen's still alive! #sprecher:juno #stimmung:froh
    {ausgangCedarCreekClubkampf == "remis":One win, two draws. Two to one for Maple Falls.|Two wins, one draw. Two and a half to a half for Maple Falls.} #sprecher:coachDelgado #stimmung:froh
}
{teamAngekommen:
    Coach Delgado whistles. In the library. #sprecher:erzaehler #klang:pfiff
    Somewhere a stamp falls to the floor. #sprecher:erzaehler
}
// Author finding 7.12.2026: without the team the game is played in the reading room, Mae is not there.
{teamAngekommen:
    That thing at the end doesn't have a name. Can I give it one? #sprecher:mae #stimmung:froh
}
* {teamAngekommen} [Nod]
* {teamAngekommen} [Look at the pin]
* ->
- Ambrose says nothing. But he is there. #sprecher:erzaehler #pause:2
// Lektorat 19.11.2026: Bronze ist 1; bei Silber und Gold fehlte Junos Hinweis auf den Steg.
// Befund des Autors 30.11.2026: Warum zum Steg, und warum erst am Abend? Der Bus fährt erst um
// sieben; bis dahin wartet ihr am Steg, wo es still ist.
The bus doesn't leave till seven. Until then we'll wait at the dock; it's quiet there. #sprecher:juno #stimmung:laechelt #gehe:juno>13,9
You've been looking all day like you need to talk to someone. #sprecher:juno #stimmung:laechelt
~ clubkampfCedarCreekBesprochen = nadelCedarCreek
~ begleiter = "juno"
-> END

=== okafor_nach_niederlage ===
// Trost je Versuch (24.12.2026): serieCedarCreekClubkampf zählt die Niederlagen in Folge (regeln/niederlagenserie.ts);
// ab der dritten schlägt Ambrose eine Karte vor (Regel R34, Punkt 5).
// Spieltest Akt 1 (8.12.2026 abends, Bündel M): Nach einer kurzen Niederlage (Aufgabe nach wenigen
// Zügen, schnelles Matt) passte „gut gekämpft“ / „lange gehalten“ nicht; die Länge entscheidet.
{
- serieCedarCreekClubkampf >= 3:
    I'm setting up the pieces again. There's no hurry – once more? #sprecher:okafor #stimmung:laechelt
- zuegeCedarCreekClubkampf < 15:
    Not this time. That was quick. Once more, and slowly this time? #sprecher:okafor #stimmung:laechelt
- serieCedarCreekClubkampf == 2:
    Not this time either. Some books you have to read twice – once more? #sprecher:okafor #stimmung:laechelt
- else:
    Not this time. But you held on a long time – once more? #sprecher:okafor #stimmung:laechelt
}
// Ambrose nach dem verlorenen Clubkampf (schwacher Spieler im Durchlauf, 19.11.2026: vorher
// sprach nur der Clubchef). Nach dem Abschied schweigt er.
{bretterVerteilt and nadelCedarCreek == 0: At the other boards they are still playing. #sprecher:erzaehler}
{ambroseDa():
    {
    - serieCedarCreekClubkampf >= 3:
        {hatKarteFingerzeig:Play the Pointer when you're stuck. It shows you the piece that wants to work.|Ask yourself which piece is standing worst. That's the one you move.} #sprecher:ambrose #stimmung:nachdenklich
        Being patient doesn't mean you have to find everything alone. #sprecher:ambrose #stimmung:nachdenklich
    - zuegeCedarCreekClubkampf < 15:
        You don't stop reading a book after the preface either. Stay seated longer than she does. #sprecher:ambrose #stimmung:nachdenklich
    - serieCedarCreekClubkampf == 2:
        She made you wait again, and you ran ahead again. #sprecher:ambrose #stimmung:nachdenklich
        Next time you both wait. Then we'll see who gets restless first. #sprecher:ambrose #stimmung:nachdenklich
    - else:
        She waits until you get impatient. Don't, and she'll be waiting for nothing. #sprecher:ambrose #stimmung:nachdenklich
    }
}
* [“Once more.”]
    -> okafor_partie
* [“Not now.”]
    The board will wait. So will I. #sprecher:okafor #stimmung:laechelt
    -> END

=== okafor_alltag ===
{
- not erzaehlung1858Gesehen:
    The box with the years 1850 to 1859 is down in the archive. Feel free to look inside. #sprecher:okafor #stimmung:neutral
- abschiedGesehen:
    {~Your games from the Arena are at the front of the binder now.|Whoever plays honestly can explain every move. Explain one to me; I have time.|There's still no screen in here. And your chair is still where it was.} #sprecher:okafor #stimmung:laechelt
- tiefpunktGesehen:
    {~I've heard what they're saying about you in Port Delacroix. I have your games here in a binder, every single one.|Whoever plays honestly can explain every move. Explain one to me; I have time.|There's still no screen in here. And your chair is still where it was.} #sprecher:okafor #stimmung:nachdenklich
- nadelIronwood > 0:
    {~A gentleman with two phones was at the town hall. There's no screen in here yet, because I have patience and the key.|Juno sends me pictures from her journal. Four pins; I've written it down.|Riverton, Ironwood: I read the papers. I also read what isn't in them.} #sprecher:okafor #stimmung:nachdenklich
- else:
    {~Some things you tell when you're ready. Your board tells a lot.|A mate is a picture. Whoever knows many pictures sees them in their own games.|Come back whenever you like. We have time.} #sprecher:okafor #stimmung:laechelt
}
+ {nadelCedarCreek > 0 and nadelCedarCreek < 3} [“Another game for the pin.”]
    ~ revancheCedarCreek = true
    -> okafor_partie
+ [“See you soon, Mrs. Okafor.”]
    -> END

// ---------------------------------------------------------------- Dex

=== dex ===
{
- not dexGetroffen: -> dex_erstes_treffen
- not reiheDexBestanden: -> dex_reihe
- reiheMaeBestanden and nadelCedarCreek == 0 and not dexPartieGeschafft(): -> dex_partie
- bretterVerteilt and teamAngekommen and nadelCedarCreek == 0: -> dex_am_brett
- else: -> dex_alltag
}

=== dex_erstes_treffen ===
~ dexGetroffen = true
// S3 (8.12.2026): Der Roboter steht jetzt im Bild neben Dex (Klappe offen, ein Auge fehlt).
A boy with goggles pushed up on his forehead, a board in front of him. #sprecher:erzaehler
Next to him stands a tin robot. The hatch on its belly is open, colorful wires spill out, one eye is missing, and the right arm is just a bundle of wires. #sprecher:erzaehler
Dex. Hold this. #sprecher:dex #stimmung:neutral
He presses a pair of pliers into your hand. #sprecher:erzaehler
My robot. Almost done. It's always almost done. #sprecher:dex #stimmung:nachdenklich
// Plausibilität Akt 1 (11.12.2026): Dex sagt später „Oma sagt …“; hier hört {held}, wer das ist.
Grandma lets it stay here as long as it doesn't smoke. Mrs. Okafor. My grandma. #sprecher:dex #stimmung:neutral
Chess is like a circuit diagram. If the rook stands here, it's like a short circuit – everything's dead. #sprecher:dex #stimmung:nachdenklich
-> dex_reihe

=== dex_reihe ===
See? Short circuit. #sprecher:dex #stimmung:laechelt
Mate in one. Find it. #sprecher:dex #stimmung:laechelt
* [“Hand it over.”]
    ~ beginneAufgaben("cedarCreek.reiheDex")
    -> END
* [“In a minute.”]
    I'll solder in the meantime. #sprecher:dex #stimmung:neutral
    -> END

=== dex_alltag ===
{~The robot can push a pawn now, exactly one. Then it falls over.|Mate in one is like a switch. On, off, done.|Grandma says you've got patience. She almost never says that.} #sprecher:dex #stimmung:laechelt
-> dex_atom_wahl

// ---------------------------------------------------------------- Atomschach mit Dex
// Wunsch des Autors (27.12.2026): eine Variante, in der es kracht, schon in Akt 1 und freiwillig. Dex sieht
// überall Kurzschlüsse; seine Oma hat die Regel vom Geysir mitgebracht (Bell, Akt 4). Erst nach der ersten
// Clubnadel und nach seinen Aufgaben. Begegnung cedarCreek.atomschach.

=== dex_atom_wahl ===
{nadelMapleFalls < 1: -> END}
{atomVonDex: -> dex_atom_wieder}
Want to see something go boom? Quietly, of course. Because of Grandma. #sprecher:dex #stimmung:laechelt
+ [“Show me.”]
    -> dex_atom_erstmals
+ [“Not now.”]
    -> END

=== dex_atom_wieder ===
+ [“A game of Atomic Chess?”]
    -> dex_atom_partie
+ [“Explain Atomic Chess again.”]
    -> dex_atom_regel ->
    -> END
+ [“See you later.”]
    -> END

=== dex_atom_regel ===
Atomic Chess. Every capture is a short circuit: The piece that captures blows up too, and so does everything around it. Only the pawns next to it survive. #sprecher:dex #stimmung:laechelt #brett:atomschach
If the knight captures here, the king goes with it. Then it's over. #sprecher:dex #stimmung:lacht #brett:atomschach
Your own pieces blow up too. So count first, then capture. #sprecher:dex #stimmung:nachdenklich
->->

=== dex_atom_erstmals ===
{not varianteAtomschachGelernt:
    ~ lehreAtomschachOffen = true
}
~ varianteAtomschachGelernt = true
~ atomVonDex = true
-> dex_atom_regel ->
Grandma brought it back from a trip to the geyser. A ranger plays it up there. #sprecher:dex #stimmung:neutral
{ambroseDa():
    In my day nothing on the board blew up. Only the tea, now and then. #sprecher:ambrose #stimmung:lacht
}
A game? #sprecher:dex #stimmung:laechelt
+ [“Let's make it go boom.”]
    -> dex_atom_partie
+ [“Not now.”]
    I'll solder in the meantime. #sprecher:dex #stimmung:neutral
    -> END

=== dex_atom_partie ===
{lehreAtomschachOffen: -> lehre_dex}
~ beginnePartie("cedarCreek.atomschach")
Dex pulls the safety goggles down over his eyes. Better safe than sorry. #sprecher:erzaehler #schwenk:dex
-> END

=== dex_atom_danach ===
{lehrpartieGespielt: -> lehre_dex_danach}
{ausgangCedarCreekAtomschach:
- "sieg":
    {endeCedarCreekAtomschach == "variante":Boom, and my king is gone. A clean short circuit.|You won, and my king didn't even blow up. So that works too.} #sprecher:dex #stimmung:ueberrascht
- "remis":
    A draw. Both fuses held. #sprecher:dex #stimmung:nachdenklich
- "abgebrochen":
    Power out? We can finish when you have time. #sprecher:dex #stimmung:neutral
- else:
    {endeCedarCreekAtomschach == "variante":Your king stood too close. Short circuit.|{endeCedarCreekAtomschach == "aufgabe":Pulled the plug? Your king was still standing.|I won this time, and your king didn't even blow up.}} #sprecher:dex #stimmung:laechelt
}
Another one? #sprecher:dex #stimmung:laechelt
+ [“Another one.”]
    -> dex_atom_partie
+ [“Explain it again.”]
    -> dex_atom_regel ->
    -> END
+ [“Not now.”]
    -> END

// Partie gegen Dex bestanden: einmal gewonnen oder remis (zählt wie bei den Clubpartien).
=== function dexPartieGeschafft() ===
~ return siegeCedarCreekDexPartie + remisCedarCreekDexPartie > 0

=== okafor_dex_partie_offen ===
The puzzles are solved. Dex would like to play a game with you, a real one. #sprecher:okafor #stimmung:laechelt
He won't say it, but he's waiting for it. He's sitting by his robot. #sprecher:okafor #stimmung:laechelt
-> END

// Pflichtpartie gegen Dex (Auftrag des Autors, 14.12.2026), nach beiden Aufgabenreihen.
=== dex_partie ===
{ausgangCedarCreekDexPartie == "niederlage": -> dex_partie_wieder}
Dex puts down the pliers and closes the robot. #sprecher:erzaehler #schwenk:dex
Puzzles are subcircuits. A game is the whole device. #sprecher:dex #stimmung:nachdenklich
Will you play me? Grandma only plays once I say yes. #sprecher:dex #stimmung:neutral
* [“Set it up.”]
    ~ beginnePartie("cedarCreek.dexPartie")
    -> END
* [“In a minute.”]
    I'll solder in the meantime. #sprecher:dex #stimmung:neutral
    -> END

=== dex_partie_wieder ===
Another try? I found the fault. On your side, not mine. #sprecher:dex #stimmung:laechelt
* [“One more.”]
    ~ beginnePartie("cedarCreek.dexPartie")
    -> END
* [“Not now.”]
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`).
=== dex_partie_danach ===
{ausgangCedarCreekDexPartie:
- "sieg":
    Dex pushes his goggles up onto his forehead and looks at the board for a long time. #sprecher:erzaehler #schwenk:dex
    Short circuit. Mine. Good find. #sprecher:dex #stimmung:ueberrascht
    I'll tell Grandma she can. And Mae is looking for you, it's about tonight. #sprecher:dex #stimmung:laechelt
    -> END
- "remis":
    A draw. No current, no short circuit. #sprecher:dex #stimmung:nachdenklich
    That's enough. I'll tell Grandma she can. And Mae is looking for you, it's about tonight. #sprecher:dex #stimmung:laechelt
    -> END
- "niederlage":
    Dex taps the square where it happened. #sprecher:erzaehler #schwenk:dex
    {zuegeCedarCreekDexPartie > 0 and zuegeCedarCreekDexPartie < 15:Short circuit, right after switching on.|There. From there on, everything was dead.} #sprecher:dex #stimmung:neutral
    Again? I'll keep the robot closed. #sprecher:dex #stimmung:laechelt
    * [“One more.”]
        ~ beginnePartie("cedarCreek.dexPartie")
        -> END
    * [“Not now.”]
        -> END
- else:
    -> dex
}

// ---------------------------------------------------------------- Mae

// Erst die Partie gegen Dex, dann die Einladung zur Sternennacht (14.12.2026).
=== mae_erst_dex_partie ===
Dex still wants to play you. A real game, at his board by the robot. #sprecher:mae #stimmung:laechelt
After that I'll tell you something. About tonight. #sprecher:mae #stimmung:froh
-> END


=== mae ===
{
- not maeGetroffen: -> mae_erstes_treffen
- not reiheDexBestanden: -> mae_erst_dex
- not reiheMaeBestanden: -> mae_reihe
- nadelCedarCreek == 0 and not dexPartieGeschafft(): -> mae_erst_dex_partie
- not maeEingeladen and not nachtImLesesaal: -> mae_einladung
- bretterVerteilt and teamAngekommen and nadelCedarCreek == 0: -> mae_am_brett
- else: -> mae_alltag
}

=== mae_erstes_treffen ===
~ maeGetroffen = true
A girl with a telescope badge and a notebook full of drawings waves at you. #sprecher:erzaehler
I'm Mae! I know all the mating patterns – all of them by name. #sprecher:mae #stimmung:froh
Anastasia! That's a mate with a name. #sprecher:mae #stimmung:laechelt #brett:anastasia.1
It sounds like a princess, but it's mean. #sprecher:mae #stimmung:lacht
{reiheDexBestanden: -> mae_reihe}
-> mae_erst_dex

=== mae_erst_dex ===
Dex first, then me. Mine are harder – mate in two! #sprecher:mae #stimmung:laechelt
-> END

=== mae_reihe ===
This one is the Arabian. And this … #sprecher:mae #stimmung:laechelt
She lowers her voice. #sprecher:erzaehler
This is the smothered mate. The king has so many friends around him that he can't breathe. #sprecher:mae #stimmung:lacht
{ambroseDa():
    Mating patterns are like faces. Once you know one, you recognize it in any crowd. #sprecher:ambrose #stimmung:still
}
* [“Let's go.”]
    ~ beginneAufgaben("cedarCreek.reiheMae")
    -> END
* [“In a minute.”]
    I'll wait. I'll count stars in my head meanwhile. #sprecher:mae #stimmung:laechelt
    -> END

=== mae_einladung ===
~ maeEingeladen = true
Tonight there'll be shooting stars! Lots of them. #sprecher:mae #stimmung:froh
We're watching from the dock. #sprecher:mae #stimmung:froh
Dex is coming, Juno's coming, Mrs. Okafor is keeping an eye on us. Are you coming too? #sprecher:mae #stimmung:laechelt
* [“Sounds great.”]
    Great! When it gets dark, at the dock. #sprecher:mae #stimmung:laechelt
* [“We'll see.”]
    Okay. The sky doesn't wait, but it comes back every night. #sprecher:mae #stimmung:laechelt
- -> END

=== mae_alltag ===
// Dialogprüfung, 17.11.2026: Wer die Sternennacht verschlafen hat, wird am Morgen nicht mehr
// zum Steg eingeladen; Mae erzählt stattdessen, wie sie es versprochen hat.
{
- sternennachtGesehen:
    {~I counted fourteen shooting stars! Dex says eleven, but Dex can't count.|Mrs. Okafor yawned three times today. I counted.} #sprecher:mae #stimmung:lacht
- nachtImLesesaal:
    {~You missed fourteen shooting stars! Dex says eleven, but Dex can't count.|A smothered mate with the knight. That's my favorite pattern.} #sprecher:mae #stimmung:laechelt
- else:
    {~You see the stars best from the dock. Come along!|A smothered mate with the knight. That's my favorite pattern.} #sprecher:mae #stimmung:laechelt
}
-> END


// ================================================================ Runde 11: Roman, Kapitel 11
// Kleine Geschichte der Zwillinge Ivy und Jonah Pell (Dokument 20, Cedar Creek), drinnen ab
// Stufe C: C nach Akt 1 (nadelRiverton > 0), D nach Akt 2 (nadelIronwood > 0). Stufe A und B
// stehen in cedar-creek-aussen.ink (Treppe). Kennungen ivy und jonah.
// Auslöser für die Karte (fehlt noch): zwillinge (Figur in der Bibliothek ab Stufe C).

=== zwillinge ===
{
- nadelIronwood > 0: -> zwillinge_d
- nadelRiverton > 0: -> zwillinge_c
- else:
    The twins are having a contest to see who can whisper more quietly. Neither gives in. #sprecher:erzaehler
    -> zwillinge_drinnen_wahl
}

// Räuberschach drinnen (27.12.2026): Wer es draußen von ihnen gelernt hat, darf hier weiterspielen.
=== zwillinge_drinnen_wahl ===
{not raeuberVonZwillingen: -> END}
Losing Chess? You can lose quietly too. #sprecher:ivy #stimmung:laechelt
+ [“One game.”]
    {lehreRaeuberschachOffen: -> lehre_zwillinge}
    ~ beginnePartie("cedarCreek.raeuberschach")
    -> END
+ [“Not now.”]
    -> END

=== zwillinge_c ===
{zwillingeCGesehen:
    The twins are playing at the long table and don't look up. The tally sheet still says 14 to 14. #sprecher:erzaehler
    -> zwillinge_drinnen_wahl
}
~ zwillingeCGesehen = true
A tally sheet in Miss Ashby's handwriting hangs at the desk: Ivy 14, Jonah 14. #sprecher:erzaehler
The twins are playing at the long table. Quietly. #sprecher:erzaehler
Neither says who's winning. #sprecher:erzaehler
{ambroseDa():
    Fourteen to fourteen. The fairest score there is, and the most boring. #sprecher:ambrose #stimmung:lacht
}
-> zwillinge_drinnen_wahl

=== zwillinge_d ===
Jonah sits at a board in the club, playing Dex. Ivy sits beside him, reading. #sprecher:erzaehler
We don't fight anymore. It's terrible. #sprecher:ivy #stimmung:bitter
-> zwillinge_drinnen_wahl

// ================================================================ Runde 11: Roman, Kapitel 15
// Zwei geführte Momente mitten im Clubkampf (Technik T11 von mittel-2; begegnungen.json,
// cedarCreek.clubkampf): clubkampf_bauer beim Köder (Merkmal koeder, ab Zug 12; stellungsneutraler Rückfall
// clubkampf_bauer_rueckfall ab Zug 18) und clubkampf_lass_mich beim möglichen Turmopfer mit weniger als vier Minuten (turmopfer,
// uhrUnter 240; Rückfall ab Zug 26). Jede Szene läuft nur einmal (Variablen unten), auch wenn
// Merkmal und Rückfall beide auslösen. Die Uhr steht, solange der Dialog offen ist; er führt keinen
// Zug aus. Die Karte Mentor-Zug vergibt die Quest erst nach dem Clubkampf.
// Klang (21_Klangplan.md S22, S23): beim Bauern setzt die Musik aus; „Lass mich“ mit
// ambrose.lassMich, Abriss bei „Ich weiß es nicht“, bei „Zähl“ das Aha.

=== clubkampf_bauer ===
{clubkampfBauerGesehen: -> END}
~ clubkampfBauerGesehen = true
There's a pawn you could take. It looks like a gift. #sprecher:erzaehler #musik:aus
Your hand is already on its way. #sprecher:erzaehler
And why do you suppose it's standing there? #sprecher:okafor #stimmung:nachdenklich #pause:2
* [Pull your hand back]
    ~ clubkampfBauerAbgelehnt = true
    You look again. Not at the pawn. #sprecher:erzaehler
    At your king. What happens to him if you take the pawn? #sprecher:erzaehler
    Mate. You see it just in time. #sprecher:erzaehler
    Patience. Where did you get that from? #sprecher:okafor #stimmung:froh #musik:karte
* [Want to take the pawn anyway]
    Well then. #sprecher:okafor #stimmung:nachdenklich #musik:karte
- -> END

// Rückfall ab Zug 18 ohne Köder auf dem Brett (Befund B7, 18.12.2026): stellungsneutral, weil die
// Partie frei gespielt ist; erzählt nur Okafors Haltung, keine Lage. Setzt clubkampfBauerGesehen nicht.
=== clubkampf_bauer_rueckfall ===
{clubkampfBauerGesehen: -> END}
Mrs. Okafor leans back and looks at you, not at the board. #sprecher:erzaehler #musik:aus
Before you take something, ask yourself why it's being offered. #sprecher:okafor #stimmung:nachdenklich #pause:2
You count before you move. Once, twice. #sprecher:erzaehler #musik:karte
-> END

=== clubkampf_lass_mich ===
{clubkampfZaehlGesagt: -> END}
~ clubkampfZaehlGesagt = true
Let me. #sprecher:ambrose #stimmung:nachdenklich #musik:ambrose.lassMich
Just this once. I can see it. #sprecher:ambrose #stimmung:ueberrascht
The rook, {ambroseNenntNamen:{held}|apprentice}, the rook, right into the middle. #sprecher:ambrose #stimmung:ueberrascht
She has to take it, and then … #sprecher:ambrose #stimmung:ueberrascht
It would be beautiful. It would be so beautiful. #sprecher:ambrose #stimmung:ueberrascht
{erzaehlung1858Gesehen: A rook, simply put there. You heard the story in the archive. #sprecher:erzaehler}
// Gutachten K1.4: Die Frage des Helden ist der Wendepunkt; sie fällt immer.
* [“Is it sound?”]
- Silence. The clock ticks. #sprecher:erzaehler #pause:2
I don't know. #sprecher:ambrose #stimmung:traurig #musik:aus #pause:3
Forgive me. Count. #sprecher:ambrose #stimmung:bitter #klang:aha
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Dex, sonst wie bisher.
=== dex_reihe_danach ===
{not reiheDexBestanden: -> dex}
{reiheDexFehlerfrei:Found every short circuit. The robot can't do that yet.|Short circuits found. The robot can't do that yet.} #sprecher:dex #stimmung:laechelt
Mae's waiting with her mating patterns. The ones with names. #sprecher:dex #stimmung:neutral
-> dex_atom_wahl

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Mae, dann weiter wie bisher (Einladung zum Steg).
=== mae_reihe_danach ===
{not reiheMaeBestanden: -> mae}
{reiheMaeFehlerfrei:You recognized every pattern! Even the smothered one!|Now you know them by name! The smothered one is my favorite.} #sprecher:mae #stimmung:froh
-> mae

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht okafor auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== okafor_nach_revanche ===
~ revancheCedarCreek = false
{
- ausgangCedarCreekClubkampf == "sieg":
    Won. The pin stays the same; the game still goes in the binder. #sprecher:okafor #stimmung:laechelt
- ausgangCedarCreekClubkampf == "remis":
    A draw. Patience is a result too – your pin stays. #sprecher:okafor #stimmung:neutral
- ausgangCedarCreekClubkampf == "niederlage":
    Not this time. You keep your pin. #sprecher:okafor #stimmung:laechelt
    We have time. #sprecher:okafor #stimmung:laechelt
- else:
    -> okafor
}
+ {nadelCedarCreek < 3} [“Once more.”]
    ~ revancheCedarCreek = true
    ~ beginnePartie("cedarCreek.clubkampf")
    -> END
+ [“Not now.”]
    -> END

// ---------------------------------------------------------------- Team beim Clubkampf
// Anwesenheit (25.11.2026): Coach und Sam stehen während des Clubkampfs im Lesesaal
// (cedarCreek.coachBibliothek, samBibliothek); vorher redeten sie nur im Text.

=== coach_clubkampf ===
{nadelCedarCreek > 0 and clubkampfCedarCreekBesprochen == 0: -> nadel_abholen}
{nadelCedarCreek > 0:
    {~The bus leaves at seven. Until then I'm having coffee with Mrs. Okafor.|Our first away match. I'll be whistling three more times today, just so you know.} #sprecher:coachDelgado #stimmung:laechelt
    -> END
}
{not bretterVerteilt and dexPartieGeschafft(): -> bretter_verteilen}
{~Count first, then move. And whisper, we're in a library.|Mrs. Okafor has been playing for sixty years. Don't let the cardigan fool you.} #sprecher:coachDelgado #stimmung:laechelt
-> END

// Neu geladen, bevor das Ergebnis zu Ende erzählt war: Mrs. Okafor erzählt es noch einmal.
=== nadel_abholen ===
Your pin is still with Mrs. Okafor. Go and get it. #sprecher:erzaehler
-> END

=== juno_clubkampf ===
{nadelCedarCreek > 0 and clubkampfCedarCreekBesprochen == 0: -> nadel_abholen}
// Nur wenn das Gespräch nach dem Sieg abgebrochen wurde: Sie geht dann hier wieder mit.
{nadelCedarCreek > 0:
    The bus doesn't leave till seven. Come on, let's wait at the dock. #sprecher:juno #stimmung:laechelt
    ~ begleiter = "juno"
    -> END
}
{~Psst. I'm counting her knights.|I bet Mae already knows what the mate is called.} #sprecher:juno #stimmung:laechelt
-> END

=== dex_am_brett ===
{~Sam moves without calculating first. I'm still looking for the fault in the circuit.|Psst. I'm calculating.} #sprecher:dex #stimmung:nachdenklich
-> END

=== mae_am_brett ===
{~Juno's counting my knights! She isn't watching the bishops.|This one doesn't have a name yet. Not yet!} #sprecher:mae #stimmung:froh
-> END

=== sam_clubkampf ===
{nadelCedarCreek > 0 and clubkampfCedarCreekBesprochen == 0: -> nadel_abholen}
{nadelCedarCreek > 0:
    {~Dex is about to show me his robot. First I'm enjoying having won for a bit longer.|By the time the bus leaves, maybe the robot can castle. Says Dex.} #sprecher:sam #stimmung:lacht
    -> END
}
{~Dex checks everything three times. It takes a while, but that's no reason to yawn.|I asked Mae if she's scared. She asked: of what?} #sprecher:sam #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt okafor zu manchen Stunden
// woanders hin (Stammbank draußen, nicht in der Bibliothek);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== okafor_unterwegs ===
{ablauf == "nacht": Mrs. Okafor is still sitting outside on her usual bench, her book closed, looking up at the dark windows of the library.|Mrs. Okafor sits outside on a bench, a book in her lap, and only briefly looks up.} #sprecher:erzaehler
{ablauf == "nacht":The books are already asleep. I never quite am.|Inside, anyone can find me. Out here, only those who are looking.} #sprecher:okafor #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

// ---------------------------------------------------------------- Lehrpartie

=== lehre_zwillinge ===
The first time, I'll lose extra slowly. So you can see how it works. It won't go on the list. #sprecher:ivy #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreRaeuberschachOffen = false
    ~ beginneLehrpartie("cedarCreek.raeuberschach")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreRaeuberschachOffen = false
    ~ beginnePartie("cedarCreek.raeuberschach")
    -> END

=== lehre_dex ===
The first time, I'll turn the power down. A test run. It doesn't count. #sprecher:dex #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreAtomschachOffen = false
    ~ beginneLehrpartie("cedarCreek.atomschach")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreAtomschachOffen = false
    ~ beginnePartie("cedarCreek.atomschach")
    -> END

=== lehre_dex_danach ===
{lehrpartieAusgang:
- "sieg": Test run passed. #sprecher:dex #stimmung:froh
- "remis": Test run ends in a draw. That's a result too. #sprecher:dex #stimmung:laechelt
- "abgebrochen":
    ~ lehreAtomschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:dex #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Test run stopped. That's okay, that's what it's for.|And that was on low power. Before you capture, count what blows up with it.} #sprecher:dex #stimmung:nachdenklich
}
Now for real? #sprecher:dex #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("cedarCreek.atomschach")
    -> END
+ [“Not now.”]
    -> END
