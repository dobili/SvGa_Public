# Prüfungen im Spielverlauf, Bericht P2a (7.12.2026)

Werkzeug: `node pipeline/abenteuer/namenzeit-lauf.cjs` (Prüfer `namenzeit-pruefer.cjs`, Textbausteine `namenzeit-text.cjs`, Ausnahmen `namenzeit-geprueft.cjs`, Dauertest `test_abenteuer_namenzeit.py`).
Läufe: ohne Uhr 9 Läufe (gruendlich, eilig, launisch × Startwert 1–3, 900 s; eilig/1 und eilig/3 kamen nicht ans Ende), mit Uhr 3 Läufe (gruendlich, Startstunde 7, 12, 19; kommen in 900 s nicht ans Ende, Uhr-Läufe sind viel langsamer).
Grenzen: G8 ist nur mit Uhr aussagekräftig (ohne Uhr stellt die Szene alle Figuren; die Zahl ohne Uhr ist großenteils dieser Effekt). G6: Der Text hat nur wenige Zeitangaben (5 Grüße, wenige „um … Uhr“), 0 Funde. G3 prüft Namen von Figuren und Orten, keine Ereignisse. Funde „niedrig“ sind oft Einführungen („Frag nach Coach Delgado“).

## G3 Vorwissen: 79 Funde (die 15 häufigsten)

- **maple-falls-wohnzimmer.eingang** auf mapleFalls.wohnzimmer, 9 Läufe, Gewissheit niedrig: mutter: „Die Schule ist die Straße runter. Frag nach Coach Delgado und dem Schachteam, ja?“ nennt Delgado (figur), das der Held noch nicht kennt
- **maple-falls-clubraum.coach_erstes_treffen** auf mapleFalls.clubraum, 9 Läufe, Gewissheit hoch: coachDelgado: „Sam und Juno haben Aufgaben für dich.“ nennt Sam (figur), das der Held noch nicht kennt
- **herausforderer-2.bot_henry_erst** auf mapleFalls.park, 9 Läufe, Gewissheit hoch: botHenry: „Ich bin Henry. Mein Bruder Luis denkt ewig, ich setz dich sofort matt.“ nennt Luis (figur), das der Held noch nicht kennt
- **weg-maple-cedar.ada** auf wegMapleCedar.landstrasse, 9 Läufe, Gewissheit niedrig: ada: „Otis. Redet mit den Kühen.“ nennt Otis (figur), das der Held noch nicht kennt
- **cedar-creek-bibliothek.okafor_erstes_treffen** auf cedarCreek.bibliothek, 9 Läufe, Gewissheit hoch: okafor: „Juno Martínez. Du hast im Frühjahr gegen Mae deine Dame auf ein Feld gestellt, auf dem ein Springer stand.“ nennt Mae (figur), das der Held noch nicht kennt
- **cedar-creek-aussen.ende_akt1_bus** auf cedarCreek.aussen, 9 Läufe, Gewissheit hoch: juno: „Meine Cousine. Aus Riverton.“ nennt Riverton (ort), das der Held noch nicht kennt
- **herausforderer-2.bot_rolf_erst** auf wegCedarRiverton.zedernwald, 9 Läufe, Gewissheit niedrig: botRolf: „Meine Tochter Lina marschiert vorneweg, ich träume hinterher. Von einem Damenopfer und Matt mit einem Bauern.“ nennt Lina (figur), das der Held noch nicht kennt
- **herausforderer-2.bot_derya_erst** auf riverton.aussen, 9 Läufe, Gewissheit hoch: botDerya: „Ich sehe Gabeln schneller als alle in meiner Klasse. Schneller als mein Cousin Yusuf sowieso.“ nennt Yusuf (figur), das der Held noch nicht kennt
- **herausforderer-4.bot_simon_erst** auf riverton.pavillon, 9 Läufe, Gewissheit hoch: botSimon: „Meine Frau Leyla führt den Spielwarenladen an der Hauptstraße. Sie sieht, welche Kombinationen gehen. Ich sehe, welche schön wären.“ nennt Leyla (figur), das der Held noch nicht kennt
- **riverton-pavillon.slick_erstes_treffen** auf riverton.pavillon, 9 Läufe, Gewissheit hoch: slick: „Slick. Eigentlich Marcus, aber so nennt mich keiner.“ nennt Marcus (figur), das der Held noch nicht kennt
- **riverton-bahnhofshalle.harlan_erstes_treffen** auf riverton.bahnhofshalle, 9 Läufe, Gewissheit hoch: pops: „Mr. Harlan. Uhrmacher.“ nennt Harlan (figur), das der Held noch nicht kennt
- **herausforderer-4.bot_mara_erst** auf riverton.pegelhaus, 9 Läufe, Gewissheit niedrig: botMara: „Mein kleiner Bruder Erik fährt vorn an der Brücke Rad, als gäbe es kein Geländer. Einer von uns muss ja vorsichtig sein.“ nennt Erik (figur), das der Held noch nicht kennt
- **herausforderer-4.bot_holger_erst** auf wegRivertonIronwood.scheune, 9 Läufe, Gewissheit hoch: botHolger: „Mein Zwillingsbruder Lars ist Vorarbeiter im Steinbruch hinter Ironwood. Wir spielen gleich stark. Er ist nur eine Minute älter und erzählt das jedem.“ nennt Lars (figur), das der Held noc
- **herausforderer-5.bot_johanna_erst** auf ironwood.aussen, 9 Läufe, Gewissheit niedrig: botJohanna: „Meine Schwester Jana wohnt im blauen Stadthaus und träumt von schönen Zügen. Ich träume vom Vorwärtsgehen.“ nennt Jana (figur), das der Held noch nicht kennt
- **ironwood-kantine.big_joe_erkennt** auf ironwood.kantine, 9 Läufe, Gewissheit hoch: bigJoe: „Eine Fesselung ist wie ein Kranhaken, Priya. Was dranhängt, kann nicht weg.“ nennt Priya (figur), das der Held noch nicht kennt

