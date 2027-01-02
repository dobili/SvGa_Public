// Ort: Klavierwerkstatt Whitlock-Duval in der Rue des Facteurs, Port Delacroix (Akt 3). Figuren:
// Henri und Céleste Whitlock-Duval; Gegenstand: die Werkbank (Story-Bibel 19.4).
//
// Szenen der Bibel (Abschnitt 20): 66 Flashback „Die Werkstatt“ (Runde
// portDelacroix.flashbackWerkstatt, Quest gleichen Namens, Partiefragment 5) und 68 Die Familie
// (Quest portDelacroix.nachfahren, O2): Henri zeigt das alte Foto, Ambrose bricht sein Schweigen,
// Céleste spielt eine Partie aus Neugier (Begegnung portDelacroix.celeste).
// Einstiege wie in orte.json: henri, celeste, werkbank.
//
// Runde 11 (13.11.2026): Kapitel 38 nach dem Roman (roman/akt3_teil2.md): das Schild
// Whitlock-Duval, „Hier war es“ aus dem Geigenkasten, die goldene Erinnerung 1840 (Klötzchen aus
// Tastenholz) und 1852 (Claire, „Dann eben, wenn du tot bist“), danach Ambroses einer Satz:
// „Deshalb bist du hier.“ Klang: ambrose.verstimmt, stimmton, ambrose.vierhaendig.
//
// Kapitel 40 nach dem Roman: der Leim umsonst, das ovale Foto („Das bin ich“), Céleste mit dem
// Skateboard spielt auf dem alten Brett, „Mit dir.“ Klang: ambrose.verstimmt, celeste, ambrose.held.
//
// Der Flashback läuft vorerst ohne eigene Sepia-Karte als Zugraten an der Werkbank (Bericht
// mittel-1, fünfzehnter Auftrag). Variablen: ausgangPortDelacroixCeleste und
// flashbackWerkstattBestanden setzt die Hülle (R42); ambroseSprichtWieder setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)

VAR odileClubkampfEingeleitet = false
VAR werkstattGoldGesehen = false
VAR celesteAngebotGesehen = false
VAR leimAuftrag = false
VAR odileHandGegeben = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR celesteNachPartieGesehen = false
VAR henriGetroffen = false
VAR fotoAmbroseGesehen = false
VAR ausgangPortDelacroixCeleste = ""
VAR flashbackWerkstattBestanden = false
VAR claireErzaehlt = false
VAR angesehenFotoWand = false
VAR angesehenLaptop = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus port-delacroix-musikhaus.ink: Das Schild hängt, das Musikhaus ist eröffnet. Hier nur gelesen.
VAR musikhausOffen = false
// Aus weg-delacroix-desert.ink: Die Versöhnung am Felsbogen. Lektorat 1.12.2026: Wer erst danach
// zu Henri kommt, hat Ambrose schon wieder; Schweigen und offene Antwort passen dann nicht mehr.
VAR versoehnungGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
// Stunde der Spieluhr (0 bis 23), setzt die App (regeln/dialogvariablen.ts).
VAR stunde = 14

// ---------------------------------------------------------------- Henri

=== henri ===
{not amplatz: -> henri_unterwegs}
{
- not tiefpunktGesehen: -> henri_vorher
- not odileHandGegeben: -> henri_vorher
- not fotoAmbroseGesehen: -> henri_foto
- else: -> henri_alltag
}

