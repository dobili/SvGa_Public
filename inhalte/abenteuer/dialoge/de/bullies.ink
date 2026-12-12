// Bullies: die Blitz-Clique Zane, Rae und Kip (Auftrag des Autors, 10.12.2026;
// docs/spiel/auftraege/bullies_auftraege_10-12.md).
//
// Zweck: Drei arrogante Blitzspieler zwischen 16 und 19: Zane (Akt 2, Bahnhofshalle Riverton,
// 3+0, Fallen), Rae (Akt 3, Hafen Silicon Bay, 3+0, Bauernsturm), Kip (Akt 4, Vorplatz der Capital
// Arena, 1+0, Flagger). Sie sprechen {held} von selbst an (regeln/ansprechen.ts; Platz und Bedingung
// in orte.json von S2), machen das „nette, langweilige“ Schach klein und spielen sich nach jedem Sieg
// auf. Warum eine Datei: Die Nebenquest „Die Blitz-Clique“ beginnt bei dem, der zuerst anspricht;
// dafür braucht es einen gemeinsamen Knoten (`clique`).
// Regel (Entscheidung 1): Spott nur über das Spiel, nie über Person, Familie oder Aussehen; danach
// immer eine Gegenstimme (Ambrose, sonst ein Gedanke), damit Einsteiger nicht entmutigt gehen.
// Nach der Partie öffnet die App denselben Einstieg wieder; `spieltBully…` heißt: Ergebnis offen.
// Die Hülle setzt `ausgangBully…`, `partienBully…`, `endeBully…` (regeln/dialogvariablen.ts).
// Zeitvorgabe und 3+2 sind eigene Begegnungen (bully.zaneVorgabe, bully.zaneLangsam);
// `bully…Fassung` merkt, welche lief. `bully…Besiegt`, `bully…Niederlagen` und `bullyCliqueBesiegt`
// rechnet die App beim Öffnen aus dem Partieprotokoll (regeln/bullies.ts); Ink liest sie nur.

EXTERNAL beginnePartie(begegnung)
EXTERNAL gibKarte(kennung)

VAR held = "Du"
VAR angesprochen = false
// Wann Ambrose da ist (maple-falls-dachboden.ink, port-delacroix-turnhalle.ink, capital-arena-aussen.ink).
VAR ersteLektionBesprochen = false
VAR tiefpunktGesehen = false
VAR versoehnungGesehen = false
VAR abschiedGesehen = false
VAR begleiter = ""
VAR hatKarteKuehlerKopf = false
// Nebenquest: wie viele geschlagen (bullyCliqueBesiegt rechnet die App).
VAR bullyErsterBesiegt = false
VAR bullyZweiterBesiegt = false
VAR bullyCliqueBesiegt = false
// Je Bully: Datenvertrag (Getroffen, Besiegt, Niederlagen), wie oft er angesprochen hat (S2: spricht
// an, solange `bully…Angesprochen < 2 and not bully…Gespielt`), welche Fassung lief, ob der erste
// Sieg schon besprochen ist, und das Ergebnis der Hülle je Begegnung.
VAR bullyZaneGetroffen = false
VAR bullyZaneBesiegt = false
VAR bullyZaneNiederlagen = 0
VAR bullyZaneAngesprochen = 0
VAR spieltBullyZane = false
VAR bullyZaneGespielt = false
VAR bullyZaneFassung = ""
VAR bullyZaneSiegBesprochen = false
VAR ausgangBullyZane = ""
VAR ausgangBullyZaneVorgabe = ""
VAR ausgangBullyZaneLangsam = ""
VAR endeBullyZane = ""
VAR endeBullyZaneVorgabe = ""
VAR endeBullyZaneLangsam = ""
VAR bullyRaeGetroffen = false
VAR bullyRaeBesiegt = false
VAR bullyRaeNiederlagen = 0
VAR bullyRaeAngesprochen = 0
VAR spieltBullyRae = false
VAR bullyRaeGespielt = false
VAR bullyRaeFassung = ""
VAR bullyRaeSiegBesprochen = false
VAR ausgangBullyRae = ""
VAR ausgangBullyRaeVorgabe = ""
VAR ausgangBullyRaeLangsam = ""
VAR endeBullyRae = ""
VAR endeBullyRaeVorgabe = ""
VAR endeBullyRaeLangsam = ""
VAR bullyKipGetroffen = false
VAR bullyKipBesiegt = false
VAR bullyKipNiederlagen = 0
VAR bullyKipAngesprochen = 0
VAR spieltBullyKip = false
VAR bullyKipGespielt = false
VAR bullyKipFassung = ""
VAR bullyKipSiegBesprochen = false
VAR ausgangBullyKip = ""
VAR ausgangBullyKipVorgabe = ""
VAR ausgangBullyKipLangsam = ""
VAR endeBullyKip = ""
VAR endeBullyKipVorgabe = ""
VAR endeBullyKipLangsam = ""

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)

