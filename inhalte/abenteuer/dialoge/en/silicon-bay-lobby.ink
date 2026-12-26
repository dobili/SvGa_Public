VAR ausgangSiliconBayDash = ""
// Ort: Lobby des Konzerns in Silicon Bay (Akt 3). Figuren: Victor, der Empfangsroboter.
//
// Szenen der Story-Bibel (Abschnitt 20): 56 Die Spielberichte (Quest siliconBay.spielberichte,
// Runde siliconBay.auswertung, Buchbezug Kapitel 12, Abschnitt 12.2; Victor sagt zum ersten Mal
// „Das ist falsch“), 57 Die Vitrine der Hales (Gegenstand notizbuchseite über die Quest siliconBay.vitrine, übergreifende Quest „Die
// fehlende Seite“ für Akt 4).
// Einstiege wie in orte.json: victor, empfangsroboter, vitrine. Die Quest siliconBay.spielberichte
// beginnt im Knoten „victor_berichte“.
//
// Variablen: siliconBayAuswertungBestanden und nadelSiliconBay setzt die Hülle (R42),
// notizbuchseiteFotografiert der eigene Merker; den Gegenstand gibt die Quest beim Knoten
// „vitrine_foto“.

// Runde 11 (13.11.2026): Vitrine nach dem Roman (roman/akt3_teil1.md, Kapitel 32): Victor sagt den
// Text der Führung auf, Ambrose erkennt seine Züge, Juno macht das Foto. Klang nach 21_Klangplan.md
// (Stille S46, dann ambrose.victor.einstimmig).

EXTERNAL beginneAufgaben(runde)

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
VAR speicherstiftErhalten = false
VAR held = "Du"
VAR victorLobbyGetroffen = false
VAR reiheTheoBestanden = false
VAR siliconBayAuswertungBestanden = false
VAR victorFalschGesagt = false
VAR notizbuchseiteFotografiert = false
VAR victorSeiteGegeben = false
VAR roboterGetroffen = false
VAR tabletNachtGesehen = false
VAR linGetroffen = false
// Aus der Hülle (R42), hier nur gelesen: Am Tag nach dem Clubkampf spricht Victor die Nadel an.
VAR nadelSiliconBay = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// From the roads (gibFund seite00 to seite12), only read here; lehrbuchAmbroseGesagt: Ambrose says
// his line at the textbook case only once.
VAR buchseiten = 0
VAR lehrbuchAmbroseGesagt = false

// ---------------------------------------------------------------- Victor

VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false
=== victor ===
{
- not victorLobbyGetroffen: -> victor_erstes_treffen
- not reiheTheoBestanden: -> victor_warten
- not siliconBayAuswertungBestanden: -> victor_berichte
- not victorFalschGesagt: -> victor_falsch
- else: -> victor_alltag
}