=== henri_vorher ===
{henriGetroffen:
    Henri stimmt ein Klavier. Er hebt kurz die Hand, ohne aufzusehen. #sprecher:erzaehler
    -> END
}
~ henriGetroffen = true
Ein Mann mit Sägemehl in den Augenbrauen nickt dir zu. Er lacht viel und arbeitet dabei weiter. #sprecher:erzaehler
Henri Whitlock-Duval. {leimAuftrag:Leim für den Club? Natürlich für den Club. Umsonst.|Klavierbauer, seit sechs Generationen.} #sprecher:henri #stimmung:laechelt
// Durchsicht Akt 3 (2.1.2027): {held} stutzt beim Namen; wer Henris Vorfahr ist, zeigt erst das Foto (henri_foto).
{not tiefpunktGesehen:
    Whitlock? Du siehst Ambrose an. Er sieht auf die Werkbank und sagt kein Wort. #sprecher:erzaehler #geist:ambrose #pause:2
- else:
    Whitlock. So heißt auch Ambrose. Aber den kannst du jetzt nicht fragen. #sprecher:erzaehler #pause:2
}
Meine Großmutter hat im Musikhaus Klavier gespielt, wenn die Herren ihre Partien hatten. Das einzige Publikum, das nie klatscht und nie geht. #sprecher:henri #stimmung:laechelt
Ein Klavier hat zweihundertdreißig Saiten, dein Spiel nur vierundsechzig Felder? Klingt erholsam. #sprecher:henri #stimmung:lacht
-> END

