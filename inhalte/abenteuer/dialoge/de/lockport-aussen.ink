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
Neben der Tafel steht eine Frau mit einem Schlüsselbund am Gürtel. #sprecher:erzaehler
Imogen Rourke, Schleusenwärterin. Erst das Wasser, dann das Boot. #sprecher:imogen #stimmung:nachdenklich
-> tafel_angebot

=== tafel_angebot ===
Der Steg ist zu, Herbstwartung. Wer zwei Dinge zugleich im Blick hat, darf mit mir hinüber. #sprecher:imogen #stimmung:nachdenklich
Hier ist die Tafel. #sprecher:imogen #stimmung:nachdenklich
+ [Die Tafel lösen]
    ~ beginneAufgaben("lockport.tafelSchleuse")
    -> END
+ [Später]
    Das Wasser wartet. Ich auch. #sprecher:imogen #stimmung:nachdenklich
    -> END

=== tafel_geloest ===
// Probelauf Akt 3 (23.12.2026): Danach sagte sie noch immer, sie schraube das Geländer gleich an.
{lockportSteg:
    Das Geländer sitzt, der Steg ist offen. Geh ruhig hinüber. #sprecher:imogen #stimmung:laechelt
    -> END
}
~ lockportSteg = true
Zwei Ziele mit einem Zug. Das Geländer schraube ich gleich wieder an, dann ist der Steg offen. #sprecher:imogen #stimmung:nachdenklich
-> END

=== auszeit ===
~ auszeitErhalten = true
Imogen läutet die Glocke am Wärterhaus, einmal, für dich. #sprecher:erzaehler
Erst das Wasser, dann das Boot. Manchmal muss man warten, bis die Kammer voll ist. #sprecher:imogen #stimmung:nachdenklich
~ gibKarte("auszeit")
-> END

// ---------------------------------------------------------------- Steg über das Untertor (S3)

=== steg_s3 ===
{lockportTafelSchleuseBestanden:
    ~ lockportSteg = true
    // Befund 41 des Autors (10.12.2026): Seit S2 den Steg begehbar machte, läuft dieser Zweig nur noch
    // in der gesperrten Fassung; ohne Imogen und ohne Sprung.
    Der Steg ist wieder offen. Unter den Bohlen rauscht das Wasser durch das Tor. #sprecher:erzaehler
    -> END
}
Das Geländer des Stegs liegt abgeschraubt auf der Mauer. Ein Schild: „Herbstwartung. Übergang nur mit der Schleusenwärterin.“ #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Kapitän Ruben am Kai (L1, L3)

=== kai ===
{not amplatz: -> ruben_unterwegs}
{rubenGetroffen: -> kai_auswahl}
~ rubenGetroffen = true
Ein Mann mit Schiffermütze sitzt auf einem Poller und sieht auf den leeren Kahn. #sprecher:erzaehler
Ruben Castellano. Kapitän der Ashford Belle. #sprecher:ruben #stimmung:laechelt
Ein Kahn ohne Fracht ist ein Haus ohne Leute. #sprecher:ruben #stimmung:laechelt
-> kai_auswahl

=== kai_auswahl ===
{briefFuerRuben && not postErledigt: -> post_abgeben}
{lockportKahnrennenBestanden && not kahnrennenErledigt: -> kahnrennen_geloest}
{not kahnrennenErledigt: -> kahnrennen_angebot}
{lastkahnFrei:
    // Befund 37 des Autors (10.12.2026): Wer Ruben anspricht, bekommt die Fahrt von ihm selbst.
    Die Belle hat wieder zu tun. Riverton, Lockport, Ironwood, wie früher. #sprecher:ruben #stimmung:laechelt
    -> lastkahn_fahrt
  - else:
    Zwei Ziele, ein Schuss. So legt man an. #sprecher:ruben #stimmung:laechelt
    So gabelt man auch. #sprecher:ruben #stimmung:laechelt
}
-> END

=== kahnrennen_angebot ===
// Plausibilität Akt 2 (11.12.2026): Den Namen des Jungen kennt {held} noch nicht; Ruben nennt ihn.
Am Kai schwimmen drei Spielzeugkähne aus Holz. Ein Junge und zwei andere Kinder knien an der Kante. #sprecher:erzaehler
Den großen Kahn hat Finn gebaut, der Junge da. Ich bin Schiedsrichter. Wer an der Tafel zwei Kähne mit einem Zug trifft, darf den Startschuss geben. #sprecher:ruben #stimmung:laechelt
+ [An die Kreidetafel]
    ~ beginneAufgaben("lockport.kahnrennen")
    -> END
+ [Später]
    Die Kähne laufen nicht weg. Höchstens ab. #sprecher:ruben #stimmung:laechelt
    -> END

=== kahnrennen_geloest ===
~ kahnrennenErledigt = true
Drei von drei. Dann los, du gibst das Zeichen. #sprecher:ruben #stimmung:froh
Du klatschst in die Hände. Die Kähne treiben los, Finns Kahn dreht sich einmal und gewinnt trotzdem. #sprecher:erzaehler
-> END

=== post_abgeben ===
Ein Brief? Für mich? #sprecher:ruben #stimmung:ueberrascht
* [Den Brief von Big Joe geben]
    -> post_geloest