## G4 zweite Erstbegegnung: 10 Funde (die 10 häufigsten)

- **herausforderer-1.bot_luis_erst** auf mapleFalls.park, 9 Läufe, Gewissheit niedrig: botLuis (sprach schon in diesem Gespräch): „Ich bin Luis. Ich decke immer alles ab. Doppelt. Manchmal dreifach.“
- **cedar-creek-aussen.rosa_erstes_treffen** auf cedarCreek.aussen, 9 Läufe, Gewissheit hoch: rosa (sprach schon in einem früheren Gespräch): „Der Gegner auch. Ich bin Rosa.“
- **weg-riverton-ironwood.brueckenbauern** auf wegRivertonIronwood.bruecke, 9 Läufe, Gewissheit hoch: dime (sprach schon in einem früheren Gespräch): „Setz dich. Ich bin Dime, wie die Münze, und ich verliere nie.“
- **silicon-bay-aussen.dash_erstes_treffen** auf siliconBay.aussen, 9 Läufe, Gewissheit niedrig: dash (sprach schon in diesem Gespräch): „Ich bin Dash. Ich rede dabei.“
- **weg-delacroix-desert.mira_stein** auf wegDelacroixDesert.canyonpfad, 9 Läufe, Gewissheit niedrig: mira (sprach schon in diesem Gespräch): „Ich bin Mira. Komm morgen in die Garage, am Motel.“
- **desert-springs-garage.tomas_erstes_treffen** auf desertSprings.garage, 9 Läufe, Gewissheit niedrig: tomas (sprach schon in diesem Gespräch): „Ich bin Tomás. Der Bruder, der Club und die Aufsicht.“
- **herausforderer-1.bot_marie_erst** auf cedarCreek.aussen, 8 Läufe, Gewissheit niedrig: botMarie (sprach schon in diesem Gespräch): „Ich bin Marie. Mein Opa Heinz sagt, Schach ist Aufräumen mit Plan.“
- **weg-maple-cedar.nia_erstes_treffen** auf wegMapleCedar.landstrasse, 7 Läufe, Gewissheit niedrig: nia (sprach schon in diesem Gespräch): „Egal. Ich bin Nia.“
- **weg-desert-summit.diner_ankunft** auf wegDesertSummit.diner, 6 Läufe, Gewissheit hoch: earl (sprach schon in einem früheren Gespräch): „Wir kennen uns ja schon. Ich bin Earl, ich fahr seit dreißig Jahren diese Straße.“
- **hochebene.kira** auf hochebene.felsentuerme, 6 Läufe, Gewissheit niedrig: kira (sprach schon in diesem Gespräch): „Ich bin Kira. Der Bus fährt in einer halben Stunde, das reicht für eine Erklärung.“

## G8 Doppelgänger ohne Uhr: 73 Funde (die 15 häufigsten)

