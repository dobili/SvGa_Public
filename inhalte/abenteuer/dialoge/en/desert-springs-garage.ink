// Ort: Garage am Motel von Desert Springs (Akt 3), Club von Mira Castillo. Figuren: Mira
// (Clubchefin), Tomás, Dot (Story-Bibel 18.4 und 19.6).
//
// Szenen der Bibel (Abschnitt 20): 75 Aufgabenreihen (Runden desertSprings.reiheTomas,
// desertSprings.reiheDot), 78 Clubkampf (Begegnung desertSprings.clubkampf, Karten erlaubt, der
// Mentor-Zug ist nach der Versöhnung wieder frei), Dots Hinweis auf das Antiquariat (Szene 76).
// Szene 77 Erinnerung 1858 (Begegnung desertSprings.erinnerung1858, Quest gleichen Namens): die
// erfundene siebte Matchpartie gegen Hale als Stellungsduell nach Hales stillem Läuferzug
// (Entscheidung 13.11.2026; Stellung mit der Engine gebaut: Weiß hat genau einen Turm weniger, der
// zweite steht abseits auf a1; Hales Läufer ist eben nach f8 zurück, Schwarz hat die Türme fern auf
// a8 und b8. Stockfish Tiefe 22: Weiß etwa +2,2, nur 26. Lxh7+ hält).
// Einstiege wie in orte.json: mira, tomas, dot.
//
// Der Club beginnt erst nach der Versöhnung (Hauptquest desertSprings.versoehnung, streng der
// Reihe nach). Variablen: reiheTomasBestanden, reiheDotBestanden, ausgangDesertSpringsClubkampf
// und nadelDesertSprings setzt die Hülle (R42); miraSteinGesehen und versoehnungGesehen setzt
// weg-delacroix-desert.ink; die übrigen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreKoenigsrennenOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
// Partie gegen Tomás nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
// Partie gegen Dot nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
// Art des Endes (regeln/dialogvariablen.ts), hier nur gelesen.
VAR endeDesertSpringsDotFernpartie = ""
VAR serieDesertSpringsClubkampf = 0
VAR zuegeDesertSpringsClubkampf = 0
VAR ausgangDesertSpringsDotPartie = ""
VAR siegeDesertSpringsDotPartie = 0
VAR ausgangDesertSpringsTomasPartie = ""
VAR siegeDesertSpringsTomasPartie = 0
VAR angesprochen = false
VAR miraClubkampfEingeleitet = false
VAR sturmMomentGesehen = false
VAR held = "Du"
VAR miraSteinGesehen = false
VAR versoehnungGesehen = false
VAR reiheTomasBestanden = false
VAR reiheDotBestanden = false
VAR ausgangDesertSpringsClubkampf = ""
VAR nadelDesertSprings = 0
VAR clubkampfDesertSpringsNadel = 0
VAR tomasGetroffen = false
VAR dotGetroffen = false
VAR varianteKoenigsrennenGelernt = false
VAR dotKoenigsrennenErzaehlt = false
VAR ausgangDesertSpringsKoenigsrennen = ""
VAR endeDesertSpringsKoenigsrennen = ""
VAR dotOkoroErzaehlt = false
// Kapitel 45: Stellungsduell ab Hales Läuferzug (Begegnung desertSprings.erinnerung1858, Gegner
// desertSprings.hale1858); den Ausgang setzt die Hülle (R42).
VAR ausgangDesertSpringsErinnerung1858 = ""
// Gutachten M1.1: Reihenfolge wie im Roman (Brief, Kapitel 44; Erinnerung, Kapitel 45; Clubkampf,
// Kapitel 46). briefGelesen setzt desert-springs-antiquariat.ink.
VAR briefGelesen = false
VAR erinnerung1858Besprochen = false
// Merker statt Besuchszähler: Die App beginnt jeden Dialog als neue Geschichte, Zähler stehen
// dann wieder auf 0 (python -m pipeline.abenteuer.inkbesuche, 17.11.2026).
VAR erinnerung1858Gesehen = false
// Kapitel 43 (Roman): Dot und Margaret, Tomás und der Dosenpokal, Miras „Weil ich kann“.
VAR miraGarageGesehen = false
// Kapitel 46 (Roman): „Atme“ als Wahl mitten im Clubkampf (Partiemoment clubkampf_atme).
VAR atmeGesagt = false
// Nur für die laufende Partie (Balance 27.11.2026): Daran hängt Miras Stärkewechsel (begegnungen.json,
// staerkeNach). atmeGesagt bleibt als Erinnerung (crossroads-aussen.ink); hinge der Wechsel daran,
// spielte Mira nach einem „Atme“ in jedem weiteren Versuch von Anfang an eine Stufe stärker.
VAR atmeInDieserPartie = false
VAR atmeMomentGesehen = false
VAR warumAtmeGefragt = false
VAR margaretErzaehlt = false
// Nebenaufgabe „Dots Partie“ (Tabelle „Neu gegenüber“, Akt 3 Teil 3): {held} spielt Margarets
// Seite ab dem 31. Zug (Begegnung desertSprings.dotFernpartie); den Ausgang setzt die Hülle.
VAR ausgangDesertSpringsDotFernpartie = ""
VAR dotFernpartieBesprochen = false
// Lernkarte Taktikspürnase (tomas_karte); hatKarteTaktikspuernase setzt die Hülle aus dem Besitz.
VAR lernkarteTaktikspuernase = false
VAR hatKarteTaktikspuernase = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus desert-springs-aussen.ink (abend_motel), hier nur gelesen: der Hinweis aufs Motel nach dem
// Clubkampf (Wunsch des Autors, 19.11.2026).
VAR abendMotelGesehen = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert mira_nach_revanche auf den Ausgang.
VAR revancheDesertSprings = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
VAR reiheDotFehlerfrei = false

