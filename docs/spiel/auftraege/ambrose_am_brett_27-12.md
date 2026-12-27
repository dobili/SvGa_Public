# Ambrose kommentiert die laufende Partie: Tonleitfaden und Satzkatalog

Entwurf vom 27.12.2026 (Auftrag des Hauptchats nach dem Wunsch des Autors). **Noch nicht eingebaut**, weder in
Ink noch in den Spieldaten. 312 Sätze zu 13 Auslösern und 42 Erinnerungssätze, je deutsch und englisch.
Längen (höchstens 60 Zeichen), Dopplungen und verbotene Wörter sind mit einem Skript geprüft.

## 1. Was es schon gibt

Das Tischgespräch (`docs/spiel/29_Tischgespraech.md`, `regeln/tischgespraech.ts`) lässt Ambrose schon in der
unteren Blase sprechen, bei Rückstand (`hinten`) und Zeitnot (`zeitnot`). Der Katalog gehört dorthin
(`tisch.ambrose.<auslöser>.akt<n>.<m>`), nicht in ein zweites System. Zwei Folgen:

- **Die alten Zeilen enthalten Tipps** („Was hängt drüben?“, „Erst prüfen, was hängt, dann ziehen.“). Das
  widerspricht der neuen Regel. Vorschlag: `hinten` und `zeitnot` durch `patzer` und `zeitnot` von hier ersetzen.
  Die Zeilen für Rätsel und den Knopf „Ambrose fragen“ bleiben, dort bittet der Spieler um Hilfe.
- **Rochade, Schach und Umwandlung kommentiert auch der Gegner.** Je Ereignis soll nur einer sprechen.

## 2. Ton

Trocken, warm, mitfiebernd. Ambrose schaut zu wie jemand, der selbst gern spielen würde. Es gelten die fünf
Sprachregeln der Story-Bibel (5.3), dazu am Brett:

1. Eine Zeile, höchstens 60 Zeichen, meist ein oder zwei Sätze.
2. Er spricht über den Spieler, sich selbst, die Figuren als Leute oder das Kaffeehaus. Nie über Felder.
3. Ein Bild je Satz, aus seiner Zeit: Dampfer, Kaffeehaus, Hut, Kerze, Kutsche, Brief.
4. Witze gehen auf seine Kosten. Über Fehler des Spielers lacht er nicht.
5. Über seinen Tod nur leicht („Mir auch, und ich bin tot“), nie traurig.
6. Das Wort „später“ kommt nicht vor, es ist sein wunder Punkt (Story-Bibel, Abschnitt 1).
7. Spieler und Gegner ohne Geschlecht: „du“, „Lehrling“, „drüben“. Kein „er“ oder „sie“ für den Gegner.
8. Keine Tageszeit und kein Ort, die Partie kann überall und jederzeit laufen.

| Akt | Haltung              | So klingt es                                                    |
| --- | -------------------- | --------------------------------------------------------------- |
| 1   | zurückhaltend, steif | „man“, sparsames Lob: „Ich will nicht übertreiben.“             |
| 2   | lockerer             | erzählt von sich, freut sich offen: „Ich habe eben gelächelt.“  |
| 3   | vertraut, frecher    | neckt und wird geneckt: „Lass mir auch etwas zu meckern übrig.“ |
| 4   | stolz, nah           | spricht den Menschen an: „Ich bin einfach stolz.“               |

**Wann er schweigt:** im Tiefpunkt von Akt 3 (`ambroseNichtDa`), im Finale und nach dem Abschied. Vorschlag für die
Zeit danach: echte Stille. Niemand übernimmt seinen Platz, auch Juno nicht, die untere Blase bleibt leer. Nur in der
ersten Partie nach dem Abschied steht dort einmal eine Erzählzeile: „Neben dem Brett ist es still.“ / “It is quiet
beside the board.” Diese eine Zeile bitte dem Autor zeigen, sie berührt den Schluss der Geschichte.

## 3. Regeln gegen versteckte Tipps

Nicht nur der Wortlaut kann etwas verraten, sondern schon der **Zeitpunkt**: Spricht Ambrose nur bei starken
Zügen des Gegners, weiß der Spieler, dass etwas droht. Deshalb:

1. **Nur Geschehenes.** Der Satz bezieht sich auf etwas, das schon auf dem Brett steht oder vorbei ist.
2. **Starker Zug des Gegners erst nach der Antwort des Spielers.** Auch der Wortlaut sagt „hatte“, nicht „hat“.
3. **Eigener Fehler erst, wenn der Gegner ihn ausgenutzt hat** und der Spieler danach gezogen hat. Bleibt der
   Fehler unbestraft, schweigt Ambrose, sonst wäre das Schweigen des Gegners ein Hinweis.
4. **Materialgewinn erst nach dem Schlagen.** Nie „Drüben hängt etwas“.
5. **Sieg in Sicht nur bei sichtbar großem Vorsprung** (Vorschlag: ab einem Turm, seit mindestens zwei eigenen
   Zügen). Nie aus der Bewertung allein und nie, weil ein Matt da ist: Das wäre der stärkste Tipp überhaupt.
6. **Serie und Rettung nur rückblickend** und mit einigen Zügen Abstand, damit kein einzelner Zug bestätigt wird.
7. **Keine Aufforderung zum Schach:** kein „schau“, „zähl“, „prüf“, „denk an“, keine Figur, die etwas tun soll.
8. **Kein „du hättest“**, keine Zahl, kein Feld, keine Variante.
9. **Zufall und Pause wie im Tischgespräch** (35 Prozent, vier Halbzüge). So sagt auch Schweigen nichts.
   Vorschlag: höchstens drei Zeilen von Ambrose je Partie, dieselbe Zeile frühestens nach zehn Partien wieder.
10. **In Turnierpartien ohne Hilfen** nur die rein sichtbaren Auslöser: Rochade, Umwandlung, Damentausch, Eröffnung,
    Endspiel, Schach, Zeitnot.

| Auslöser                                                                | Verrät er etwas?                      | Braucht die Engine? |
| ----------------------------------------------------------------------- | ------------------------------------- | ------------------- |
| rochade, umwandlung, damentausch, eroeffnung, endspiel, schach, zeitnot | nein, alles sichtbar                  | nein                |
| materialgewinn                                                          | nein, wenn nach dem Schlagen          | ja, für den Fehler  |
| patzer                                                                  | nein, wenn nach der Strafe            | ja                  |
| siegInSicht                                                             | nein, wenn am Material gemessen       | nein                |
| starkerZug                                                              | ja, wenn vor der Antwort des Spielers | ja                  |
| serie, rettung                                                          | wenig, wenn mit Abstand               | ja                  |

## 4. Satzkatalog

### `rochade`: Rochade des Spielers

Stimmung: `laechelt`

