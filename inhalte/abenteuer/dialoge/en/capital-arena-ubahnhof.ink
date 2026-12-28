// Capital, der stillgelegte U-Bahnhof unter der Innenstadt (neuer Innenraum, Runde 6): die Nacht der
// Kreidespringer, Treffpunkt K5 und Ende des Sammelstrangs (Dokument 15, 1.4 und 2.14).
//
// Mo leitet das offene Blitzturnier, drei Runden zu je drei Minuten und zwei Sekunden Zuschlag:
// Dime (Runde 1), Mama Bear (Runde 2) und in Runde 3 ein Junge mit Kapuze, Victor. Mitspielen
// reicht, gewinnen muss niemand. Einstiege wie in orte.json: mo, ereignis_kreidenacht, ausgang.
// Die Ausgänge der drei Begegnungen setzt die Hülle (R42), die übrigen Variablen diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)

// Plausibilität Nebenquests (11.12.2026): Die „Nacht der Kreidespringer“ läuft nur abends und nachts; die App setzt tageszeit.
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
VAR moGetroffen = false
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR ausgangCapitalArenaKreidenacht1 = ""
VAR ausgangCapitalArenaKreidenacht2 = ""
VAR ausgangCapitalArenaKreidenacht3 = ""
VAR kreidenachtErledigt = false
// Aus capital-arena-halle.ink, hier nur gelesen.
VAR finaleBesprochen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Wegsperren (32_Wegsperren.md): testteamStand setzen die Wege 2, 5 und 9; hier nur gelesen.
VAR testteamStand = 0

=== mo ===
{not amplatz: -> mo_unterwegs}
{
- kreidenachtErledigt: -> mo_danach
- tageszeit == "morgen" or tageszeit == "tag": -> mo_tags
- not moGetroffen: -> mo_erstes
- ausgangCapitalArenaKreidenacht1 == "" or ausgangCapitalArenaKreidenacht1 == "abgebrochen": -> mo_runde1
- ausgangCapitalArenaKreidenacht2 == "" or ausgangCapitalArenaKreidenacht2 == "abgebrochen": -> mo_runde2
- finaleBesprochen and not abschiedGesehen: -> mo_spaeter
- ausgangCapitalArenaKreidenacht3 == "" or ausgangCapitalArenaKreidenacht3 == "abgebrochen": -> mo_runde3
- else: -> mo_victor
}

// Zwischen Finale und Abschied sitzt {rivale} oben auf den Stufen (capitalArena.victorAbschied) und kann
// nicht zugleich hier unten die dritte Runde spielen (S2, 23.12.2026).
=== mo_spaeter ===
Somebody's waiting for you upstairs, in front of the arena. Go. The folding tables won't run away. #sprecher:mo #stimmung:nachdenklich
-> END

=== mo_tags ===
The Night of the Chalk Knights only starts in the evening. Come back when it's dark. #sprecher:mo #stimmung:laechelt
+ [“I'll wait here until it's dark.”]
    You sit down on the bench by the platform. Now and then a train rushes past behind the wall. Upstairs it grows quiet. Then the platform fills up, and someone sets the clocks. #sprecher:erzaehler #uhr:abend #licht:abend
    ~ tageszeit = "abend"
    -> mo
+ [“See you tonight, then.”]
    -> END

=== mo_erstes ===
~ moGetroffen = true
A woman with chalk on her fingers stands in the middle of the platform and claps her hands. #sprecher:erzaehler
Mo. Welcome to the Night of the Chalk Knights. #sprecher:mo #stimmung:laechelt
Three rounds of blitz, three minutes, two-second increment. Winning is nice, playing is mandatory. #sprecher:mo #stimmung:laechelt
Everyone's here: the folks from the bridge, from the rest stop, from the diner, from the woods. #sprecher:mo #stimmung:laechelt
{testteamStand >= 3:
    Three people who asked about you are playing outside the arena: Zoe, Imani and Benji. Benji lost three times and laughed three times. #sprecher:mo #stimmung:lacht
}
-> mo_runde1

=== mo_runde1 ===
Round one. Dime is already waiting, with an endgame, and Dime doesn't like waiting. #sprecher:mo #stimmung:laechelt
+ [Play round one]
    ~ beginnePartie("capitalArena.kreidenacht1")
    -> END
+ [“In a minute.”]
    -> END