// ---------------------------------------------------------------- Vor der Versöhnung

// Vor der Versöhnung steht Mira nicht in der Garage (orte.json: Figur desertSprings.mira mit
// „wenn“: versoehnungGesehen; Befund des Autors 28.11.2026: Tomás sagte „Mira ist im Canyon“,
// während Mira neben ihm stand). Erst seit dem Abend am Felsbogen ist sie hier.
=== garage_wartet ===
{
- not miraSteinGesehen:
    Mira's out in the canyon, on her rock. Nothing starts here without her. #sprecher:tomas #stimmung:neutral #gehe:tomas>held
- else:
    Have you been to the rock arch at sunset yet? Everybody here sees it once, then we talk. #sprecher:tomas #stimmung:laechelt #gehe:tomas>held
}
-> END

// ---------------------------------------------------------------- Mira

=== mira ===
{not amplatz: -> mira_unterwegs}
{
- not versoehnungGesehen: -> garage_wartet
- nadelDesertSprings > clubkampfDesertSpringsNadel: -> mira_nach_sieg
- revancheDesertSprings: -> mira_nach_revanche
- ausgangDesertSpringsErinnerung1858 != "" and ausgangDesertSpringsErinnerung1858 != "abgebrochen" and not erinnerung1858Besprochen: -> mira_nach_erinnerung
- not (reiheTomasBestanden and reiheDotBestanden and siegeDesertSpringsTomasPartie > 0 and siegeDesertSpringsDotPartie > 0): -> mira_reihe_offen
- nadelDesertSprings == 0 and not briefGelesen: -> mira_wartet_brief
- nadelDesertSprings == 0 and not erinnerung1858Besprochen: -> mira_erinnerung
- nadelDesertSprings == 0 and ausgangDesertSpringsClubkampf == "niederlage": -> mira_nach_niederlage
- nadelDesertSprings == 0: -> mira_clubkampf
- else: -> mira_alltag
}

=== mira_reihe_offen ===
{not miraGarageGesehen: -> mira_weil_ich_kann ->}
{
- not reiheTomasBestanden:
    First Tomás, then Dot, then me. Tomás is slow. #sprecher:mira #stimmung:neutral
    But he's right. #sprecher:mira #stimmung:neutral
- siegeDesertSpringsTomasPartie == 0:
    Tomás wants to see you at the board first, a whole game. Ask him, he's here in the garage. #sprecher:mira #stimmung:neutral
- not reiheDotBestanden:
    Now Dot. She's been playing by mail for fifty years – she's got time. #sprecher:mira #stimmung:laechelt
- else:
    Dot still wants a game with you, at the back of the garage. Then me. #sprecher:mira #stimmung:neutral
}
-> END

=== mira_weil_ich_kann ===
~ miraGarageGesehen = true
// Spieltest Akt 3 (Bündel A): Mira kommt erst bei Dunkelheit (Tomás), die Uhr springt auf den Abend.
We play in the evenings here. Give me a hand first, I can't lift that wheel on my own. #sprecher:tomas #stimmung:laechelt #schwenk:tomas
The tire is flat. Together you lift the wheel off the axle. #sprecher:erzaehler #szenenbild:brueckeGarageReifen
Then the oil change. Tomás lies on the creeper under the pickup, only his legs sticking out, and you hand him the wrenches. #sprecher:erzaehler #szenenbild:brueckeGarageOel
When it gets dark, Mira comes. Dusty up to her ears. #sprecher:erzaehler #musik:mira #uhr:abend #szenenbild:aus
She leans on a table and looks at you. #sprecher:erzaehler
I'm going to sacrifice the bishop. #sprecher:mira #stimmung:ernst
* [“We haven't even started.”]
- I'm just telling you. Because I can. #sprecher:mira #stimmung:laechelt
->->

=== mira_wartet_brief ===
// Plausibilität Nebenquests (11.12.2026): Mira kann vom Brief nichts wissen und steht in der Garage; der Grund ist Dots Bitte.
First Okoro, then we play. #sprecher:mira #stimmung:neutral
Dot says you should go see Mr. Okoro first. #sprecher:mira #stimmung:neutral
-> END

=== mira_clubkampf ===
// Kapitel 46 (Roman): ganz Desert Springs in der Garage; Nadel als Kupferkaktus mit Blüte.
// Lektorat 20.11.2026: Nach „Noch nicht“ läuft die Einleitung nicht noch einmal.
{miraClubkampfEingeleitet:
    Outside they are still talking. Mira is already seated, swinging her feet. #sprecher:erzaehler
    -> wahl
}
~ miraClubkampfEingeleitet = true
Through the open door you hear half of Desert Springs talking out on the street. Buck, Dot and Mr. Okoro want to know afterward how it went. #sprecher:erzaehler
The pin lies on the table. A little copper cactus with a single blossom. #sprecher:erzaehler #bild:nadel_kaktus
Cards? #sprecher:tomas #stimmung:ueberrascht #bild:aus #gehe:tomas>held
Only if you want. Then I'll comment. #sprecher:ambrose #stimmung:nachdenklich
But you decide. #sprecher:ambrose #stimmung:nachdenklich
I've learned what happens when it goes the other way around. #sprecher:ambrose #stimmung:still
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 33): Mira hockt am Reifenstapel, sechs Felder vom Clubtisch; auf dem Stapel liegt ein Brett.
Mira pulls the board off the stack of tires onto her knees and is already setting up. #sprecher:erzaehler
- (wahl)
I sacrifice early. Most of the time you can't stop it. #sprecher:mira #stimmung:laechelt
+ [“I want to see if it works.”]
    She grins. For the first time she looks ten. #sprecher:erzaehler #musik:desertSprings.clubkampf
    ~ atmeInDieserPartie = false
    ~ beginnePartie("desertSprings.clubkampf")
    -> END
