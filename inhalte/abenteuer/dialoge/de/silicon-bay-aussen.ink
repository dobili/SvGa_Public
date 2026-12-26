// Ort: Silicon Bay, Campus mit Glasgebäuden, Food-Truck und Bank (Akt 3). Figuren: Dash, Rosie.
//
// Szenen der Story-Bibel (Abschnitt 20): 53 Glas und Licht (Ankunft, akt3.ankunftSiliconBay),
// 54 Dash am Food-Truck (Begegnung siliconBay.dash, Sprüche S1 bis S4, beim ersten Sieg die Karte
// gruebelfalle), 61 Die Nacht mit dem Tablet (Auslöser hotel, akt3.ambroseGebannt), dazu die Fähre
// nach Port Delacroix (nach der Clubnadel). Den Bus zurück nach Ironwood gibt es seit dem 9.11.2026
// nicht mehr (in der Stadt fährt kein Bus, Ortsdokument silicon-bay.md 1.6); sein Knoten ist entfernt.
// Einstiege wie in orte.json: ankunft_zu_fuss, dash, rosie, glasbruecke, hotel, faehre. Rosie öffnet
// nach dem Gespräch ihren Laden (siliconBay.foodtruck).
//
// Runde 11 (13.11.2026): Ankunft, Dash und Rosie nach dem Roman (roman/akt3_teil1.md, Kapitel 31):
// Victor holt euch ab („Ich war nicht sicher, ob das dasselbe ist“), Dashs „Hm“, Rosie gibt die
// Karte aus der Kasse, Victor fragt, warum Dash wiederkommt. Klang nach 21_Klangplan.md (Akt 3):
// Lieferroboter, an Rosies Wagen die Musik `rosie` (bis eine Klangquelle mit Reichweite kommt).
// Kapitel 34: die Nacht mit dem Tablet. Ambrose sitzt, das Tablet ging an, weil er es sich
// wünschte; „Und ich?“ bleibt ohne Antwort. Musik `zero` läuft durch, keine Stille (Klangplan,
// Teil C); am Morgen Juno an der Glasbrücke, Schluss `ambrose.fern`.
//
// Variablen: ausgangSiliconBayDash, ausgangSiliconBayClubkampf und nadelSiliconBay setzt die
// Hülle (R42). Victor holt {held} und Juno bei der Ankunft ab.

EXTERNAL beginnePartie(begegnung)
EXTERNAL gibKarte(kennung)
EXTERNAL oeffneLaden(laden)
EXTERNAL setzeToenung(name)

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
VAR angesehenNetze = false
VAR held = "Du"
VAR ausgangSiliconBayDash = ""
VAR nadelSiliconBay = 0
VAR ankunftSiliconBayGesehen = false
VAR dashGetroffen = false
VAR dashKarteGegeben = false
VAR rosieGetroffen = false
VAR tabletNachtGesehen = false
// Spieltest Akt 3 (8.12.2026, Bündel C): Juno fährt am Morgen nach der Tablet-Nacht heim. Ab hier
// begleitet sie nicht mehr (orte.json, Feld begleiter), bis sie in Summit City dazukommt
// (ankunftSummitGesehen). Vorher stand sie nach dem Winken bis Desert Springs neben dem Helden.
VAR junoHeimGesehen = false
VAR batterieErhalten = false
VAR leuchtfeuerAuftrag = false
VAR ausgangIronwoodClubkampf = ""
// Globale Variable aus weg-silicon-delacroix.ink: Mama an der Gangway nur vor der ersten Überfahrt.
VAR bugGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Spruchkarten (Wunsch des Autors, 3.12.2026): Ambrose sagt bei der ersten Spruchkarte einmal, dass
// er damit nichts zu tun hat; gesetzt hier, in weg-cedar-riverton.ink, silicon-bay-aussen.ink,
// desert-springs-aussen.ink und summit-city-aussen.ink, wo die erste kommt.
VAR spruchkarteErklaert = false

// ---------------------------------------------------------------- Ankunft

VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = ""
=== ankunft_zu_fuss ===
{ankunftSiliconBayGesehen:
    // Spieltest 9.12.2026 (streng-0175-akt3, Nr. 6 und 10): der Akademiebau ist grauer Beton mit Fenstern, am Platz steht ein Baum.
    Die Glasbrücke endet am Campus von Silicon Bay. Kaum ein Baum, kein Vogel, alles glatt und hell. #sprecher:erzaehler #schwenk:sb5AkademieBau
    -> END
}
~ ankunftSiliconBayGesehen = true
In Silicon Bay ist es nicht kalt. Es liegt kein Schnee. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 6): Akademie und Konzernturm haben seit S3 (e6a3ea88) Glasfassaden mit Spiegelung.
Die Häuser sind aus Glas. In ihnen spiegeln sich die anderen Häuser, man sieht nicht, wo eines aufhört. #sprecher:erzaehler #schwenk:sb5AkademieBau
Es ist still. Still wie ein Raum, in dem ein Gerät läuft, das man erst bemerkt, wenn es ausgeht. #sprecher:erzaehler
Auf der Bank am Wasserspiel spielt eine Frau auf dem Tablet Schach gegen die Maschine. Auf der anderen Bank sitzt ein alter Mann und sieht dem Wasser zu. Niemand spielt gegen jemanden. #sprecher:erzaehler #schwenk:mf9BankRechts
* [Weitergehen]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 8): der Lieferroboter ist klein und türkis und fährt über den Platz, nicht auf den Helden zu.
- Etwas Kleines, Türkisfarbenes summt über den Platz, ohne langsamer zu werden. #sprecher:erzaehler #klang:lieferroboter #schwenk:held
Ein Lieferroboter. Der bringt Essen. #sprecher:juno #stimmung:ueberrascht
* [„Wem?“]
- Jemandem, der nicht rausgehen will. #sprecher:juno #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 9): Am Ankunftsfeld (Infosäule 66,29) sind die Glasfassaden nicht im Bild (Akademie 22,13, Turm 3,2), deshalb bleibt die Infosäule.
Ambrose dreht sich einmal um sich selbst. Im glatten Bildschirm der Infosäule spiegelt sich der Platz, nur er nicht. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 10): unten rechts im Bild steht ein Rasenstück mit Baum.
Kaum ein Baum. Keine Taube. #sprecher:ambrose #stimmung:ueberrascht
Nicht einmal eine Ratte. #sprecher:ambrose #stimmung:ueberrascht
Ich habe in Hafenstädten gelebt. Ich weiß, wie eine Stadt ohne Ratten aussieht: gar nicht. #sprecher:ambrose #stimmung:laechelt
Wo wohnen hier die Tiere? #sprecher:ambrose #stimmung:laechelt
Die stören die Sensoren. #sprecher:victor #stimmung:bitter #stelle:victor>69,33
* [Dich umdrehen]
- {rivale} steht hinter euch, ganz in Weiß. {rv_Er} sieht aus, als hätte {rv_er} nicht geschlafen. #sprecher:erzaehler
Ihr seid gekommen. #sprecher:victor #stimmung:ueberrascht
* [„Du hast eingeladen.“]
- Ja. #sprecher:victor #stimmung:nachdenklich
{rv_Er} sieht auf {rv_sein}e Schuhe. #sprecher:erzaehler #pause:2
Ich war nicht sicher, ob das dasselbe ist. #sprecher:victor #stimmung:nachdenklich
-> ankunft_rundgang

// Victor zählt auf, weil Zahlen das Einzige sind, worüber er ohne Mühe redet (Kapitel 31).
=== ankunft_rundgang ===
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 11): niemand geht, Victor zeigt nur (die englische Fassung sagte schon „shows you around“).
{rv_Er} zeigt über den Campus. Vierzig Stockwerke, die Akademie im zweiten, die Serverhalle unter der Erde. #sprecher:erzaehler
Gekühlt mit Meerwasser. #sprecher:victor #stimmung:stolz
{rv_Er} gibt nicht an. Zahlen sind das Einzige, worüber {rv_er} ohne Mühe reden kann. #sprecher:erzaehler
Wohnst du hier? #sprecher:juno #stimmung:ueberrascht
Im achtunddreißigsten. #sprecher:victor #stimmung:neutral
Kann man da die Fenster aufmachen? #sprecher:juno #stimmung:nachdenklich
* [Auf {rivale}s Antwort warten]
- {rivale} überlegt. Ernsthaft. #sprecher:erzaehler
Ich habe es nie versucht. #sprecher:victor #stimmung:nachdenklich
// Eindeutigkeit (11.12.2026): {rivale} hat eingeladen und kennt die Anmeldung; nennt Dr. Lin und zeigt die Akademie.
Wer hier um die Nadel spielt, meldet sich bei Dr. Lin, in der Akademie. Das Haus mit der Glasfassade, hinter dem Platz. #sprecher:victor #stimmung:neutral
-> END