| Akt | Deutsch                                              | Englisch                                             |
| --- | ---------------------------------------------------- | ---------------------------------------------------- |
| 1   | Der König hat ein Dach über dem Kopf. Nun gut.       | The king has a roof over his head. Very well.        |
| 1   | Rochiert. Zu meiner Zeit galt das als zaghaft.       | Castled. In my day, that was thought timid.          |
| 1   | Ein ordentlicher Haushalt. Der König wohnt wieder.   | A tidy household. The king has an address again.     |
| 1   | Die Tür ist zu. Ich nehme es zur Kenntnis.           | The door is shut. I take note.                       |
| 1   | Vorsicht also. Man gewöhnt sich an vieles.           | Caution, then. One gets used to many things.         |
| 1   | Auch der Turm kommt so einmal vor die Tür.           | And the rook gets out of the house for once.         |
| 2   | Der König zieht um, und keiner muss Kisten tragen.   | The king moves house, and no one has to carry boxes. |
| 2   | So schnell bekam ich in keinem Hotel ein Zimmer.     | No hotel ever gave me a room that fast.              |
| 2   | Zwei Figuren, ein Zug. Das nenne ich höflich.        | Two pieces, one move. I call that polite.            |
| 2   | Er sitzt. Ich höre ihn förmlich seufzen.             | He's settled. I can almost hear him sigh.            |
| 2   | Ein König am Kamin. Das gönne ich ihm.               | A king by the fireside. He may have that.            |
| 2   | Ich habe das früher vergessen. Regelmäßig.           | I used to forget that. Regularly.                    |
| 3   | Ab in die Stube mit ihm. Er friert so leicht.        | Off to the parlor with him. He catches cold easily.  |
| 3   | Sag nichts. Ich weiß, ich habe es nie gemacht.       | Don't say it. I know, I never did.                   |
| 3   | Seine Majestät ist zu Hause und empfängt nicht.      | His Majesty is at home and not receiving.            |
| 3   | Du räumst auf. Hat das deine Mutter gesehen?         | You're tidying up. Has your mother seen this?        |
| 3   | So brav? Ich mache mir Sorgen.                       | So well behaved? I'm worried.                        |
| 3   | Da sitzt er nun und tut, als wäre er wichtig.        | There he sits, pretending to be important.           |
| 4   | Ganz ruhig gemacht. Früher warst du aufgeregt.       | Done so calmly. You used to be nervous.              |
| 4   | Rochiert wie die Großen. Nein: wie du.               | Castled like the greats. No: like you.               |
| 4   | Der König kann schlafen. Er hat ja dich.             | The king can sleep. He has you, after all.           |
| 4   | Hale hätte genickt. Das tat er selten.               | Hale would have nodded. He seldom did.               |
| 4   | Ein sicheres Haus. Davon verstehst du jetzt etwas.   | A safe house. You know about those now.              |
| 4   | Ich habe viele Könige umziehen sehen. Keinen lieber. | I've watched many kings move. None so gladly.        |

### `umwandlung`: Umwandlung des Spielers in eine Dame

Stimmung: `ueberrascht`

| Akt | Deutsch                                             | Englisch                                                |
| --- | --------------------------------------------------- | ------------------------------------------------------- |
| 1   | Ein Bauer wird Dame. Das rührt selbst mich.         | A pawn becomes a queen. Even I am moved.                |
| 1   | Sieh an. Der Kleine hat den weiten Weg gemacht.     | Well now. The little one has come a long way.           |
| 1   | Eine Krone für einen Fußgänger. Fürwahr.            | A crown for one who came on foot. Upon my word.         |
| 1   | Den ganzen Weg zu Fuß. Das verdient Respekt.        | All that way on foot. That deserves respect.            |
| 1   | Eine neue Dame. Ich erhebe mich. In Gedanken.       | A new queen. I rise. In my thoughts.                    |
| 1   | So etwas sieht man auch nach hundert Jahren gern.   | One enjoys that, even after a hundred years.            |
| 2   | Gestern Bauer, heute Dame. Was für ein Aufstieg.    | Yesterday a pawn, today a queen. Quite a rise.          |
| 2   | Ich hatte kurz Angst um ihn. Verrate es keinem.     | I was briefly afraid for him. Tell no one.              |
| 2   | Wie einer, der vom Dampfer steigt: mit neuem Hut.   | Like someone stepping off a steamer in a new hat.       |
| 2   | Das ist mir lieber als jedes Feuerwerk.             | I like that better than any fireworks.                  |
| 2   | Donnerwetter. Eben hatte er noch staubige Schuhe.   | Good heavens. A moment ago his shoes were dusty.        |
| 2   | Verneige dich ruhig. Ich tue es auch.               | Go on, bow. I'm bowing too.                             |
| 3   | Und ich habe solche Burschen früher verschenkt.     | And I used to give fellows like that away.              |
| 3   | Noch eine Dame. Wer tanzt jetzt mit wem?            | Another queen. Now who dances with whom?                |
| 3   | Er hat kein einziges Mal gejammert. Anders als ich. | He never once complained. Unlike me.                    |
| 3   | Der Kleine! Ich wusste es. Nun, ich hoffte es.      | The little fellow! I knew it. Well, I hoped.            |
| 3   | Kaum ist sie da, tut sie schon vornehm.             | She's only just arrived, and already so grand.          |
| 3   | Halt mich fest. Ach so, das geht ja nicht.          | Hold me steady. Oh, right, you can't.                   |
| 4   | Vom Rand bis zur Krone. Das kenne ich von dir.      | From the edge to the crown. That reminds me of you.     |
| 4   | So fangen sie alle an: klein und stur. Wie du.      | They all start like that: small and stubborn. Like you. |
| 4   | Für diesen Anblick bin ich gern noch geblieben.     | For this sight I was glad to stay.                      |
| 4   | Er hat es geschafft. Und ich durfte zusehen.        | He made it. And I was allowed to watch.                 |
| 4   | Ich werde sentimental. Sieh einfach weg.            | I'm growing sentimental. Just look away.                |
| 4   | Eine Dame, ehrlich verdient. Wie alles bei dir.     | A queen, honestly earned. Like all you have.            |

### `damentausch`: Beide Damen sind getauscht

Stimmung: `nachdenklich`