+ [“Not yet.”]
    Okay. I'll wait. #sprecher:mira #stimmung:neutral
    -> END

// ---------------------------------------------------------------- Partiemomente (Kapitel 46)
// Feste Momente im Clubkampf (begegnungen.json, momente). Stellungsneutral: Die Sätze stimmen
// in jeder Partie gegen Mira.

=== clubkampf_sturm ===
// Lektorat 19.11.2026: Der Moment kommt einmal, nicht in jeder Revanche wieder.
{sturmMomentGesehen: -> END}
~ sturmMomentGesehen = true
It's like a storm. But you've been in one before, in a pavilion in the rain. #sprecher:erzaehler
In a storm, you count. #sprecher:erzaehler
Check it for her. As thoroughly as if you were her. #sprecher:ambrose #stimmung:nachdenklich
Attackers, defenders. #sprecher:ambrose #stimmung:nachdenklich
She sacrifices because it's beautiful. Not always because it works. #sprecher:ambrose #stimmung:alt
I recognize it. #sprecher:ambrose #stimmung:alt
-> END

=== clubkampf_atme ===
// Kapitel 46 (Roman): {held} spricht den Satz selbst (Gutachten M1.4). Der Moment hängt am Schach
// gegen {held} ab Zug 14 (begegnungen.json): Mira greift dann nach einem schnellen Schach.
{atmeMomentGesehen: -> END}
~ atmeMomentGesehen = true
Mira's humming stops. Her hand shoots forward, fast, toward a check. #sprecher:erzaehler #musik:aus
The hand of someone who has felt the ground give way. #sprecher:erzaehler
* [“Mira. Breathe.”]
    ~ atmeGesagt = true
    ~ atmeInDieserPartie = true
    She stares at you. #sprecher:erzaehler #musik:atme
    * * [“Remember what you said about the sacrifice?”]
    - - “He sacrificed correctly and then got scared. You said so yourself.” #sprecher:erzaehler
    “Stop rushing. Look at it and count, then you'll know how it really stands.” #sprecher:erzaehler
    It's quiet in the garage. Tomás has lowered his wrench. #sprecher:erzaehler
    Mira pulls her hand back and sits on her fingers. She looks, for a long time, her tongue between her teeth. #sprecher:erzaehler #musik:mira.held
* [Stay silent]
    You say nothing. Her hand makes the move. #sprecher:erzaehler #musik:desertSprings.clubkampf
- -> END

=== mira_nach_niederlage ===
// Trost je Versuch (24.12.2026): serieDesertSpringsClubkampf zählt die Niederlagen in Folge (regeln/niederlagenserie.ts);
// ab der dritten schlägt Ambrose eine Karte vor (Regel R34, Punkt 5).
{
- serieDesertSpringsClubkampf >= 3:
    You're not stopping. Neither am I. #sprecher:mira #stimmung:laechelt
- zuegeDesertSpringsClubkampf < 15:
    Over already? Again. #sprecher:mira #stimmung:laechelt
- serieDesertSpringsClubkampf == 2:
    Me again. Another one. #sprecher:mira #stimmung:laechelt
- else:
    I won. Again. #sprecher:mira #stimmung:laechelt
}
Now. #sprecher:mira #stimmung:laechelt
// Ambrose nach dem verlorenen Clubkampf (schwacher Spieler im Durchlauf, 19.11.2026: vorher
// sprach nur der Clubchef). Nach dem Abschied schweigt er.
{not abschiedGesehen:
    {
    - serieDesertSpringsClubkampf >= 3:
        {hatKarteTaktikspuernase:Take the Tactics Nose along. It shows you every check, every capture and every threat.|Every check, every capture, every threat. Go through them before you look at anything else.} #sprecher:ambrose #stimmung:nachdenklich
        Hers too. Hers above all. #sprecher:ambrose #stimmung:nachdenklich
    - zuegeDesertSpringsClubkampf < 15:
        That wasn't a firework, that was a match. First look at what she's sacrificing. #sprecher:ambrose #stimmung:nachdenklich
    - serieDesertSpringsClubkampf == 2:
        She strikes before she calculates. So you calculate. #sprecher:ambrose #stimmung:nachdenklich
    - else:
        She sacrifices early, and you take too late. Take what she gives and don't give it back. #sprecher:ambrose #stimmung:nachdenklich
    }
}
+ [“Again.”]
    ~ atmeInDieserPartie = false
    ~ beginnePartie("desertSprings.clubkampf")
    -> END
+ [“Not now.”]
    -> END