=== glasbruecke ===
Die Glasbrücke führt zurück zur Raststätte an der Schnellstraße. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Dash

=== dash ===
{not amplatz: -> dash_unterwegs}
{
- not dashGetroffen: -> dash_erstes_treffen
- ausgangSiliconBayDash == "" or ausgangSiliconBayDash == "abgebrochen": -> dash_angebot
- ausgangSiliconBayDash == "remis": -> dash_nach_remis
- ausgangSiliconBayDash == "niederlage": -> dash_nach_niederlage
- else: -> dash_nach_sieg
}

=== dash_erstes_treffen ===
~ dashGetroffen = true
Auf der Holzbank vor Rosies Wagen sitzt ein junger Mann neben einem Lieferrad, einen Burrito in der Hand. #sprecher:erzaehler #musik:rosie
Tick, tack. Dein König hat Angst. #sprecher:dash #stimmung:lacht
Guck, wie der zittert. Denkst du noch oder verlierst du schon? #sprecher:dash #stimmung:lacht
Auf dem Klappbrett neben ihm liegt ein umgeworfener König. Sein letzter Gegner ist schon fort. #sprecher:erzaehler
Nächster! Du da, mit den Blechdingern an der Jacke. #sprecher:dash #stimmung:lacht
Drei Minuten, um einen Burrito. #sprecher:dash #stimmung:lacht
Ich bin Dash. Ich rede dabei. #sprecher:dash #stimmung:lacht
Stört dich das? Mich nicht. #sprecher:dash #stimmung:lacht
* [„Mich auch nicht.“]
// Nach dem Abschied und im Tiefpunkt ist Ambrose nicht da (Fund 24.12.2026: Dash erst nach dem Abspann getroffen).
- {(not abschiedGesehen and not ambroseSchweigt()):
    Im Park redet man. Und das hier ist ein Park. #sprecher:ambrose #stimmung:froh
    Wenn auch einer aus Glas, in dem keiner mit dem Nachbarn spricht. #sprecher:ambrose #stimmung:froh
}
-> dash_angebot

=== dash_angebot ===
Tick, tack. Spielen wir? #sprecher:dash #stimmung:laechelt #musik:rosie
+ [„Los, drei Minuten.“]
    ~ beginnePartie("siliconBay.dash")
    -> END
* [„Nach dem Essen.“]
    Iss schnell. Ich bin hier. #sprecher:dash #stimmung:laechelt
    -> END

=== dash_nach_niederlage ===
Burrito für mich! Denkst du noch oder verlierst du schon? #sprecher:dash #stimmung:lacht #musik:rosie
Es ist, als spielte man neben einem Radio. Du hast zugehört. #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    Er redet, damit du nicht denkst. Mach das Gegenteil. #sprecher:ambrose #stimmung:nachdenklich
}
+ [„Revanche.“]
    ~ beginnePartie("siliconBay.dash")
    -> END
* [„Nicht jetzt.“]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in dash_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== dash_nach_remis ===
Remis! Dann zahlt jeder seinen Burrito selbst – noch eine? #sprecher:dash #stimmung:laechelt
+ [„Revanche.“]
    ~ beginnePartie("siliconBay.dash")
    -> END
* [„Nicht jetzt.“]
    -> END

=== dash_nach_sieg ===
{not dashKarteGegeben: -> dash_hm}
{~Du schon wieder. Mein Burrito wird kalt.|Okay, du bist gut. Aber ich bin lauter.|Morgen gewinn ich. Wahrscheinlich.} #sprecher:dash #stimmung:laechelt #musik:rosie
+ [„Noch eine?“]
    ~ beginnePartie("siliconBay.dash")
    -> END
+ [„Guten Appetit.“]
    -> END