// Juno als Begleiterin bei {held} (regeln/gefolge.ts, mehrere Namen mit Komma)?
=== function junoDabei() ===
~ return begleiter ? "juno"

=== function besiegtZahl() ===
~ temp zahl = 0
{bullyZaneBesiegt:
    ~ zahl++
}
{bullyRaeBesiegt:
    ~ zahl++
}
{bullyKipBesiegt:
    ~ zahl++
}
~ return zahl

// ---------------------------------------------------------------- gemeinsam

// Questbeginn (bullies.clique): wer zuerst anspricht.
=== clique ===
Drei von ihnen, und alle spielen, als liefe ihnen die Zeit davon. #sprecher:erzaehler
->->

// Nach jedem ersten Sieg über einen von ihnen: Schritte der Nebenquest (Variablen für die App).
=== clique_sieg ===
{
- besiegtZahl() >= 3:
    -> clique_dritter
- besiegtZahl() == 2:
    ~ bullyZweiterBesiegt = true
    -> clique_zweiter
- else:
    ~ bullyErsterBesiegt = true
    -> clique_erster
}

=== clique_erster ===
Einer von dreien hat zum ersten Mal nichts gesagt. #sprecher:erzaehler
// Wo die übrigen stehen, sagt seit 11.12.2026 (Plausibilität Akt 2) der Verlierer selbst nach der
// Rückkehr aus clique_sieg (naechsterschritt: der nächste Schritt nennt Person und Ort).
->->

=== clique_zweiter ===
Zwei von dreien. Die Clique wird leiser. #sprecher:erzaehler
// Wo die übrigen stehen, sagt seit 11.12.2026 (Plausibilität Akt 2) der Verlierer selbst nach der
// Rückkehr aus clique_sieg (naechsterschritt: der nächste Schritt nennt Person und Ort).
->->

=== clique_dritter ===
{ambroseFehlt():
    Alle drei geschlagen, mit Zeit zum Nachdenken. So langweilig ist nettes Schach also. #sprecher:erzaehler
- else:
    Drei Schnellzieher, und keiner hat dich aus der Ruhe gebracht. Ein kühler Kopf schlägt eine schnelle Hand. #sprecher:ambrose #stimmung:stolz
}
// Kühler Kopf (Vertrag 10.12.2026): Ink gibt die Karte; hat {held} sie schon, schreibt die App
// 100 Münzen gut. Juno gratuliert (Hauptchat, Regel 9): als Begleiterin direkt, sonst am Telefon.
{bullyCliqueBesiegt and not hatKarteKuehlerKopf:
    ~ gibKarte("kuehlerKopf")
    Die Karte „Kühler Kopf“ gehört jetzt dir. #sprecher:erzaehler
- else:
    Für die Clique gibt es hundert Münzen. „Kühler Kopf“ hast du ja schon. #sprecher:erzaehler
}
{junoDabei():
    Juno hat die ganze Zeit zugesehen und hält es nicht mehr aus. #sprecher:erzaehler
- else:
    Dein Handy summt. Juno. #sprecher:erzaehler #klang:handy
    Zane hat ein Video hochgeladen. Mit dir drin. Du hast gewonnen! Alle drei! #sprecher:juno #stimmung:froh
}
Nettes Schach hat gewonnen. Das kleb ich ein, mit extra viel Glitzer. #sprecher:juno #stimmung:froh
->->

