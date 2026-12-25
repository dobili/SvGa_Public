// Ort: Drechslerei von Mr. Dunmore in Cedar Creek (Akt 1, Karte cedarCreek.drechslerei).
//
// Runde 11 (Roman zu Akt 1, Dokument 20, Ortsblatt Cedar Creek): kleine Geschichte von Mr. Dunmore,
// der für den Club einen Figurensatz dreht und am Springer scheitert. Sie hat mit dem Ort zu tun,
// nicht mit {held}; der Spieler muss sie nicht sehen, um weiterzukommen (Dokument 19, Abschnitt 6).
// Stufen wie auf dem Weg: A bis zur Nadel von Cedar Creek, B danach bis zur Nadel von Riverton,
// C in Akt 2 (nadelRiverton > 0), D nach Akt 2 (nadelIronwood > 0). In Stufe D dreht er einen
// zweiten Satz „für jemanden weiter flussab“ (Slick, Dokument 19, 5.4).
//
// Mr. Dunmore spricht mit der Kennung „dunmore“ (Name in texte/de.json, noch ohne Porträt und
// ohne Figur in orte.json). Auslöser für die Karte (fehlt noch): dunmore (Figur an der
// Drechselbank) → cedar-creek-drechslerei.dunmore. Für jede Stufe braucht die Karte ein Ding
// (Satz ohne Springer, drei missratene Springer auf der Fensterbank, zweiter Satz).

// Erstszene erlebt: Beim nächsten Ansprechen genügt ein kurzer Satz (wiederholszene.cjs, 22.12.2026).
VAR dunmoreCGesehen = false
VAR dunmoreAGesehen = false
VAR nadelCedarCreek = 0
VAR nadelRiverton = 0
VAR nadelIronwood = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Bücherbasar (Q27-5): den Besitz setzt die Hülle (hat + Gegenstand), den Merker diese Datei.
VAR hatGluecksbringer = false
VAR gluecksbauerErkannt = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== dunmore ===
{not amplatz: -> dunmore_unterwegs}
// Beim ersten Besuch stellt ihn erst dunmore_a vor (Prüfrunde 24.12.2026, N30).
{hatGluecksbringer and not gluecksbauerErkannt and (dunmoreAGesehen or nadelCedarCreek > 0): -> dunmore_gluecksbauer}
{
- nadelIronwood > 0: -> dunmore_d
- nadelRiverton > 0: -> dunmore_c
- nadelCedarCreek > 0: -> dunmore_b
- else: -> dunmore_a
}

// Der Glücksbauer vom Bücherbasar (Q27-5): Mr. Dunmore hat ihn gedreht. Einmal, dann weiter wie
// sonst.
=== dunmore_gluecksbauer ===
~ gluecksbauerErkannt = true
Mr. Dunmore sieht den kleinen Holzbauern an deinem Lederband und hält die Drechselbank an. #sprecher:erzaehler
Der ist von mir. Aus dem Rest vom Club-Satz. #sprecher:dunmore #stimmung:laechelt
Bauern gehen leicht. Die haben keinen Kopf, nur einen Willen nach vorn. #sprecher:dunmore #stimmung:laechelt
-> dunmore

=== dunmore_a ===
{dunmoreAGesehen:
    Der Springer fehlt immer noch. #sprecher:erzaehler
    Die Mähne. Frag nicht. #sprecher:dunmore #stimmung:nachdenklich
    -> END
}
~ dunmoreAGesehen = true
Späne auf dem Boden, Harz in der Luft. Ein Mann mit Schürze dreht ein Stück Ahorn auf der Drechselbank. #sprecher:erzaehler
Auf dem Regal steht ein Figurensatz aus hellem und dunklem Holz. Ein Springer fehlt. #sprecher:erzaehler
Für den Club. Alles fertig bis auf das Pferd. #sprecher:dunmore #stimmung:nachdenklich
Die Mähne will nicht. #sprecher:dunmore #stimmung:nachdenklich
* [„Darf ich zusehen?“]
    Zusehen ist frei. Reden kostet einen Span. #sprecher:dunmore #stimmung:laechelt
* [„Warum ist der Springer so schwer?“]
    Alles andere ist rund. Das Pferd hat einen Kopf – Köpfe sind schwer. #sprecher:dunmore #stimmung:laechelt
- {ambroseDa(): Ein Handwerker, der an einem Springer verzweifelt. Willkommen im Schach, Sir. #sprecher:ambrose #stimmung:lacht}
-> END

=== dunmore_b ===
Auf der Fensterbank liegen drei Springer. Einer hat zu kurze Ohren, einer schielt, einer sieht aus wie ein Hund. #sprecher:erzaehler
Er legt einen vierten Holzklotz auf die Bank. #sprecher:erzaehler
Das Pferd will nicht. Noch nicht. #sprecher:dunmore #stimmung:nachdenklich
-> END

=== dunmore_c ===
{dunmoreCGesehen:
    Jetzt kommt ein ganzer Satz. Zweiunddreißig Stück, und vier davon sind Pferde. #sprecher:dunmore #stimmung:laechelt
    Er seufzt und legt einen Klotz auf die Bank. #sprecher:erzaehler
    -> END
}
~ dunmoreCGesehen = true
Der Springer ist fertig. Er ist ein wenig schief und sieht sehr stolz aus. #sprecher:erzaehler
Steht drüben im Club, auf dem langen Tisch. Mrs. Okafor sagt, er schaut immer zur falschen Seite. #sprecher:dunmore #stimmung:laechelt
Ich sage: Er schaut dahin, wo er hinwill. #sprecher:dunmore #stimmung:laechelt
{ambroseDa():
    Ein Springer mit eigenem Kopf. Das sind die besten. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== dunmore_d ===
Auf der Werkbank steht ein zweiter Satz, halb fertig. Die Springer sind diesmal zuerst gemacht. #sprecher:erzaehler
Für jemanden weiter flussab. Einer, dem sie den Pavillon genommen haben. #sprecher:dunmore #stimmung:nachdenklich
// Plausibilität Akt 2 (11.12.2026): Woher Dunmore vom Pavillon weiß: Slick hat ihm geschrieben, weil
// der alte Odum seine Figuren hier drehen ließ (riverton-bahnhofshalle.pops_odum).
Der alte Odum aus Riverton hat seine Figuren immer bei mir drehen lassen. Jetzt hat mir sein Junge geschrieben. #sprecher:dunmore #stimmung:nachdenklich
Er spielt jetzt unter einer Brücke. #sprecher:dunmore #stimmung:nachdenklich
Dach hat er, schreibt er. Wände nicht. #sprecher:dunmore #stimmung:nachdenklich
Figuren braucht er trotzdem. #sprecher:dunmore #stimmung:nachdenklich
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt dunmore zu manchen Stunden
// woanders hin (Stammbank an der Wiese, nicht in der Werkstatt);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== dunmore_unterwegs ===
{ablauf == "nacht": Mr. Dunmore sitzt noch auf der Stammbank an der Wiese. Aus der Tasche seiner Schürze ragt ein Springer ohne Mähne.|Mr. Dunmore sitzt draußen auf einer Bank und schnitzt mit dem Taschenmesser an einem Rest Ahorn. Holzlocken fallen ihm auf die Schuhe.} #sprecher:erzaehler
Die Drechselbank braucht auch mal Ruhe. Ich nicht, aber sie. #sprecher:dunmore #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