=== mira_nach_sieg ===
~ revancheDesertSprings = false
// Kapitel 46: Fanfare, dann Miras „Noch mal. Jetzt.“ ohne Musik (S61).
// Lektorat 19.11.2026: Eine Revanche, die eine bessere Nadel bringt, spielt nicht die ganze Szene
// des ersten Siegs noch einmal (Glocken, Kantine, „Noch mal. Jetzt.“).
{clubkampfDesertSpringsNadel > 0:
    ~ clubkampfDesertSpringsNadel = nadelDesertSprings
    Mira tosses you the better pin. #sprecher:erzaehler #klang:fanfare
    Again. Tomorrow I'll sacrifice earlier. #sprecher:mira #stimmung:bitter
    -> END
}
~ clubkampfDesertSpringsNadel = nadelDesertSprings
{ausgangDesertSpringsClubkampf == "remis":
    A draw. Boring, but well played. #sprecher:mira #stimmung:laechelt
- else:
    At the end she shakes your hand. Hers is sticky. #sprecher:erzaehler #klang:fanfare
    You beat me. #sprecher:mira #stimmung:ueberrascht
}
Again. Now. #sprecher:mira #stimmung:nachdenklich #musik:aus #pause:3
Tomorrow. #sprecher:tomas #stimmung:nachdenklich #gehe:tomas>held
Now! #sprecher:mira #stimmung:bitter
Mira. #sprecher:tomas #stimmung:nachdenklich
She crosses her arms. Then, reluctantly, she presses the copper cactus into your hand. #sprecher:erzaehler
{atmeGesagt and not warumAtmeGefragt: -> warum_atme ->}
{not abendMotelGesehen: Outside it's long since dark. Your room at the Spring Motel is waiting. #sprecher:erzaehler #uhr:nacht}
-> END

= warum_atme
~ warumAtmeGefragt = true
You said: breathe. Why? #sprecher:mira #stimmung:nachdenklich
I'd have lost. Faster. #sprecher:mira #stimmung:nachdenklich
* [“Because someone told me what happens otherwise.”]
- She doesn't understand. She will. #sprecher:erzaehler
In ten years, or in a hundred and sixty. #sprecher:erzaehler
Ambrose says nothing. But he looks at you the way he has never looked at you before. #sprecher:erzaehler
->->

=== mira_alltag ===
{~In the canyon the echo answers, at the board it doesn't. That's why I like the board.|Sacrifices are more beautiful than being right.|Why did the chicken cross the road? To protect the king.} #sprecher:mira #stimmung:laechelt
+ {nadelDesertSprings > 0 and nadelDesertSprings < 3} [“A rematch for a better pin?”]
    ~ revancheDesertSprings = true
    Now. #sprecher:mira #stimmung:ernst
    ~ atmeInDieserPartie = false
    ~ beginnePartie("desertSprings.clubkampf")
    -> END
+ [“See you later, Mira.”]
    -> END

// ---------------------------------------------------------------- Erinnerung 1858 (Szene 77)

=== mira_erinnerung ===
// Kapitel 45 (Roman): die siebte Partie von 1858 auf dem Klapptisch. Musik: die Erinnerung von
// Cedar Creek gedämpft; bei den drei fahrigen Zügen stolpert sie (ambrose.stolpert), S58.
{erinnerung1858Gesehen:
    The 1858 position is still lying on the club table, between a spark plug and a cookie tin. #sprecher:erzaehler
    -> mira_erinnerung_wahl
}
Evening in the garage. Crickets, a radio from the motel. #sprecher:erzaehler #geraeusch:garage #uhr:abend
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 29): Mira hockt vor dem Reifenstapel, nicht darauf.
Mira squats in front of a stack of tires, eating cookies and pretending not to listen. #sprecher:erzaehler
I never showed anyone the 1858 game. They only printed the result. #sprecher:ambrose #stimmung:alt
* [“He wrote that it was courage.”]
- He was being polite. #sprecher:ambrose #stimmung:nachdenklich
* [“He was never polite. He was insufferable.”]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 30): Der Held stand am Reifenstapel, vier Felder vom Clubtisch; er geht an den Tisch.
- That hits home. On the club table, between a spark plug and a cookie tin, lies the position. #sprecher:erzaehler #gehe:held>8,5 #musik:ambrose.stolpert #erinnerung #bild:stellung1858_vorher
White stands well. There's the pawn: you could have taken it and gone home. #sprecher:erzaehler
And next to it, the open file. #sprecher:erzaehler
There. The rook goes there. #sprecher:ambrose #stimmung:nachdenklich
Now you, for Black. Look for what he looked for. #sprecher:ambrose #stimmung:nachdenklich
You know it exists: the quiet move. The bishop, one square back – it covers everything. #sprecher:erzaehler #bild:stellung1858
Remarkably unnecessary. #sprecher:ambrose #stimmung:still
He shows you what he played afterward. A check that achieves nothing. #sprecher:erzaehler #klang:figuren_kippen
A retreat. A second check. #sprecher:erzaehler
I knew I had miscalculated. That everyone had seen it. #sprecher:ambrose #stimmung:bitter #bild:aus #erinnerung:aus
All I wanted was for it to be over. #sprecher:ambrose #stimmung:bitter #pause:2
You look at the position after the bishop move. Before he got flustered – you count. #sprecher:erzaehler
-> mira_erinnerung_wahl
=== mira_erinnerung_wahl ===
~ erinnerung1858Gesehen = true
+ [Play the 1858 position]
    You play White. Against Hale, as he sat back then. #sprecher:erzaehler
    ~ beginnePartie("desertSprings.erinnerung1858")
    -> END
+ [“Another time.”]
    I have waited long enough. One more evening won't hurt. #sprecher:ambrose #stimmung:laechelt
    -> END