// ---------------------------------------------------------------- Zane (Akt 2, Fallen)

=== zane ===
{
- spieltBullyZane: -> zane_nachher
- not bullyZaneGetroffen: -> zane_ansprechen
- else: -> zane_wieder
}

=== zane_ansprechen ===
~ bullyZaneGetroffen = true
~ bullyZaneAngesprochen = bullyZaneAngesprochen + 1
{angesprochen:Ein Junge im schwarzen Kapuzenpulli stellt sich dir in den Weg, das Handy in der Hand.|Der Junge im schwarzen Kapuzenpulli sieht nicht mal vom Handy auf.} #sprecher:erzaehler
// Plausibilität Akt 2 (11.12.2026): Zane weiß Club und Glitzerheft, weil er hinsieht: Nadel an der
// Jacke, Juno daneben oder vorhin mit {held} am Bahnhof.
Maple Falls, steht auf der Nadel an deiner Jacke. Du bist aus dem Club da. Die mit der Bedenkzeit. #sprecher:zane #stimmung:lacht
Ich bin Zane. Drei Minuten, keine Sekunde mehr. Ihr spielt noch mit Bedenkzeit wie Opa, oder? #sprecher:zane #stimmung:lacht
{junoDabei():Und deine Freundin da mit dem Glitzerheft klebt die Partien ein, oder? Süß. Nett, langweilig, Schach für Wartezimmer.|Und deine Freundin mit dem Glitzerheft, hab ich vorhin mit dir gesehen, klebt die Partien ein, oder? Süß. Nett, langweilig, Schach für Wartezimmer.} #sprecher:zane #stimmung:lacht
-> zane_gegen ->
-> clique ->
Rae und Kip spielen wie ich. Wenn du mich schlägst, hören sie vielleicht mal zu. Wirst du aber nicht. #sprecher:zane #stimmung:lacht
-> zane_angebot

=== zane_wieder ===
{
- bullyZaneBesiegt and ausgangBullyZane == "sieg" or ausgangBullyZaneVorgabe == "sieg" or ausgangBullyZaneLangsam == "sieg": Ah, du schon wieder. Das letzte Mal war Glück, das weißt du, oder? #sprecher:zane #stimmung:bitter
- bullyZaneNiederlagen > 0: Revanche? Klar. Ich brauch eh noch einen Clip. #sprecher:zane #stimmung:lacht
- else: Na? Doch Lust auf ein bisschen Tempo? #sprecher:zane #stimmung:lacht
}
-> zane_angebot

=== zane_angebot ===
+ [„Spielen wir.“]
    ~ bullyZaneFassung = ""
    -> zane_vor_partie
+ [„Gib mir Zeit vor.“]
    Zeitvorgabe? Brauch ich eh nicht. Nimm doppelt, ich bin trotzdem schneller. #sprecher:zane #stimmung:lacht
    ~ bullyZaneFassung = "Vorgabe"
    -> zane_vor_partie