| Akt | Deutsch                                               | Englisch                                            |
| --- | ----------------------------------------------------- | --------------------------------------------------- |
| 1   | Die Damen sind fort. Es wird stiller am Tisch.        | The queens are gone. The table grows quieter.       |
| 1   | Schade um den Glanz. Man spielt auch ohne.            | A pity about the splendor. One plays on without.    |
| 1   | Beide Damen verlassen den Saal. Wie traurig.          | Both queens leave the ballroom. How sad.            |
| 1   | Das war der laute Teil. Nun der leise.                | That was the loud part. Now the quiet one.          |
| 1   | Ich tauschte sie nie gern. Ich war eitel.             | I never liked trading them. I was vain.             |
| 1   | Ohne Damen. Nun, auch Suppe geht ohne Salz.           | No queens. Well, soup can do without salt too.      |
| 2   | Weg sind sie. Und keine hat sich verabschiedet.       | Off they go. And neither said goodbye.              |
| 2   | Jetzt hört man endlich die kleinen Figuren.           | Now one can finally hear the small pieces.          |
| 2   | Zwei Damen weniger, und gleich ist Platz im Salon.    | Two queens fewer, and there's room in the salon.    |
| 2   | Früher hätte ich jetzt geseufzt. Na gut, ich seufze.  | I'd have sighed at this once. Fine, I'm sighing.    |
| 2   | Getauscht. Mein alter Rivale hätte gestrahlt.         | Traded. My old rival would have beamed.             |
| 2   | Das Orchester macht Pause. Es bleibt die Geige.       | The orchestra rests. Only the violin remains.       |
| 3   | Da gehen sie hin, und wir müssen selbst denken.       | There they go, and now we have to think ourselves.  |
| 3   | Du gibst die Dame her wie einen alten Hut.            | You part with your queen like an old hat.           |
| 3   | Kein Theater mehr. Dabei mag ich Theater.             | No more theater. And I do like theater.             |
| 3   | Endlich Ruhe. Die beiden haben nur gestritten.        | Peace at last. Those two did nothing but quarrel.   |
| 3   | Ich trage Trauer. Drei Züge lang, dann reicht es.     | I'm in mourning. For three moves, no longer.        |
| 3   | Wegen so etwas war ich früher tagelang beleidigt.     | I used to sulk for days over things like that.      |
| 4   | Früher fand ich das langweilig. Du hast mich bekehrt. | I used to find this dull. You've converted me.      |
| 4   | Die Damen gehen, du bleibst ruhig. Das zählt.         | The queens leave, you stay calm. That counts.       |
| 4   | Es wird still. Ich höre dich gern denken.             | It's getting quiet. I like to hear you think.       |
| 4   | Jetzt wird es ehrlich. Da warst du immer gut.         | Now it gets honest. You were always good at that.   |
| 4   | Zwei Damen gehen. Mit Anstand, wie sich das gehört.   | Two queens leave. With grace, as is proper.         |
| 4   | Ohne Glanz und trotzdem schön. Das lernte ich hier.   | No splendor, and still lovely. I learned that here. |

### `eroeffnung`: Eröffnung erkannt, Platzhalter {eroeffnung}

Stimmung: `laechelt`

| Akt | Deutsch                                       | Englisch                                        |
| --- | --------------------------------------------- | ----------------------------------------------- |
| 1   | {eroeffnung}. So nennt man das also heute.    | {eroeffnung}. So that is what they call it now. |
| 1   | {eroeffnung}. Immerhin hat es einen Namen.    | {eroeffnung}. At least it has a name.           |
| 1   | {eroeffnung}. Klingt wie ein Gasthaus.        | {eroeffnung}. Sounds like an inn.               |
| 1   | {eroeffnung}. Ich merke es mir. Vielleicht.   | {eroeffnung}. I shall remember it. Perhaps.     |
| 1   | {eroeffnung}. Großer Name, wenige Züge.       | {eroeffnung}. A grand name for few moves.       |
| 1   | {eroeffnung}. Man stellt sich vor. Angenehm.  | {eroeffnung}. Introductions. A pleasure.        |
| 2   | {eroeffnung}. Das klingt nach einer Reise.    | {eroeffnung}. That sounds like a journey.       |
| 2   | {eroeffnung}. Ich tue, als wüsste ich das.    | {eroeffnung}. I'll pretend I knew that.         |
| 2   | {eroeffnung}. Wer denkt sich das aus?         | {eroeffnung}. Who comes up with these?          |
| 2   | {eroeffnung}. Juno fände einen Reim darauf.   | {eroeffnung}. Juno would find a rhyme for it.   |
| 2   | {eroeffnung}. So verlässt man einen Hafen.    | {eroeffnung}. That's how one leaves a harbor.   |
| 2   | {eroeffnung}. Steht dir. Wie ein neuer Hut.   | {eroeffnung}. Suits you. Like a new hat.        |
| 3   | {eroeffnung}. Wir werden noch Gelehrte.       | {eroeffnung}. We'll be scholars yet.            |
| 3   | {eroeffnung}. Gib nicht so an. Oder doch.     | {eroeffnung}. Don't show off. Or do.            |
| 3   | {eroeffnung}. Ich nicke weise. Siehst du es?  | {eroeffnung}. I'm nodding wisely. See it?       |
| 3   | {eroeffnung}. So hätte mein Boot geheißen.    | {eroeffnung}. I'd have named my boat that.      |
| 3   | {eroeffnung}. Frag mich nicht, von wem.       | {eroeffnung}. Don't ask me whose idea.          |
| 3   | {eroeffnung}. Ich dachte, das war spontan.    | {eroeffnung}. I thought you made that up.       |
| 4   | {eroeffnung}. Bei dir klingt es wie ein Lied. | {eroeffnung}. You make it sound like a song.    |
| 4   | {eroeffnung}. Darf ich mitsummen?             | {eroeffnung}. May I hum along?                  |
| 4   | {eroeffnung}. Weißt du noch, der Dachboden?   | {eroeffnung}. Remember the attic?               |
| 4   | {eroeffnung}. Von dir gespielt mag ich es.    | {eroeffnung}. I like it when you play it.       |
| 4   | {eroeffnung}. So fängt etwas Gutes an.        | {eroeffnung}. That's how good things begin.     |
| 4   | {eroeffnung}. Dein Anfang. Nicht mehr meiner. | {eroeffnung}. Your beginning. No longer mine.   |

### `endspiel`: Übergang ins Endspiel

Stimmung: `nachdenklich`