=== mira_nach_erinnerung ===
// Kapitel 45, Schluss: Miras Motiv bricht herein; Ambroses Lachen ohne Musik, lang (S59);
// dann sein Thema rein (ambrose.rein), zum ersten Mal ohne den fremden Ton.
~ erinnerung1858Besprochen = true
{ausgangDesertSpringsErinnerung1858 == "niederlage":
    You count again. Knight, bishop, the queen, a pawn. #sprecher:erzaehler
    Against one bishop and a distant rook. #sprecher:erzaehler
- else:
    You have more attackers around the king. Knight, bishop, the queen, a pawn. #sprecher:erzaehler
    Against one bishop and a distant rook. #sprecher:erzaehler
}
The sacrifice was right! #sprecher:mira #stimmung:ueberrascht #musik:mira
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 31): Mira hockt unverändert am selben Platz.
Mira has stopped chewing, her mouth full of cookie. She can't see the board of light, but you've set up the position next to it. #sprecher:erzaehler
The rook belongs there! The bishop goes back, so what? #sprecher:mira #stimmung:laechelt
Then the queen comes over, and the pawn runs, and he can't cover everything anymore. #sprecher:mira #stimmung:laechelt
That wins. Not right away, but that wins. #sprecher:mira #stimmung:laechelt
Who played this? #sprecher:mira #stimmung:ueberrascht
* [“Someone I know.”]
- But he hesitated afterward. This here is nonsense. #sprecher:mira #stimmung:nachdenklich
That's fear. #sprecher:mira #stimmung:nachdenklich
He sacrificed correctly and then got scared. Tell him that. #sprecher:mira #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 32): Ambrose steht mitten im Raum, kein Kanister in der Nähe; Sitzen per #stelle gibt es nicht.
Ambrose stands very still, in the middle of the garage. #sprecher:erzaehler #musik:aus #geist:ambrose
It was right. It was right the whole time. #sprecher:ambrose #stimmung:still
I would have won the match. If after his bishop move I had taken one breath and counted. #sprecher:ambrose #stimmung:bitter
I believed my mistake was the courage. My mistake came afterward. #sprecher:ambrose #stimmung:nachdenklich
When I stopped believing in it. #sprecher:ambrose #stimmung:nachdenklich
He starts to laugh. The laugh from the dock, only louder. #sprecher:erzaehler #stimmung:lachtOhneSpott
He laughs until he's holding the sides he doesn't have. #sprecher:erzaehler #stimmung:lachtOhneSpott #pause:6
A hundred and sixty years, and a child with cookies tells me. In passing – in a garage. #sprecher:ambrose #stimmung:lachtOhneSpott
* [“She didn't even see you.”]
- That makes it worse! #sprecher:ambrose #stimmung:lacht
Mira looks over to see whether you've both gone mad, and decides it's none of her business. #sprecher:erzaehler #musik:ambrose.rein
When it's quiet, he says one more thing. #sprecher:erzaehler
Hale knew. That's why he said “unnecessary,” not “wrong.” #sprecher:ambrose #stimmung:nachdenklich
He was always precise with words. #sprecher:ambrose #stimmung:nachdenklich
He knew he had won a lost game because the other man lost his nerve. That wouldn't have let me sleep either. #sprecher:ambrose #stimmung:still
-> END

// ---------------------------------------------------------------- Tomás

=== tomas ===
{not amplatz: -> tomas_unterwegs}
{
- not versoehnungGesehen: -> garage_wartet
- not reiheTomasBestanden: -> tomas_reihe
- not lernkarteTaktikspuernase: -> tomas_karte
- siegeDesertSpringsTomasPartie == 0: -> tomas_partie
- else: -> tomas_alltag
}

// Lernkarte aus der Lektion (RO11, 15.11.2026): Nach seiner Reihe (Matt nach dem Opfer) gibt Tomás
// die Taktikspürnase.
=== tomas_karte ===
~ lernkarteTaktikspuernase = true
Good. Now you know what it looks like when she sacrifices. #sprecher:tomas #stimmung:laechelt
{hatKarteTaktikspuernase:
    And you've already got the card. Then I'm not needed at all. #sprecher:tomas #stimmung:lacht
- else:
    He wipes his hands on a rag and pulls a card out from behind the oil drum. #sprecher:erzaehler
    First every check, every capture, every threat. Like with an engine: spark plugs first, then the rest. #sprecher:tomas #stimmung:laechelt
    ~ gibKarte("taktikspuernase")
}
-> END

=== tomas_reihe ===
{not tomasGetroffen: -> tomas_erstes_treffen ->}
She sacrifices. Always. #sprecher:tomas #stimmung:nachdenklich
If you don't know what a mate after a sacrifice looks like, you're done in twelve moves. #sprecher:tomas #stimmung:nachdenklich
+ [“Show me.”]
    ~ beginneAufgaben("desertSprings.reiheTomas")
    -> END
+ [“Not now.”]
    No problem. The car can wait too. #sprecher:tomas #stimmung:laechelt
    -> END

=== tomas_erstes_treffen ===
~ tomasGetroffen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 18, 19): Das Auto ist nicht aufgebockt, Tomás steht neben dem Auto, die Fässer stehen nicht um den Tisch.
An old car, a workbench, oil drums and a round club table with four chairs. Behind the club table someone is wiping their hands on a rag. #sprecher:erzaehler #geraeusch:garage #schwenk:iw5AutoA
Mira only talks once it's dark. Before that, only to the board. #sprecher:tomas #stimmung:neutral #schwenk:held
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 18): Tomás liegt nicht unter dem Auto.
He stuffs the rag into his pocket. #sprecher:erzaehler
I'm Tomás. The brother, the club and the babysitter. #sprecher:tomas #stimmung:laechelt
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 20): Der Pokal steht auf dem Werkzeugschrank an der Wand.
On the tool cabinet by the wall gleams a trophy. Made from a soda can, cut open, bent, held together with wire. #sprecher:erzaehler #bild:dosenpokal
She made it herself. At six. #sprecher:tomas #stimmung:laechelt
There was a guy from Riverton in the paper with a whole shelf of them. #sprecher:tomas #stimmung:laechelt
She said: if he's allowed, so is she. #sprecher:tomas #stimmung:lacht
You think of a trailer by the river. “Haven't had a new one since March.” You take a photo. #sprecher:erzaehler #bild:aus
You know who you'll send it to. #sprecher:erzaehler
->->