=== mo_runde2 ===
// Rückmeldung zu Runde eins (Lektorat mittel-1, 19.11.2026: vorher gleich das nächste Angebot).
{ausgangCapitalArenaKreidenacht1:
- "sieg":
    You beat Dime! That doesn't happen often down here. #sprecher:mo #stimmung:froh
- "remis":
    A draw against Dime. Down here, half a point counts as much as a whole handshake. #sprecher:mo #stimmung:laechelt
- "niederlage":
    Dime takes the round. Doesn't matter. #sprecher:mo #stimmung:laechelt
    Playing is mandatory, winning isn't. #sprecher:mo #stimmung:laechelt
}
Round two. Mama Bear brought her own clock. #sprecher:mo #stimmung:lacht
I wouldn't ask why. #sprecher:mo #stimmung:lacht
+ [Play round two]
    ~ beginnePartie("capitalArena.kreidenacht2")
    -> END
+ [“In a minute.”]
    -> END

=== mo_runde3 ===
// Rückmeldung zu Runde zwei (Lektorat mittel-1, 19.11.2026).
{ausgangCapitalArenaKreidenacht2:
- "sieg":
    Mama Bear congratulates you. With her own clock in her hand, and she never does that. #sprecher:mo #stimmung:froh
- "remis":
    A draw against Mama Bear. Her clock doesn't hold it against you. #sprecher:mo #stimmung:laechelt
- "niederlage":
    Mama Bear takes the point. She says it's the clock. #sprecher:mo #stimmung:lacht
}
Round three. Somebody in a hood is sitting right here at this table. #sprecher:mo #stimmung:nachdenklich
// Plausibilität Nebenquests (11.12.2026): {rivale} steht tagsüber in der Halle; nachts kommt {rv_er} herunter (der Kapuzenspieler ist {rv_er}, mo_victor).
Just came down the stairs from the arena. Hasn't said a word, but their clock is already running. #sprecher:mo #stimmung:nachdenklich
+ [Play round three]
    ~ beginnePartie("capitalArena.kreidenacht3")
    -> END
+ [“In a minute.”]
    -> END

=== mo_victor ===
// Prüfrunde 24.12.2026: {rivale} sitzt nach Runde drei sichtbar am Tisch (orte.json victorKreide) und
// geht am Ende die Treppe hinauf; der Merker steht deshalb erst am Schluss.
After the last move, your opponent pulls back the hood. It's {rivale}. #sprecher:erzaehler
{ausgangCapitalArenaKreidenacht3:
- "sieg": {rivale} lost, and is smiling anyway. #sprecher:erzaehler
- "remis": {rivale} holds out a hand to you before the clock has fully stopped. #sprecher:erzaehler
- "niederlage": {rivale} won, and looks like someone who just got a present. #sprecher:erzaehler
}
Don't tell anyone. Nobody down here knows who my father is. #sprecher:victor #stimmung:nachdenklich
Down here I just play. #sprecher:victor #stimmung:nachdenklich
First time without a camera. That was the best blitz of my life. #sprecher:victor #stimmung:laechelt
Here, a piece of chalk. For the next wall. #sprecher:mo #stimmung:laechelt
And for the clock. #sprecher:mo #stimmung:laechelt
~ gibKarte("sanduhr")
~ gibFund("fotoKreidenacht")
Mo holds up an instant photo: {rivale} and you at the folding table, both with chalk on your fingers. She presses it into your hand. #sprecher:erzaehler #gehe:mo>held
{rv_Er} nods to you and climbs the stairs. #sprecher:erzaehler #gehe:victorKreide>ubahnAusgang>nebenbei
{not abschiedGesehen:
    Nobody here asks for a name. Two people and a board. #sprecher:ambrose #stimmung:friedlich
    That's how it was in the coffeehouse, too. #sprecher:ambrose #stimmung:friedlich
}
~ kreidenachtErledigt = true
-> END

=== mo_danach ===
{abschiedGesehen:
    {~Again next year. Different station, same chalk.|{rivale} says {rv_er}'ll be back. Because of the lemonade.|Whoever finds a wall paints a knight. That's how we find each other.} #sprecher:mo #stimmung:laechelt
- else:
    {~Again next year. Different station, same chalk.|Whoever finds a wall paints a knight. That's how we find each other.} #sprecher:mo #stimmung:laechelt
}
-> END

=== ereignis_kreidenacht ===
{moGetroffen:The clocks are ticking at the three tables.|Three folding tables, three boards, three clocks. Around the tables stand people in hoods with chalk on their sleeves.} #sprecher:erzaehler #schwenk:18,12
-> mo

=== ausgang ===
The stairs lead up to the roll-down gate and into downtown. #sprecher:erzaehler
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== mo_unterwegs ===
{moGetroffen:Mo|A woman with chalk on her fingers} is standing at the coffee kiosk downtown, drinking one espresso after another. #sprecher:erzaehler
In the daytime I'm awake, but not here. From two in the subway station. #sprecher:mo #stimmung:laechelt
-> END