| Akt | Deutsch                                           | Englisch                                           |
| --- | ------------------------------------------------- | -------------------------------------------------- |
| 1   | Das Brett wird leer. Nun sieht man jeden Schritt. | The board empties. Now every step shows.           |
| 1   | Die Gäste sind gegangen. Man räumt den Saal.      | The guests have left. The hall is being cleared.   |
| 1   | Ein Endspiel. Ich war dafür stets zu ungeduldig.  | An endgame. I was always too impatient for those.  |
| 1   | Wenig Figuren, viel Stille. Man gewöhnt sich.     | Few pieces, much silence. One gets used to it.     |
| 1   | Jetzt beginnt der Teil ohne Zuschauer.            | Now comes the part without spectators.             |
| 1   | So weit kam ich selten. Meist war vorher Schluss. | I seldom got this far. It was usually over sooner. |
| 2   | Nur noch wenige. Ich kenne sie fast beim Namen.   | Only a few left. I nearly know them by name.       |
| 2   | Das Kaffeehaus schließt, und ihr spielt weiter.   | The coffeehouse is closing, and you play on.       |
| 2   | Es riecht nach Kerzenrauch. Das mag ich.          | It smells of candle smoke. I like that.            |
| 2   | Früher ging ich hier nach Hause. Ich bleibe.      | I used to go home at this point. I'm staying.      |
| 2   | Weniger Holz auf dem Brett, mehr Herzklopfen.     | Less wood on the board, more pounding hearts.      |
| 2   | Jetzt wird geflüstert statt gesungen.             | Now it's whispering instead of singing.            |
| 3   | Endspiel. Weck mich, wenn jemand etwas opfert.    | An endgame. Wake me if anyone sacrifices.          |
| 3   | Ich bin wach. Geister blinzeln nur langsam.       | I'm awake. Ghosts just blink slowly.               |
| 3   | So leer war nicht einmal mein Dachboden.          | Not even my attic was this empty.                  |
| 3   | Jetzt braucht es Sitzfleisch. Da muss ich passen. | This takes a firm seat. I'm afraid I have none.    |
| 3   | Nicht gähnen. Ich bin tot und gähne auch nicht.   | No yawning. I'm dead, and I'm not yawning either.  |
| 3   | Die letzten Gäste sind immer die besten.          | The last guests are always the best.               |
| 4   | Hier war ich früher schon fort. Diesmal nicht.    | This is where I used to leave. Not this time.      |
| 4   | Das Schwerste und das Schönste. Du zeigst es mir. | The hardest and the loveliest. You're showing me.  |
| 4   | Nur noch wenige Figuren. Und wir zwei.            | Only a few pieces left. And the two of us.         |
| 4   | Ich habe das Ende immer gefürchtet. Jetzt nicht.  | I always feared the ending. Not now.               |
| 4   | Du hast Geduld gelernt. Ich ein wenig auch.       | You've learned patience. So have I, a little.      |
| 4   | Ein leises Stück. Ich höre dir gern zu.           | A quiet piece. I like listening to you.            |

### `schach`: Der Spieler bietet Schach

Stimmung: `froh`

| Akt | Deutsch                                             | Englisch                                          |
| --- | --------------------------------------------------- | ------------------------------------------------- |
| 1   | Schach. Man klopft also an.                         | Check. So one knocks.                             |
| 1   | Ein Gruß an den König. Höflich, aber bestimmt.      | Regards to the king. Polite but firm.             |
| 1   | Das hat drüben jemand gehört.                       | Someone over there heard that.                    |
| 1   | Der König verschüttet seinen Tee.                   | The king spills his tea.                          |
| 1   | Schach! Verzeihung. Das rutschte mir heraus.        | Check! Pardon me. That slipped out.               |
| 1   | So etwas hebt die Stimmung. Meine zumindest.        | That lifts the mood. Mine, at least.              |
| 2   | Da wackelt eine Krone. Nur ein wenig.               | A crown is wobbling. Just a little.               |
| 2   | Wie ein Telegramm: kurz und dringend.               | Like a telegram: short and urgent.                |
| 2   | Ich mag es, wenn du laut wirst.                     | I like it when you get loud.                      |
| 2   | Drüben geht das Licht an.                           | Over there, a light goes on.                      |
| 2   | Im Kaffeehaus hätten sich alle umgedreht.           | In the coffeehouse, every head would have turned. |
| 2   | Ein Schach, und ich fühle mich wieder jung.         | One check, and I feel young again.                |
| 3   | Unverschämt. Das hast du von mir.                   | Outrageous. You got that from me.                 |
| 3   | Der arme Mann wollte nur in Ruhe regieren.          | The poor man only wanted to rule in peace.        |
| 3   | Ich schaue weg. Nein, ich schaue nicht weg.         | I'm looking away. No, I'm not.                    |
| 3   | Schach. Ich sage es nur, weil es schön klingt.      | Check. I only say it because it sounds nice.      |
| 3   | Wer stört denn da den Mittagsschlaf?                | Now who's disturbing the royal nap?               |
| 3   | Das war nicht nett. Herrlich.                       | That wasn't nice. Splendid.                       |
| 4   | Schach. Und deine Hand war ganz ruhig.              | Check. And your hand was perfectly steady.        |
| 4   | Ich hätte es gern selbst gesagt. Aber es ist deins. | I'd have loved to say it myself. But it's yours.  |
| 4   | Das hört man bis nach New Orleans.                  | They can hear that all the way to New Orleans.    |
| 4   | So klingt jemand, der keine Angst hat.              | That's how someone sounds who isn't afraid.       |
| 4   | Ich klatsche. Du hörst es nur nicht.                | I'm clapping. You just can't hear it.             |
| 4   | Ich freue mich jedes Mal wie beim ersten Mal.       | It delights me every time, just like the first.   |

### `starkerZug`: Der Gegner hat stark gezogen (erst nach der Antwort des Spielers)

Stimmung: `ueberrascht`

| Akt | Deutsch                                               | Englisch                                             |
| --- | ----------------------------------------------------- | ---------------------------------------------------- |
| 1   | Der Zug drüben hatte Haltung. Das muss man zugeben.   | That move had poise. One must admit it.              |
| 1   | Drüben sitzt kein Dummkopf. Gut so.                   | That's no fool over there. Good.                     |
| 1   | Fein gezogen, da drüben. Ich sage es ungern.          | Finely played over there. I say so reluctantly.      |
| 1   | Ehre, wem Ehre gebührt. Das war schön.                | Honor where honor is due. That was lovely.           |
| 1   | Nun. Man versteht dort drüben sein Handwerk.          | Well. They know their craft over there.              |
| 1   | Den hätte ich gern selbst gespielt. Ärgerlich.        | I'd have liked to play that one. Vexing.             |
| 2   | Das war hübsch von drüben. Nicht weitersagen.         | That was pretty of them. Don't pass it on.           |
| 2   | Ich würde klatschen, wäre es nicht die falsche Seite. | I'd clap if it weren't the wrong side.               |
| 2   | Endlich jemand, der dich ernst nimmt.                 | At last, someone who takes you seriously.            |
| 2   | Donnerwetter. Da hat drüben jemand gut geschlafen.    | Good heavens. Someone over there slept well.         |
| 2   | Im Kaffeehaus gäbe es dafür ein Stück Kuchen.         | The coffeehouse would give a slice of cake for that. |
| 2   | Respekt nach drüben. Und nun wieder zu uns.           | My compliments over there. Now back to us.           |
| 3   | So gut zu spielen ist frech. Das ist unsere Sache.    | Playing that well is cheeky. That's our job.         |
| 3   | Ich bin kurz neidisch. Gleich vorbei.                 | I'm briefly jealous. It'll pass.                     |
| 3   | Den Zug merke ich mir für die nächsten hundert Jahre. | I'll keep that move for the next hundred years.      |
| 3   | Sag drüben nicht, dass ich beeindruckt bin.           | Don't tell them I'm impressed.                       |
| 3   | Na so was. Die können das ja auch.                    | Well, well. They can do it too.                      |
| 3   | Schön und lästig zugleich. Wie eine Mücke in Gold.    | Lovely and annoying at once. Like a golden gnat.     |
| 4   | Ein würdiger Zug. Du hast würdige Gegner verdient.    | A worthy move. You've earned worthy opponents.       |
| 4   | Vor so einem Zug nimmt man den Hut ab.                | One takes one's hat off to a move like that.         |
| 4   | So entsteht etwas Schönes: von beiden Seiten.         | That's how beauty happens: from both sides.          |
| 4   | Schön gespielt da drüben. Du bist nicht erschrocken.  | Beautifully played. And you didn't flinch.           |
| 4   | Es braucht zwei für eine große Partie.                | It takes two to make a great game.                   |
| 4   | Das freut mich fast. Es ist eine echte Partie.        | That almost pleases me. This is a real game.         |