=== tomas_alltag ===
{~Mira has already sacrificed three queens today. Two were sound.|An engine and an attack need the same thing: every part in the right place.|When you beat Mira, she's quiet for a day. Then she talks double.} #sprecher:tomas #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Dot

=== dot ===
{not amplatz: -> dot_unterwegs}
{
- not versoehnungGesehen: -> dot_vorher
- not reiheTomasBestanden: -> dot_warten
- not reiheDotBestanden: -> dot_reihe
- not dotOkoroErzaehlt: -> dot_okoro
- siegeDesertSpringsDotPartie == 0: -> dot_partie
- ausgangDesertSpringsDotFernpartie != "" and ausgangDesertSpringsDotFernpartie != "abgebrochen" and not dotFernpartieBesprochen: -> dot_nach_fernpartie
- margaretErzaehlt and (ausgangDesertSpringsDotFernpartie == "" or ausgangDesertSpringsDotFernpartie == "abgebrochen"): -> dot_fernpartie
- else: -> dot_alltag
}

=== dot_vorher ===
{angesprochen:An old lady in hair curlers puts aside a half-written letter and comes over to you.|An old lady in hair curlers is writing a letter and glances up briefly.} #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 21): Dot steht jetzt den ganzen Tag an ihrer Theke in der Garage (Tagesablauf).
Chess is right here in the garage, honey. But not until Mira's back from the canyon. #sprecher:dot #stimmung:laechelt
-> END
=== dot_warten ===
{not dotGetroffen: -> dot_margaret ->}
Tomás first, honey. I'm after him. #sprecher:dot #stimmung:laechelt
-> END

// Kapitel 43 (Roman): Dots Weltkarte und Margaret aus Maple Falls. Das Thema von Maple Falls
// klingt drei Takte wie aus der Ferne (Klangplan).
=== dot_margaret ===
~ dotGetroffen = true
~ margaretErzaehlt = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 22): Die Weltkarte hängt in der Garage über Dots Theke.
Dot is seventy and wears hair curlers at any time of day. Behind her counter hangs a world map full of pins. #sprecher:erzaehler #geraeusch:motel
From every pin a thread runs to a postcard. #sprecher:erzaehler #bild:weltkarte_nadeln
Correspondence chess. Fifty years. #sprecher:dot #stimmung:laechelt
One fellow in Reykjavík takes four months per move; he goes to sea. #sprecher:dot #stimmung:laechelt
A lady in Cape Town cheats, I think. But charmingly. #sprecher:dot #stimmung:lacht
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 22): Die Karte hängt hoch an der Wand, Dot steht drei Felder davor.
She points at a pin in the northeast. No thread hangs from it anymore. #sprecher:erzaehler #bild:aus
I had one here, for forty years. Margaret. #sprecher:dot #stimmung:nachdenklich #musik:mapleFalls
From some little town with a waterfall. I never saw her. #sprecher:dot #stimmung:nachdenklich
In her last letter she wrote that she was tidying up now. Then nothing more came. #sprecher:dot #stimmung:bitter
We were on move thirty-one. #sprecher:dot #stimmung:bitter
I was better. I don't like saying that when someone can't argue back anymore. #sprecher:dot #stimmung:nachdenklich
* [“She dusted a board. For sixty years.”]
- Dot looks at you. #sprecher:erzaehler
You're from that little town. #sprecher:dot #stimmung:ueberrascht
* [“I live in her house.”]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 23): Die Postkarten kommen auf ihre Theke.
- She takes off her reading glasses and puts them back on. Then she sets a stack of postcards on the counter. #sprecher:erzaehler #bild:postkarten_wasserfall
A waterfall on top. #sprecher:erzaehler
Then maybe you know what she would have played. #sprecher:dot #stimmung:nachdenklich #bild:aus
~ gibFund("postkartenMargaret")
{abschiedGesehen:
    Forty years, move by move, through the mail. #sprecher:erzaehler #musik:desertSprings
- else:
    At my table. Forty years, with this woman. #sprecher:ambrose #stimmung:riss #musik:desertSprings
}
->->

