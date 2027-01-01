// Ort: Slicks Wohnwagen am Fluss (Akt 2). Gegenstand: Dosentrophäen.
//
// Szene 37 der Story-Bibel, zweiter Teil (akt2.pavillonGeraeumt): Slick schenkt {held} den
// weißen Springer aus dem Pavillon (Fund pavillonspringer)
// und bringt ihm den ersten Spruch bei (Karte gruebelfalle, Schritt 13, docs/spiel/10, S1). Der Wohnwagen hat keinen eigenen
// Figurenauslöser; das Gespräch läuft deshalb über die Dosentrophäen: beim ersten Mal
// slick_abschied (auf diesen Knoten wartet Quest riverton.parkclub), danach die Trophäen.
// Die Tür öffnet sich erst, wenn clubkampfRivertonBesprochen wahr ist (orte.json, wenn).
// Runde 11 (13.11.2026): nach dem Roman (akt2_teil2.md, Kapitel 22): Dosenpokale von Mr. Odum,
// „Ich bin ein Großmaul“, der Springer, und am Fluss Ambroses Frage mit der Antwort des Helden
// („Ich weiß, mit wem ich lieber spiele“). Musik riverton.wohnwagen, am Schluss ambrose.zweifel.

EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)
EXTERNAL reise(karte, ausloeser)

VAR held = "Du"
VAR slickAbschiedGesehen = false
VAR rivertonMontagGesehen = false
VAR wohnwagenSonntag = false
VAR dosenEingepackt = false

=== dosentrophaeen ===
{slickAbschiedGesehen:
    {dosenEingepackt:
        Der Karton mit den Dosen steht noch da, „Zerbrechlich“ darauf, zweimal. Die Steinplatte mit der Mulde liegt daneben, in ein Handtuch gewickelt. #sprecher:erzaehler
        -> END
    }
    {~Auf dem Brett über dem Bett: „Parkmeister 2019“, „Parkmeister 2020“, „Bester Verlierer 2017“. Alles Limonadendosen.|Die Steinplatte mit der Mulde liegt auf dem Bett, in ein Handtuch gewickelt.} #sprecher:erzaehler
    -> END
}
-> slick_abschied

// Befund des Autors (1.1.2027), Eingang nach Slicks Einladung (orte.json): Der Abend vergeht hier beim Spielen,
// erst dann kommt die Nachricht vom Umbau. Der Karton steht noch nicht da (slick_abschied).
=== sonntag ===
Drinnen ist es eng und warm. Auf dem Bett liegt schon ein Brett, die Figuren stehen noch von der letzten Partie. #sprecher:erzaehler #musik:riverton.wohnwagen #gehe:held>5,5
Setzt euch. Hier gibt es keine Uhr. Hier wird gespielt, bis einer umfällt. #sprecher:slick #stimmung:laechelt
Ihr spielt auf dem Bett, das Brett zwischen euch. Slick redet wieder, über jeden Zug, auch über deine. #sprecher:erzaehler #szenenbild:brueckeWohnwagenSpiel
Der Regen wird leiser. Draußen wird es dunkel, und keiner steht auf. #sprecher:erzaehler #uhr:abend #licht:abend #szenenbild:brueckeWohnwagenAbend
Juno gewinnt eine Partie gegen ihn. Sie sagt es dreimal und schreibt es zweimal auf. #sprecher:erzaehler
Slicks Telefon summt auf dem Kühlschrank. Er liest, und das Reden hört auf. #sprecher:erzaehler #musik:aus #klang:handy #pause:2 #szenenbild:aus
Das ist Pops. Am Pavillon steht ein Lastwagen. Die bauen schon um. #sprecher:slick #stimmung:bitter
Morgen, haben sie gesagt. Morgen! #sprecher:slick #stimmung:bitter
* [„Wir gehen zusammen hin.“]
- Ihr geht zu dritt den Weg zum Park hinauf. Diesmal läuft Slick nicht voraus. #sprecher:erzaehler
~ rivertonMontagGesehen = true
~ reise("riverton.pavillon", "start")
-> END