### `patzer`: Eigener schwerer Fehler, der Gegner hat ihn schon ausgenutzt

Stimmung: `laechelt`

| Akt | Deutsch                                             | Englisch                                               |
| --- | --------------------------------------------------- | ------------------------------------------------------ |
| 1   | Das tat weh. Mir auch, und ich bin tot.             | That hurt. Me too, and I'm dead.                       |
| 1   | Es ist geschehen. Das Brett steht noch.             | It is done. The board is still standing.               |
| 1   | Ich habe Schlimmeres verloren. Vor Publikum.        | I've lost worse. In front of an audience.              |
| 1   | Kopf hoch, Lehrling. Das gehört zum Handwerk.       | Chin up, apprentice. It's part of the craft.           |
| 1   | Auch Meister haben solche Tage. Ich hatte Wochen.   | Masters have such days too. I had weeks.               |
| 1   | Fort ist fort. Wir spielen mit dem, was da ist.     | Gone is gone. We play with what is left.               |
| 2   | Autsch. Rück ein Stück, ich leide mit.              | Ouch. Move over, I'm suffering with you.               |
| 2   | Wem das nie passiert, der hat nie gespielt.         | If it never happened to you, you never played.         |
| 2   | Daran stirbt man nicht. Ich kenne mich da aus.      | One doesn't die of that. I should know.                |
| 2   | Einmal schlucken. So, und nun weiter.               | One gulp. There, and on we go.                         |
| 2   | Ich mag dich auch mit weniger Figuren.              | I like you with fewer pieces, too.                     |
| 2   | Als mir das geschah, lachte das ganze Kaffeehaus.   | When it happened to me, the whole coffeehouse laughed. |
| 3   | Herrje. Willkommen in meinem Verein.                | Oh dear. Welcome to my club.                           |
| 3   | Gut, das haben wir hinter uns.                      | Good, that's behind us now.                            |
| 3   | Ich sage nichts. Ich summe nur ein wenig.           | I'm not saying a thing. I'm just humming.              |
| 3   | Weißt du, wie viele Könige ich verloren habe? Eben. | Know how many kings I've lost? Exactly.                |
| 3   | Ein Kratzer. Geister zählen Kratzer nicht.          | A scratch. Ghosts don't count scratches.               |
| 3   | Eines Tages ist das eine lustige Geschichte.        | One day this will be a funny story.                    |
| 4   | Das nimmt dir nichts von dem, was du kannst.        | It takes nothing away from what you can do.            |
| 4   | Menschen verrechnen sich. Darum sehe ich gern zu.   | People miscalculate. That's why I love to watch.       |
| 4   | Du bist noch da. Mehr brauche ich nicht zu wissen.  | You're still here. That's all I need to know.          |
| 4   | Ich habe dich schon aus Tieferem steigen sehen.     | I've seen you climb out of deeper holes.               |
| 4   | Atme. Ich bin neben dir.                            | Breathe. I'm beside you.                               |
| 4   | Auch das gehört in eine ehrliche Partie.            | That, too, belongs in an honest game.                  |

### `materialgewinn`: Der Spieler hat nach einem Fehler des Gegners geschlagen

Stimmung: `froh`

| Akt | Deutsch                                               | Englisch                                            |
| --- | ----------------------------------------------------- | --------------------------------------------------- |
| 1   | Du hast es gesehen. Das war nicht selbstverständlich. | You saw it. That was not a given.                   |
| 1   | Drüben fehlt nun etwas. Bedauerlich. Für drüben.      | Something's missing there. Regrettable. For them.   |
| 1   | Ein Geschenk nimmt man an. Mit Manieren.              | One accepts a gift. With manners.                   |
| 1   | Nun, das war aufmerksam von dir.                      | Well, that was attentive of you.                    |
| 1   | Ich will nicht übertreiben. Es war ordentlich.        | I don't want to exaggerate. It was decent.          |
| 1   | Man ließ etwas liegen, und du hast es gefunden.       | They left something lying there, and you found it.  |
| 2   | Erwischt. Das hat mir gefallen.                       | Caught. I enjoyed that.                             |
| 2   | Augen wie ein Lotse auf dem Mississippi.              | Eyes like a pilot on the Mississippi.               |
| 2   | Da hat drüben jemand geträumt. Du nicht.              | Someone over there was dreaming. Not you.           |
| 2   | Höflich zugegriffen. So gehört sich das.              | Politely taken. That's how it's done.               |
| 2   | Ich glaube, ich habe eben gelächelt.                  | I believe I just smiled.                            |
| 2   | Deine Beute wächst. Meine Laune ebenfalls.            | Your haul is growing. So is my good mood.           |
| 3   | Das war fast schon Taschendiebstahl. Herrlich.        | That was practically pickpocketing. Splendid.       |
| 3   | Drüben sucht man noch. Du hast es längst.             | They're still looking for it. You already have it.  |
| 3   | Schnapp. Mehr sage ich dazu nicht.                    | Snap. That's all I'll say.                          |
| 3   | War das so lässig gemeint, wie es aussah?             | Did you mean that to look so casual?                |
| 3   | Ich tue überrascht. Aus Höflichkeit.                  | I'm acting surprised. Out of politeness.            |
| 3   | Frei Haus geliefert, und du hast unterschrieben.      | Delivered to the door, and you signed for it.       |
| 4   | Früher musste ich dir so etwas zeigen. Früher.        | I used to have to show you that. Used to.           |
| 4   | Das hast du allein gesehen. Ganz allein.              | You saw that on your own. All on your own.          |
| 4   | Ich war still. Du hast mich nicht gebraucht.          | I kept quiet. You didn't need me.                   |
| 4   | Sauber genommen. Und kein bisschen Schadenfreude.     | Cleanly taken. And not a bit of gloating.           |
| 4   | Wer das war? Mein Lehrling. Ich sage es den Wänden.   | Who was that? My apprentice. I'm telling the walls. |
| 4   | So ruhig nimmt nur, wer es kommen sah.                | Only someone who saw it coming takes so calmly.     |

### `serie`: Serie guter Züge

Stimmung: `laechelt`