=== dot_reihe ===
{not dotGetroffen: -> dot_margaret ->}
With me, one move a week goes to the post office. But every one lands. #sprecher:dot #stimmung:laechelt
My puzzles attack the king. Slowly, honey, like a letter. #sprecher:dot #stimmung:laechelt
+ [“I'm ready.”]
    ~ beginneAufgaben("desertSprings.reiheDot")
    -> END
+ [“Not now.”]
    The mail doesn't come any faster either. #sprecher:dot #stimmung:laechelt
    -> END

=== dot_okoro ===
~ dotOkoroErzaehlt = true
You like old things, don't you? Your board looks like it has stories. #sprecher:dot #stimmung:laechelt
Mr. Okoro at the used bookstore has an old bridge builder's stuff in his basement. #sprecher:dot #stimmung:nachdenklich
// Plausibilität Nebenquests (11.12.2026): Dot weiß nur, was Okoro erzählt hat; die Briefe sind erst bei ihm eine Überraschung.
Crates from the railroad, he says, never opened. Ask him. #sprecher:dot #stimmung:laechelt
{not abschiedGesehen:
    A bridge builder. Here, in the desert. #sprecher:ambrose #stimmung:ueberrascht #pause
}
-> END

// Nebenaufgabe: Margarets Partie zu Ende spielen (Dot steht besser, Turm auf der siebten Reihe).
=== dot_fernpartie ===
Dot turns the small pegboard chess set on the counter toward you. The position after move thirty-one, unchanged since Margaret's last letter. #sprecher:erzaehler
Margaret had Black. My rook is on the seventh rank, right in the middle of her camp. #sprecher:dot #stimmung:nachdenklich
Will you play on for her, honey? #sprecher:dot #stimmung:nachdenklich
+ [“I'll play for Margaret.”]
    {not abschiedGesehen:
        She never moved quickly. Take your time. #sprecher:ambrose #stimmung:nachdenklich
    }
    ~ beginnePartie("desertSprings.dotFernpartie")
    -> END
+ {dotKoenigsrennenErzaehlt} [“I'd rather play Racing Kings.”]
    {lehreKoenigsrennenOffen: -> lehre_dot}
    ~ beginnePartie("desertSprings.koenigsrennen")
    -> END
+ [“Not now.”]
    That position has waited a long time. One more day won't matter. #sprecher:dot #stimmung:nachdenklich
    -> END

=== dot_nach_fernpartie ===
~ dotFernpartieBesprochen = true
{ausgangDesertSpringsDotFernpartie:
- "sieg":
    Dot takes off her reading glasses. #sprecher:erzaehler
    You beat me. With her pieces. #sprecher:dot #stimmung:froh
    She'd have been glad, I think. That her pieces won in the end after all. #sprecher:dot #stimmung:laechelt
- "remis":
    A draw. That's fair. #sprecher:dot #stimmung:laechelt
    We never would have agreed on who was better. #sprecher:dot #stimmung:laechelt
- else:
    I won, and I don't like saying it. {endeDesertSpringsDotFernpartie == "aufgabe":She always tipped over her own king too, with a kind word on the card.|She would have fought to the end, just like you.} #sprecher:dot #stimmung:nachdenklich
}
She runs a thread from the pin in the northeast to an empty postcard and ties it tight. #sprecher:erzaehler
Now the game is finished. #sprecher:dot #stimmung:nachdenklich
{not abschiedGesehen:
    At my table Margaret dusted the board. Every day. #sprecher:ambrose #stimmung:still
    Now I know what for. #sprecher:ambrose #stimmung:still
}
-> END

=== dot_alltag ===
{not dotKoenigsrennenErzaehlt: -> dot_koenigsrennen}
{~A letter came from Reykjavík today. My opponent finally moved, after four months.|Letters are like moves, honey. You send them off and wait.|Want a room? Half price for chess players.} #sprecher:dot #stimmung:laechelt
-> dot_koenigsrennen_angebot

=== dot_koenigsrennen ===
~ dotKoenigsrennenErzaehlt = true
Dot puts the letter down and sets two kings on a little board on the counter. #sprecher:erzaehler #schwenk:dot
{varianteKoenigsrennenGelernt:
    You already know Racing Kings, I can see it on your face. I got it from Earl, the trucker at the diner on the road to Summit City. #sprecher:dot #stimmung:lacht
- else:
    Do you know Racing Kings, honey? The truckers play it at the diner on the road to Summit City. Earl taught me once while I was waiting for my tires. #sprecher:dot #stimmung:laechelt
    Both kings run to the last rank, and giving check is forbidden. Whoever gets there first wins. #sprecher:dot #stimmung:laechelt
}
{not varianteKoenigsrennenGelernt:
    ~ lehreKoenigsrennenOffen = true
}
~ varianteKoenigsrennenGelernt = true
At Earl's the loser pays for the coffee. With me, only your pride. #sprecher:dot #stimmung:lacht
{not abschiedGesehen:
    A race of kings. In my day that would have been called nonsense. I like it. #sprecher:ambrose #stimmung:laechelt
}
-> dot_koenigsrennen_angebot

=== dot_koenigsrennen_angebot ===
+ [“A game of Racing Kings.”]
    Dot straightens her curlers and turns the board toward you. #sprecher:erzaehler #schwenk:dot
    {lehreKoenigsrennenOffen: -> lehre_dot}
    ~ beginnePartie("desertSprings.koenigsrennen")
    -> END
+ [“See you later.”]
    -> END

=== dot_koenigsrennen_danach ===
{lehrpartieGespielt: -> lehre_dot_danach}
{ausgangDesertSpringsKoenigsrennen:
- "sieg":
    First to the top. Earl would buy you a coffee for that, honey. #sprecher:dot #stimmung:froh
- "remis":
    {endeDesertSpringsKoenigsrennen == "varianteRemis":Both at the top at once.|A draw, honey.} I'll write that to Earl on a postcard. #sprecher:dot #stimmung:lacht
- else:
    {endeDesertSpringsKoenigsrennen != "aufgabe":My king was faster. In a race every step counts, honey.|Stopped in the middle of the race, honey? Earl does that sometimes, too.} #sprecher:dot #stimmung:laechelt
}
-> dot_koenigsrennen_angebot

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Dot, dann weiter wie bisher.
=== dot_reihe_danach ===
{not reiheDotBestanden: -> dot}
// Rückmeldung nach der Runde (Durchlauf S1, 11.12.2026): Bestanden gilt schon ab 75 %; volles Lob nur mit …Fehlerfrei (App, regeln/dialogvariablen.ts).
{reiheDotFehlerfrei:Every move landed. Like a letter that arrives, honey.|Most of your moves landed. Like letters that arrive, honey.} #sprecher:dot #stimmung:laechelt
Mira's waiting for her club match. But first something else. #sprecher:dot #stimmung:nachdenklich
-> dot

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht mira auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== mira_nach_revanche ===
~ revancheDesertSprings = false
{
- ausgangDesertSpringsClubkampf == "sieg":
    You won. But no better pin – ha! #sprecher:mira #stimmung:laechelt
- ausgangDesertSpringsClubkampf == "remis":
    A draw. Boring – your pin stays. #sprecher:mira #stimmung:neutral
- ausgangDesertSpringsClubkampf == "niederlage":
    I won! You can keep your pin. #sprecher:mira #stimmung:laechelt
- else:
    -> mira
}
+ {nadelDesertSprings < 3} [“Once more.”]
    ~ revancheDesertSprings = true
    ~ atmeInDieserPartie = false
    ~ beginnePartie("desertSprings.clubkampf")
    -> END
+ [“Not now.”]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt mira zu manchen Stunden
// woanders hin (Bank vor der Garage);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== mira_unterwegs ===
{
- tageszeit == "tag":
    Mira is standing outside the diner, eating fries from a paper bag one at a time without looking. #sprecher:erzaehler
    Lunch. I think while I eat. #sprecher:mira #stimmung:neutral
- else:
    Mira is sitting on the bench by the platform, knees drawn up, turning a stone in her hand. #sprecher:erzaehler
    Not now. I'm thinking. #sprecher:mira #stimmung:neutral
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt tomas zu manchen Stunden
// woanders hin (Bank vor der Garage);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== tomas_unterwegs ===
{
- tageszeit == "morgen":
    Tomás is standing at the coffee machine in the gas station, waiting for the cup to fill. #sprecher:erzaehler
    Without coffee nothing starts around here. From seven I'm in the garage. #sprecher:tomas #stimmung:laechelt
- tageszeit == "tag":
    Tomás is standing outside the diner, eating a burger out of his hand, oil on his fingers. #sprecher:erzaehler
    Lunch. The garage opens again at one. #sprecher:tomas #stimmung:laechelt
- else:
    Tomás is sitting on the bench by the platform, wiping oil off his hands with a rag that's oilier than his hands. #sprecher:erzaehler
    Quitting time. The engines are cooling down, and so am I. #sprecher:tomas #stimmung:laechelt
}
-> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Tomás muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.tomas_partie_danach.
=== tomas_partie ===
{ausgangDesertSpringsTomasPartie == "": Mate after the sacrifice, you can do that now. Let's see if you find it in a real game.|Another? I'll defend to the end again.} #sprecher:tomas #stimmung:laechelt
+ [Sit down and play]
    ~ beginnePartie("desertSprings.tomasPartie")
    -> END
+ [“Later.”]
    -> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Dot muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.dot_partie_danach.
=== dot_partie ===
{ausgangDesertSpringsDotPartie == "": Double check and discovered attack, nice. Now let's play for real. I'm slow, but thorough.|Another? Sit down, I've got tea.} #sprecher:dot #stimmung:laechelt
+ [Sit down and play]
    ~ beginnePartie("desertSprings.dotPartie")
    -> END
+ [“Later.”]
    -> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== dot_unterwegs ===
{
- tageszeit == "morgen":
    {dotGetroffen:Dot|An old lady in hair curlers} is standing at the bus stop with a bundle of letters, looking down the road. #sprecher:erzaehler
    The bus takes the mail, honey. From eight I'm in the garage. #sprecher:dot #stimmung:laechelt
- tageszeit == "tag":
    {dotGetroffen:Dot|An old lady in hair curlers} is standing at the newspaper rack in the gas station, reading the chess column without buying the paper. #sprecher:erzaehler
    Lunch. I'll be back in the garage in a minute, honey. #sprecher:dot #stimmung:laechelt
- else:
    {dotGetroffen:Dot|An old lady in hair curlers} is standing by the motel, looking up at the evening sky. #sprecher:erzaehler
    I don't write moves in the evening, honey. In the evening I think them. Tomorrow morning in the garage. #sprecher:dot #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_dot ===
The first time, I'll let my king dawdle, honey. It doesn't count. It's just for learning. #sprecher:dot #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreKoenigsrennenOffen = false
    ~ beginneLehrpartie("desertSprings.koenigsrennen")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreKoenigsrennenOffen = false
    ~ beginnePartie("desertSprings.koenigsrennen")
    -> END

=== lehre_dot_danach ===
{lehrpartieAusgang:
- "sieg": You're at the top. Now you know the way, honey. #sprecher:dot #stimmung:froh
- "remis": A draw. And I was dawdling, honest. #sprecher:dot #stimmung:laechelt
- "abgebrochen":
    ~ lehreKoenigsrennenOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:dot #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Tired already, honey? My king had only just started walking.|Oh dear. And I was dawdling so much.} #sprecher:dot #stimmung:nachdenklich
}
Ready for one that counts? #sprecher:dot #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("desertSprings.koenigsrennen")
    -> END
+ [“Not now.”]
    -> END