=== post_geloest ===
~ postErledigt = true
~ lastkahnFrei = true
Ruben liest, dann lacht er so laut, dass die Möwen auffliegen. #sprecher:erzaehler
Eine Fuhre Stahlträger. Solange Joe das Sagen hat, fährt die Belle wieder. #sprecher:ruben #stimmung:froh
{ambroseDa():
    Ein Brief kann ein ganzes Schiff bewegen. #sprecher:ambrose #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Henriks Boot (L2)

=== henriks_boot ===
{taueErledigt: -> boot_danach}
{lockportTaueBestanden: -> taue_geloest}
{taueAngenommen: -> boot_taue}
Ein Ruderboot, an vier Tauen festgemacht, kreuz und quer. Daran hat jemand mit viel Geduld geknotet. #sprecher:erzaehler
-> END

=== boot_taue ===
Henriks Ruderboot hängt an vier Tauen. Löst du das falsche, kippt alles. #sprecher:erzaehler
+ [Die Taue ansehen]
    ~ beginneAufgaben("lockport.taue")
    -> END
+ [Später]
    -> END

=== taue_geloest ===
Ein Tau nach dem anderen, und das Boot ist frei. #sprecher:erzaehler
Henrik ist aus dem Gasthaus herübergelaufen und steht schon neben dem Boot. #sprecher:erzaehler #schwenk:henrikKai
Damit du beim nächsten Boot keine nassen Füße kriegst. Ich hab zwei Paar. #sprecher:henrik #stimmung:laechelt
Er drückt dir ein Paar Gummistiefel in die Hand. #sprecher:erzaehler #gehe:henrikKai>held
Dann zieht ihr das Boot zusammen auf den Kai. #sprecher:erzaehler
// Erst jetzt erledigt: Henrik steht als Figur am Boot, solange die Taue offen sind (12.12.2026).
~ taueErledigt = true
-> END

=== boot_danach ===
Henriks Boot liegt kieloben auf dem Kai, bereit für den Winter. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ansehen

=== pumpe ===
Der alte Dorfbrunnen mit Kurbel. Wer dreht, bekommt kaltes Wasser und quietschende Ohren. #sprecher:erzaehler
-> END

=== glocke ===
An einem Pfosten am Ufer hängt eine Messingglocke. Imogen läutet sie für jeden Kahn, der kommt. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Lastkahn (nach L3)

=== lastkahn ===
{not lastkahnFrei:
    Die Ashford Belle liegt vertäut unter ihrer Plane. Ohne Fracht fährt sie nirgendwohin. #sprecher:erzaehler
    -> END
}
Vom Kai ruft Ruben herüber. #sprecher:erzaehler
-> lastkahn_fahrt

=== lastkahn_fahrt ===
Die Belle legt gleich ab. 5 Münzen die Fahrt. Wohin? #sprecher:ruben #stimmung:laechelt
* {muenzen < 5} [Mitfahren (5 Münzen)]
    Du hast nicht genug Münzen. Ruben zuckt die Schultern. #sprecher:erzaehler
    Komm wieder, wenn die Kasse stimmt. #sprecher:ruben #stimmung:laechelt
    -> END
* {muenzen >= 5} [Nach Riverton (5 Münzen)]
    ~ zahle(5)
    Der Kahn gleitet aus der Schleuse in den Kanal. Die Pappeln ziehen langsam vorbei. #sprecher:erzaehler #szenenbild:kahnPappeln
    ~ reise("riverton.aussen", "anlegerSchild")
    -> END
* {muenzen >= 5} [Nach Ironwood (5 Münzen)]
    ~ zahle(5)
    Der Kahn folgt dem Kanal nach Osten, bis die Schlote des Werks auftauchen. #sprecher:erzaehler #szenenbild:kahnWerk
    ~ reise("ironwood.aussen", "anleger")
    -> END
* [Hierbleiben]
    Die Belle wartet nicht ewig. Aber heute schon. #sprecher:ruben #stimmung:laechelt
    -> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== kahnrennen_rueckmeldung ===
{lockportKahnrennenBestanden: -> kai}
Daneben. Die Kähne schwimmen noch kreuz und quer. #sprecher:ruben #stimmung:laechelt
Noch einmal an die Tafel, wenn du magst. Die Kinder warten auf den Startschuss. #sprecher:ruben #stimmung:laechelt
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== tafel_rueckmeldung ===
{lockportTafelSchleuseBestanden: -> tafel_schleuse}
Nur eins von zweien im Blick. Für den Steg reicht das nicht. #sprecher:imogen #stimmung:nachdenklich
Die Tafel hängt noch. Ich auch. #sprecher:imogen #stimmung:nachdenklich
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== taue_rueckmeldung ===
{lockportTaueBestanden: -> henriks_boot}
Ein Tau rutscht, das Boot kippt fast. Gerade noch gehalten. #sprecher:erzaehler
Sieh dir die Knoten noch einmal an, bevor du das nächste löst. #sprecher:erzaehler
-> END

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Imogen und der Schiffer essen mittags im
// Gasthaus und sitzen abends noch eine Weile dort. Dort erzählt ihr Dialog nicht von Schleuse und Kai.
=== imogen_unterwegs ===
Imogen sitzt im Gasthaus vor einem Teller Suppe, den Schlüsselbund neben dem Teller. #sprecher:erzaehler
{tageszeit == "abend":Feierabend. Die Schleuse schläft, die Tafel hängt noch draußen. Morgen früh bin ich wieder dort.|Mittag. Die Schleuse wartet, die Tafel auch. Komm nachher zu mir an die Tafel.} #sprecher:imogen #stimmung:laechelt
-> END

=== ruben_unterwegs ===
Der Schiffer steht im Gasthaus, einen Becher Kaffee in der Hand, und sieht zur Kegelbahn hinüber. #sprecher:erzaehler
Der Kahn läuft mir nicht weg. Leider. Draußen am Kai reden wir weiter. #sprecher:ruben #stimmung:nachdenklich
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