// Kapitel 31: Der Held hat Dash mit einem „Hm“ grübeln lassen. Ambrose findet das nicht fein,
// Rosie gibt die Karte aus ihrer Kasse (Grübelfalle), Victor fragt, warum Dash wiederkommt.
=== dash_hm ===
~ dashKarteGegeben = true
Mitten in der Partie hast du gezogen und dann lange aufs Brett gesehen, als hättest du etwas Furchtbares entdeckt. #sprecher:erzaehler #musik:rosie
* [„Hm.“]
- Was, hm? Was hast du gesehen? #sprecher:dash #stimmung:ueberrascht
Da ist doch nichts. Oder? #sprecher:dash #stimmung:ueberrascht
Seine Uhr lief. Er hat vierzig Sekunden lang etwas gesucht, das es nicht gab. #sprecher:erzaehler
Nach der Partie lacht er, laut und ohne Groll. #sprecher:erzaehler #gehe:victor>held>nebenbei
{abschiedGesehen or ambroseSchweigt(): -> dash_karte}
Das war nicht fein. #sprecher:ambrose #stimmung:nachdenklich
* [„Du hast gesagt, im Park redet man.“]
- Ich habe nicht gesagt, dass es fein ist. #sprecher:ambrose #stimmung:laechelt
-> dash_karte

// Die Karte aus Rosies Kasse, mit oder ohne Ambroses Satz davor.
=== dash_karte ===
Dash kauft dir den Burrito selbst. Rosie kommt aus ihrem Wagen herüber und reicht dir eine Karte, ein Gesicht mit gerunzelter Stirn. #sprecher:erzaehler
Die lag in der Kasse, seit ich den Wagen gekauft hab. Von einem alten Mann in Riverton. #sprecher:rosie #stimmung:laechelt
Er hat gesagt, gib sie einem, der sie verdient. Ich hab beschlossen: Die kriegt, wer Dash zum Schweigen bringt. #sprecher:rosie #stimmung:lacht
* [Die Karte nehmen]
- ~ gibKarte("gruebelfalle")
// Spruchkarten (Wunsch des Autors, 3.12.2026): Sammelbilder derselben Serie, auf denen der Spruch
// steht; {held} sagt ihn selbst, Ambrose braucht es dafür nicht. Einmal je Spielstand (spruchkarteErklaert).
{not spruchkarteErklaert and not abschiedGesehen and not (tiefpunktGesehen and not versoehnungGesehen):
    ~ spruchkarteErklaert = true
    Eine Spruchkarte aus derselben Serie wie dein Fingerzeig. Den Spruch sagst du selbst, das ist deine Sache, nicht meine. #sprecher:ambrose #stimmung:laechelt
}
// Prüfrunde 24.12.2026: Nach dem Abschied steht {rivale} nicht mehr am Campus.
{abschiedGesehen: -> END}
-> dash_victor

// Gehdauer (gehdauer.py, 3.12.2026): {rivale} kommt schon in dash_hm nebenbei über den Platz (gut 30
// Felder, mit Warten war „Weiter“ hier 9 s gesperrt); die Zeile erzählt, dass {rv_er} da ist.
=== dash_victor ===
{rivale} ist über den Platz gekommen und hat die letzten Züge gesehen. {rv_Er} hat nichts gegessen. #sprecher:erzaehler
Er verliert jeden Tag. Seine Genauigkeit liegt bei sechzig Prozent. #sprecher:victor #stimmung:nachdenklich
Warum kommt er wieder? #sprecher:victor #stimmung:nachdenklich
Es ist keine Verachtung in der Frage. {rv_Er} will es wissen. #sprecher:erzaehler
* [„Frag ihn.“]
- {rivale} sieht zurück zur Bank. Dash hat schon den Nächsten. #sprecher:erzaehler
Das kann man nicht messen. #sprecher:victor #stimmung:nachdenklich
-> END

// ---------------------------------------------------------------- Rosie

=== rosie_unterwegs ===
// Tagesablauf mit Leben (16.12.2026): Der Wagen hat von neun bis neun Uhr abends offen; morgens kauft
// Rosie auf dem Markt in der Altstadt ein, nach Feierabend steht sie noch am Hafen.
{
- tageszeit == "morgen":
    Rosie steht am Marktstand in der Altstadt und hält zwei Zwiebeln gegen das Licht. #sprecher:erzaehler
    Erst einkaufen. Der Wagen macht um neun auf, auf dem Campus. #sprecher:rosie #stimmung:laechelt
- else:
    Rosie steht am Hafen, die Schürze über dem Arm, und sieht aufs Wasser. #sprecher:erzaehler
    Feierabend. Der Wagen ist zu, morgen ab neun gibt es wieder Burritos. #sprecher:rosie #stimmung:laechelt
}
-> END