+ {bullyZaneNiederlagen >= 2} [„Drei Minuten und zwei Sekunden je Zug?“]
    {not ambroseFehlt(): Frag ihn nach zwei Sekunden je Zug. Zwei Sekunden reichen für einen Gedanken. #sprecher:ambrose #stimmung:nachdenklich}
    Drei plus zwei? Okay, Oma-Modus. Ändert nichts. #sprecher:zane #stimmung:lacht
    ~ bullyZaneFassung = "Langsam"
    -> zane_vor_partie
+ [„Nicht jetzt.“]
    Klar. Lauf weg. Ich bin noch eine Weile hier. #sprecher:zane #stimmung:lacht
    -> END

=== zane_vor_partie ===
// Ansage (ansagen.json, Merkmal linie): Wayward Queen und Halloween als Weiß, Stafford und Englund
// als Schwarz, alles Fallenlinien. Kein „f-Bauer“: Halloween und Englund zielen nicht auf f7.
Ich hab Fallen, die stehen in keinem Buch. Pass auf, wohin du trittst. #sprecher:zane #stimmung:lacht
~ spieltBullyZane = true
~ bullyZaneGespielt = true
~ ausgangBullyZane = ""
~ ausgangBullyZaneVorgabe = ""
~ ausgangBullyZaneLangsam = ""
~ endeBullyZane = ""
~ endeBullyZaneVorgabe = ""
~ endeBullyZaneLangsam = ""
{
- bullyZaneFassung == "Vorgabe":
    ~ beginnePartie("bully.zaneVorgabe")
- bullyZaneFassung == "Langsam":
    ~ beginnePartie("bully.zaneLangsam")
- else:
    ~ beginnePartie("bully.zane")
}
-> END

=== zane_nachher ===
~ spieltBullyZane = false
{
- ausgangBullyZane == "sieg" or ausgangBullyZaneVorgabe == "sieg" or ausgangBullyZaneLangsam == "sieg": -> zane_nach_sieg_held
- ausgangBullyZane == "niederlage" or ausgangBullyZaneVorgabe == "niederlage" or ausgangBullyZaneLangsam == "niederlage": -> zane_nach_sieg_bully
- ausgangBullyZane == "remis" or ausgangBullyZaneVorgabe == "remis" or ausgangBullyZaneLangsam == "remis": -> zane_remis
- else:
    Abgebrochen? Typisch. Wer keine Zeit hat, soll nicht mit mir spielen. #sprecher:zane #stimmung:lacht
    -> zane_ende
}

=== zane_nach_sieg_bully ===
{endeBullyZane == "zeit" or endeBullyZaneVorgabe == "zeit" or endeBullyZaneLangsam == "zeit":Uhr runter. Hättest halt schneller ziehen müssen.|Wie erwartet. Das kommt in meine Highlights.} #sprecher:zane #stimmung:lacht
Nettes Schach, langweiliges Ergebnis. Nächster! #sprecher:zane #stimmung:lacht
-> zane_gegen ->
-> zane_ende

=== zane_nach_sieg_held ===
{bullyZaneSiegBesprochen:
    Zane steckt das Handy weg und holt es gleich wieder heraus. #sprecher:erzaehler
    Lag am Akku. Der war bei drei Prozent. #sprecher:zane #stimmung:bitter
    -> zane_ende
}
~ bullyZaneSiegBesprochen = true
Zane sieht aufs Brett. Dann aufs Handy. Dann wieder aufs Brett. Er sagt nichts. #sprecher:erzaehler
Lag nur am Handy. Das hat vibriert. #sprecher:zane #stimmung:bitter
{bullyRaeBesiegt and bullyKipBesiegt: Okay. Okay. Vielleicht ist Bedenkzeit doch nicht nur für Opas. #sprecher:zane #stimmung:bitter}
-> clique_sieg ->
{besiegtZahl() < 3:
    {not bullyRaeBesiegt: Rae spielt am Hafen von Silicon Bay. Die bringt dir Tempo bei. #sprecher:zane #stimmung:bitter}
    {not bullyKipBesiegt: Und Kip steht auf dem Vorplatz der Capital Arena. Gegen den reicht keine Bedenkzeit. #sprecher:zane #stimmung:bitter}
}
-> zane_ende

=== zane_remis ===
{endeBullyZane == "zeitRemis" or endeBullyZaneVorgabe == "zeitRemis" or endeBullyZaneLangsam == "zeitRemis":
    Ich hab dich geflaggt! Deine Uhr war auf null! #sprecher:zane #stimmung:bitter
    -> zeitremis_lehre ->
- else:
    Remis? Das ist wie verlieren, nur langweiliger. #sprecher:zane #stimmung:bitter
}
-> zane_ende

// Gegenstimme nach Zanes Spott (Entscheidung 1): Ambrose, sonst ein Gedanke von {held}.
// Nach jeder Rückmeldung (Spieltest der Simulation, 10.12.2026): Fassung und Ergebnisse leeren.
// Sonst wechselt der Stand mit jeder Revanche, und Spiel wie Simulation sehen jedes Mal Neues.
=== zane_ende ===
~ bullyZaneFassung = ""
~ ausgangBullyZane = ""
~ ausgangBullyZaneVorgabe = ""
~ ausgangBullyZaneLangsam = ""
~ endeBullyZane = ""
~ endeBullyZaneVorgabe = ""
~ endeBullyZaneLangsam = ""
-> END

=== zane_gegen ===
{ambroseFehlt():
    In Fallen tappt nur, wer nicht hinsieht. Du siehst hin. #sprecher:erzaehler
- else:
    Wer nur Fallen stellt, hat Angst vor einer richtigen Partie. Lass ihn reden. #sprecher:ambrose #stimmung:nachdenklich
}
->->

// Remis nach Zeit ohne Mattmaterial (Regel: Kapitel 0): Ambrose erklärt es als Lehre.
=== zeitremis_lehre ===
{ambroseFehlt():
    Die Uhr war unten, aber mit dem, was noch auf dem Brett stand, konnte niemand mattsetzen. Dann ist es Remis. #sprecher:erzaehler
- else:
    Die Uhr fiel, ja. Aber mit dem, was er noch hatte, kann man nicht mattsetzen. Dann ist es Remis, so will es die Regel. #sprecher:ambrose #stimmung:laechelt
    Merk es dir: Wer flaggen will, braucht noch Figuren, die mattsetzen könnten. #sprecher:ambrose #stimmung:laechelt
}
->->

// ---------------------------------------------------------------- Rae (Akt 3, Bauernsturm)

=== rae ===
{
- spieltBullyRae: -> rae_nachher
- not bullyRaeGetroffen: -> rae_ansprechen
- else: -> rae_wieder
}

=== rae_ansprechen ===
~ bullyRaeGetroffen = true
~ bullyRaeAngesprochen = bullyRaeAngesprochen + 1
{angesprochen:Ein Mädchen in olivgrüner Bomberjacke lässt eine Kaugummiblase platzen und zeigt auf dich.|Das Mädchen in der olivgrünen Bomberjacke lässt eine Kaugummiblase platzen.} #sprecher:erzaehler
{bullyZaneGetroffen:Du bist das. Zane hat von dir erzählt. Spielt mit Bedenkzeit und rochiert brav.|Du siehst aus wie jemand, der erst mal rochiert. Und dann noch mal überlegt.} #sprecher:rae #stimmung:lacht
Ich bin Rae. Ich mach keine Pläne. Ich schieb Bauern, bis bei dir alles brennt. #sprecher:rae #stimmung:lacht
Euer Club baut Häuschen um den König. Nett. Ich reiß sie ein. #sprecher:rae #stimmung:lacht
-> rae_gegen ->
-> clique ->
-> rae_angebot

=== rae_wieder ===
{
- bullyRaeBesiegt and ausgangBullyRae == "sieg" or ausgangBullyRaeVorgabe == "sieg" or ausgangBullyRaeLangsam == "sieg": Das war gestern. Heute renn ich schneller. #sprecher:rae #stimmung:bitter
- bullyRaeNiederlagen > 0: Noch mal? Gern. Meine Bauern haben Hunger. #sprecher:rae #stimmung:lacht
- else: Na, traust du dich jetzt? #sprecher:rae #stimmung:lacht
}
-> rae_angebot

=== rae_angebot ===
+ [„Spielen wir.“]
    ~ bullyRaeFassung = ""
    -> rae_vor_partie
+ [„Gib mir Zeit vor.“]
    Mehr Zeit? Nimm. Die Bauern laufen trotzdem. #sprecher:rae #stimmung:lacht
    ~ bullyRaeFassung = "Vorgabe"
    -> rae_vor_partie
+ {bullyRaeNiederlagen >= 2} [„Drei Minuten und zwei Sekunden je Zug?“]
    {not ambroseFehlt(): Bitte um zwei Sekunden je Zug. Gegen einen Sturm hilft, wer einmal Luft holt. #sprecher:ambrose #stimmung:nachdenklich}
    Drei plus zwei. Weil du's bist. Langweilig, aber okay. #sprecher:rae #stimmung:lacht
    ~ bullyRaeFassung = "Langsam"
    -> rae_vor_partie
+ [„Nicht jetzt.“]
    Kneifen? Okay. Ich bleib hier, ich hab Zeit. Du nicht. #sprecher:rae #stimmung:lacht
    -> END

=== rae_vor_partie ===
// Ansage (ansagen.json, Merkmal linie): Königsgambit und Bird als Weiß, Holländisch als Schwarz;
// jede Linie schiebt im ersten oder zweiten Zug den f-Bauern (dazu gewichte.bauernzugOhneNot).
Ich renn dir die Bauern ins Gesicht. Gleich am Anfang. #sprecher:rae #stimmung:lacht
~ spieltBullyRae = true
~ bullyRaeGespielt = true
~ ausgangBullyRae = ""
~ ausgangBullyRaeVorgabe = ""
~ ausgangBullyRaeLangsam = ""
~ endeBullyRae = ""
~ endeBullyRaeVorgabe = ""
~ endeBullyRaeLangsam = ""
{
- bullyRaeFassung == "Vorgabe":
    ~ beginnePartie("bully.raeVorgabe")
- bullyRaeFassung == "Langsam":
    ~ beginnePartie("bully.raeLangsam")
- else:
    ~ beginnePartie("bully.rae")
}
-> END

=== rae_nachher ===
~ spieltBullyRae = false
{
- ausgangBullyRae == "sieg" or ausgangBullyRaeVorgabe == "sieg" or ausgangBullyRaeLangsam == "sieg": -> rae_nach_sieg_held
- ausgangBullyRae == "niederlage" or ausgangBullyRaeVorgabe == "niederlage" or ausgangBullyRaeLangsam == "niederlage": -> rae_nach_sieg_bully
- ausgangBullyRae == "remis" or ausgangBullyRaeVorgabe == "remis" or ausgangBullyRaeLangsam == "remis":
    {endeBullyRae == "zeitRemis" or endeBullyRaeVorgabe == "zeitRemis" or endeBullyRaeLangsam == "zeitRemis":
        Zeit ist um! Das ist meiner! #sprecher:rae #stimmung:bitter
        -> zeitremis_lehre ->
    - else:
        Remis. Gähn. Ich hätte gewonnen, wenn du nicht so vorsichtig wärst. #sprecher:rae #stimmung:bitter
    }
    -> rae_ende
- else:
    Aufgehört? Die Bauern wollten gerade los. #sprecher:rae #stimmung:lacht
    -> rae_ende
}

=== rae_nach_sieg_bully ===
{endeBullyRae == "zeit" or endeBullyRaeVorgabe == "zeit" or endeBullyRaeLangsam == "zeit":Uhr leer. Und deine Häuschen auch.|Siehst du? Häuschen bauen bringt nix.} #sprecher:rae #stimmung:lacht
Sie lässt eine Blase platzen, genau auf dem letzten Zug. #sprecher:erzaehler
-> rae_gegen ->
-> rae_ende

=== rae_nach_sieg_held ===
{bullyRaeSiegBesprochen:
    Glück. Die Bauern hatten einen schlechten Tag. #sprecher:rae #stimmung:bitter
    -> rae_ende
}
~ bullyRaeSiegBesprochen = true
Rae vergisst die Kaugummiblase. Sie fällt ihr leise in sich zusammen. #sprecher:erzaehler
Das Brett war schief. Echt jetzt. #sprecher:rae #stimmung:bitter
{bullyZaneBesiegt and bullyKipBesiegt: Okay. Häuschen halten manchmal. Sag's keinem. #sprecher:rae #stimmung:bitter}
-> clique_sieg ->
{besiegtZahl() < 3:
    {not bullyZaneBesiegt: Zane hängt in der Bahnhofshalle von Riverton herum. Der filmt dich wenigstens. #sprecher:rae #stimmung:bitter}
    {not bullyKipBesiegt: Und Kip steht auf dem Vorplatz der Capital Arena. Bei dem ist dein Glück vorbei. #sprecher:rae #stimmung:bitter}
}
-> rae_ende

// Nach jeder Rückmeldung (Spieltest der Simulation, 10.12.2026): Fassung und Ergebnisse leeren.
// Sonst wechselt der Stand mit jeder Revanche, und Spiel wie Simulation sehen jedes Mal Neues.
=== rae_ende ===
~ bullyRaeFassung = ""
~ ausgangBullyRae = ""
~ ausgangBullyRaeVorgabe = ""
~ ausgangBullyRaeLangsam = ""
~ endeBullyRae = ""
~ endeBullyRaeVorgabe = ""
~ endeBullyRaeLangsam = ""
-> END

=== rae_gegen ===
{ambroseFehlt():
    Ein Bauer, der vorläuft, lässt Löcher hinter sich. Du kennst das. #sprecher:erzaehler
- else:
    Jeder Bauer, den sie vorschiebt, lässt ein Feld hinter sich leer. Sammle die Felder. #sprecher:ambrose #stimmung:nachdenklich
}
->->

// ---------------------------------------------------------------- Kip (Akt 4, Flagger)

=== kip ===
{
- spieltBullyKip: -> kip_nachher
- not bullyKipGetroffen: -> kip_ansprechen
- else: -> kip_wieder
}

=== kip_ansprechen ===
~ bullyKipGetroffen = true
~ bullyKipAngesprochen = bullyKipAngesprochen + 1
{angesprochen:Ein großer Junge in weiß-roter Trainingsjacke schiebt die Sonnenbrille in die Stirn und winkt dich mit der Dose heran.|Der Junge in der weiß-roten Trainingsjacke schiebt die Sonnenbrille in die Stirn.} #sprecher:erzaehler
{
- bullyZaneBesiegt or bullyRaeBesiegt: Du bist das also. Die anderen sagen, du hattest Glück. Ich bin Kip. Bei mir gibt's kein Glück. #sprecher:kip #stimmung:stolz
- bullyZaneGetroffen or bullyRaeGetroffen: Du bist das also. Hab von dir gehört. Ich bin Kip. Die anderen sind meine Schüler. #sprecher:kip #stimmung:stolz
- else: Ich bin Kip. Ich spiel Bullet. Eine Minute. Du weißt, was das ist? #sprecher:kip #stimmung:stolz
}
Ihr da drin spielt eine Partie pro Nachmittag. Ich spiel sechzig, bevor ihr die Figuren aufgestellt habt. #sprecher:kip #stimmung:lacht
-> kip_gegen ->
-> clique ->
-> kip_angebot

=== kip_wieder ===
{
- bullyKipBesiegt and ausgangBullyKip == "sieg" or ausgangBullyKipVorgabe == "sieg" or ausgangBullyKipLangsam == "sieg": Einmal ist keinmal. Setz dich. #sprecher:kip #stimmung:bitter
- bullyKipNiederlagen > 0: Revanche? Gern. Ich brauch eh noch Punkte. #sprecher:kip #stimmung:lacht
- else: Noch da? Eine Minute hast du sicher übrig. #sprecher:kip #stimmung:lacht
}
-> kip_angebot

=== kip_angebot ===
+ [„Spielen wir.“]
    ~ bullyKipFassung = ""
    -> kip_vor_partie
+ [„Gib mir Zeit vor.“]
    Zwei Minuten für dich? Brauch ich eh nicht. Ich flagg dich trotzdem. #sprecher:kip #stimmung:lacht
    ~ bullyKipFassung = "Vorgabe"
    -> kip_vor_partie
+ {bullyKipNiederlagen >= 2} [„Drei Minuten und zwei Sekunden je Zug?“]
    {not ambroseFehlt(): Bitte ihn um drei Minuten und zwei Sekunden je Zug. Dann zählt das Brett, nicht die Hand. #sprecher:ambrose #stimmung:nachdenklich}
    Drei plus zwei? Das ist ja fast Fernschach. Na gut. #sprecher:kip #stimmung:lacht
    ~ bullyKipFassung = "Langsam"
    -> kip_vor_partie
+ [„Nicht jetzt.“]
    Klar. Ich bin hier. Die Uhr auch. #sprecher:kip #stimmung:lacht
    -> END

=== kip_vor_partie ===
// Ansage (ansagen.json, Merkmal abtausch): Stil „vereinfacher“, er tauscht, bis nur die Uhr zählt.
Eine Minute. Du brauchst länger zum Nachdenken. Ich tausch alles ab, dann zählt nur die Uhr. #sprecher:kip #stimmung:lacht
~ spieltBullyKip = true
~ bullyKipGespielt = true
~ ausgangBullyKip = ""
~ ausgangBullyKipVorgabe = ""
~ ausgangBullyKipLangsam = ""
~ endeBullyKip = ""
~ endeBullyKipVorgabe = ""
~ endeBullyKipLangsam = ""
{
- bullyKipFassung == "Vorgabe":
    ~ beginnePartie("bully.kipVorgabe")
- bullyKipFassung == "Langsam":
    ~ beginnePartie("bully.kipLangsam")
- else:
    ~ beginnePartie("bully.kip")
}
-> END

=== kip_nachher ===
~ spieltBullyKip = false
{
- ausgangBullyKip == "sieg" or ausgangBullyKipVorgabe == "sieg" or ausgangBullyKipLangsam == "sieg": -> kip_nach_sieg_held
- ausgangBullyKip == "niederlage" or ausgangBullyKipVorgabe == "niederlage" or ausgangBullyKipLangsam == "niederlage": -> kip_nach_sieg_bully
- ausgangBullyKip == "remis" or ausgangBullyKipVorgabe == "remis" or ausgangBullyKipLangsam == "remis":
    {endeBullyKip == "zeitRemis" or endeBullyKipVorgabe == "zeitRemis" or endeBullyKipLangsam == "zeitRemis":
        Null! Deine Uhr steht auf null! Das ist ein Sieg! #sprecher:kip #stimmung:bitter
        -> zeitremis_lehre ->
    - else:
        Remis. Zählt nicht. #sprecher:kip #stimmung:bitter
    }
    -> kip_ende
- else:
    Abgebrochen. Ich schreib's als Sieg auf. #sprecher:kip #stimmung:lacht
    -> kip_ende
}

=== kip_nach_sieg_bully ===
{endeBullyKip == "zeit" or endeBullyKipVorgabe == "zeit" or endeBullyKipLangsam == "zeit":Geflaggt. Das ist auch ein Skill.|Sechzig Sekunden. Mehr brauch ich nicht.} #sprecher:kip #stimmung:lacht
Er trinkt einen Schluck aus der Dose und sieht schon zum Nächsten. #sprecher:erzaehler
-> kip_gegen ->
-> kip_ende

=== kip_nach_sieg_held ===
{bullyKipSiegBesprochen:
    Lag an der Sonne. Die hat geblendet. #sprecher:kip #stimmung:bitter
    -> kip_ende
}
~ bullyKipSiegBesprochen = true
Kip schiebt die Sonnenbrille wieder auf die Nase. Er sagt eine Weile nichts. #sprecher:erzaehler
Lag nur am Handy. Hab eine Nachricht gekriegt. #sprecher:kip #stimmung:bitter
{bullyZaneBesiegt and bullyRaeBesiegt: Alle drei. Okay. Vielleicht spielen wir mal mit mehr Zeit. Nur so. Zum Testen. #sprecher:kip #stimmung:bitter}
-> clique_sieg ->
{besiegtZahl() < 3:
    {not bullyZaneBesiegt: Zane hängt in der Bahnhofshalle von Riverton herum. Frag den mal, wie man verliert. #sprecher:kip #stimmung:bitter}
    {not bullyRaeBesiegt: Rae spielt am Hafen von Silicon Bay. Die wartet schon auf dich. #sprecher:kip #stimmung:bitter}
}
-> kip_ende

// Nach jeder Rückmeldung (Spieltest der Simulation, 10.12.2026): Fassung und Ergebnisse leeren.
// Sonst wechselt der Stand mit jeder Revanche, und Spiel wie Simulation sehen jedes Mal Neues.
=== kip_ende ===
~ bullyKipFassung = ""
~ ausgangBullyKip = ""
~ ausgangBullyKipVorgabe = ""
~ ausgangBullyKipLangsam = ""
~ endeBullyKip = ""
~ endeBullyKipVorgabe = ""
~ endeBullyKipLangsam = ""
-> END

=== kip_gegen ===
{ambroseFehlt():
    Wer die Uhr braucht, um zu gewinnen, hat das Brett schon aufgegeben. #sprecher:erzaehler
- else:
    Eine schnelle Hand ist kein schneller Kopf. Lass dich nicht hetzen. #sprecher:ambrose #stimmung:nachdenklich
}
->->