| Akt | Deutsch                                            | Englisch                                        |
| --- | -------------------------------------------------- | ----------------------------------------------- |
| 1   | Einige ordentliche Züge hintereinander. Nanu.      | Several decent moves in a row. Fancy that.      |
| 1   | Ich finde seit einer Weile nichts zu bemängeln.    | I've found nothing to fault for a while.        |
| 1   | Du spielst, als hättest du mir zugehört.           | You play as if you'd been listening to me.      |
| 1   | Das ist kein Zufall mehr. Vermute ich.             | This is no longer luck. I suspect.              |
| 1   | Nicht übel. Bilde dir nichts darauf ein.           | Not bad. Don't let it go to your head.          |
| 1   | Es wird beinahe angenehm, dir zuzusehen.           | It is becoming almost pleasant to watch you.    |
| 2   | Das läuft ja wie ein Uhrwerk. Ein gutes.           | It runs like clockwork. Good clockwork.         |
| 2   | Wer bist du, und wo ist mein Lehrling?             | Who are you, and where is my apprentice?        |
| 2   | Ich habe ganz vergessen zu nörgeln.                | I quite forgot to grumble.                      |
| 2   | Zug um Zug, wie Perlen auf einer Schnur.           | Move by move, like pearls on a string.          |
| 2   | Weck mich nicht. Das ist ein schöner Traum.        | Don't wake me. This is a lovely dream.          |
| 2   | Der Dampfer hat Fahrt aufgenommen.                 | The steamer is picking up speed.                |
| 3   | Da gibt jemand an. Ich liebe es.                   | Someone is showing off. I love it.              |
| 3   | Lass mir auch etwas zu meckern übrig.              | Leave me something to grumble about.            |
| 3   | Muss ich mir Sorgen um meinen Ruf machen?          | Should I worry about my reputation?             |
| 3   | Ich bekomme Gänsehaut. Oder was Geister so haben.  | I'm getting goosebumps. Or whatever ghosts get. |
| 3   | Du spielst alle an die Wand. Ich gehe hindurch.    | You play us all to the wall. I walk through it. |
| 3   | Wem hast du das abgeschaut? Ach, mir.              | Whom did you copy that from? Oh, me.            |
| 4   | Ich könnte dir stundenlang zusehen.                | I could watch you for hours.                    |
| 4   | Das ist Musik. Ich summe nur die zweite Stimme.    | That's music. I'm just humming the harmony.     |
| 4   | Darauf habe ich hundertsechzig Jahre gewartet.     | I've waited a hundred and sixty years for this. |
| 4   | So habe ich mir Schach immer gewünscht.            | This is how I always wished chess would be.     |
| 4   | Ich sage nichts. Ich bin einfach stolz.            | I'm not saying anything. I'm simply proud.      |
| 4   | Deine Handschrift. Ich würde sie überall erkennen. | Your handwriting. I'd know it anywhere.         |

### `rettung`: Aus schlechter Stellung wieder im Gleichgewicht

Stimmung: `froh`

| Akt | Deutsch                                                 | Englisch                                          |
| --- | ------------------------------------------------------- | ------------------------------------------------- |
| 1   | Du bist noch da. Das überrascht uns beide.              | You're still here. That surprises us both.        |
| 1   | Ich hatte schon den Hut in der Hand.                    | I already had my hat in my hand.                  |
| 1   | Zäh. Das ist kein schönes Wort, aber ein gutes.         | Stubborn. Not a pretty word, but a good one.      |
| 1   | Das Schiff schwimmt wieder. Erstaunlich.                | The ship is afloat again. Astonishing.            |
| 1   | Nun, aufgeben kannst du offenbar nicht.                 | Well, giving up is clearly not in you.            |
| 1   | Das hatte ich, offen gesagt, nicht erwartet.            | I had not, frankly, expected that.                |
| 2   | Ich atme auf. Aus alter Gewohnheit.                     | I breathe a sigh of relief. Out of old habit.     |
| 2   | Nass bis zum Mast, aber wieder obenauf.                 | Soaked to the mast, but afloat again.             |
| 2   | Wie bist du da herausgekommen? Nein, sag nichts.        | How did you get out of that? No, don't tell me.   |
| 2   | Ein Husarenstück. Mit Schlamm an den Stiefeln.          | A daring escape. With mud on its boots.           |
| 2   | Drüben hatte man schon den Mantel an.                   | They already had their coats on over there.       |
| 2   | Das mag ich lieber als jeden glatten Sieg.              | I prefer this to any smooth victory.              |
| 3   | Totgesagte leben länger. Ich bin der Beweis.            | Never count anyone out. I'm living proof. Almost. |
| 3   | Mach das nie wieder. Oder doch. Es war herrlich.        | Never do that again. Or do. It was glorious.      |
| 3   | Ich habe keinen Augenblick gezweifelt. Zwei vielleicht. | I never doubted for a moment. Maybe for two.      |
| 3   | Wie eine Katze aus dem Regenfass.                       | Like a cat out of a rain barrel.                  |
| 3   | Dafür schuldest du mir eine ruhige Partie.              | You owe me a quiet game for that.                 |
| 3   | Gerettet. Und ich habe an den Nägeln gekaut.            | Saved. And I've been biting my nails.             |
| 4   | Du gibst nicht auf. Das habe ich von dir gelernt.       | You don't give up. I learned that from you.       |
| 4   | Aus so etwas werden Geschichten gemacht.                | This is what stories are made of.                 |
| 4   | Ich wäre gegangen. Du bist geblieben.                   | I would have left. You stayed.                    |
| 4   | Da ist sie wieder, deine schönste Eigenschaft.          | There it is again, your finest quality.           |
| 4   | So sieht Mut aus, wenn keiner klatscht.                 | That's what courage looks like when no one claps. |
| 4   | Kein Makel, eine Narbe. Die sind ehrlicher.             | Not a flaw, a scar. Scars are more honest.        |

### `siegInSicht`: Sieg in Sicht (nur bei sichtbar großem Vorsprung)

Stimmung: `froh`