=== rosie ===
{not amplatz: -> rosie_unterwegs}
{rosieGetroffen:
    {~Kein Burrito? Dann eben nicht.|Hier leuchtet nur meine Kochplatte.|{nadelSiliconBay > 0:Glas an der Jacke, und trotzdem hungrig?|Pass auf dich auf in der Akademie.}} #sprecher:rosie #stimmung:laechelt #musik:rosie
    -> rosie_laden
}
~ rosieGetroffen = true
Ein alter Lastwagen, türkis, mit Beulen. Aus der Klappe kommen Dampf und der Geruch von gebratenen Zwiebeln. #sprecher:erzaehler #musik:rosie
Auf dem Dach dreht sich ein Blechschild, von Hand gemalt: „Rosies“. Die Frau vor dem Wagen hat Mehl an den Armen. #sprecher:erzaehler
Ich bin das Einzige in dieser Stadt, das nicht leuchtet. Was darf's sein? #sprecher:rosie #stimmung:lacht
Sag nicht Salat. #sprecher:rosie #stimmung:lacht
Karten verkauf ich auch. Auf Papier, nicht auf dem Bildschirm. #sprecher:rosie #stimmung:laechelt
-> rosie_laden

=== rosie_laden ===
~ oeffneLaden("siliconBay.foodtruck")
-> END

// ---------------------------------------------------------------- Hotel (Szene 61)

=== hotel ===
{
- nadelSiliconBay == 0:
    Das Hotel der Akademie. Dein Zimmer ist im zwölften Stock. #sprecher:erzaehler
    Aber erst wartet die Akademie. #sprecher:erzaehler
    -> END
- tabletNachtGesehen:
    Das Hotelzimmer ist aufgeräumt. Das Tablet trägst du im Rucksack; der Bildschirm bleibt dunkel. #sprecher:erzaehler
    -> END
}
// Seit man in die Tür hineinläuft, fehlte der Weg ins Bett (N74, 25.12.2026).
Am Abend fährst du in den zwölften Stock, legst dich hin und schläfst sofort ein. #sprecher:erzaehler #szenenbild:hotelzimmerAbend #uhr:nacht
-> hotel_nacht

=== hotel_nacht ===
~ tabletNachtGesehen = true
~ setzeToenung("nacht")
// Szenenbild (29.11.2026): Die Nacht spielt im Hotelzimmer; die Außenkarte vor dem Hotel bleibt verdeckt.
Du wachst auf, weil es hell ist. Zehn nach drei. #sprecher:erzaehler #musik:zero #geraeusch:aus #szenenbild:hotelzimmerNachtAmbrose #uhr:3
Ein weißes, flackerndes Licht läuft über die Decke. #sprecher:erzaehler
Das Tablet steht aufgeklappt in seiner Tastaturhülle auf dem Schreibtisch. ZERO spielt darauf gegen sich selbst, zwölf Sekunden, dann die nächste. #sprecher:erzaehler
In der Ecke: „Partie 1847“. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 22): im Szenenbild Hotelzimmer ist der Stuhl leer (Bildwunsch: Ambrose durchscheinend auf dem Stuhl).
Du hast es nicht eingeschaltet. Auf dem Stuhl davor sitzt Ambrose, so blass im Flackern, dass du den Stuhl durch ihn hindurch siehst. #sprecher:erzaehler #geist:ambrose
Er wirft keinen Schatten. #sprecher:erzaehler
* [„Wie hast du das angemacht?“]
- Ich weiß es nicht. Ich habe es mir gewünscht. #sprecher:ambrose #stimmung:gebannt
Sehr. #sprecher:ambrose #stimmung:gebannt
Ich habe zugesehen. Die ganze Nacht. #sprecher:ambrose #stimmung:gebannt
Tausendachthundert Partien. In jeder ist etwas, wofür ich einen Arm gegeben hätte. #sprecher:ambrose #stimmung:gebannt
Und es weiß nicht einmal, dass es schön ist. Es rechnet, und die Schönheit fällt heraus, wie Späne. #sprecher:ambrose #stimmung:gebannt
* {ausgangIronwoodClubkampf != "remis"} [„In Ironwood hast du gesagt, meine Partie war schön.“]
    -> hotel_nacht_frage