- **-** auf mapleFalls.aussen und mapleFalls.clubraum, 9 Läufe, Gewissheit -: juno steht zugleich auf mapleFalls.aussen und mapleFalls.clubraum (Stunde ohne Uhr, Quests mapleFalls.ersterAbend:2)
- **-** auf cedarCreek.aussen und cedarCreek.bibliothek, 9 Läufe, Gewissheit -: ivy steht zugleich auf cedarCreek.aussen und cedarCreek.bibliothek (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,cedarCreek.clubkampf:1,cedarCreek.archiv1858:0)
- **-** auf cedarCreek.aussen und cedarCreek.bibliothek, 9 Läufe, Gewissheit -: jonah steht zugleich auf cedarCreek.aussen und cedarCreek.bibliothek (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,cedarCreek.clubkampf:1,cedarCreek.archiv1858:0)
- **-** auf cedarCreek.aussen und cedarCreek.bibliothek, 9 Läufe, Gewissheit -: mae steht zugleich auf cedarCreek.aussen und cedarCreek.bibliothek (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,cedarCreek.clubkampf:3,cedarCreek.trockner:0,ceda
- **-** auf cedarCreek.aussen und cedarCreek.bibliothek, 9 Läufe, Gewissheit -: dex steht zugleich auf cedarCreek.aussen und cedarCreek.bibliothek (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,cedarCreek.clubkampf:3,cedarCreek.trockner:0,ceda
- **-** auf cedarCreek.aussen und mapleFalls.clubraum, 9 Läufe, Gewissheit -: coachDelgado steht zugleich auf cedarCreek.aussen und mapleFalls.clubraum (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,cedarCreek.clubkampf:3,cedarCreek.trockner
- **-** auf cedarCreek.aussen und mapleFalls.clubraum, 9 Läufe, Gewissheit -: sam steht zugleich auf cedarCreek.aussen und mapleFalls.clubraum (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,cedarCreek.clubkampf:3,cedarCreek.trockner:0,cedarC
- **-** auf cedarCreek.bibliothek und mapleFalls.clubraum, 9 Läufe, Gewissheit -: coachDelgado steht zugleich auf cedarCreek.bibliothek und mapleFalls.clubraum (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,cedarCreek.clubkampf:3,cedarCreek.troc
- **-** auf cedarCreek.bibliothek und mapleFalls.clubraum, 9 Läufe, Gewissheit -: sam steht zugleich auf cedarCreek.bibliothek und mapleFalls.clubraum (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,cedarCreek.clubkampf:3,cedarCreek.trockner:0,ce
- **-** auf ironwood.kantine und mapleFalls.wohnzimmer, 9 Läufe, Gewissheit -: mutter steht zugleich auf ironwood.kantine und mapleFalls.wohnzimmer (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,wegCedarRiverton.testteam:1,capitalArena.kreide
- **-** auf riverton.aussen und siliconBay.akademie, 9 Läufe, Gewissheit -: nova steht zugleich auf riverton.aussen und siliconBay.akademie (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,wegCedarRiverton.testteam:2,capitalArena.kreidesprin
- **-** auf siliconBay.aussen und siliconBay.lobby, 9 Läufe, Gewissheit -: victor steht zugleich auf siliconBay.aussen und siliconBay.lobby (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,wegCedarRiverton.testteam:2,capitalArena.kreidespri
- **-** auf riverton.aussen und siliconBay.akademie und siliconBay.serverraum, 9 Läufe, Gewissheit -: nova steht zugleich auf riverton.aussen und siliconBay.akademie und siliconBay.serverraum (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,wegCedarRiverton.testteam:
- **-** auf desertSprings.aussen und desertSprings.garage, 9 Läufe, Gewissheit -: dot steht zugleich auf desertSprings.aussen und desertSprings.garage (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,wegCedarRiverton.testteam:2,capitalArena.kreide
- **-** auf summitCity.bergstation und summitCity.huette, 9 Läufe, Gewissheit -: victor steht zugleich auf summitCity.bergstation und summitCity.huette (Stunde ohne Uhr, Quests capitalArena.verloreneSeiten:0,wegGhostCapital.finchJagd:0,wegCedarRiverton.testteam:3,capitalArena.krei

## G8 Doppelgänger mit Uhr: 2 Funde (die 2 häufigsten)

- **-** auf mapleFalls.aussen und mapleFalls.clubraum, 3 Läufe, Gewissheit -: juno steht zugleich auf mapleFalls.aussen und mapleFalls.clubraum (Stunde 7, Quests mapleFalls.ersterAbend:2,mapleFalls.lilysSpringer:0)
- **-** auf mapleFalls.diner und mapleFalls.wohnzimmer, 1 Läufe, Gewissheit -: mutter steht zugleich auf mapleFalls.diner und mapleFalls.wohnzimmer (Stunde 7, Quests mapleFalls.viertesBrett:1,mapleFalls.verlorenesBrett:0)

## G3 mit Uhr: 5 Funde (die 5 häufigsten)

- **maple-falls-wohnzimmer.eingang** auf mapleFalls.wohnzimmer, 3 Läufe, Gewissheit niedrig: mutter: „Die Schule ist die Straße runter. Frag nach Coach Delgado und dem Schachteam, ja?“ nennt Delgado (figur), das der Held noch nicht kennt
- **herausforderer-2.bot_herr_wolff_erst** auf mapleFalls.aussen, 3 Läufe, Gewissheit hoch: botHerrWolff: „Ich spiele ohne Kniffe, einfach drauflos. Mein Enkel Tom stürmt los, ich nicht.“ nennt Tom (figur), das der Held noch nicht kennt
- **maple-falls-clubraum.coach_erstes_treffen** auf mapleFalls.clubraum, 3 Läufe, Gewissheit niedrig: coachDelgado: „Erst die Aufgaben von Sam und Juno. Dann eine Partie gegen mich.“ nennt Sam (figur), das der Held noch nicht kennt
- **herausforderer-2.bot_henry_erst** auf mapleFalls.park, 3 Läufe, Gewissheit hoch: botHenry: „Ich bin Henry. Mein Bruder Luis denkt ewig, ich setz dich sofort matt.“ nennt Luis (figur), das der Held noch nicht kennt
- **maple-falls-wohnzimmer.mutter** auf mapleFalls.wohnzimmer, 1 Läufe, Gewissheit niedrig: mutter: „Mrs. Calloway von gegenüber hat Kuchen gebracht. Die Leute hier sind nett.“ nennt Calloway (figur), das der Held noch nicht kennt