| Akt | Deutsch                                              | Englisch                                         |
| --- | ---------------------------------------------------- | ------------------------------------------------ |
| 1   | Drüben wird man stiller. Das kenne ich.              | They're growing quiet over there. I know that.   |
| 1   | Es sieht freundlich aus. Ich sage es mit Vorsicht.   | It looks friendly. I say so with caution.        |
| 1   | Ich rücke schon einmal die Manschetten zurecht.      | I'm straightening my cuffs already.              |
| 1   | Man könnte beinahe von einem Vorteil sprechen.       | One might almost speak of an advantage.          |
| 1   | Ein Lichtschein am Ende der Straße.                  | A glimmer at the end of the road.                |
| 1   | Ich hoffe selten. Gerade hoffe ich.                  | I seldom hope. Just now I do.                    |
| 2   | Ich höre in der Ferne schon die Kapelle.             | I can hear the band in the distance.             |
| 2   | Der Hafen ist in Sicht. Noch sind wir auf dem Fluss. | The harbor's in sight. We're still on the river. |
| 2   | Ich werde unruhig. Das ist ein gutes Zeichen.        | I'm getting restless. That's a good sign.        |
| 2   | Nicht jubeln. Ich übe es nur schon einmal.           | No cheering yet. I'm only practicing.            |
| 2   | Das riecht nach einem guten Ausgang.                 | That smells of a happy ending.                   |
| 2   | Halt den Hut fest. Der Wind steht gut.               | Hold on to your hat. The wind is fair.           |
| 3   | Ich sage das Wort nicht. Es bringt Unglück.          | I won't say the word. It's bad luck.             |
| 3   | Schau nicht so zufrieden. Das sieht man drüben.      | Don't look so pleased. They can see it.          |
| 3   | Ich habe schon eine Rede. Zu früh? Zu früh.          | I have a speech ready. Too soon? Too soon.       |
| 3   | Bleib ernst. Mir gelingt es gerade nicht.            | Keep a straight face. I can't manage it.         |
| 3   | Aus uns beiden wird noch etwas.                      | We two might amount to something yet.            |
| 3   | Ich fange schon an zu leuchten. Siehst du es?        | I'm starting to glow. Can you see it?            |
| 4   | Genieß es. Solche Augenblicke sind gezählt.          | Enjoy it. Moments like this are rare.            |
| 4   | Bring es heim. In deinem Takt.                       | Bring it home. To your own rhythm.               |
| 4   | Was jetzt kommt, gehört dir.                         | What comes now belongs to you.                   |
| 4   | Gleich darf ich stolz sein. Ich bin es schon.        | Soon I may be proud. I already am.               |
| 4   | Ich halte den Atem an. Das kann ich lange.           | I'm holding my breath. I can do that for ages.   |
| 4   | Ich sehe nicht aufs Brett. Ich sehe dich an.         | I'm not watching the board. I'm watching you.    |

### `zeitnot`: Zeitnot des Spielers

Stimmung: `nachdenklich`

| Akt | Deutsch                                           | Englisch                                            |
| --- | ------------------------------------------------- | --------------------------------------------------- |
| 1   | Die Uhr wird ungeduldig. Ich verstehe sie.        | The clock is getting impatient. I sympathize.       |
| 1   | Zu meiner Zeit hatte man noch Zeit.               | In my time, people still had time.                  |
| 1   | Dieses Ticken. Wie unhöflich.                     | That ticking. How impolite.                         |
| 1   | Die Zeit läuft, und du sitzt ruhig. Gut so.       | Time is running, and you sit still. Good.           |
| 1   | Ein hässliches Geräusch, so eine Uhr.             | An ugly noise, that clock.                          |
| 1   | Ich schweige lieber. Das fällt mir schwer.        | I had better keep quiet. It isn't easy for me.      |
| 2   | Die Uhr drängelt wie ein Kutscher im Regen.       | The clock nags like a coachman in the rain.         |
| 2   | Ich halte mir die Ohren zu. Es tickt trotzdem.    | I'm covering my ears. It still ticks.               |
| 2   | Wer hat die Uhr überhaupt ans Brett gelassen?     | Who let a clock near the board, anyway?             |
| 2   | Ruhig Blut. Die Uhr kann kein Schach.             | Keep calm. The clock can't play chess.              |
| 2   | Knapp ist auch eine Zeit.                         | Barely enough is still enough.                      |
| 2   | Es wird eilig. Ich sage lieber wenig.             | It's getting hurried. I'd better say little.        |
| 3   | Tick. Tack. Sie kennt wirklich nur zwei Wörter.   | Tick. Tock. It truly knows only two words.          |
| 3   | Ich habe so viel Zeit. Könnte ich sie dir leihen! | I have so much time. If only I could lend you some! |
| 3   | Ich bin schon still.                              | I'm quiet already.                                  |
| 3   | Hör jetzt bloß nicht auf mich.                    | Whatever you do, don't listen to me now.            |
| 3   | Lauf, kleine Uhr. Uns machst du nicht bang.       | Run, little clock. You don't scare us.              |
| 3   | Das ist aufregender als jede Postkutsche.         | This beats any stagecoach ride.                     |
| 4   | Du und die Uhr. Ihr kennt euch inzwischen.        | You and the clock. You know each other by now.      |
| 4   | Ich bin da. Mehr sage ich nicht.                  | I'm here. I won't say more.                         |
| 4   | Vertrau deiner Hand. Ich tue es auch.             | Trust your hand. I do.                              |
| 4   | Die Uhr läuft davon. Du nicht.                    | The clock is running away. You're not.              |
| 4   | Kurze Zeit kann sehr lang sein. Ich weiß es.      | A short time can be very long. I know.              |
| 4   | Kein Wort von mir. Nur beide Daumen.              | Not a word from me. Just fingers crossed.           |

Zum Platzhalter `{eroeffnung}`: Der Name steht immer allein als erster Satz, damit Artikel und Fall in beiden Sprachen
stimmen. Mit langen Namen wird die Zeile länger als 60 Zeichen; ab etwa 30 Zeichen Name besser schweigen.

## 5. Erinnerungssätze

Ambrose bemerkt, was sich wiederholt, und lobt, wenn es ausbleibt. Frühestens ab Akt 2 und erst, wenn derselbe Fehler
in drei der letzten zehn Partien vorkam. „Wieder“ kommt nach der Strafe oder am Ende der Partie, „ausgeblieben“ nur am
Ende der Partie: Mitten im Spiel wäre das Lob ein Hinweis, worauf der Spieler achten soll. Je Partie höchstens einer
dieser Sätze, und auf jedes „wieder“ soll bald ein „ausgeblieben“ folgen können.

**Gut zu fassen**, weil ein Bild dafür da ist: Dame zu früh, Figur allein gelassen, König ohne Dach, zu schnell gezogen,
Hintertür (Grundreihe), Gabel, Vorsprung verspielt. **Schlecht zu fassen** ohne zu belehren: schwache Felder,
Bauernstruktur, falscher Tausch, fehlender Plan, ungenaue Eröffnung. Die gehören in die Besprechung nach der Partie.

### `dameFrueh`: Dame früh gezogen und dann gejagt

| Fall         | Deutsch                                                 | Englisch                                     |
| ------------ | ------------------------------------------------------- | -------------------------------------------- |
| wieder       | Schon wieder die Dame. Sie hasst Warten, wie ich.       | The queen again. She hates waiting, like me. |
| wieder       | Deine Dame hat wieder Fernweh.                          | Your queen is longing to travel again.       |
| wieder       | Immer die Dame zuerst. Sie ist auch zu ungeduldig.      | Always the queen first. She is so impatient. |
| ausgeblieben | Die Dame hat gewartet. Ich habe es bemerkt.             | The queen waited this time. I noticed.       |
| ausgeblieben | Keine Dame auf Wanderschaft. Wie hast du das geschafft? | No wandering queen. How did you manage that? |
| ausgeblieben | Sie blieb zu Hause. Früher hielt sie nichts.            | She stayed home. Nothing used to hold her.   |

### `ungedeckt`: Figur stand ungedeckt und ging verloren