* {ausgangIronwoodClubkampf == "remis"} [„In Ironwood hast du gesagt, das Schöne holen wir nach.“]
    -> hotel_nacht_frage

// Die Frage ohne Antwort (Kapitel 34). Die Musik läuft weiter; es gibt keine Stille.
=== hotel_nacht_frage ===
// Szenenbild am Kopf wiederholt: Wer hier einsteigt, sieht dasselbe Zimmer (dialog/szenenbild.ts).
#szenenbild:hotelzimmerNachtAmbrose
{ausgangIronwoodClubkampf == "remis":
    Ja. Und ich habe es so gemeint. #sprecher:ambrose #stimmung:laechelt
    Ein Opfer, eines Tages, das ganz dir gehört. #sprecher:ambrose #stimmung:laechelt
- else:
    Ja. Es hat mir das Herz gebrochen, vor Freude. #sprecher:ambrose #stimmung:laechelt
    Ein Opfer in einer ganzen Partie. #sprecher:ambrose #stimmung:laechelt
}
Das hier macht es in jeder. In jeder, {held}. #sprecher:ambrose #stimmung:gebannt
Ohne zu zittern. Ohne dreimal zu zählen. #sprecher:ambrose #stimmung:gebannt
Partie 1851. Partie 1852. #sprecher:erzaehler
Die Maschine zweifelt nie. Siehst du, wie schön das ist? #sprecher:ambrose #stimmung:gebannt
Sie spielt, wie ich immer spielen wollte. Die Partie ohne Makel. #sprecher:ambrose #stimmung:gebannt
Ich habe geglaubt, sie sei ein einzelnes Ding. Eines, das man einmal schafft, wenn man Glück hat und Mut. #sprecher:ambrose #stimmung:gebannt
* [Aufstehen. Der Boden ist kalt.]
- Und hier liegt sie. Tausendmal. #sprecher:ambrose #stimmung:gebannt
In einer Schachtel, die ein Kind verschenkt. #sprecher:ambrose #stimmung:gebannt
* [„Und ich?“]
- Er dreht sich um. #sprecher:erzaehler
Was ist mit dir? #sprecher:ambrose #stimmung:nachdenklich
* [„Einundsiebzig Prozent. Was bin dann ich?“]
- Ambrose sieht dich an. Er öffnet den Mund. #sprecher:erzaehler #geist:ambrose
* [Warten]
- Auf dem Tablet beginnt Partie 1853, und sein Blick geht hin. Nur einen Augenblick. #sprecher:erzaehler
Aber er geht hin. Er antwortet nicht. #sprecher:erzaehler
Du legst dich wieder hin und drehst dich zur Wand. Das Licht flackert weiter über die Decke. #sprecher:erzaehler
Du machst die Augen zu und siehst es trotzdem. #sprecher:erzaehler
~ setzeToenung("keine")
-> hotel_morgen

// Kapitel 34, Schluss: Juno fährt zurück und merkt, dass der Held nichts mehr erzählt.
=== hotel_morgen ===
~ junoHeimGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 23): Mütze zu klein für das Bild. Brückenkopf am Ostrand seit 9.12.2026 im Bild.
Am Morgen fährt Juno zurück. Ihr steht an der Glasbrücke. #sprecher:erzaehler #musik:aus #geraeusch:stadtpuls #uhr:morgen #szenenbild:aus #stelle:held>70,31
Pass auf ihn auf. #sprecher:juno #stimmung:nachdenklich
* [„Du hörst ihn doch gar nicht.“]
- Nein. Aber ich höre dich. #sprecher:juno #stimmung:nachdenklich
Du erzählst mir immer, was er sagt. #sprecher:juno #stimmung:nachdenklich
Seit gestern erzählst du nichts. #sprecher:juno #stimmung:bitter
Sie schlägt das Tagebuch auf, hält den Stift darüber und klappt es wieder zu. #sprecher:erzaehler
Du klingst komisch, wenn du nichts erzählst. #sprecher:juno #stimmung:bitter
* [Ihr nachsehen]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 24): Seit 0.3.178 gehen Begleiter geführt (begleiterweg.ts): Juno geht in den Übergang zur Glasbrücke und blendet dort aus.
- Sie geht los, klein und gelb in dem ganzen Weiß, hinüber zur Brücke. Du siehst ihr nach, bis sie weg ist. #sprecher:erzaehler #gehe:juno>glasbruecke #schwenk:held
Du stehst da mit einem Brett im Rucksack, einem Reisebrett in der Jackentasche und einem Tablet unter dem Arm. #sprecher:erzaehler
Zum ersten Mal, seit du die Decke weggezogen hast, fühlst du dich allein. #sprecher:erzaehler #musik:ambrose.fern #pause:4
// Hauptweg (S1, 11.12.2026): Der nächste Ort kommt mit Mamas Nachricht; sie fährt selbst hin (Notzelt).
Dann summt das Telefon. Mama: „Port Delacroix steht unter Wasser, im Notzelt brauchen sie Hände. Ich sitze schon im Frühbus. Treffen wir uns nachher unten im Hafen, an der Gulf Star? Das ist die große Fähre nach Port Delacroix. Das Turnier spielen sie trotzdem, in der Turnhalle.“ #sprecher:erzaehler #klang:handy
-> END