=== henri_foto ===
~ fotoAmbroseGesehen = true
~ henriGetroffen = true
Durch ein Loch im Dach, über das eine Plane gespannt ist, fällt blaues Licht. Die Werkbank steht an derselben Stelle. #sprecher:erzaehler
{leimAuftrag: Der Leim für den Club? Den bringe ich Miss Odile nachher selbst vorbei. #sprecher:henri #stimmung:laechelt}
Das hier wird dich interessieren, wenn du Schach magst. #sprecher:henri #stimmung:laechelt
Ein ovales Foto, sehr alt, braun. Ein junger Mann im Rock mit hohem Kragen, vor ihm ein Schachbrett. #sprecher:erzaehler
Ein Vorfahr. Keiner weiß mehr, wer. #sprecher:henri #stimmung:nachdenklich
Ein Bruder von irgendwem. #sprecher:henri #stimmung:nachdenklich
Er soll weggegangen sein, nach New Orleans, und nie wiedergekommen. #sprecher:henri #stimmung:nachdenklich
Die Familie hat nicht gern von ihm gesprochen. Ein Spieler, hieß es. #sprecher:henri #stimmung:laechelt
Ich fand, er sieht nett aus. #sprecher:henri #stimmung:laechelt
* [Das Foto ansehen]
-
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr: {held} erkennt ihn selbst, dann
// kommt Céleste.
{abschiedGesehen:
    Du kennst das Gesicht. #sprecher:erzaehler #musik:aus #pause:2
    -> tuer
}
{versoehnungGesehen:
    Ambrose steht neben dir vor dem Foto. Er sagt lange nichts. #sprecher:erzaehler #musik:aus #pause:2 #geist:ambrose
- else:
    Der Deckel des Geigenkastens ist zu. Du hast ihn nicht angerührt. #sprecher:erzaehler #musik:aus #pause:2
}
Das bin ich. #sprecher:ambrose #stimmung:still #musik:ambrose.verstimmt
* [Hinsehen]
- {versoehnungGesehen:Du siehst vom Foto zu ihm und zurück: dasselbe schmale Gesicht, derselbe hohe Kragen.|Du siehst ihn, zum ersten Mal seit sechs Tagen: schmal, hochgeschlossen, blasser als früher.} #sprecher:erzaehler
Ich erinnere mich an den Tag. Man musste eine Minute lang nicht atmen. #sprecher:ambrose #stimmung:nachdenklich
Ich habe an einen Zug gedacht. #sprecher:ambrose #stimmung:nachdenklich
Henri hört ihn nicht. Er leimt. #sprecher:erzaehler
Keiner weiß mehr, wer. Ein Spieler. #sprecher:ambrose #stimmung:traurig
Sie haben nicht gern von mir gesprochen. #sprecher:ambrose #stimmung:traurig
* [„Ambrose …“]
- Nein. Lass. #sprecher:ambrose #stimmung:bitter
Sechs Generationen. Sie haben weitergemacht. #sprecher:ambrose #stimmung:bitter
Jede Saite muss stimmen. #sprecher:ambrose #stimmung:bitter
Mein Vater hätte ihn sehr gemocht. #sprecher:ambrose #stimmung:still
* [Nichts sagen]
- -> tuer

= tuer
Am Laptop schiebt das Mädchen einen Kopfhörer vom Ohr. Fünfzehn vielleicht, ein Skateboard lehnt neben ihr am Tisch. #sprecher:erzaehler #musik:celeste
Papa, wo ist mein Ladekabel … Schach? #sprecher:celeste #stimmung:ueberrascht
Das ist doch was für alte Leute. #sprecher:celeste #stimmung:ueberrascht
{abschiedGesehen: -> END}
Für sehr alte. #sprecher:ambrose #stimmung:lacht
Du musst lachen. {versoehnungGesehen:Ambrose auch.|Es ist das erste Mal seit der Turnhalle.} #sprecher:erzaehler
-> END

=== henri_alltag ===
// Nach der Eröffnung (musikhausOffen) steht sein Klavier schon im Musikhaus (Ansprechprobe, 19.11.2026).
{musikhausOffen:
    {~Mein altes Klavier steht jetzt im Musikhaus. Es klingt immer noch wie ein Gewitter, aber ein freundliches.|Das Dach hält. Ich gehe abends hin und höre zu, wie die Figuren klappern.|Céleste macht Musik mit dem Laptop. Ich verstehe es nicht, aber es hat Takt.} #sprecher:henri #stimmung:laechelt
    -> END
}
{~Das Dach ist fast dicht. Die Klaviere danken es uns.|Für das Musikhaus stifte ich ein Klavier. Das alte da hinten, es klingt wie ein Gewitter.|Céleste macht Musik mit dem Laptop. Ich verstehe es nicht, aber es hat Takt.} #sprecher:henri #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Céleste

=== celeste ===
{not amplatz: -> celeste_unterwegs}
{
- not fotoAmbroseGesehen:
    Ein Mädchen mit Kopfhörern tippt auf einem Laptop. Sie nickt dir zu und tippt weiter. #sprecher:erzaehler
    // Befund des Autors (25.12.2026, IMG_3077): mittags war Henri fort, und hier stand man ohne Erklärung.
    {
    - odileHandGegeben:
        „Papa ist da drüben“, sagt sie, ohne aufzusehen. #sprecher:erzaehler
    - stunde >= 7 and stunde < 9:
        „Papa holt sich noch einen Kaffee“, sagt sie, ohne aufzusehen. „Um neun ist er wieder da.“ #sprecher:erzaehler
    - stunde >= 12 and stunde < 13:
        „Papa holt sich ein Beignet“, sagt sie, ohne aufzusehen. „Gegen eins ist er wieder da.“ #sprecher:erzaehler
    }
    -> END
- ausgangPortDelacroixCeleste == "" or ausgangPortDelacroixCeleste == "abgebrochen": -> celeste_angebot
// Eigener Merker statt ambroseSprichtWieder: Den setzt auch der Canyon (weg-delacroix-desert.ink);
// wer vorher dorthin ging, sah das Gespräch nach der Partie nie, und die Quest hing (Chaos-Prüfung).
- not celesteNachPartieGesehen: -> celeste_nach_partie
- else: -> celeste_alltag
}

=== celeste_angebot ===
// Lektorat 20.11.2026: Nach „Noch nicht“ läuft die Einleitung nicht noch einmal.
{celesteAngebotGesehen:
    Céleste wartet schon am Tisch neben dem Laptop. #sprecher:erzaehler
    -> wahl
}
~ celesteAngebotGesehen = true
Céleste sieht auf deine Hände. {abschiedGesehen:Du hast Junos Reisebrett aufgeklappt|Du hast den Geigenkasten aufgemacht}, ohne es zu merken. #sprecher:erzaehler
{not abschiedGesehen:Das sieht cool aus. Das ist ja richtig alt. #sprecher:celeste #stimmung:ueberrascht}
Darf ich? #sprecher:celeste #stimmung:ueberrascht
{not abschiedGesehen:Sie fährt mit dem Finger über die Buchstaben am Rand: A. W. 1857. Sie hat sein Kinn, und die Hände. #sprecher:erzaehler}
* [„Kannst du es?“]
- Ich weiß, wie die Dinger ziehen. Ungefähr. #sprecher:celeste #stimmung:laechelt
Also, ich schieb die Pferde einfach rum, okay? #sprecher:celeste #stimmung:laechelt
Aber mit Uhr. Zehn Minuten für jeden. #sprecher:celeste #stimmung:lacht
Mein Stück auf dem Laptop läuft noch zwanzig, dann muss ich los. #sprecher:celeste #stimmung:lacht
{not abschiedGesehen:Die Stellung, die niemand anrührt, hast du auf Junos Reisebrett übertragen. Ambrose hat genickt. #sprecher:erzaehler}
- (wahl)
+ [„Okay. Eine Partie.“]
    ~ beginnePartie("portDelacroix.celeste")
    -> END
+ [„Ein andermal.“]
    Kein Stress. Ich bin eh am Mixen. #sprecher:celeste #stimmung:laechelt
    -> END

=== celeste_nach_partie ===
~ celesteNachPartieGesehen = true
~ ambroseSprichtWieder = true
Einmal, ganz zufällig, stellt Céleste einen Springer auf ein Feld, auf das er gehört. #sprecher:erzaehler
{not abschiedGesehen:
    Hast du das gesehen? Das hat sie von … #sprecher:ambrose #stimmung:froh
    Er bricht ab. Er lächelt über sich selbst. #sprecher:erzaehler
}
// Je nach Ausgang (vorher derselbe Satz, auch wenn Céleste gewann; rueckmeldung.cjs, 19.11.2026).
{ausgangPortDelacroixCeleste:
- "niederlage":
    Ich hab gewonnen? Echt jetzt? #sprecher:celeste #stimmung:ueberrascht
    Mit den Pferden? Dann geh ich skaten, solange ich vorne liege. #sprecher:celeste #stimmung:ueberrascht
- "remis":
    Unentschieden. Klingt fair. #sprecher:celeste #stimmung:laechelt
    Aber ich geh jetzt skaten. #sprecher:celeste #stimmung:laechelt
- else:
    Okay. Das war nicht so schlecht. #sprecher:celeste #stimmung:laechelt
    Aber ich geh jetzt skaten. #sprecher:celeste #stimmung:laechelt
}
// Befund 16 des Autors (10.12.2026): Sie sagt, sie geht skaten, und geht dann auch sichtbar hinaus
// (Tagesablauf ab celesteNachPartieGesehen draußen auf der Bank an den Gleisen).
Sie klemmt sich das Skateboard unter den Arm und ist zur Tür hinaus. #sprecher:erzaehler #gehe:celeste>werkstattAusgang
// Nach dem Abschied (abschiedGesehen) endet die Szene mit Céleste; Ambroses Gespräch entfällt.
{abschiedGesehen:
    Draußen rattert das Skateboard über das Pflaster, kleiner werdend. #sprecher:erzaehler
    -> END
}
Draußen rattert das Skateboard über das Pflaster, kleiner werdend. Ambrose sieht ihr nach. #sprecher:erzaehler
* [Warten]
- Sie muss es nicht lieben. Es reicht, dass sie einmal gespielt hat. #sprecher:ambrose #stimmung:froh
Auf diesem Brett. #sprecher:ambrose #stimmung:froh
Ich wollte, dass alles, was ich war, Schach ist. Eine Fußnote, sechs Wörter, und ich war beleidigt. #sprecher:ambrose #stimmung:nachdenklich
Und hier hängt mein Gesicht an der Wand, keiner weiß, wem es gehört, und sie bauen Klaviere und sind glücklich. #sprecher:ambrose #stimmung:nachdenklich
* [„Macht dir das nichts aus?“]
- Doch. Ein wenig. #sprecher:ambrose #stimmung:lacht
Aber weniger, als ich dachte. #sprecher:ambrose #stimmung:lacht
{not versoehnungGesehen:
    Er sieht dich an, richtig, zum ersten Mal seit einer weißen, flackernden Nacht. #sprecher:erzaehler
}
Es reicht, dass es Menschen gibt, die weitermachen. Mit Klavieren. #sprecher:ambrose #stimmung:laechelt #pause
Mit dir. #sprecher:ambrose #stimmung:froh #musik:ambrose.held
* [Nichts sagen können]
- {versoehnungGesehen: -> antwort_gegeben}
Ich schulde dir eine Antwort. Auf eine Frage. #sprecher:ambrose #stimmung:nachdenklich
Ich habe sie noch nicht. #sprecher:ambrose #stimmung:nachdenklich
Aber ich weiß jetzt, dass ich sie am falschen Ort gesucht habe. #sprecher:ambrose #stimmung:nachdenklich
-> END

// Lektorat 1.12.2026: Nach der Versöhnung am Felsbogen ist die Antwort schon gegeben.
= antwort_gegeben
Am Felsbogen habe ich dir gesagt, was schöner ist. Hier sehe ich, dass es stimmt. #sprecher:ambrose #stimmung:nachdenklich
-> END

=== celeste_alltag ===
{~Céleste ist skaten. Auf ihrem Laptop klebt ein Zettel: „Bin weg, Pferde rumschieben war okay.“|Céleste hört Musik und wippt mit dem Fuß. Sie hebt kurz den Daumen.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Werkbank und Flashback

=== werkbank ===
{
- not leimAuftrag:
    Eine alte Werkbank voller Späne. {henriGetroffen:Henri arbeitet hier.|Hier arbeitet jemand jeden Tag.} #sprecher:erzaehler
    Du hast keinen Grund, sie anzufassen. #sprecher:erzaehler
    -> END
- flashbackWerkstattBestanden and not claireErzaehlt: -> werkbank_nach_flashback
- flashbackWerkstattBestanden:
    Auf der Werkbank liegen Späne. Sie riechen wie vor hundertachtzig Jahren. #sprecher:erzaehler
    -> END
- else: -> werkbank_flashback
}

=== werkbank_flashback ===
An der Wand hängt ein Schild, neuer als die anderen, die Buchstaben alt: „Whitlock-Duval. Facteurs de pianos depuis 1826.“ #sprecher:erzaehler
Es riecht nach gehobeltem Holz und warmem Leim. Ein Geruch, den du kennst, ohne ihn zu kennen. #sprecher:erzaehler
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr; die Werkstatt erinnert sich allein.
{abschiedGesehen: -> golden}
// Lektorat 20.11.2026: Nach „Zurück in die Gegenwart“ nicht noch einmal „Hier war es“; „zum ersten
// Mal seit fünf Tagen“ nur, wenn er vorher nicht im Clubkampf („Spiel deine Partie.“) sprach.
{werkstattGoldGesehen: -> golden_wieder}
~ werkstattGoldGesehen = true
{fotoAmbroseGesehen or odileClubkampfEingeleitet:Im Geigenkasten unter deinem Arm bewegt sich nichts. Aber du hörst ihn.|Im Geigenkasten unter deinem Arm bewegt sich nichts. Du hörst ihn, zum ersten Mal seit fünf Tagen.} #sprecher:erzaehler
Hier. Hier war es. #sprecher:ambrose #stimmung:fern #musik:ambrose.verstimmt
-> golden

= golden
// Auch nach dem Abschied: Beim zweiten Mal beginnt sie nicht mehr von selbst (orte.json, vorbei).
~ werkstattGoldGesehen = true
{abschiedGesehen:Die Werkstatt wird golden.|Mehr nicht. Aber die Werkstatt wird golden.} #sprecher:erzaehler #erinnerung
-> gold_wahl

= golden_wieder
Die Werkstatt wird wieder golden. #sprecher:erzaehler #erinnerung
-> gold_wahl

= gold_wahl
+ [Mitgehen]
    -> werkstatt_1840
+ [Zurück in die Gegenwart]
    Das Gold verblasst. Du stehst wieder in der Werkstatt von heute. #sprecher:erzaehler #erinnerung:aus
    -> END

// Rückblende in vier Bildern (Wunsch des Autors, 25.12.2026, IMG_3076: viel Erzähltext, während der
// Held nur dasteht): Späne 1840, Tastenholz 1840, das neue Brett 1852, Claire klatscht. Je Bild ein,
// zwei Sätze. Der Läufer auf dem vierten Bild ist Ambroses eigener: Er führt Weiß in der Unsterblichen vor.
=== werkstatt_1840 ===
Du bist klein. Um dich liegen Späne, helle Locken, knöcheltief. #sprecher:erzaehler #musik:stimmton #szenenbild:erinnerungWerkstattSpaene
„Fegen, Ambrose. Nicht spielen.“ Dein Vater schlägt eine Saite an, lauscht, dreht an etwas. #sprecher:erzaehler
* [„Papa. Was machst du da?“]
- „Ich suche den Ton. Er ist da drin. Man muss ihm nur helfen.“ #sprecher:erzaehler
Er ritzt acht mal acht Felder in ein Abfallbrett. Deine Klötzchen aus Tastenholz werden Figuren: das größte ist der König, das schiefe das Pferd. #sprecher:erzaehler #szenenbild:erinnerungWerkstattTastenholz
„Klavier und Schachbrett haben eines gemeinsam, Ambrose. Jede Taste, jede Figur muss ihren Platz kennen. Dann klingt es.“ #sprecher:erzaehler
* [Die Späne fliegen auf]
    -> werkstatt_1852

// Erinnerung 1852: das neue Brett, noch ohne die Buchstaben am Rand; Claire auf dem Schemel.
=== werkstatt_1852 ===
Du bist groß. Die Stiefel aus London drücken, und dein Vater hat graues Haar. #sprecher:erzaehler #musik:ambrose.vierhaendig #szenenbild:erinnerungWerkstattClaire
Auf dem Arbeitstisch steht dein neues Brett, die Ecken noch scharf, der Rand leer. „Zeig es noch mal“, sagt deine kleine Schwester vom Schemel. „Das mit dem Turm.“ #sprecher:erzaehler
+ [Die Partie vorspielen]
    ~ beginneAufgaben("portDelacroix.flashbackWerkstatt")
    -> END
+ [Zurück in die Gegenwart]
    Das Gold verblasst. Du stehst wieder in der Werkstatt von heute. #sprecher:erzaehler #erinnerung:aus #szenenbild:aus
    -> END

=== werkbank_nach_flashback ===
// Gutachten L3.6: startet nach der Runde von selbst (runden.json „danach“).
{not flashbackWerkstattBestanden: Das Gold verblasst. Du stehst wieder in der Werkstatt von heute. #sprecher:erzaehler #erinnerung:aus #szenenbild:aus}
{not flashbackWerkstattBestanden: -> END}
{claireErzaehlt: -> END}
~ claireErzaehlt = true
„Er lässt ihn stehen? Den ganzen Läufer?“, fragt dein Vater. „Das ist Musik, Papa“, sagst du. Claire klatscht bei jedem Opfer. #sprecher:erzaehler #musik:ambrose.vierhaendig #erinnerung #szenenbild:erinnerungWerkstattKlatscht
* [Claire zusehen]
- „Wenn ich groß bin, will ich das Brett haben.“ – „Es ist meines. Ich habe es gerade erst gebaut.“ #sprecher:erzaehler
„Dann eben, wenn du tot bist.“ #sprecher:erzaehler #pause
„Claire!“, sagt dein Vater. Du lachst. Du bist einundzwanzig, und du hast alle Zeit der Welt. #sprecher:erzaehler
* [„Abgemacht. Aber du musst darauf aufpassen.“]
- „Ich pass immer auf“, sagt Claire. #sprecher:erzaehler
Das Gold verblasst. Du stehst in der Werkstatt, dein Gesicht ist nass, und du weißt nicht, ob es deine Tränen sind. #sprecher:erzaehler #erinnerung:aus #szenenbild:aus #musik:aus
// Nach dem Abschied (abschiedGesehen) sagt es der Erzähler: Was Ambrose über Claire erzählt hätte.
{abschiedGesehen:
    Claire hat aufgepasst. Das Brett steht heute im Norden, in einer Stadt mit einem Wasserfall. #sprecher:erzaehler
    -> END
}
Claire. Sie hat nach Norden geheiratet. #sprecher:ambrose #stimmung:still
In eine Stadt mit einem Wasserfall. Sie hat das Brett geerbt. #sprecher:ambrose #stimmung:still
Sie hat aufgepasst. Und ihre Tochter. #sprecher:ambrose #stimmung:still
Und deren Tochter. Bis zu einer alten Frau, die es sechzig Jahre abgestaubt hat. #sprecher:ambrose #stimmung:still
* [Warten]
- Deshalb bist du hier. #sprecher:ambrose #stimmung:still #pause:2
{ambroseSprichtWieder:Dann ist er lange still.|Dann schweigt er wieder. Mehr hatte er für diesen Tag nicht.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== foto_wand ===
{
- fotoAmbroseGesehen:
    Das ovale Foto: ein junger Mann im Rock mit hohem Kragen, vor ihm ein Schachbrett. Er kann es kaum erwarten, dass das Stillsitzen vorbei ist. #sprecher:erzaehler
- angesehenFotoWand:
    Das Foto ist blass. {henriGetroffen:Henri weiß sicher, wer darauf ist.|Der Klavierbauer weiß sicher, wer darauf ist.} #sprecher:erzaehler
- else:
    ~ angesehenFotoWand = true
    An der Wand hängt ein altes Foto in einem ovalen Rahmen, braun und blass. {henriGetroffen:Henri weiß sicher, wer darauf ist.|Der Klavierbauer weiß sicher, wer darauf ist.} #sprecher:erzaehler
}
-> END

=== laptop ===
{angesehenLaptop:
    {celesteNachPartieGesehen:Auf dem Bildschirm läuft jetzt eine Partie. Célestes Figuren stehen sehr weit vorn.|Die bunten Streifen auf dem Bildschirm laufen weiter. Ein Takt wiederholt sich.} #sprecher:erzaehler
    -> END
}
~ angesehenLaptop = true
Ein Laptop zwischen Hobelspänen. Auf dem Bildschirm Tonspuren in bunten Streifen, daneben ein Zettel: „Nicht anfassen. Ich weiß, wo alles ist.“ #sprecher:erzaehler
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt celeste zu manchen Stunden
// woanders hin (Bank an den Gleisen draußen);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== celeste_unterwegs ===
{
- tageszeit == "morgen":
    Céleste steht im Kaffeeladen, die Kopfhörer um den Hals, und wartet auf einen Kakao. #sprecher:erzaehler
    Mein Laptop lädt in der Werkstatt. Ich lade hier. #sprecher:celeste #stimmung:laechelt
- else:
    Céleste sitzt draußen auf der Bank an den Gleisen, die Kopfhörer auf dem Kopf, das Skateboard unter den Füßen. #sprecher:erzaehler
    Mein Laptop lädt in der Werkstatt. Ich auch, ein bisschen. #sprecher:celeste #stimmung:laechelt
}
-> END

// Spieltest Akt 3 (237, 257): Der Laptop bleibt in der Werkstatt (Ansehen „laptop“); draußen sitzt
// sie erst nach ihrer Partie (fest_wenn in tagesablaeufe.json), vorher wäre sie hier eine Fremde.
Céleste sitzt draußen auf der Bank an den Gleisen, die Kopfhörer auf dem Kopf, das Skateboard unter den Füßen. #sprecher:erzaehler
Mein Laptop lädt in der Werkstatt. Ich auch, ein bisschen. #sprecher:celeste #stimmung:laechelt
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== henri_unterwegs ===
{
- tageszeit == "morgen":
    {henriGetroffen:Henri|Ein lachender Mann mit Lederschürze} steht im Kaffeeladen, einen Becher in der Hand. #sprecher:erzaehler
    Ohne Kaffee stimme ich jedes Klavier einen Viertelton zu tief. Komm nachher in die Rue des Facteurs. #sprecher:henri #stimmung:lacht
- else:
    {henriGetroffen:Henri|Ein lachender Mann mit Lederschürze} steht beim Gebäckstand und isst ein Beignet. Puderzucker fällt auf die Schürze. #sprecher:erzaehler
    Mittag. Die Saiten laufen nicht weg. Komm nachher in die Rue des Facteurs. #sprecher:henri #stimmung:laechelt
}
-> END
