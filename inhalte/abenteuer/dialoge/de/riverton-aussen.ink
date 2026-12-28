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
    Der Feldweg endet am Bahnhof von Riverton. {wetter == "schnee":Es schneit.|Es nieselt, wie fast immer hier.} #sprecher:erzaehler #schwenk:bahnhof
    -> END
}
Der Feldweg neben den Gleisen endet an einem Bahnhof aus rotem Backstein. Es beginnt zu regnen. #sprecher:erzaehler #schwenk:bahnhof
-> ankunft

=== ankunft ===
// Kapitel 18: laut, nass, lebendig. Musik und Regen kommen von der Karte (riverton, regen).
~ ankunftRivertonGesehen = true
// Ab hier regelt orte.json (riverton.begleiter), wo Juno mitgeht; in Maple Falls ist sie wieder zu Hause.
~ begleiter = ""
Riverton riecht nach Regen auf Stein. Hinter dem Park Reihenhäuser aus Backstein, rot und rußig. #sprecher:erzaehler #schwenk:rv01ReihenhausZiegel
Irgendwo hupt ein Bus. Jemand ruft über die Straße nach einem Earl. #sprecher:erzaehler
Aus zwei Fenstern kommen zwei Musiken und streiten sich. #sprecher:erzaehler
Hier bin ich geboren. Also fast. #sprecher:juno #stimmung:froh #schwenk:held
Meine Cousine. Die ist hier geboren. #sprecher:juno #stimmung:froh
An jeder Laterne ein Plakat, sauber und glänzend auf dem nassen Stein: „Perfect Move Park. Schach für alle. Ohne Wartezeit.“ #sprecher:erzaehler #schwenk:rv12LaternePlakat
Ohne Wartezeit. Als wäre das Warten nicht das Schönste daran. #sprecher:ambrose #stimmung:laechelt
// Wiedereinstieg (20.11.2026): Wer nach einer Pause mit Akt 2 beginnt, hört hier, worum es geht.
{nadelCedarCreek > 0:
    Zwei Nadeln haben wir schon. Die dritte hängt hier irgendwo im Regen. #sprecher:juno #stimmung:froh
- else:
    Hier gibt es die nächste Nadel. Diesmal holen wir sie. #sprecher:juno #stimmung:froh
}
Meine Cousine sagt, der echte Club spielt im Parkpavillon am Fluss. Der Chef heißt Slick, und er redet schneller, als er zieht. #sprecher:juno #stimmung:froh
-> END

// ---------------------------------------------------------------- Übergänge

=== bahndamm ===
Zurück auf den Feldweg am Bahndamm. Der Zug wäre schneller, aber der Weg ist schöner. #sprecher:erzaehler
-> END