=== slick_abschied ===
~ slickAbschiedGesehen = true
{wohnwagenSonntag:Auf dem Bett steht das Brett noch so da, wie ihr es verlassen habt.|Drinnen ist es eng und warm.} Die Kuriertasche hat Slick immer noch umgehängt. #sprecher:erzaehler #musik:riverton.wohnwagen
Auf einem Brett über dem Bett stehen Pokale. #sprecher:erzaehler
Sie sind aus Limonadendosen, aufgeschnitten, gebogen, mit Draht. „Parkmeister 2019.“ „Bester Verlierer 2017.“ #sprecher:erzaehler
Der Alte hat die gebaut. Jedes Jahr einen. #sprecher:slick #stimmung:nachdenklich
Richtige Pokale kosten Geld, hat er gesagt, und Dosen hab ich genug getrunken. #sprecher:slick #stimmung:nachdenklich
Er sieht hinauf zu den Dosen. #sprecher:erzaehler
Ich hab seit März keinen neuen. #sprecher:slick #stimmung:bitter #pause:2
* [Nichts sagen]
* [Juno ansehen]
- Ich bin ein Großmaul. Weiß ich. #sprecher:slick #stimmung:bitter
Ich dachte, wenn ich laut genug bin, hören die im Rathaus, dass da noch jemand ist. #sprecher:slick #stimmung:bitter
Er reibt sich das Gesicht. #sprecher:erzaehler
Haben sie nicht. #sprecher:slick #stimmung:bitter
Er hält dir einen weißen Springer aus Stein hin. Die Mähne ist an einer Stelle abgestoßen. #sprecher:erzaehler #gehe:slickWohnwagen>held
Aus dem letzten Satz. Nimm ihn mit. #sprecher:slick #stimmung:nachdenklich
Stell ihn irgendwo hin, wo gespielt wird. #sprecher:slick #stimmung:nachdenklich
* [Den Springer nehmen]
- ~ gibFund("pavillonspringer")
// Gutachten K2.3: kein Spruch-Tutorial an der stillsten Stelle. Die Grübelfalle gibt nach dem Roman
// erst Rosie in Silicon Bay (Mr. Odums Karte, Kapitel 31).
Er ist kalt und schwer. #sprecher:erzaehler #pause:2
{wohnwagenSonntag:Sechs Tische mit Bildschirm. Ab morgen redet da keiner mehr.|Vor dem Pavillon steht schon ein Absperrbock. Drinnen stapeln sie Kisten.} #sprecher:slick #stimmung:bitter
* [Hinausgehen]
// Stundenbrücke H7 (Zeitbrücken, 9.12.2026): Zwischen dem Abschied im Wohnwagen (nachmittags) und
// dem Fluss am Abend liegen Stunden. Slick bittet {held}, beim Einpacken der Dosenpokale zu helfen.
- Warte. Hilf mir, die Dosen einzupacken. Die kommen mit, wohin ich auch geh. #sprecher:slick #stimmung:nachdenklich
// Probelauf Akt 2 (23.12.2026): Der Karton steht im Raum (rechts und links davon Slick und der Held);
// die Dosen verschwinden vom Brett, sobald das Gespräch endet (Möbel wechseln nicht mittendrin).
~ dosenEingepackt = true
Ihr wickelt jeden Pokal in Zeitungspapier. Slick erzählt zu jedem die Partie, für die er ihn bekommen hat, mit allen Zügen. Juno schreibt mit, bis ihr der Stift ausgeht. #sprecher:erzaehler #gehe:held>3,6;slickWohnwagen>6,6
Als die letzte Dose im Karton liegt, ist es spät. Slick klebt den Karton zu und schreibt „Zerbrechlich“ darauf, zweimal. #sprecher:erzaehler
-> slick_fluss