| Fall         | Deutsch                                            | Englisch                                        |
| ------------ | -------------------------------------------------- | ----------------------------------------------- |
| wieder       | Da ist er wieder, unser alter Bekannter.           | There he is again, our old acquaintance.        |
| wieder       | Wieder ging jemand allein spazieren.               | Someone went for a walk alone again.            |
| wieder       | Den Schmerz kennen wir. Er wird kleiner.           | We know this pain. It gets smaller.             |
| ausgeblieben | Alle beisammen geblieben. Wie eine Familie.        | All stayed together. Like a family.             |
| ausgeblieben | Früher fehlte um diese Zeit schon jemand.          | Someone used to be missing by now.              |
| ausgeblieben | Keiner ging allein. Das ist neu, und es ist schön. | No one went alone. That's new, and it's lovely. |

### `koenigInDerMitte`: König blieb in der Mitte und geriet in Not

| Fall         | Deutsch                                          | Englisch                                           |
| ------------ | ------------------------------------------------ | -------------------------------------------------- |
| wieder       | Dein König stand wieder lange auf der Straße.    | Your king stood out in the street for ages again.  |
| wieder       | Er mag die Mitte, dein König. Sie mag ihn nicht. | Your king likes the center. It doesn't like him.   |
| wieder       | Wieder ein König ohne Dach. Er sammelt Regen.    | A king without a roof again. He's collecting rain. |
| ausgeblieben | Ein Dach, bevor es regnete. Das gab es selten.   | A roof before the rain came. That was rare once.   |
| ausgeblieben | Der König war zu Hause, als der Sturm kam.       | The king was home when the storm came.             |
| ausgeblieben | Früher musste ich um ihn bangen. Diesmal nicht.  | I used to fear for him. Not this time.             |

### `zuSchnell`: Ohne Not sehr schnell gezogen, und es kostete etwas

| Fall         | Deutsch                                          | Englisch                                        |
| ------------ | ------------------------------------------------ | ----------------------------------------------- |
| wieder       | Die Hand war wieder vor dem Kopf da.             | The hand got there before the head again.       |
| wieder       | Du spielst, als legte gleich der Dampfer ab.     | You play as if the steamer were about to leave. |
| wieder       | Schneller als dein Schatten. Wieder einmal.      | Faster than your shadow. Once again.            |
| ausgeblieben | Du hast dir Zeit genommen. Das stand dir gut.    | You took your time. It suited you.              |
| ausgeblieben | Die Hand hat auf den Kopf gewartet. Erstaunlich. | The hand waited for the head. Astonishing.      |
| ausgeblieben | So ruhig habe ich dich lange nicht gesehen.      | I haven't seen you this calm in a long time.    |

### `grundreihe`: Matt oder Verlust auf der Grundreihe

| Fall         | Deutsch                                          | Englisch                                           |
| ------------ | ------------------------------------------------ | -------------------------------------------------- |
| wieder       | Die Hintertür. Immer wieder die Hintertür.       | The back door. Always the back door.               |
| wieder       | Wieder kam jemand durch den Keller.              | Someone came in through the cellar again.          |
| wieder       | Hinten zieht es noch bei uns. Das kenne ich.     | There's still a draft in the back. I know it well. |
| ausgeblieben | Die Hintertür war zu. Ich habe nachgesehen.      | The back door was shut. I checked.                 |
| ausgeblieben | Keiner kam durch den Keller. Ich schlafe besser. | No one came through the cellar. I'll sleep better. |
| ausgeblieben | Vorn gespielt und hinten zugesperrt. Fein.       | Played up front, locked up in back. Very fine.     |

### `gabel`: In eine Gabel geraten

| Fall         | Deutsch                                               | Englisch                                        |
| ------------ | ----------------------------------------------------- | ----------------------------------------------- |
| wieder       | Eine Gabel. Wir sollten Besteck verbieten.            | A fork. We ought to ban cutlery.                |
| wieder       | Zwei Briefe auf einmal. Die Post kennt dich.          | Two letters at once. The mail knows you.        |
| wieder       | Schon wieder zwei Sorgen auf einen Schlag.            | Two worries at one stroke, yet again.           |
| ausgeblieben | Keine Gabel weit und breit. Wir essen mit dem Löffel. | Not a fork in sight. We're eating with a spoon. |
| ausgeblieben | Die Post kam diesmal einzeln.                         | The mail came one letter at a time.             |
| ausgeblieben | Keine doppelten Sorgen diesmal. Wie erholsam.         | No double worries this time. How restful.       |

### `vorsprungVerspielt`: Klaren Vorsprung nicht heimgebracht

| Fall         | Deutsch                                         | Englisch                                         |
| ------------ | ----------------------------------------------- | ------------------------------------------------ |
| wieder       | So nah am Hafen, und wieder kam Nebel.          | So close to harbor, and the fog came again.      |
| wieder       | Den letzten Schritt üben wir noch, du und ich.  | We're still practicing the last step, you and I. |
| wieder       | Fast. Das Wort kennen wir beide gut.            | Almost. We both know that word well.             |
| ausgeblieben | Diesmal bis in den Hafen. Ganz ohne Nebel.      | All the way into harbor this time. No fog.       |
| ausgeblieben | Du hast es heimgebracht. Das war einmal anders. | You brought it home. It used to be different.    |
| ausgeblieben | Kein Fast mehr. Es ist einfach geschafft.       | No more almost. It's simply done.                |

## 6. Wo ich im Ton nicht sicher bin

- **Akt 4, `patzer`:** „Atme. Ich bin neben dir.“ Sehr nah. „Atme“ ist im Spiel schon mit der Partie gegen Mira
  verbunden (Desert Springs); schön als Echo, vielleicht zu viel.
- **Akt 1, `patzer`:** „Das tat weh. Mir auch, und ich bin tot.“ Für mich trägt der Witz, für jüngere Kinder kann das Wort
  „tot“ mitten in einer Niederlage hart sein.
- **Akt 4, `rochade`:** „Hale hätte genickt.“ Gegen den Rivalen, der auch Hale heißt, ist das missverständlich. Dort weglassen.
- **Akt 3, `endspiel`:** „Jetzt braucht es Sitzfleisch. Da muss ich passen.“ Das Wortspiel trägt nur im Deutschen richtig.
- **Akt 3, `rettung`:** „Totgesagte leben länger. Ich bin der Beweis.“ Englisch deshalb anders gebaut.
- **Akt 3 insgesamt:** Nach Tiefpunkt und Versöhnung könnte die Frechheit zu früh kommen. Vorschlag: in den ersten zwei
  Partien nach der Versöhnung Sätze aus Akt 2.
- **`dameFrueh`, „Schon wieder die Dame“:** Richtig ist er nur, wenn die Dame danach wirklich gejagt wurde. Eine frühe
  Dame kann gut sein, dann wäre der Satz falsch.
- **Englisch:** von mir geschrieben, von niemandem mit Englisch als Muttersprache gelesen.