// ---------------------------------------------------------------- Fähre

=== faehre ===
{nadelSiliconBay > 0:
    Am Kai liegt die Küstenfähre nach Süden. Zwei Tage bis nach Port Delacroix. #sprecher:erzaehler
    {not bugGesehen: Mama ist mit dem Frühbus gekommen und wartet schon an Bord, die Tasche über der Schulter. Das Notzelt in Port Delacroix braucht Hände, und sie hat zwei. #sprecher:erzaehler}
    {not bugGesehen and not abschiedGesehen and not ambroseSchweigt():
        Port Delacroix. Ich kenne diesen Namen. #sprecher:ambrose #stimmung:traurig
        Ich kenne ihn sehr gut. #sprecher:ambrose #stimmung:traurig
    }
- else:
    Am Kai liegt eine Fähre nach Süden. „Erst die Clubnadel“, steht auf deinem Zettel. #sprecher:erzaehler
    Erst die Akademie, {held}. Dann die Reise. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

// ---------------------------------------------------------------- Inselfähre (Sperre S6)
// Runde 6 (13_Wegenetz, Abschnitt 4): Nach der Nadel von Silicon Bay fährt die Fähre zur
// Pelikaninsel dauerhaft; vorher nur der Fahrplan („sonntags“ ist Erzählung, Befund 16).

=== inselfaehre ===
{nadelSiliconBay:
    Unten am Wasser liegt die kleine Inselfähre. Der Fährmann winkt dich an Bord. Seit du die Nadel hast, fährt er für dich jeden Tag. #sprecher:erzaehler #schwenk:pk18FaehreKlein
    -> END
}
// Zeitereignisse (20.12.2026): Der Fährmann ist der Statist pike am Steg und steht nur tagsüber dort;
// abends sprach er ohne dazustehen. Den Hinweis gibt jetzt der Fahrplan.
Am Fährhäuschen hängt ein Fahrplan: „Pelikaninsel. Sonntags.“ #sprecher:erzaehler #schwenk:44,28
Darunter, mit Kreide: „Unter der Woche nur für Leute, die man hier kennt. Wer die Nadel vom Club trägt, fährt jeden Tag.“ #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== infosaeule ===
{~Die Infosäule zeigt einen Stadtplan, der sich dreht, sobald man hinsieht: „Sie sind hier.“|Auf der Infosäule läuft die Wettervorhersage: klar, mild, Empfang ausgezeichnet.|Die Infosäule fragt: „Brauchen Sie Hilfe?“ Bevor du antworten kannst, schlägt sie drei Cafés vor.} #sprecher:erzaehler
-> END

=== werbetafel ===
Auf der Werbetafel leuchtet ZERO in weißer Schrift auf blauem Grund: „No more mistakes.“ Nie wieder Fehler. #sprecher:erzaehler
{abschiedGesehen or ambroseSchweigt(): -> END}
{tabletNachtGesehen: Ambrose sieht lange hin. Er sagt nichts dazu. #sprecher:erzaehler #geist:ambrose|Nie wieder Fehler. Das ist ein großes Versprechen. #sprecher:ambrose #stimmung:nachdenklich}
-> END

=== netze ===
An der Fassade der alten Fischhalle hängen Netze zum Trocknen, steif vor Salz. Über dem Tor steht verblichen: „Fresh Fish Daily“. #sprecher:erzaehler
// Lektorat 20.11.2026: „Zum ersten Mal“ nur beim ersten Besuch.
{not angesehenNetze and not abschiedGesehen and not ambroseSchweigt():
    Hier riecht es. Nach Salz, nach Fisch. #sprecher:ambrose #stimmung:laechelt
    Zum ersten Mal in dieser Stadt riecht etwas. #sprecher:ambrose #stimmung:laechelt
}
~ angesehenNetze = true
-> END

// ---------------------------------------------------------------- Altstadt: Eisenwarenladen (Batterie)
// Runde 6, Bitte von mittel-4: Das Leuchtfeuer auf der Pelikaninsel braucht eine Batterie
// (Gegenstand batterie). Der alte Eisenwarenladen der Altstadt führt noch Bootsbatterien.
// Quest siliconBay.batterie (Start beim Laden, Schritt eisenwaren_batterie); die Wirkung gibt den Gegenstand.

=== eisenwaren ===
{batterieErhalten:
    Walt sortiert weiter Schrauben in Gläser. Neben der Kasse steht ein Schild: „Wir reparieren noch selbst.“ #sprecher:erzaehler
    -> END
}
Im Laden riecht es nach Öl und Holz. Hinter der Theke sortiert ein alter Mann Schrauben in Gläser und sieht auf. #sprecher:erzaehler
„Walt, Eisenwaren. Was brauchst du? Bei mir gibt es noch Dinge, die man mit den Händen repariert.“ #sprecher:erzaehler
+ {leuchtfeuerAuftrag} [„Eine Batterie für das Leuchtfeuer auf der Pelikaninsel.“]
    -> eisenwaren_batterie
+ [„Ich schaue nur.“]
    „Schauen ist umsonst. Das ist das Letzte in dieser Stadt, was umsonst ist.“ #sprecher:erzaehler
    -> END

=== eisenwaren_batterie ===
„Das Leuchtfeuer? Das hat seit Jahren keiner mehr gewartet.“ #sprecher:erzaehler
„Die Leute auf dem Campus wissen nicht mal, dass es da draußen steht.“ #sprecher:erzaehler
~ batterieErhalten = true
Er zieht unter der Theke eine schwere Bootsbatterie hervor. #sprecher:erzaehler
„Die hab ich für genau so einen Tag aufgehoben. Nimm sie.“ #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    Ein Licht für die Insel. Manche Züge macht man für andere. #sprecher:ambrose #stimmung:laechelt
}
-> END

// Lektorat 19.11.2026: Zwischen Tiefpunkt (Port Delacroix) und Céleste schweigt Ambrose auch hier;
// wer in dieser Zeit zurückkommt, hörte ihn sonst (wie regeln/abwesenheit.ts, ambroseSprichtJetzt).
=== function ambroseSchweigt() ===
~ return tiefpunktGesehen and not ambroseSprichtWieder and not versoehnungGesehen

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt dash zu manchen Stunden
// woanders hin (Bank weiter unten an der Straße);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== dash_unterwegs ===
{
- tageszeit == "morgen":
    Dash steht am Hafen, das Lieferrad am Poller, und sieht den Fischern beim Ausladen zu. #sprecher:erzaehler
    Gleich fängt die Schicht an. Erst noch frische Luft. #sprecher:dash #stimmung:lacht
- tageszeit == "tag":
    Dash steht in der Altstadt im Schatten und trinkt aus einer Wasserflasche. #sprecher:erzaehler
    Mittagspause. Das Rad wartet am Foodtruck. #sprecher:dash #stimmung:lacht
- tageszeit == "abend":
    Dash sitzt auf einer Bank weiter unten an der Straße, das Lieferrad angelehnt, und zählt sein Trinkgeld. #sprecher:erzaehler
    Schicht vorbei. Rosies Burritos schmecken auch nach Feierabend. #sprecher:dash #stimmung:lacht
- else:
    Dash steht am Hafen und sieht den Lichtern auf dem Wasser zu. #sprecher:erzaehler
    Noch eine Runde am Wasser, dann ins Bett. #sprecher:dash #stimmung:laechelt
}
-> END