// Kapitel 22, Schluss: draußen am Fluss. Ambrose will zum ersten Mal wirklich eine Antwort.
=== slick_fluss ===
// Gutachten K2.4 und K2.5: drei Schläge mit Stille; Ambrose antwortet in keinem Zweig.
Vor dem Fenster läuft der Fluss schwarz vorbei. Oben im Park leuchtet es, jetzt an zwölf Stellen. #sprecher:erzaehler #musik:aus #geraeusch:fluss #uhr:abend
Slick ist im Recht. #sprecher:ambrose #stimmung:nachdenklich #pause:2
Er ist im Recht, und es ist ein Unrecht, und ich würde dem Stadtrat gern etwas sagen, das man vor Kindern nicht sagt. #sprecher:ambrose #stimmung:bitter
Und die Tische spielen trotzdem besser als er. #sprecher:ambrose #stimmung:nachdenklich
* [„Ja.“]
* [Schweigen]
- Besser als ich. #sprecher:ambrose #stimmung:fern #musik:ambrose.zweifel #pause:2
Du hast ihn noch nie so gehört. #sprecher:erzaehler
Was heißt das, {held}? Wenn das Schöne und das Richtige dasselbe sind, und eine Maschine kann beides? #sprecher:ambrose #stimmung:nachdenklich
Und ein Mann mit Dosenpokalen kann keines von beiden ganz. Was heißt das? #sprecher:ambrose #stimmung:nachdenklich
* [„Ich weiß es nicht. Aber ich weiß, mit wem ich lieber spiele.“]
    Er antwortet nicht. #sprecher:erzaehler #pause:2
    Es ist nicht die Antwort, die er gesucht hat. #sprecher:erzaehler
* [„Ich weiß es nicht.“]
    Er nickt nicht. Er sieht wieder hinauf zum Park, wo es leuchtet. #sprecher:erzaehler
* [Den Springer in der Hand drehen]
    Du siehst auf die Stelle, wo die Mähne fehlt. Er wartet. #sprecher:erzaehler
    Dann sieht er wieder zum Park. #sprecher:erzaehler
- -> turnier_nachricht

// Lektorat Akt 2 (17.11.2026): der Anlass für Ironwood. Juno liest die Nachricht des Coachs; den
// Zettel zeigt {held} zu Hause Mama (maple-falls-wohnzimmer.nicht_ironwood, Quest ironwood.turnier).
=== turnier_nachricht ===
// Spieltest 0.3.181 (S5): Juno stand als Begleiterin hinter Slick und war verdeckt; sie tritt neben {held}.
Juno tritt neben dich und sieht auf ihr Telefon. Das Licht vom Bildschirm macht ihr Gesicht blau. #sprecher:erzaehler #pause #gehe:juno>held
Coach Delgado hat geschrieben. Freundschaftsturnier in Ironwood, beim Stahlwerker-Club. #sprecher:juno #stimmung:ueberrascht
Vier Bretter. Drei Ausrufezeichen. #sprecher:juno #stimmung:ueberrascht
Der Zettel liegt bei dir zu Hause. Deine Mama muss unterschreiben. #sprecher:juno #stimmung:laechelt
Vier Bretter. Dann brauchen sie dich. #sprecher:ambrose #stimmung:nachdenklich
-> heimfahrt

=== heimfahrt ===
* [Mit dem Abendzug nach Hause fahren]
    Der Zug ruckelt durch die Dunkelheit. Juno schläft nach zwei Stationen ein, den Kopf am Fenster. #sprecher:erzaehler #szenenbild:nachtzug #uhr:abend
    In Cedar Creek ist die Strecke zu Ende. Der letzte Bus bringt euch nach Hause. #sprecher:erzaehler
    ~ reise("mapleFalls.wohnzimmer", "haustuer")
    -> END
* [Noch in Riverton bleiben]
    -> END