=== victor_erstes_treffen ===
~ victorLobbyGetroffen = true
// Spieltest Akt 3 (8.12.2026): Die Figur steht draußen am Brunnen (Szene silicon-bay-aussen), nicht in der Lobby.
{rivale} is waiting outside by the fountain, phone in hand. On it, without sound, {rivale}'s father is giving a speech. #sprecher:erzaehler
My father is giving three speeches today. I have to clap at every one. #sprecher:victor #stimmung:muede
{nadelSiliconBay > 0:You've got Dr. Lin's pin. Good.|{linGetroffen:You've already been to see Dr. Lin? Good.|Go see Dr. Lin first.}} She's the only one here who still has a wooden board. #sprecher:victor #stimmung:nachdenklich
-> END

=== victor_warten ===
Have you been to Theo yet? He measures everyone – me too. #sprecher:victor #stimmung:nachdenklich
-> END

=== victor_berichte ===
// Lektorat 20.11.2026: Nach „Noch nicht“ läuft die Einleitung nicht noch einmal.
{speicherstiftErhalten:
    {rivale} looks at the flash drive in your hand. #sprecher:erzaehler
    Have you looked at them? #sprecher:victor #stimmung:nachdenklich
    -> wahl
}
~ speicherstiftErhalten = true
{rivale} is standing in front of you, as if {rv_er} had been waiting for a while. Then {rv_er} holds out a flash drive. #sprecher:erzaehler
The academy's game reports. Every game from last year, training and tournament. #sprecher:victor #stimmung:nachdenklich
Take a look at them. #sprecher:victor #stimmung:nachdenklich
* [“Why?”]
- Because I looked at them. And I want someone else to look too. #sprecher:victor #stimmung:nachdenklich
{rivale} looks past you. That took all day to work up to, you guess. #sprecher:erzaehler
- (wahl)
+ [Analyze the games]
    ~ beginneAufgaben("siliconBay.auswertung")
    -> END
* [“Not now.”]
    Fine. But not too late. #sprecher:victor #stimmung:nachdenklich
    -> END

=== victor_falsch ===
// Kapitel 33: die Auswertung mit Juno; Ambrose sieht auf das dunkle Tablet. Victors „Das ist
// falsch“ aus der Story-Bibel (Abschnitt 18.1) steht am Schluss.
~ victorFalschGesagt = true
// Erst ein Satz, dann das Bild (S2, 23.12.2026): Wer jemanden anspricht, soll nicht ohne Antwort einen Tag verlieren.
I can't stop thinking about Nova's games. Take another look at them. The morning after next, at the fountain, okay? #sprecher:victor #stimmung:nachdenklich
In the morning Dash picks you up: you have to see the glass bridge in fog. Below you only white, the piers sticking out. #sprecher:erzaehler #szenenbild:brueckeGlasbrueckeNebel #uhr:10
In the late afternoon the fog lifts. Dash points at the academy and tells you who trains there and for how long. #sprecher:erzaehler #szenenbild:brueckeGlasbrueckeAbend #uhr:17
{tabletNachtGesehen:That evening, in the hotel room. You sit on the carpet until midnight, Juno on the phone.|That evening, in the hotel room. You and Juno sit on the carpet until midnight.} #sprecher:erzaehler #uhr:abend #szenenbild:hotelzimmerAbend
In training Nova plays at seventy-four percent, every week, all year. In tournaments, ninety-eight. #sprecher:erzaehler #musik:spannung
Maybe she's better in tournaments. Some people are. #sprecher:juno #stimmung:nachdenklich
* [“Not like this.”]
- Move thirty-one, a tournament final from last fall: the king one square to the side, in the middle of an attack, for no reason. #sprecher:erzaehler
The only move that wins. You only see it fourteen moves later. #sprecher:erzaehler
* [“That one's too good.”]
- Can a move be too good? #sprecher:juno #stimmung:ueberrascht
* {not ambroseSchweigt()} [“Okafor wouldn't have found it. Big Joe wouldn't. Would you?”]
* {ambroseSchweigt()} [“Okafor wouldn't have found it. Big Joe wouldn't.”]
- {ambroseSchweigt():
    And you? #sprecher:juno #stimmung:nachdenklich
    You shake your head. #sprecher:erzaehler
- else:
    Ambrose doesn't look at the position. He looks at the tablet on the nightstand, dark. #sprecher:erzaehler
    He doesn't answer right away. #sprecher:erzaehler #pause
    No. Not I. #sprecher:ambrose #stimmung:fern
}
* [Go to sleep]
- The next morning {rivale} is waiting outside by the fountain, having found the same spots. #sprecher:erzaehler #uhr:morgen #szenenbild:aus
For the first time, {rivale} says it out loud. #sprecher:erzaehler
This is wrong. #sprecher:victor #stimmung:ernst
Don't tell my father anything. Not yet – I need to think. #sprecher:victor #stimmung:muede
The raw data is in the server room. Theo knows the way, ask him. #sprecher:victor #stimmung:nachdenklich
-> END

=== victor_alltag ===
{~My father asked if you're any good, and I said “yes.” He didn't ask anything else.|{ausgangSiliconBayDash != "":I watched you play Dash|I've watched you play}: you laugh while you play. I never measured that.|Keep an eye on Nova. I don't think she has a choice.} #sprecher:victor #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Empfangsroboter

=== empfangsroboter ===
{roboterGetroffen:
    Welcome back, visitor. Your accuracy has been saved. #sprecher:empfangsroboter #stimmung:laechelt
    -> END
}
~ roboterGetroffen = true
A robot with a friendly screen for a face rolls up. #sprecher:erzaehler
Welcome to Perfect Move. We make people better. #sprecher:empfangsroboter #stimmung:laechelt
Please smile for the camera. #sprecher:empfangsroboter #stimmung:laechelt
{(not abschiedGesehen and not ambroseSchweigt()):
    It smiles on purpose. That is eerier than a ghost. #sprecher:ambrose #stimmung:laechelt
    Believe me, I would know. #sprecher:ambrose #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Vitrine der Hales (Szene 57)

=== vitrine ===
// Quests verfehlen (mittel-2, 20.11.2026, Befund c): Die Quest „Die fehlende Seite“ begann beim
// Berühren der Vitrine, ihr zweiter Schritt wartet auf Victors Seite an der Bergstation. Wer die
// Vitrine erst danach sah, blieb hängen. Jetzt beginnt sie in vitrine_erstmals (quests.json), und wer
// erst nach der Bergstation kommt, erkennt die Schrift und braucht die Quest nicht mehr.
{
- notizbuchseiteFotografiert and victorSeiteGegeben:
    The display case “Hale – Engineers since 1850.” By now you know the page that's missing here. #sprecher:erzaehler
    -> END
- notizbuchseiteFotografiert:
    The display case “Hale – Engineers since 1850.” The notebook lies open; the page is still missing. #sprecher:erzaehler
    -> END
- victorSeiteGegeben: -> vitrine_spaet
}
-> vitrine_erstmals

=== vitrine_spaet ===
The display case “Hale – Engineers since 1850.” On a stand lies a notebook, chess moves in two columns. #sprecher:erzaehler
The right-hand page has been torn out. You know the handwriting: the page was in {rivale}'s book at the mountain station. #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    My moves on the left, his reply is missing. We both know where it is. #sprecher:ambrose #stimmung:still
}
~ notizbuchseiteFotografiert = true
-> END

=== vitrine_erstmals ===
{rivale} joins you and stands beside you in front of the glass. #sprecher:erzaehler #gehe:victorVitrine>held
Hale. Engineers since 1850. From the bridge to the algorithm. #sprecher:victor #stimmung:stolz
{rivale} recites it because it's part of the tour. Behind the glass lies an ivory slide rule. #sprecher:erzaehler
Beside it a drawing, brown with age, full of triangles. You recognize it before you read the signature. #sprecher:erzaehler
On a stand, a notebook. Chess moves in two columns, every letter as if drawn with a ruler. #sprecher:erzaehler
The left page is full. The right one has been torn out, cleanly, close to the spine. #sprecher:erzaehler #musik:aus #geraeusch:aus
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr: gleich weiter mit Victor.
{abschiedGesehen or ambroseSchweigt(): -> seite_fehlt}
* [Wait]
- Ambrose doesn't make a sound. This time you know you have to wait. #sprecher:erzaehler #pause:3
Those are my moves. The left column, every single one. #sprecher:ambrose #stimmung:still #musik:ambrose.victor.einstimmig
I wrote them in letters and waited. And he entered them here. #sprecher:ambrose #stimmung:still
With a ruler, I expect. #sprecher:ambrose #stimmung:still
And the page that's missing. That was his reply. #sprecher:ambrose #stimmung:traurig
-> seite_fehlt

= seite_fehlt
My father says the page has always been missing. #sprecher:victor #stimmung:nachdenklich
{(not abschiedGesehen and not ambroseSchweigt()):{rivale} didn't hear Ambrose. }{rivale} says it because {rv_er} sees where you're looking. #sprecher:erzaehler
* [“Who wrote this?”]
    -> vitrine_victor

// Victor zählt die Generationen ab; Juno macht das Foto (Kapitel 32).
=== vitrine_victor ===
{rivale}'s head tilts a little. #sprecher:erzaehler
My … my father's grandfather's great-grandfather. He built bridges. #sprecher:victor #stimmung:nachdenklich
They say he played chess. By mail, with someone from the South. #sprecher:victor #stimmung:nachdenklich
My father says it was the only waste of time he ever allowed himself. #sprecher:victor #stimmung:bitter
-> vitrine_foto

=== vitrine_foto ===
~ notizbuchseiteFotografiert = true
{tabletNachtGesehen:You take a photo for Juno.|Juno takes a photo.} The flash reflects in the glass. In the photo, every move on the left page is legible. #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    Ambrose stands before the glass, hand raised, and doesn't touch it. #sprecher:erzaehler #geist:ambrose
    He kept them. My moves – in a book. #sprecher:ambrose #stimmung:lacht
}
-> END

// Lektorat 19.11.2026: Zwischen Tiefpunkt (Port Delacroix) und Céleste schweigt Ambrose auch hier;
// wer in dieser Zeit zurückkommt, hörte ihn sonst (wie regeln/abwesenheit.ts, ambroseSprichtJetzt).
// Book pages (19.12.2026, author's request): a second display case with an old textbook missing
// pages; a quiet link to the wanderer's loose pages, without title and without advertising. The
// scene image altesLehrbuch is drawn by S3 (a placeholder in the package until then).
=== vitrine_lehrbuch ===
In the narrow glass case next to the reception an old leather book stands upright on the plinth, worn at the corners. #sprecher:erzaehler #szenenbild:altesLehrbuch
Only a few dull flecks of gold are left of the title. Where a knight was once pressed into the cover, the leather is a little lighter. #sprecher:erzaehler
The little card in front of it reads: “An old book on chess, owner unknown. Some pages are missing.” #sprecher:erzaehler
{buchseiten > 0 and not lehrbuchAmbroseGesagt and not abschiedGesehen and not ambroseSchweigt():
    ~ lehrbuchAmbroseGesagt = true
    Out on the roads there are loose pages, and here is a book that is missing some. #sprecher:ambrose #stimmung:nachdenklich
    Not everything you find belongs to what someone is missing. But some things do. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== function ambroseSchweigt() ===
~ return tiefpunktGesehen and not ambroseSprichtWieder and not versoehnungGesehen