=== kanalweg ===
// Lektorat Akt 2 (17.11.2026): Der Kanalweg öffnet erst, wenn Mama den Zettel gesehen hat
// (orte.json, wenn nadelRiverton und verbotGesehen); so läuft Szene 38 zu Hause für alle.
{nadelRiverton > 0 and not verbotGesehen:
    Ein Treidelpfad führt am Kanal entlang Richtung Ironwood. #sprecher:erzaehler
    Erst nach Hause. Der Zettel vom Coach wartet auf deine Mama. #sprecher:juno #stimmung:laechelt
    -> kanalweg_heim
}
{nadelRiverton > 0:
    Der Treidelpfad am Kanal führt nach Ironwood. Zu Fuß ist es ein gutes Stück. #sprecher:erzaehler
    // Spieltest Akt 2 (8.12.2026, Bündel G): Wer schon in Ironwood war, hört keinen Erstbesuch.
    {ambroseDa() and not ankunftIronwoodGesehen:
        Ironwood. Dort riecht die Luft nach Eisen, sagt man. #sprecher:ambrose #stimmung:laechelt
        Gehen wir. #sprecher:ambrose #stimmung:laechelt
    }
- else:
    Ein Treidelpfad führt am Kanal entlang Richtung Ironwood. #sprecher:erzaehler
    Erst der Pavillon, {held}. Wer eine Stadt verlässt, bevor er dort gespielt hat, war nie richtig da. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== kanalweg_heim ===
// Szenenbild (30.11.2026): dieselbe Zugfahrt im Regen wie aus der Bahnhofshalle (zugRegen).
* [Zum Bahnhof und mit dem Zug nach Hause]
    Der Zug rollt am Bahndamm entlang nach Cedar Creek, an Feldern und Zedern vorbei. #sprecher:erzaehler #szenenbild:zugRegen
    Dort ist die Strecke zu Ende. Das letzte Stück nach Maple Falls fährt der Bus. #sprecher:erzaehler
    ~ reise("mapleFalls.wohnzimmer", "haustuer")
    -> END
* [Noch bleiben]
    -> END

=== wohnwagen_zu ===
// Spieler-Durchlauf (19.11.2026): Nach dem Clubkampf schickt die Quest zu Slick, der Wohnwagen
// öffnet aber erst nach dem Montag im Pavillon (riverton-pavillon.slick_alltag). Die Tür sagt
// deshalb, wo Slick jetzt ist, statt nur „niemand da“.
{
- rivertonMontagGesehen:
    Die Tür des Wohnwagens steht einen Spalt offen. Drinnen brennt Licht. #sprecher:erzaehler
- nadelRiverton > 0:
    Ein Wohnwagen am Fluss. Die Tür ist zu, drinnen ist niemand. #sprecher:erzaehler
    Slick ist noch drüben im Pavillon. Dort triffst du ihn eher als hier. #sprecher:erzaehler
- else:
    Ein Wohnwagen am Fluss. Die Tür ist zu, drinnen ist niemand. #sprecher:erzaehler
}
-> END

=== schuppen_zu ===
{schuppenOffen:
    Die Schuppentür quietscht in den Angeln. #sprecher:erzaehler
- else:
    Ein Holzschuppen hinter der geschlossenen Werkstatt. Ein rostiges Vorhängeschloss hält die Tür zu. #sprecher:erzaehler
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
Hinter dem Park eine Werkstatt mit heruntergelassenem Rollladen: „Albescu. Fahrräder. Reparatur am selben Tag.“ Die Buchstaben blättern ab. #sprecher:erzaehler
Davor sitzt eine Frau auf einem Hocker, den Besen an die Knie gelehnt, und sieht {wetter == "schnee":dem Schnee|dem Laub} zu, {wetter == "schnee":den|das} der Wind über den Platz treibt. #sprecher:erzaehler
Juno fragt nach dem Weg zu einem Laden, den sie gar nicht sucht. Die Frau stützt das Kinn auf den Besenstiel. #sprecher:erzaehler
Im Frühjahr hab ich zugemacht. Die Leute bestellen ihre Räder jetzt im Handyladen. #sprecher:albescu #stimmung:bitter
Man tippt eine Zahl ein, und nach drei Tagen kommt ein Karton. #sprecher:albescu #stimmung:bitter
Im Schuppen hinten steht noch alles, wie mein Mann es gelassen hat. Ich komm nicht hinein. #sprecher:albescu #stimmung:bitter
* [„Warum nicht?“]
* [Zuhören]
- Der Schlüssel. Er hatte ihn immer an der Angelweste. #sprecher:albescu #stimmung:nachdenklich
Vor zwei Jahren kommt er vom Bach bei Cedar Creek, und der Schlüssel ist weg. #sprecher:albescu #stimmung:nachdenklich
Er hat den ganzen Sommer gesucht. Dann hat er gesagt, wir lassen ein neues Schloss machen. #sprecher:albescu #stimmung:nachdenklich
Sie schiebt mit dem Besen ein Blatt beiseite. #sprecher:erzaehler
Wir sind nicht mehr dazu gekommen. #sprecher:albescu #stimmung:bitter #pause:2
{gefundenSchluessel: -> albescu_schluessel}
-> END

=== albescu_wartet ===
{~Der Schlüssel ist groß und rostig, mit einem runden Griff. Wenn du ihn siehst, erkennst du ihn.|Mein Mann angelte überall, am liebsten bei Cedar Creek. Er sagte, dort beißen die Fische freundlicher.} #sprecher:albescu #stimmung:nachdenklich
-> END

=== albescu_schluessel ===
~ schuppenOffen = true
Der Schlüssel aus dem Schilf. Du hast ihn vergessen, wie man Dinge vergisst, die nichts wiegen. #sprecher:erzaehler
Du hältst ihn ihr hin. Sie sieht ihn an. #sprecher:erzaehler
Sie nimmt ihn nicht gleich. #sprecher:erzaehler #pause:2
Das ist seiner. Der runde Griff. #sprecher:albescu #stimmung:froh
Ich erkenn ihn sofort. #sprecher:albescu #stimmung:froh
Sie lacht, und gleichzeitig wischt sie sich mit dem Handrücken über die Augen. #sprecher:erzaehler
Das Schloss klemmt. Es braucht euch beide und einen Tropfen Öl aus einem Kännchen in ihrer Hemdtasche. #sprecher:erzaehler #klang:schloss
Dann geht die Tür auf. #sprecher:erzaehler
// Anwesenheit (28.11.2026): Sie wartet im Schuppen am Rad (riverton.albescuSchuppen), bis du es
// genommen hast; draußen steht sie erst danach wieder (orte.json, wenn).
Mrs. Albescu geht voraus in den Schuppen. #sprecher:erzaehler #gehe:albescu>schuppenTuer
-> END

=== albescu_alltag ===
// Kleine Geschichte Mrs. Albescu (Ortsblatt Riverton): B Schuppen offen, C sie repariert wieder
// Räder vor der Tür, D ein handgemaltes Schild.
{
- endeAkt3Gesehen:
    Mrs. Albescu winkt mit einem Schraubenschlüssel. #sprecher:erzaehler
    Ich habe ein Schild gemalt: „Reparatur am selben Tag“. Es trocknet noch. #sprecher:albescu #stimmung:froh
    Die Kette springt? Komm her. #sprecher:albescu #stimmung:froh
- nadelIronwood > 0:
    Vor der Werkstatt steht ein Rad auf dem Kopf. Mrs. Albescu sitzt auf einem Hocker davor und dreht an der Kette. #sprecher:erzaehler
    Dafür brauche ich keine Knie. Nur Zeit. #sprecher:albescu #stimmung:laechelt
- else:
    {fahrradErhalten:
        {~Fährt es gut? Die Bremsen hab ich frisch eingestellt, im Kopf.|Öl die Kette, wenn es geregnet hat. Hier regnet es immer.} #sprecher:albescu #stimmung:laechelt
    - else:
        Der Schuppen ist offen. Geh nur hinein, hinten unter der Plane steht etwas für dich. #sprecher:albescu #stimmung:laechelt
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
    Nova steht vor dem Podium, das Mikrofon neben sich. Die Kameras sind weg. #sprecher:erzaehler
    Sie sieht nicht auf. #sprecher:erzaehler
    -> END
}
~ novaGesehen = true
Am Mikrofon vor dem Podium steht ein Mädchen in einer weißen Jacke mit dem Zeichen des Konzerns und lächelt in die Kameras. #sprecher:erzaehler
Mit Perfect Move trainiert jeder wie ein Champion! Kein Warten auf einen Gegner, keine schlechten Tage. #sprecher:nova #stimmung:froh
Der Tisch ist immer bereit, immer geduldig, immer genau so stark, wie du ihn brauchst. #sprecher:nova #stimmung:froh
Dann gehen die roten Lichter an den Kameras aus. Ihr Lächeln fällt herunter wie etwas, das man loslässt. #sprecher:erzaehler #pause:2
Kann ich jetzt kurz still sein? #sprecher:nova #stimmung:nachdenklich
* [Juno ansehen]
* [Weiter zusehen]
- Sie fragt niemanden. Sie tritt vom Mikrofon zurück und bleibt stehen, die Hände in den Taschen, {wetter == "schnee":im Schnee|im Regen}. #sprecher:erzaehler
Nova Sinclair. Landesmeisterin. #sprecher:juno #stimmung:ueberrascht
Der Highschools. Die hat noch nie verloren. #sprecher:juno #stimmung:ueberrascht
-> END

=== victor ===
// Kapitel 18: Victor spricht die Sätze des Vaters; kein freundlicher Satz vor Akt 3.
{
- not ankunftRivertonGesehen: -> ankunft
- victorRivertonGesehen: -> victor_alltag
}
~ victorRivertonGesehen = true
Neben dem Podium steht {rivale}, im selben Weiß, die Hände auf dem Rücken. Auf {rv_sein}er Jacke steht {rv_sein} Name. #sprecher:erzaehler
{rv_Er} tritt ans Mikrofon und sagt drei Sätze. Es sind die Sätze {rv_sein}es Vaters. #sprecher:erzaehler #gehe:victor>41,20
Dann kommt {rv_er} herüber, nicht schnell. #sprecher:erzaehler #gehe:victor>held
{held}. #sprecher:victor #stimmung:kalt
{rv_Er} sieht auf deine Jacke. #sprecher:erzaehler
Zwei. #sprecher:victor #stimmung:bitter
* [„Zwei.“]
* [Nichts sagen]
- {rv_Er} nickt, als trüge {rv_er} eine Zahl in eine Liste ein. Dann sieht {rv_er} zu den Tischen. #sprecher:erzaehler
Sie machen keine Fehler. Das ist der Punkt. #sprecher:victor #stimmung:bitter
// Gutachten K2.14: Victors Satz fällt in beiden Zweigen.
* [„Und das ist gut?“]
    {rv_Er} antwortet nicht gleich. Wieder diese Sekunden. #sprecher:erzaehler #pause:2
    Mein Vater sagt ja. #sprecher:victor #stimmung:nachdenklich
* [Zu den Tischen sehen]
    Du fragst nichts. {rv_Er} sagt es trotzdem, leiser. #sprecher:erzaehler #pause:2
    Mein Vater sagt, das ist gut. #sprecher:victor #stimmung:nachdenklich
- -> END

=== victor_alltag ===
{rivale} steht neben der Bühne und tippt auf ein Tablet. Einmal sieht {rv_er} zum Pavillon hinüber, dann schnell wieder weg. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Gegenstände

=== bildschirmtische ===
// Kapitel 18: sechs weiße Tische in einer Reihe, das einzige Gerade im Park. Ambrose sieht hin
// (Stimmung fern), nennt sie einen Rechenschieber mit Beleuchtung und sieht weiter hin.
{
- not ankunftRivertonGesehen: -> ankunft
// Im Nachspiel (orte.json, Fassung riverton-aussen-nachspiel) sind die Bildschirme fort (24.12.2026).
- ausgangCapitalArenaFinale != "":
    Auf der Wiese stehen jetzt Holztische, auf jedem ein Brett mit Figuren. Kein Kabel, kein Bildschirm. #sprecher:erzaehler
    -> END
- nadelDesertSprings >= 1:
    Die Bildschirme auf der Wiese sind dunkel. Niemand sitzt davor. #sprecher:erzaehler
    ~ bildschirmtischeGesehen = true
    -> END
- bildschirmtischeGesehen: -> bildschirmtische_wieder
}
Auf der Wiese stehen Tische mit Bildschirmen, {wetter == "schnee":im Schneetreiben|im Regen}.{nadelIronwood >= 1: Zwei der Bildschirme sind zersplittert.} #sprecher:erzaehler #musik:konzern.flaeche
{nadelIronwood >= 1:Auf den anderen|Auf allen} laufen Partien. {tamsinEliErzaehlt:Fast niemand|Niemand} sitzt davor. #sprecher:erzaehler
Die Figuren ziehen von selbst, wie Wasser einen Hang hinunter. #sprecher:erzaehler
* [„Ambrose?“]
    Er dreht sich nicht um. #sprecher:erzaehler #geist:ambrose
* [Hinsehen]
- Sie hat nicht gezögert. Kein einziges Mal. #sprecher:ambrose #stimmung:fern
Achtundzwanzig Züge. Und in keinem … #sprecher:ambrose #stimmung:fern #pause:2
Eine Rechenmaschine, die nie zweifelt, ist kein Spieler. Das ist ein Rechenschieber mit Beleuchtung. #sprecher:ambrose #stimmung:bitter
Er sagt es laut, mit seiner alten Stimme. Aber er sieht weiter hin. #sprecher:erzaehler
// Erst am Ende: Danach darf Eli an seinen Tisch kommen (orte.json, eli).
~ bildschirmtischeGesehen = true
-> END

=== bildschirmtische_wieder ===
{nadelIronwood >= 1:Auf den heilen Bildschirmen|Auf allen Bildschirmen} laufen Partien, Zug um Zug, ohne Pause. #sprecher:erzaehler #musik:konzern.flaeche
{ambroseDa():
    Ambrose sieht hin. Lange. #sprecher:erzaehler #geist:ambrose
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
    Eli spielt heute am Holztisch bei der Brücke. {ausgangCapitalArenaFinale == "":Gestern saß er am Bildschirm, beides ist recht.|Den Bildschirm vermisst er nicht.} #sprecher:erzaehler
- nadelIronwood > 0:
    Eli sitzt am Rand bei der Brücke und schaut zum Brett auf dem Holztisch hinüber. Er sagt nichts. #sprecher:erzaehler
    Er geht auch nicht. #sprecher:erzaehler
- nadelRiverton > 0:
    Eli sitzt wieder am leuchtenden Tisch. #sprecher:erzaehler
    Tamsin hat ihm vorhin eine Limonade gebracht. #sprecher:erzaehler
- else:
    An einem Tisch sitzt jetzt ein kleiner Junge, allein. Der Bildschirm wirft Licht auf sein Gesicht. #sprecher:erzaehler
    Er sieht nicht auf. Der Tisch wartet geduldig, bis er zieht. #sprecher:erzaehler
    Geduldig ist der Tisch, das muss man ihm lassen. Geduldiger als ich. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== handyladen ===
// Spieltest 8.12.2026 abends (Bildhelfer): Ambroses Blickpunkt beschreibt den Laden schon; hier nur
// noch das Schaufenster, ohne zweite Beschreibung.
Im Schaufenster, unter dem Logo von Perfect Move: „Dein persönlicher Trainer, schon ab heute.“ #sprecher:erzaehler
-> END

=== fund_laeufer ===
{holzlaeuferGefunden:
    Am Brückenkopf ist es still. Der Straßenmusiker spielt heute woanders. #sprecher:erzaehler
    -> END
}
~ holzlaeuferGefunden = true
Am Brückenkopf, wo sonst ein Straßenmusiker Gitarre spielt, liegt auf einer Kiste ein Läufer aus hellem Holz. #sprecher:erzaehler
Daneben ein Zettel in krakeliger Schrift: „Hier gefunden. Behalt ihn, ich spiele nur Gitarre.“ #sprecher:erzaehler
~ gibFund("holzlaeufer")
{ambroseDa():
    Ein Läufer aus hellem Holz, ganz allein. Jemand hat einen ganzen Satz verloren. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

// ---------------------------------------------------------------- Anleger am Kanalbecken (Runde 6)

=== anleger_schild ===
Am Anleger hängt ein Blechschild: „Lastkahn Ashford Belle: Riverton – Lockport – Ironwood. Fahrten nach Ansage.“ #sprecher:erzaehler
-> anleger_fahrt

// Kapitän Ruben am Anleger (Figur mit wenn lastkahnFrei, 12.12.2026): direkt in den Fahrtteil.
=== ruben_anleger ===
-> anleger_fahrt

=== anleger_fahrt ===
{lastkahnFrei:
    Die Belle liegt am Anleger. Kapitän Ruben sitzt am Kai neben dem Kahn und hebt die Hand. #sprecher:erzaehler
    Die Fahrt kostet 5 Münzen. #sprecher:ruben #stimmung:laechelt
    * {muenzen >= 5} [Mit der Ashford Belle nach Lockport (5 Münzen)]
        ~ zahle(5)
        // Szenenbild (Wunsch des Autors 30.11.2026): Die Fahrt bekommt einen Satz und ein Bild statt des stummen Sprungs.
        Die Belle legt ab. Pappeln ziehen vorbei, bis die Schleuse von Lockport kommt. #sprecher:erzaehler #szenenbild:kahnPappeln
        ~ reise("lockport.aussen", "kai")
        -> END
    * {muenzen < 5} [Mitfahren (5 Münzen)]
        Du hast nicht genug Münzen. Ruben brummt. #sprecher:erzaehler
        Komm wieder, wenn die Kasse stimmt. #sprecher:ruben #stimmung:laechelt
        -> END
    * [Hierbleiben]
        -> END
- else:
    Am Anleger liegt ein Boot, aber niemand ist an Bord. Niemand hat eine Ansage gemacht. #sprecher:erzaehler
    -> END
}

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt albescu zu manchen Stunden
// woanders hin (Bank an der Kaimauer, nachts Bahnhofshalle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== albescu_unterwegs ===
{ablauf == "nacht": In der Bahnhofshalle sitzt Mrs. Albescu auf einer Bank und liest den Fahrplan, als wäre er ein Roman. An ihren Fingern klebt noch Kettenfett.|Mrs. Albescu sitzt auf einer Bank an der Kaimauer und sieht den Booten zu. An ihren Fingern klebt noch Kettenfett.} #sprecher:erzaehler
Die Werkstatt ist zu. Ein Rad, das heute nicht fertig wird, wird morgen fertig. #sprecher:albescu #stimmung:nachdenklich
-> END

// Kartenwechsel erzählt (gegenstandswechsel X3, 12.12.2026): In Akt 4 liegt Slicks Liste auf dem Picknicktisch.
=== unterschriftenliste ===
Auf dem Picknicktisch liegen zwei alte Programmhefte vom Parkturnier. Auf ihre Rückseiten hat Slick eine Liste gegen die Übernahme geschrieben. Viele Namen, manche in Kinderschrift. #sprecher:erzaehler
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
