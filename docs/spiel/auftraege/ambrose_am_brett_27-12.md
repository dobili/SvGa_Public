# Ambrose kommentiert die Partie: Tonleitfaden und Satzkatalog

Zweite Fassung vom 27.12.2026, nach der Auslöserliste des App-Chats und den Entscheidungen des Hauptchats. Die Sätze stehen maschinenlesbar in `ambrose_am_brett_27-12.json` (Schlüssel wie in
`inhalte/abenteuer/texte/`); der Dauertest `python -m pipeline.abenteuer.ambrosesaetze` prüft Länge, Dopplungen und die
Verbotsliste, erst im Entwurf, nach dem Einbau in den Spieltexten.

| Teil        | Bedeutung                                                      | Sätze |
| ----------- | -------------------------------------------------------------- | ----- |
| Abschnitt 4 | Stufe A, elf Auslöser ohne Engine, wird eingebaut              | 264   |
| Abschnitt 5 | Erinnerungssätze vor oder nach der Partie, noch nicht im Spiel | 108   |
| Abschnitt 7 | weitere Auslöser; fünf für Stufe B stehen in den Spieltexten   | 216   |

## 1. Einordnung

Der Katalog erweitert das Tischgespräch (`docs/spiel/29_Tischgespraech.md`, `regeln/tischgespraech.ts`), kein zweites
System. `hinten` und `zeitnot` ersetzen die heutigen Zeilen, die Tipps enthalten („Was hängt drüben?“). Die Zeilen für
Rätsel und den Knopf „Ambrose fragen“ bleiben: Dort bittet der Spieler um Hilfe. Rochade und Umwandlung kommentiert
heute auch der Gegner; je Ereignis spricht nur einer.

## 2. Ton

Trocken, warm, mitfiebernd. Ambrose schaut zu wie jemand, der selbst gern spielen würde. Es gelten die fünf
Sprachregeln der Story-Bibel (5.3), dazu am Brett:

1. Eine Zeile, höchstens 60 Zeichen, meist ein oder zwei Sätze.
2. Er spricht über den Spieler, sich selbst, die Figuren als Leute oder das Kaffeehaus. Nie über Felder.
3. Ein Bild je Satz, aus seiner Zeit: Dampfer, Kaffeehaus, Hut, Kerze, Kutsche, Brief.
4. Witze gehen auf seine Kosten. Über Fehler des Spielers lacht er nicht.
5. Über seinen Tod nur leicht, höchstens ein solcher Witz je Auslöser und Akt.
6. Das Wort „später“ kommt nicht vor, es ist sein wunder Punkt (Story-Bibel, Abschnitt 1).
7. Spieler und Gegner ohne Geschlecht: „du“, „Lehrling“, „drüben“.
8. Keine Tageszeit und kein Ort, die Partie kann überall und jederzeit laufen.

| Akt | Haltung              | So klingt es                                                         |
| --- | -------------------- | -------------------------------------------------------------------- |
| 1   | zurückhaltend, steif | „man“, sparsames Lob: „Nun, das ist ein Anfang.“                     |
| 2   | lockerer             | erzählt von sich: „Vorn. Ich hatte vergessen, wie sich das anfühlt.“ |
| 3   | vertraut, frecher    | neckt: „Bescheiden bleiben. Ich fange morgen damit an.“              |
| 4   | stolz, nah           | spricht den Menschen an: „Ich setze trotzdem auf dich. Immer.“       |

**Akt 3 nach der Versöhnung:** am ersten Ort noch Sätze aus Akt 2, die frechen erst ab dem zweiten Ort.
**Er schweigt** zwischen Tiefpunkt und Versöhnung, im Finale und nach dem Abschied; niemand übernimmt seinen Platz. Ob in
der ersten Partie nach dem Abschied einmal „Neben dem Brett ist es still.“ steht, entscheidet der Autor.

## 3. Regeln gegen versteckte Tipps

Prüffrage für jeden Satz: Weiß der Spieler danach etwas über die Stellung, das nicht schon sichtbar geschehen ist?

1. **Nur Geschehenes.** Auch der Zeitpunkt verrät etwas, nicht nur der Wortlaut.
2. **Vorsprung und Rückstand** erst, wenn sie nach der Antwort noch bestehen, sonst tröstet er mitten im Abtausch. Und
   ohne Ursache: Es kann ein Fehler, ein Geschenk oder ein Opfer gewesen sein.
3. **Patzer** erst nach der Strafe. Bleibt sie aus, schweigt er.
4. **Starker Zug des Gegners** nur bei Schlag oder Schach, ohne Feld, Figur und Drohung.
5. **Opfer und Gabel** erst, wenn sie sich ausgezahlt haben.
6. **Sieg in Sicht** nur aus dem Material, nie weil ein Matt da ist.
7. **Keine Aufforderung zum Schach** und kein Urteil über die Stellung.
8. **Zufall auch bei erfüllter Bedingung**, damit Schweigen nichts verrät.
9. **Erinnerungssätze nie während der Partie.**

## 4. Satzkatalog Stufe A (wird eingebaut)

### `rochade`

Rochade des Spielers.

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
| 4   | An alles gedacht. Sogar an seine Pantoffeln.         | You thought of everything. Even his slippers.        |
| 4   | Ein sicheres Haus. Davon verstehst du jetzt etwas.   | A safe house. You know about those now.              |
| 4   | Ich habe viele Könige umziehen sehen. Keinen lieber. | I've watched many kings move. None so gladly.        |

### `umwandlung`

Umwandlung des Spielers in eine Dame.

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

### `damentausch`

Beide Damen sind getauscht.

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
| 4   | Die Damen gehen, du bleibst ruhig. Das mag ich.       | The queens leave, you stay calm. I like that.       |
| 4   | Es wird still. Ich höre dich gern denken.             | It's getting quiet. I like to hear you think.       |
| 4   | Jetzt wird es ehrlich. Da warst du immer gut.         | Now it gets honest. You were always good at that.   |
| 4   | Zwei Damen gehen. Mit Anstand, wie sich das gehört.   | Two queens leave. With grace, as is proper.         |
| 4   | Ohne Glanz und trotzdem schön. Das lernte ich hier.   | No splendor, and still lovely. I learned that here. |

### `eroeffnung`

Eröffnung erkannt, Platzhalter {eroeffnung}.

Stimmung: `laechelt`

| Akt | Deutsch                                           | Englisch                                        |
| --- | ------------------------------------------------- | ----------------------------------------------- |
| 1   | {eroeffnung}. So nennt man das also heute.        | {eroeffnung}. So that is what they call it now. |
| 1   | {eroeffnung}. Immerhin hat es einen Namen.        | {eroeffnung}. At least it has a name.           |
| 1   | {eroeffnung}. Klingt wie ein Gasthaus.            | {eroeffnung}. Sounds like an inn.               |
| 1   | {eroeffnung}. Ich merke es mir. Vielleicht.       | {eroeffnung}. I shall remember it. Perhaps.     |
| 1   | {eroeffnung}. Großer Name, wenige Züge.           | {eroeffnung}. A grand name for few moves.       |
| 1   | {eroeffnung}. Man stellt sich vor. Angenehm.      | {eroeffnung}. Introductions. A pleasure.        |
| 2   | {eroeffnung}. Das klingt nach einer Reise.        | {eroeffnung}. That sounds like a journey.       |
| 2   | {eroeffnung}. Ich tue, als wüsste ich das.        | {eroeffnung}. I'll pretend I knew that.         |
| 2   | {eroeffnung}. Wer denkt sich das aus?             | {eroeffnung}. Who comes up with these?          |
| 2   | {eroeffnung}. Juno fände einen Reim darauf.       | {eroeffnung}. Juno would find a rhyme for it.   |
| 2   | {eroeffnung}. So verlässt man einen Hafen.        | {eroeffnung}. That's how one leaves a harbor.   |
| 2   | {eroeffnung}. Fast so schön wie ein neuer Hut.    | {eroeffnung}. Almost as fine as a new hat.      |
| 3   | {eroeffnung}. Wir werden noch Gelehrte.           | {eroeffnung}. We'll be scholars yet.            |
| 3   | {eroeffnung}. Ihr zwei gebt ja ganz schön an.     | {eroeffnung}. You two are showing off.          |
| 3   | {eroeffnung}. Ich nicke weise. Siehst du es?      | {eroeffnung}. I'm nodding wisely. See it?       |
| 3   | {eroeffnung}. So hätte mein Boot geheißen.        | {eroeffnung}. I'd have named my boat that.      |
| 3   | {eroeffnung}. Frag mich nicht, von wem.           | {eroeffnung}. Don't ask me whose idea.          |
| 3   | {eroeffnung}. Das hat also schon jemand erfunden. | {eroeffnung}. So someone already invented this. |
| 4   | {eroeffnung}. Klingt wie ein Lied, das ich mag.   | {eroeffnung}. Sounds like a song I like.        |
| 4   | {eroeffnung}. Darf ich mitsummen?                 | {eroeffnung}. May I hum along?                  |
| 4   | {eroeffnung}. Weißt du noch, der Dachboden?       | {eroeffnung}. Remember the attic?               |
| 4   | {eroeffnung}. Ihr macht etwas Eigenes daraus.     | {eroeffnung}. You two are making it your own.   |
| 4   | {eroeffnung}. So fängt etwas Gutes an.            | {eroeffnung}. That's how good things begin.     |
| 4   | {eroeffnung}. Ab hier schreibt ihr selbst.        | {eroeffnung}. From here on, you write it.       |

### `mittelspiel`

Übergang ins Mittelspiel, wenn die Phase gehalten hat.

Stimmung: `laechelt`

| Akt | Deutsch                                              | Englisch                                            |
| --- | ---------------------------------------------------- | --------------------------------------------------- |
| 1   | Die Figuren sind draußen. Nun wird es ernst.         | The pieces are out. Now it becomes serious.         |
| 1   | Das Vorspiel ist vorbei. Man darf sich setzen.       | The overture is over. You may take your seats.      |
| 1   | Hier endet, was man auswendig lernen kann.           | Here ends what one can learn by heart.              |
| 1   | Nun beginnt der Teil, den ich verstehe.              | Now begins the part I understand.                   |
| 1   | Die Gesellschaft ist versammelt.                     | The party has assembled.                            |
| 1   | Ab hier gibt es kein Rezept. Bedauerlich.            | From here on there is no recipe. Regrettable.       |
| 2   | Jetzt wird es erst richtig Schach.                   | Now it turns into proper chess.                     |
| 2   | Meine liebste Stunde. Alles kann geschehen.          | My favorite hour. Anything can happen.              |
| 2   | Der Dampfer verlässt den Hafen.                      | The steamer is leaving the harbor.                  |
| 2   | Im Kaffeehaus rückten jetzt alle näher.              | In the coffeehouse, everyone would move closer now. |
| 2   | Genug begrüßt. Jetzt wird geredet.                   | Enough greetings. Now we talk.                      |
| 2   | Hier krempelte ich früher die Ärmel hoch.            | This is where I used to roll up my sleeves.         |
| 3   | Endlich. Den Anfang verschlafe ich immer.            | At last. I always sleep through the beginning.      |
| 3   | Ab jetzt rede ich mir gut zu. Dir auch.              | From now on I encourage myself. And you.            |
| 3   | Schluss mit der Höflichkeit. Nun ja, fast.           | Enough politeness. Well, almost.                    |
| 3   | Es wird unordentlich. Ich fühle mich zu Hause.       | It's getting messy. I feel right at home.           |
| 3   | Ich hätte jetzt gern einen Stuhl und Kekse.          | I'd like a chair and some cookies now.              |
| 3   | Das wird lebhaft. Ich freue mich unanständig.        | This will be lively. I'm indecently pleased.        |
| 4   | Hier bist du zu Hause. Nicht mehr nur ich.           | You're at home here. No longer just me.             |
| 4   | Kein Rezept mehr. Nur du. Das reicht.                | No recipe anymore. Just you. That's enough.         |
| 4   | Jetzt ist es deine Geschichte. Ich höre zu.          | Now it's your story. I'll listen.                   |
| 4   | Der schönste Teil. Und ich sitze neben dir.          | The loveliest part. And I'm sitting beside you.     |
| 4   | Ab hier gehört das Brett euch beiden.                | From here on the board belongs to you both.         |
| 4   | Weißt du, was jetzt kommt? Ich auch nicht. Herrlich. | Know what comes next? Neither do I. Splendid.       |

### `endspiel`

Übergang ins Endspiel.

Stimmung: `nachdenklich`

| Akt | Deutsch                                           | Englisch                                            |
| --- | ------------------------------------------------- | --------------------------------------------------- |
| 1   | Das Brett wird leer. Nun sieht man jeden Schritt. | The board empties. Now every step shows.            |
| 1   | Die Gäste sind gegangen. Man räumt den Saal.      | The guests have left. The hall is being cleared.    |
| 1   | Ein Endspiel. Ich war dafür stets zu ungeduldig.  | An endgame. I was always too impatient for those.   |
| 1   | Wenig Figuren, viel Stille. Man gewöhnt sich.     | Few pieces, much silence. One gets used to it.      |
| 1   | Jetzt beginnt der Teil ohne Publikum.             | Now comes the part without spectators.              |
| 1   | So weit kam ich selten. Meist war vorher Schluss. | I seldom got this far. It was usually over sooner.  |
| 2   | Nur noch wenige. Ich kenne sie fast beim Namen.   | Only a few left. I nearly know them by name.        |
| 2   | Das Kaffeehaus schließt, und ihr spielt weiter.   | The coffeehouse is closing, and you play on.        |
| 2   | Es riecht nach Kerzenrauch. Das mag ich.          | It smells of candle smoke. I like that.             |
| 2   | Früher ging ich hier nach Hause. Ich bleibe.      | I used to go home at this point. I'm staying.       |
| 2   | Weniger Holz auf dem Brett, mehr Herzklopfen.     | Less wood on the board, more pounding hearts.       |
| 2   | Jetzt wird geflüstert statt gesungen.             | Now it's whispering instead of singing.             |
| 3   | Endspiel. Weck mich, wenn jemand etwas opfert.    | An endgame. Wake me if anyone sacrifices.           |
| 3   | Ich bin wach. Ich denke mit geschlossenen Augen.  | I'm awake. I'm thinking with my eyes closed.        |
| 3   | So leer war nicht einmal mein Dachboden.          | Not even my attic was this empty.                   |
| 3   | Jetzt braucht es Geduld. Frag bloß nicht mich.    | This calls for patience. Just don't ask me for any. |
| 3   | Nicht gähnen. Ich bin tot und gähne auch nicht.   | No yawning. I'm dead, and I'm not yawning either.   |
| 3   | Die letzten Gäste sind immer die besten.          | The last guests are always the best.                |
| 4   | Hier war ich früher schon fort. Diesmal nicht.    | This is where I used to leave. Not this time.       |
| 4   | Das Schwerste und das Schönste. Du zeigst es mir. | The hardest and the loveliest. You're showing me.   |
| 4   | Nur noch wenige Figuren. Und wir zwei.            | Only a few pieces left. And the two of us.          |
| 4   | Ich habe das Ende immer gefürchtet. Jetzt nicht.  | I always feared the ending. Not now.                |
| 4   | Du hast Geduld gelernt. Ich ein wenig auch.       | You've learned patience. So have I, a little.       |
| 4   | Ein leises Stück. Ich höre dir gern zu.           | A quiet piece. I like listening to you.             |

### `vorne`

Mindestens drei Bauerneinheiten mehr, auch nach der Antwort.

Stimmung: `laechelt`

| Akt | Deutsch                                              | Englisch                                           |
| --- | ---------------------------------------------------- | -------------------------------------------------- |
| 1   | Drüben ist der Tisch leerer. Eine Feststellung.      | Their side is emptier. An observation.             |
| 1   | Du hast mehr Gesellschaft. Das ist angenehm.         | You have more company. That is pleasant.           |
| 1   | Ein kleiner Überfluss. Man wird nicht klagen.        | A small surplus. One will not complain.            |
| 1   | Mehr Figuren auf unserer Seite. Ich sah zweimal hin. | More pieces on our side. I looked twice.           |
| 1   | Nun, das ist ein Anfang.                             | Well, that is a beginning.                         |
| 1   | Wir liegen vorn. Bitte keine Reden.                  | We are ahead. No speeches, please.                 |
| 2   | Unser Salon ist voller als der drüben.               | Our salon is fuller than theirs.                   |
| 2   | Vorn. Ich hatte vergessen, wie sich das anfühlt.     | Ahead. I'd forgotten what that feels like.         |
| 2   | Drüben rückt man die Stühle zusammen.                | They're pushing their chairs together over there.  |
| 2   | Ich summe schon. Stört es dich?                      | I'm humming already. Does it bother you?           |
| 2   | Das Gepäck drüben wird leichter.                     | Their luggage is getting lighter.                  |
| 2   | Dafür gab es früher eine Runde Kakao.                | That used to earn a round of cocoa.                |
| 3   | Jetzt bloß nicht so grinsen.                         | Now don't grin like that.                          |
| 3   | Wir sind reich. Sag es nicht den Nachbarn.           | We're rich. Don't tell the neighbors.              |
| 3   | Drüben wird gespart. Bei uns gibt es Kuchen.         | They're saving over there. We're having cake.      |
| 3   | Ich mag Überzahl. Das sage ich viel zu selten.       | I like having more. I say that far too rarely.     |
| 3   | Mehr Leute als drüben. Ich übe das Verbeugen.        | More people than they have. I'm practicing my bow. |
| 3   | Bescheiden bleiben. Ich fange morgen damit an.       | Stay modest. I'll start tomorrow.                  |
| 4   | Drüben ist Platz geworden. Du bleibst ruhig.         | There's room over there now. You stay calm.        |
| 4   | Vorn, und du bleibst freundlich. Das mag ich.        | Ahead, and still kind. I like that.                |
| 4   | Unsere Seite ist voller. Ich sitze gern hier.        | Our side is fuller. I like sitting here.           |
| 4   | Ich lehne mich zurück. Das konnte ich nie.           | I'm leaning back. I never could do that.           |
| 4   | Drüben spielt man tapfer. Du auch.                   | They're playing bravely. So are you.               |
| 4   | So ruhig war ich nie, wenn ich vorn lag.             | I was never this calm when I was ahead.            |

### `hinten`

Mindestens drei Bauerneinheiten weniger, auch nach der Antwort (ersetzt die alten Zeilen).

Stimmung: `nachdenklich`

| Akt | Deutsch                                                 | Englisch                                          |
| --- | ------------------------------------------------------- | ------------------------------------------------- |
| 1   | Ich habe schon schlechter gestanden. Viel schlechter.   | I've been in worse positions. Much worse.         |
| 1   | Weniger Figuren. Man rückt zusammen.                    | Fewer pieces. One moves closer together.          |
| 1   | Das ist unerfreulich. Aber nicht das Ende.              | This is unpleasant. But it is not the end.        |
| 1   | Haltung, Lehrling. Die nimmt dir keiner.                | Poise, apprentice. No one can take that from you. |
| 1   | Auch ein kleines Orchester kann spielen.                | A small orchestra can play, too.                  |
| 1   | Das Brett ist geduldig. Wir sind es auch.               | The board is patient. So are we.                  |
| 2   | Drüben sind es mehr. Hier sind es die Netteren.         | They have more. Ours are the nicer ones.          |
| 2   | Im Kaffeehaus liebte man den, der hinten lag.           | The coffeehouse always loved the one behind.      |
| 2   | Nasse Füße, aber das Boot hält.                         | Wet feet, but the boat holds.                     |
| 2   | Ich bleibe sitzen. So schnell gehe ich nicht.           | I'm staying. I don't leave that easily.           |
| 2   | Weniger Gepäck. Damit reist man leichter.               | Less luggage. One travels lighter.                |
| 2   | Kopf hoch. Ich habe noch gute Laune übrig.              | Chin up. I have some good mood to spare.          |
| 3   | Hinten liegen kann jeder. Weiterspielen nicht.          | Anyone can fall behind. Not everyone plays on.    |
| 3   | Nun haben alle Mitleid. Wie ich das hasse.              | Now they all look sorry for us. I hate that.      |
| 3   | Wenige gegen viele. Davon handeln die besten Bücher.    | Few against many. The best books are about that.  |
| 3   | Ich war auch oft in Unterzahl. Dreimal pro Woche.       | I've been outnumbered too. Three times a week.    |
| 3   | Du seufzt, ich fluche. Innerlich. Auf Französisch.      | You sigh, I'll curse. Silently. In French.        |
| 3   | Die gute Geschichte haben jetzt wir.                    | We're the ones with the good story now.           |
| 4   | Du wirst nicht kleiner, wenn das Brett leerer wird.     | You don't shrink when the board gets emptier.     |
| 4   | Ich setze trotzdem auf dich. Immer.                     | My bet is still on you. Always.                   |
| 4   | Schwere Partien zeigen, wer man ist. Ich weiß es schon. | Hard games show who you are. I already know.      |
| 4   | Wir zwei haben schon im Dunkeln gespielt.               | We two have played in the dark before.            |
| 4   | Ich bin hier. Auch bei Regen.                           | I'm here. Even in the rain.                       |
| 4   | Es ist nur eine Partie. Und du bist du.                 | It's only a game. And you are you.                |

### `zeitnot`

Zeitnot des Spielers.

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

### `langePartie`

Einmal ab Zug 50.

Stimmung: `laechelt`

| Akt | Deutsch                                             | Englisch                                     |
| --- | --------------------------------------------------- | -------------------------------------------- |
| 1   | Fünfzig Züge. Man hat Ausdauer.                     | Fifty moves. One has stamina.                |
| 1   | Die Kerze ist halb herunter.                        | The candle is half burned down.              |
| 1   | Andere wären längst beim Nachtisch.                 | Others would be at dessert by now.           |
| 1   | Eine lange Partie. Ich habe nichts anderes vor.     | A long game. I have nothing else planned.    |
| 1   | Ich würde mich setzen, wenn ich könnte.             | I would sit down, if I could.                |
| 1   | Das wird ein langer Brief.                          | This is becoming a long letter.              |
| 2   | Fünfzig Züge! Mein Rücken. Ach, ich habe ja keinen. | Fifty moves! My back. Oh, I haven't got one. |
| 2   | In dieser Zeit verlor ich früher zwei Partien.      | In that time I used to lose two games.       |
| 2   | Der Wirt stellt schon die Stühle hoch.              | The innkeeper is stacking the chairs.        |
| 2   | Ihr zwei findet wohl kein Ende. Ich bleibe.         | You two can't seem to stop. I'm staying.     |
| 2   | So lange fährt sonst nur der Dampfer nach Norden.   | Only the steamer north takes this long.      |
| 2   | Das ist kein Spiel mehr, das ist ein Roman.         | This isn't a game anymore, it's a novel.     |
| 3   | Mir wächst gleich ein Bart.                         | I'm about to grow a beard.                   |
| 3   | Fünfzig Züge. Ich sah Bäume schneller wachsen.      | Fifty moves. I've seen trees grow faster.    |
| 3   | Sollen wir Frühstück bestellen?                     | Shall we order breakfast?                    |
| 3   | Wenn das so weitergeht, werde ich noch alt.         | If this goes on, I'll grow old.              |
| 3   | Ich kannte einen, der brauchte drei Wochen pro Zug. | I knew a man who took three weeks per move.  |
| 3   | Weck mich bei Zug hundert.                          | Wake me at move one hundred.                 |
| 4   | Fünfzig Züge, und mir ist nicht langweilig.         | Fifty moves, and I'm not bored.              |
| 4   | Je länger, desto lieber. Ich habe es nicht eilig.   | The longer the better. I'm in no hurry.      |
| 4   | Solche Partien behält man.                          | One keeps games like this.                   |
| 4   | Bleiben wir noch ein wenig.                         | Let's stay a little longer.                  |
| 4   | Ich habe vergessen, auf die Zeit zu achten.         | I forgot to keep track of the time.          |
| 4   | Du hast einen langen Atem bekommen.                 | You've gained real staying power.            |

### `siegInSicht`

Sieg in Sicht (nur bei sichtbar großem Vorsprung).

Stimmung: `froh`

| Akt | Deutsch                                              | Englisch                                         |
| --- | ---------------------------------------------------- | ------------------------------------------------ |
| 1   | Drüben wird man stiller. Das kenne ich.              | They're growing quiet over there. I know that.   |
| 1   | Ich stelle schon einmal die guten Tassen heraus.     | I'm putting out the good cups already.           |
| 1   | Ich rücke schon einmal die Manschetten zurecht.      | I'm straightening my cuffs already.              |
| 1   | Ich erlaube mir ein wenig Zuversicht.                | I permit myself a little confidence.             |
| 1   | Ein Lichtschein am Ende der Straße.                  | A glimmer at the end of the road.                |
| 1   | Ich hoffe selten. Gerade hoffe ich.                  | I seldom hope. Just now I do.                    |
| 2   | Ich höre in der Ferne schon die Kapelle.             | I can hear the band in the distance.             |
| 2   | Der Hafen ist in Sicht. Noch sind wir auf dem Fluss. | The harbor's in sight. We're still on the river. |
| 2   | Ich werde unruhig. Das ist ein gutes Zeichen.        | I'm getting restless. That's a good sign.        |
| 2   | Nicht jubeln. Ich übe es nur schon einmal.           | No cheering yet. I'm only practicing.            |
| 2   | Irgendwo backt jemand schon einen Kuchen.            | Somewhere, someone is already baking a cake.     |
| 2   | Halt den Hut fest. Der Wind steht gut.               | Hold on to your hat. The wind is fair.           |
| 3   | Ich sage das Wort nicht. Es bringt Unglück.          | I won't say the word. It's bad luck.             |
| 3   | Mach kein so zufriedenes Gesicht. Das sieht man.     | Don't look so pleased. They can see it.          |
| 3   | Ich habe schon eine Rede. Zu früh? Zu früh.          | I have a speech ready. Too soon? Too soon.       |
| 3   | Bleib ernst. Mir gelingt es gerade nicht.            | Keep a straight face. I can't manage it.         |
| 3   | Aus uns beiden wird noch etwas.                      | We two might amount to something yet.            |
| 3   | Ich fange schon an zu leuchten. Siehst du es?        | I'm starting to glow. Can you see it?            |
| 4   | Genieß es. Solche Augenblicke sind selten.           | Enjoy it. Moments like this are rare.            |
| 4   | Bring es heim. In deinem Takt.                       | Bring it home. To your own rhythm.               |
| 4   | Was jetzt kommt, gehört dir.                         | What comes now belongs to you.                   |
| 4   | Gleich darf ich stolz sein. Ich bin es schon.        | Soon I may be proud. I already am.               |
| 4   | Ich halte den Atem an. Das kann ich lange.           | I'm holding my breath. I can do that for ages.   |
| 4   | Ich sehe nicht aufs Brett. Ich sehe dich an.         | I'm not watching the board. I'm watching you.    |

Zu `{eroeffnung}`: Der Name steht allein als erster Satz, damit Artikel und Fall in beiden Sprachen stimmen. Ist er
länger als etwa 30 Zeichen, besser schweigen.

## 5. Erinnerungssätze (noch nicht im Spiel)

`vorher` ist eine freundliche Verabredung ohne Vorwurf, `wieder` und `ausgeblieben` stehen nach der Partie. Als Muster gilt
dieselbe Fehlerart in mindestens drei der letzten fünf Partien. Je Partie höchstens einer. Nach einer Niederlage geht
`ausgeblieben` vor `wieder`, und zweimal hintereinander `wieder` zur selben Fehlerart gibt es nicht.

Die ersten sieben Arten folgen den Gruppen, die `fehlervorschlag.ts` schon zuordnet. Die letzten fünf sind genauer und
sprachlich am stärksten, brauchen aber eine eigene Erkennung. Schwer zu fassen waren Bauernstruktur und Plan: Dort trägt
das Bild (Zaun, Kurs), es sagt aber weniger genau, was gemeint ist.

### `erinnerung.schlagUebersehen`: Schach oder Schlag übersehen (Kapitel 1)

| Fall         | Deutsch                                             | Englisch                                             |
| ------------ | --------------------------------------------------- | ---------------------------------------------------- |
| vorher       | Diesmal lassen wir keinen allein spazieren gehen.   | This time we let no one go for a walk alone.         |
| vorher       | Vor jedem Zug ein Blick, wer ohne Freund dasteht.   | Before every move, a glance at who's standing alone. |
| vorher       | Wir beide passen diesmal auf die Kleinen auf.       | This time the two of us look after the little ones.  |
| wieder       | Da war er wieder, unser alter Bekannter.            | There he was again, our old acquaintance.            |
| wieder       | Wieder ging jemand allein spazieren.                | Someone went for a walk alone again.                 |
| wieder       | Den Schmerz kennen wir. Er wird kleiner.            | We know this pain. It gets smaller.                  |
| ausgeblieben | Alle beisammen geblieben. Wie eine Familie.         | All stayed together. Like a family.                  |
| ausgeblieben | Keiner ging verloren, weil keiner zusah.            | No one got lost because no one was watching.         |
| ausgeblieben | Niemand ging allein. Das ist neu, und es ist schön. | No one went alone. That's new, and it's lovely.      |

### `erinnerung.eroeffnungsidee`: Eröffnung: Entwicklung und Zentrum vernachlässigt (Kapitel 2)

| Fall         | Deutsch                                           | Englisch                                       |
| ------------ | ------------------------------------------------- | ---------------------------------------------- |
| vorher       | Erst alle wecken, dann losmarschieren. Abgemacht? | First wake everyone, then march. Agreed?       |
| vorher       | Diesmal fahren wir mit der ganzen Mannschaft los. | This time we set out with the whole crew.      |
| vorher       | Fangen wir ordentlich an. Ich schaue nicht weg.   | Let's start properly. I won't look away.       |
| wieder       | Ein paar sind wieder im Bett geblieben.           | A few of them stayed in bed again.             |
| wieder       | Der Anfang klemmte wieder. Wie eine alte Tür.     | The beginning stuck again. Like an old door.   |
| wieder       | Wir sind wieder ohne Frühstück losgelaufen.       | We set off without breakfast again.            |
| ausgeblieben | Alle waren wach, bevor es losging. Sehr schön.    | Everyone was awake before it began. Very nice. |
| ausgeblieben | Ein guter Anfang. Daran erkennt man dich bald.    | A good beginning. That's becoming your mark.   |
| ausgeblieben | Diesmal hat nichts geklemmt.                      | Nothing got stuck this time.                   |

### `erinnerung.falle`: In eine Falle gegangen, einen Köder genommen (Kapitel 4)

| Fall         | Deutsch                                            | Englisch                                       |
| ------------ | -------------------------------------------------- | ---------------------------------------------- |
| vorher       | Ein Geschenk mit Schleife? Erst schütteln.         | A present with a bow? Shake it first.          |
| vorher       | Diesmal fragen wir erst, was das Geschenk kostet.  | This time we ask what the present costs.       |
| vorher       | Käse auf dem Brett? Dann steht da auch eine Falle. | Cheese on the board? Then there's a trap, too. |
| wieder       | Das Geschenk hatte wieder einen Haken.             | The present had a catch again.                 |
| wieder       | Wir haben wieder den Käse genommen.                | We took the cheese again.                      |
| wieder       | Die Schleife war hübsch. Der Inhalt weniger.       | The bow was pretty. The contents less so.      |
| ausgeblieben | Du hast den Käse liegen lassen. Ich war stolz.     | You left the cheese alone. I was proud.        |
| ausgeblieben | Kein Geschenk ohne Schütteln. Du lernst schnell.   | No present unshaken. You learn quickly.        |
| ausgeblieben | Die Falle steht noch da. Leer.                     | The trap is still there. Empty.                |

### `erinnerung.bauernstruktur`: Bauernstruktur beschädigt (Kapitel 5)

| Fall         | Deutsch                                             | Englisch                                      |
| ------------ | --------------------------------------------------- | --------------------------------------------- |
| vorher       | Diesmal gehen die Kleinen Hand in Hand.             | This time the little ones walk hand in hand.  |
| vorher       | Die Kleinen können nicht zurück. Also langsam.      | The little ones can't go back. So, slowly.    |
| vorher       | Wir achten auf den Zaun. Er schützt das Haus.       | We'll mind the fence. It protects the house.  |
| wieder       | Der Zaun hatte wieder Lücken.                       | The fence had gaps again.                     |
| wieder       | Die Kleinen haben sich wieder verlaufen.            | The little ones lost their way again.         |
| wieder       | Wieder stand einer der Kleinen ganz allein da.      | One of the little ones stood all alone again. |
| ausgeblieben | Der Zaun hat gehalten. Von vorn bis hinten.         | The fence held. From end to end.              |
| ausgeblieben | Die Kleinen blieben beisammen. Rührend.             | The little ones stayed together. Touching.    |
| ausgeblieben | Eine ordentliche Reihe. Ich mag ordentliche Reihen. | A tidy row. I do like a tidy row.             |

### `erinnerung.plan`: Ohne Plan oder mit untätigen Figuren (Kapitel 6)

| Fall         | Deutsch                                           | Englisch                                         |
| ------------ | ------------------------------------------------- | ------------------------------------------------ |
| vorher       | Wohin soll die Reise gehen? Sag es mir vorher.    | Where are we headed? Tell me before we leave.    |
| vorher       | Diesmal wählen wir erst den Hafen, dann den Kurs. | This time we pick a harbor first, then a course. |
| vorher       | Wer sitzt gelangweilt herum? Den holen wir dazu.  | Who's sitting around bored? We'll bring them in. |
| wieder       | Wir sind wieder im Kreis gefahren.                | We went around in circles again.                 |
| wieder       | Die halbe Mannschaft saß wieder unter Deck.       | Half the crew sat below deck again.              |
| wieder       | Viel Dampf, wenig Fahrt. Wieder einmal.           | Plenty of steam, little speed. Once again.       |
| ausgeblieben | Diesmal wusste jeder, wohin es geht.              | This time everyone knew where we were going.     |
| ausgeblieben | Keiner saß unter Deck. Alle hatten zu tun.        | No one sat below deck. Everyone had work to do.  |
| ausgeblieben | Ein klarer Kurs. Ich wurde nicht einmal seekrank. | A clear course. I didn't even get seasick.       |

### `erinnerung.taktik`: Taktik übersehen (Kapitel 7)

| Fall         | Deutsch                                              | Englisch                                             |
| ------------ | ---------------------------------------------------- | ---------------------------------------------------- |
| vorher       | Diesmal bemerken wir die Sorgen, bevor es zwei sind. | This time we spot our worries before there are two.  |
| vorher       | Schachs, Schläge, Drohungen. Du kennst das Lied.     | Checks, captures, threats. You know the tune.        |
| vorher       | Drüben hat man auch Ideen. Daran denken wir diesmal. | They have ideas, too. We'll remember that this time. |
| wieder       | Wieder kam der Blitz aus heiterem Himmel.            | Lightning out of a clear sky, once again.            |
| wieder       | Schon wieder zwei Sorgen auf einen Schlag.           | Two worries at one stroke, yet again.                |
| wieder       | Die bessere Pointe hatte man wieder drüben.          | They had the better punch line again.                |
| ausgeblieben | Kein Blitz, kein Donner. Du hast aufgepasst.         | No lightning, no thunder. You paid attention.        |
| ausgeblieben | Keine doppelten Sorgen diesmal. Wie erholsam.        | No double worries this time. How restful.            |
| ausgeblieben | Drüben suchte man vergeblich nach der Pointe.        | They looked for a punch line and found none.         |

### `erinnerung.endspiel`: Fehler im Endspiel (Kapitel 8 und 9)

| Fall         | Deutsch                                               | Englisch                                             |
| ------------ | ----------------------------------------------------- | ---------------------------------------------------- |
| vorher       | Wenn es leer wird, bleiben wir diesmal wach.          | When the board empties, we stay awake this time.     |
| vorher       | Das Ende ist kein Anhang. Das musste ich auch lernen. | The ending is no appendix. I had to learn that, too. |
| vorher       | Diesmal gehen wir nicht vor dem letzten Lied.         | This time we don't leave before the last song.       |
| wieder       | Beim letzten Lied sind wir wieder gestolpert.         | We stumbled during the last song again.              |
| wieder       | Die letzten Schritte waren wieder die längsten.       | The last few steps were the longest again.           |
| wieder       | Fast zu Ende getanzt. Das Fast ärgert mich.           | We almost finished the dance. The almost annoys me.  |
| ausgeblieben | Bis zum letzten Takt sauber gespielt.                 | Played cleanly to the very last bar.                 |
| ausgeblieben | Das letzte Lied saß. Ich habe mitgesummt.             | The last song was perfect. I hummed along.           |
| ausgeblieben | Am Ende warst du hellwach. Das ist neu.               | You were wide awake at the end. That's new.          |

### `erinnerung.dameFrueh`: Dame früh gezogen und dann gejagt (eigene Erkennung nötig)

| Fall         | Deutsch                                                 | Englisch                                       |
| ------------ | ------------------------------------------------------- | ---------------------------------------------- |
| vorher       | Die Dame wartet diesmal, bis man sie ruft.              | This time the queen waits until she's called.  |
| vorher       | Diesmal gehen die anderen zuerst zum Ball.              | This time the others go to the ball first.     |
| vorher       | Sag der Dame, sie soll in Ruhe frühstücken.             | Tell the queen to have her breakfast in peace. |
| wieder       | Schon wieder die Dame. Sie hasst Warten, wie ich.       | The queen again. She hates waiting, like me.   |
| wieder       | Deine Dame hatte wieder Fernweh.                        | Your queen was longing to travel again.        |
| wieder       | Immer die Dame zuerst. Sie ist auch zu ungeduldig.      | Always the queen first. She is so impatient.   |
| ausgeblieben | Die Dame hat gewartet. Ich habe es bemerkt.             | The queen waited this time. I noticed.         |
| ausgeblieben | Keine Dame auf Wanderschaft. Wie hast du das geschafft? | No wandering queen. How did you manage that?   |
| ausgeblieben | Sie blieb zu Hause. Früher hielt sie nichts.            | She stayed home. Nothing used to hold her.     |

### `erinnerung.koenigInDerMitte`: König blieb in der Mitte und geriet in Not (eigene Erkennung nötig)

| Fall         | Deutsch                                              | Englisch                                           |
| ------------ | ---------------------------------------------------- | -------------------------------------------------- |
| vorher       | Diesmal bekommt der König früh ein Dach.             | This time the king gets a roof early.              |
| vorher       | Es sieht nach Regen aus. Holen wir den König herein? | It looks like rain. Shall we bring the king in?    |
| vorher       | Erst das Haus, dann das Abenteuer. Einverstanden?    | First the house, then the adventure. Agreed?       |
| wieder       | Dein König stand wieder lange auf der Straße.        | Your king stood out in the street for ages again.  |
| wieder       | Er mag die Mitte, dein König. Sie mag ihn nicht.     | Your king likes the center. It doesn't like him.   |
| wieder       | Wieder ein König ohne Dach. Er sammelt Regen.        | A king without a roof again. He's collecting rain. |
| ausgeblieben | Ein Dach, bevor es regnete. Das gab es selten.       | A roof before the rain came. That was rare once.   |
| ausgeblieben | Der König war zu Hause, als der Sturm kam.           | The king was home when the storm came.             |
| ausgeblieben | Früher musste ich um ihn bangen. Diesmal nicht.      | I used to fear for him. Not this time.             |

### `erinnerung.zuSchnell`: Ohne Not sehr schnell gezogen, und es kostete etwas (eigene Erkennung nötig)

| Fall         | Deutsch                                          | Englisch                                           |
| ------------ | ------------------------------------------------ | -------------------------------------------------- |
| vorher       | Die Hand bleibt im Schoß, bis der Kopf nickt.    | The hand stays in your lap until the head nods.    |
| vorher       | Wir haben Zeit. Ich sogar im Überfluss.          | We have time. I have more than enough.             |
| vorher       | Einmal atmen vor jedem Zug. Ich atme mit. Fast.  | One breath before each move. I'll join in. Almost. |
| wieder       | Die Hand war wieder vor dem Kopf da.             | The hand got there before the head again.          |
| wieder       | Du spielst, als legte gleich der Dampfer ab.     | You play as if the steamer were about to leave.    |
| wieder       | Schneller als dein Schatten. Wieder einmal.      | Faster than your shadow. Once again.               |
| ausgeblieben | Du hast dir Zeit genommen. Das stand dir gut.    | You took your time. It suited you.                 |
| ausgeblieben | Die Hand hat auf den Kopf gewartet. Erstaunlich. | The hand waited for the head. Astonishing.         |
| ausgeblieben | So ruhig habe ich dich lange nicht gesehen.      | I haven't seen you this calm in a long time.       |

### `erinnerung.grundreihe`: Matt oder Verlust auf der Grundreihe (eigene Erkennung nötig)

| Fall         | Deutsch                                          | Englisch                                           |
| ------------ | ------------------------------------------------ | -------------------------------------------------- |
| vorher       | Sperren wir diesmal die Hintertür zu?            | Shall we lock the back door this time?             |
| vorher       | Ein Fenster für den König, falls es eng wird.    | A window for the king, in case it gets tight.      |
| vorher       | Ich bleibe diesmal an der Hintertür stehen.      | This time I'll stand guard at the back door.       |
| wieder       | Die Hintertür. Immer wieder die Hintertür.       | The back door. Always the back door.               |
| wieder       | Wieder kam jemand durch den Keller.              | Someone came in through the cellar again.          |
| wieder       | Hinten zieht es noch bei uns. Das kenne ich.     | There's still a draft in the back. I know it well. |
| ausgeblieben | Die Hintertür war zu. Ich habe nachgesehen.      | The back door was shut. I checked.                 |
| ausgeblieben | Keiner kam durch den Keller. Ich schlafe besser. | No one came through the cellar. I'll sleep better. |
| ausgeblieben | Vorn gespielt und hinten zugesperrt. Fein.       | Played up front, locked up in back. Very fine.     |

### `erinnerung.vorsprungVerspielt`: Klaren Vorsprung nicht heimgebracht (eigene Erkennung nötig)

| Fall         | Deutsch                                         | Englisch                                         |
| ------------ | ----------------------------------------------- | ------------------------------------------------ |
| vorher       | Hafen in Sicht heißt noch nicht angekommen.     | Harbor in sight doesn't mean we've arrived.      |
| vorher       | Diesmal bringen wir es heim. Ganz langsam.      | This time we bring it home. Nice and slowly.     |
| vorher       | Auch die letzten Schritte sind Schritte.        | The last steps are steps, too.                   |
| wieder       | So nah am Hafen, und wieder kam Nebel.          | So close to harbor, and the fog came again.      |
| wieder       | Den letzten Schritt üben wir noch, du und ich.  | We're still practicing the last step, you and I. |
| wieder       | Fast. Das Wort kennen wir beide gut.            | Almost. We both know that word well.             |
| ausgeblieben | Diesmal bis in den Hafen. Ganz ohne Nebel.      | All the way into harbor this time. No fog.       |
| ausgeblieben | Du hast es heimgebracht. Das war einmal anders. | You brought it home. It used to be different.    |
| ausgeblieben | Kein Fast mehr. Es ist einfach geschafft.       | No more almost. It's simply done.                |

## 6. Blick zum Coach: Ambroses Gesicht neben dem Brett

Idee des Autors: Ein Blick auf Ambrose zeigt, wie es steht. **Vorsicht:** Folgt sein Gesicht der Bewertung der Engine, ist es
der stärkste Tipp im ganzen Spiel. Wechselt es nach einem ruhigen Zug, weiß der Spieler: Da war etwas. Das würde
auch die Karten „Waage“ und „Was droht?“ entwerten. Vorschlag deshalb: **nur aus dem Material** (wie Vorsprung und
Rückstand), träge, Wechsel frühestens nach vier Halbzügen. Dann zeigt es Gefühl, keine Analyse.

| Zustand                                   | Gesicht        | Warum                                                    |
| ----------------------------------------- | -------------- | -------------------------------------------------------- |
| ausgeglichen, Beginn der Partie           | `neutral`      | aufmerksam, sagt nichts                                  |
| stabil vorn                               | `laechelt`     | zufrieden, nicht triumphierend                           |
| stabil hinten                             | `nachdenklich` | Hand am Kinn: Er arbeitet mit und gibt nicht auf         |
| wechselhaft (zweimal gekippt in 12 Zügen) | `nachdenklich` | gespannt; das vorhandene Bild „gebannt“ wäre noch besser |
| Sieg oder aufgegangenes Opfer, nur kurz   | `lacht`        | Augenblick, kein Dauerzustand                            |
| starker Zug des Gegners, nur mit Satz     | `ueberrascht`  | als Dauergesicht wirkt es wie Alarm                      |
| nie neben dem Brett                       | `bitter`       | sieht bei Ambrose traurig aus und entmutigt              |

Für „besorgt, aber aufmunternd“ fehlt ein Gesicht. `nachdenklich` geht; schöner wäre ein siebtes Bild mit leicht gehobenen
Brauen und kleinem Lächeln (Bildwunsch für S3, nicht nötig für den Anfang). **Bildunterschriften: keine.** Sie würden
das Gefühl zum Urteil machen. Für Vorleser genügt der Alternativtext „Ambrose“, ohne Zustand, sonst bekämen nur sie eine
Bewertung vorgelesen. Er schaut nicht zu, wenn er abwesend ist; der Platz bleibt dann leer.

## 7. Weitere Auslöser

Stufe B (1.1.2027): `patzer`, `starkerZug`, `materialgewinn`, `opfer` und `gabel` stehen mit je sechs Sätzen pro Akt in
den Spieltexten, im Format der Stufe A (`tisch.ambrose.<ausloeser>.akt<a>.<n>` und `.stimmung`). Sie erscheinen erst,
wenn die App die Auslöser aus der Engine-Bewertung erkennt. Wann ein Satz erlaubt ist, steht in Abschnitt 3.

### `spaeteRochade`

Rochade erst nach dem 15. Zug. Sicher ohne Engine erkennbar; kann `rochade` ab dem 15. Zug ersetzen.

Stimmung: `laechelt`

| Akt | Deutsch                                            | Englisch                                       |
| --- | -------------------------------------------------- | ---------------------------------------------- |
| 1   | Na endlich. Ich wurde schon unruhig.               | At last. I was growing restless.               |
| 1   | Der König hatte es also nicht eilig.               | So the king was in no hurry.                   |
| 1   | Besser spät als im Regen.                          | Better late than in the rain.                  |
| 1   | Pünktlich war das nicht. Aber es ist getan.        | Punctual it was not. But it is done.           |
| 1   | Ich hatte sein Bett schon wieder abgezogen.        | I had already stripped his bed again.          |
| 1   | Ein König mit viel Geduld. Oder wenig Gepäck.      | A king with much patience. Or little luggage.  |
| 2   | Da ist er ja. Das Essen ist kalt.                  | There he is. Dinner's gone cold.               |
| 2   | Er hat sich noch die Stadt angesehen.              | He took a look around town first.              |
| 2   | Ich wollte ihn schon in der Zeitung suchen lassen. | I was about to put a notice in the paper.      |
| 2   | Spät nach Hause gekommen. Das kenne ich gut.       | Home late. I know all about that.              |
| 2   | Die Laterne brannte noch. Zum Glück.               | The lantern was still lit. Luckily.            |
| 2   | Nun ist auch der letzte Gast im Haus.              | Now the last guest is in the house, too.       |
| 3   | Wo warst du so lange? Nicht du. Der König.         | Where were you so long? Not you. The king.     |
| 3   | Ein Auftritt zur letzten Minute. Ganz mein Stil.   | An entrance at the last minute. Just my style. |
| 3   | Ich habe keinen Ton gesagt. Das war schwer.        | I didn't say a word. That was hard.            |
| 3   | Jetzt kann ich die Daumen wieder loslassen.        | Now I can uncross my fingers.                  |
| 3   | Majestät geruhen, doch noch heimzukommen.          | His Majesty deigns to come home after all.     |
| 3   | Na also. Ich war ganz ruhig. Frag nicht.           | There we go. I was perfectly calm. Don't ask.  |
| 4   | Du wusstest, dass er ankommt. Ich nicht.           | You knew he'd make it. I didn't.               |
| 4   | Erst die Arbeit, dann das Dach. Ganz du.           | Work first, then the roof. That's you.         |
| 4   | Spät, aber du hast es nicht vergessen.             | Late, but you didn't forget.                   |
| 4   | Ich habe gelernt zu warten. Es hat sich gelohnt.   | I've learned to wait. It was worth it.         |
| 4   | Der lange Weg nach Hause. Den kenne ich.           | The long way home. I know that one.            |
| 4   | Er ist da. Mehr wollte ich nicht.                  | He's here. That's all I wanted.                |

### `patzer`

Eigener schwerer Fehler, der Gegner hat ihn schon ausgenutzt. Stufe B.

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
| 2   | Ich mag dich auch mit einer Beule.                  | I like you with a dent, too.                           |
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

### `starkerZug`

Der Gegner hat stark gezogen (erst nach der Antwort des Spielers). Stufe B, nur bei Schlag oder Schach.

Stimmung: `ueberrascht`

| Akt | Deutsch                                               | Englisch                                              |
| --- | ----------------------------------------------------- | ----------------------------------------------------- |
| 1   | Der Zug drüben hatte Haltung. Das muss man zugeben.   | That move over there had poise. One must admit it.    |
| 1   | Drüben sitzt kein Dummkopf. Gut so.                   | That's no fool over there. Good.                      |
| 1   | Fein gezogen, da drüben. Ich sage es ungern.          | Finely played over there. I say so reluctantly.       |
| 1   | Ehre, wem Ehre gebührt. Das war schön.                | Honor where honor is due. That was lovely.            |
| 1   | Nun. Man versteht dort drüben sein Handwerk.          | Well. They know their craft over there.               |
| 1   | Den hätte ich gern selbst gespielt. Ärgerlich.        | I'd have liked to play that one. Vexing.              |
| 2   | Das war hübsch von drüben. Nicht weitersagen.         | That was pretty of them. Don't pass it on.            |
| 2   | Ich würde klatschen, wäre es nicht die falsche Seite. | I'd clap if it weren't the wrong side.                |
| 2   | Endlich jemand, der dich ernst nimmt.                 | At last, someone who takes you seriously.             |
| 2   | Donnerwetter. Da hat drüben jemand gut geschlafen.    | Good heavens. Someone over there slept well.          |
| 2   | Im Kaffeehaus gäbe es dafür ein Stück Kuchen.         | The coffeehouse would give a slice of cake for that.  |
| 2   | Respekt nach drüben. Und nun wieder zu uns.           | My compliments over there. Now back to us.            |
| 3   | So gut zu spielen ist frech. Das ist unsere Sache.    | Playing that well is cheeky. That's our job.          |
| 3   | Ich bin kurz neidisch. Gleich vorbei.                 | I'm briefly jealous. It'll pass.                      |
| 3   | Den Zug merke ich mir für die nächsten hundert Jahre. | I'll keep that move for the next hundred years.       |
| 3   | Sag drüben nicht, dass ich beeindruckt bin.           | Don't tell them I'm impressed.                        |
| 3   | Na so was. Die können das ja auch.                    | Well, well. They can do it too.                       |
| 3   | Schön und lästig zugleich. Wie eine Mücke in Gold.    | Lovely and annoying at once. Like a golden gnat.      |
| 4   | Ein würdiger Zug. Du hast würdige Gegner verdient.    | A worthy move. You've earned worthy opponents.        |
| 4   | Vor so einem Zug verbeugt man sich.                   | One bows to a move like that.                         |
| 4   | So entsteht etwas Schönes: von beiden Seiten.         | That's how beauty happens: from both sides.           |
| 4   | Schön gespielt da drüben. Du bist nicht erschrocken.  | Beautifully played over there. And you didn't flinch. |
| 4   | Es braucht zwei für eine große Partie.                | It takes two to make a great game.                    |
| 4   | Das freut mich fast. Es ist eine echte Partie.        | That almost pleases me. This is a real game.          |

### `materialgewinn`

Der Spieler hat nach einem Fehler des Gegners geschlagen. Stufe B, weil nur die Engine einen Fehler von einem Opfer unterscheidet.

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
| 2   | Ein guter Fang. Meine Laune steigt.                   | A good catch. My mood is rising.                    |
| 3   | Das war fast schon Taschendiebstahl. Herrlich.        | That was practically pickpocketing. Splendid.       |
| 3   | Drüben sucht man noch. Du hast es längst.             | They're still looking for it. You already have it.  |
| 3   | Schnapp. Mehr sage ich dazu nicht.                    | Snap. That's all I'll say.                          |
| 3   | War das so lässig gemeint, wie es aussah?             | Did you mean that to look so casual?                |
| 3   | Ich tue überrascht. Aus Höflichkeit.                  | I'm acting surprised. Out of politeness.            |
| 3   | Frei Haus geliefert, und du hast unterschrieben.      | Delivered to the door, and you signed for it.       |
| 4   | Weißt du noch, wie das am Anfang war? Ich schon.      | Remember how this was at the start? I do.           |
| 4   | Ich hätte gejubelt. Aber man spielt ja noch.          | I'd have cheered. But the game's still on.          |
| 4   | Deine Augen sind besser geworden als meine.           | Your eyes have grown better than mine.              |
| 4   | Sauber genommen. Und kein bisschen Schadenfreude.     | Cleanly taken. And not a bit of gloating.           |
| 4   | Wer das war? Mein Lehrling. Ich sage es den Wänden.   | Who was that? My apprentice. I'm telling the walls. |
| 4   | So ruhig nimmt nur, wer es kommen sah.                | Only someone who saw it coming takes it so calmly.  |

### `opfer`

Eigenes Opfer, nachdem es aufging. Stufe B.

Stimmung: `froh`

| Akt | Deutsch                                                 | Englisch                                                |
| --- | ------------------------------------------------------- | ------------------------------------------------------- |
| 1   | Du hast etwas gewagt. Ich bin nicht unbeeindruckt.      | You dared something. I am not unimpressed.              |
| 1   | Erst geben, dann nehmen. Das ist Stil.                  | First give, then take. That is style.                   |
| 1   | Ein Opfer, das aufging. So etwas liebe ich.             | A sacrifice that worked. I do love those.               |
| 1   | Man gibt etwas her und wird dabei reicher. Seltsam.     | One gives something away and grows richer. Curious.     |
| 1   | Großzügig. Und, wie sich zeigt, berechnend.             | Generous. And, as it turns out, calculating.            |
| 1   | Ich hielt kurz die Luft an. Aus alter Gewohnheit.       | I held my breath a moment. Out of old habit.            |
| 2   | Da schlägt mein altes Herz schneller.                   | That makes my old heart beat faster.                    |
| 2   | Im Kaffeehaus stünden jetzt alle auf den Stühlen.       | In the coffeehouse they'd be standing on chairs.        |
| 2   | Das war mutig. Und schön. Beides zugleich.              | That was brave. And beautiful. Both at once.            |
| 2   | So etwas stand früher in der Zeitung.                   | That sort of thing used to make the papers.             |
| 2   | Du hast die Tür aufgestoßen und das Fenster gleich mit. | You kicked the door open, and the window with it.       |
| 2   | Drüben hat man es für ein Geschenk gehalten.            | Over there they took it for a gift.                     |
| 3   | Diesen Leichtsinn hast du von mir. Streite es nicht ab. | You got that recklessness from me. Don't deny it.       |
| 3   | Ich bin verliebt in diese Partie.                       | I'm in love with this game.                             |
| 3   | Geopfert, und es ging auf. Zeig es mir noch einmal.     | You sacrificed, and it worked. Show me again.           |
| 3   | Weggeworfen hast du es. Mit Absicht. Ich jubele leise.  | You threw it away. On purpose. I'm cheering quietly.    |
| 3   | Wer braucht schon alles? Du offenbar nicht.             | Who needs everything? Not you, apparently.              |
| 3   | Das erzähle ich jedem Geist, den ich treffe.            | I'm telling every ghost I meet about this.              |
| 4   | Dafür habe ich Schach geliebt. Danke.                   | That's why I loved chess. Thank you.                    |
| 4   | Mutig wie ich. Und klüger als ich.                      | As bold as I was. And wiser.                            |
| 4   | Dieses Opfer hätte ich gern unterschrieben.             | I'd gladly have signed that sacrifice.                  |
| 4   | Du hast dir vertraut. Das war der schönste Teil.        | You trusted yourself. That was the best part.           |
| 4   | Hundertsechzig Jahre, und mir stockt der Atem.          | A hundred and sixty years, and it takes my breath away. |
| 4   | Solche Partien schreibt man auf und hebt sie auf.       | Games like this get written down and kept.              |

### `gabel`

Eigene Gabel, nachdem sie Material gewonnen hat. Stufe B.

Stimmung: `froh`

| Akt | Deutsch                                            | Englisch                                          |
| --- | -------------------------------------------------- | ------------------------------------------------- |
| 1   | Zwei auf einen Streich. Wie im Märchen.            | Two at one blow. As in the fairy tale.            |
| 1   | Eine Gabel. Endlich Tischmanieren.                 | A fork. Table manners at last.                    |
| 1   | Zwei Briefe, ein Bote. Ordentlich.                 | Two letters, one messenger. Decent.               |
| 1   | Ein Zug, zwei Sorgen. Nicht für dich.              | One move, two worries. Not for you.               |
| 1   | Man kann nicht an zwei Orten sein. Ich übe noch.   | One can't be in two places. I'm still practicing. |
| 1   | Sparsam. Meine Mutter hätte genickt.               | Thrifty. My mother would have nodded.             |
| 2   | Die Gabel war fleißig. Ich bin beinahe satt.       | The fork was busy. I'm almost full.               |
| 2   | Drüben konnte man sich nicht zweiteilen.           | They couldn't be in two places at once.           |
| 2   | Das nenne ich sparsam gearbeitet.                  | That's what I call economical work.               |
| 2   | Zweimal geklopft, einmal aufgemacht.               | Two knocks, one door opened.                      |
| 2   | Zwei wurden gefragt, einer hat bezahlt.            | Two were asked, one paid the bill.                |
| 2   | Beide Hände voll, und nur eine zum Retten.         | Both hands full, and only one to save with.       |
| 3   | Verzeihung, wollte das noch jemand essen?          | Pardon, was anyone still eating that?             |
| 3   | Zwei Fliegen. Die Klappe warst du.                 | Two flies. You were the swatter.                  |
| 3   | Mit der Gabel kannst du umgehen. Mit Suppe auch?   | You're good with a fork. How about soup?          |
| 3   | Man merkt: Du isst mit Besteck.                    | One can tell you eat with cutlery.                |
| 3   | Gemein. Ganz meine Schule.                         | Mean. Straight out of my school.                  |
| 3   | Entweder oder, hieß es drüben. Beides war traurig. | Either or, over there. Both were sad.             |
| 4   | Zwei Ziele, eine ruhige Hand.                      | Two targets, one steady hand.                     |
| 4   | Ganz ohne Eile genommen. Das ist Können.           | Taken without any hurry. That's skill.            |
| 4   | Du wirst mir unheimlich. Und ich bin der Geist.    | You're starting to spook me. And I'm the ghost.   |
| 4   | Zweimal gezielt, einmal getroffen. Das genügt.     | Aimed twice, hit once. That's enough.             |
| 4   | Du siehst jetzt zwei Dinge zugleich. Ich staune.   | You see two things at once now. I marvel.         |
| 4   | Leise gekommen, reich gegangen.                    | Came in quietly, left rich.                       |

### `rettung`

Aus schlechter Stellung wieder im Gleichgewicht. Nur nach dem Ende der Partie, bei Sieg oder Remis.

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

### `schach`

Der Spieler bietet Schach. Sichtbar und unbedenklich; heute antwortet der Gegner darauf, das genügt.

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

### `serie`

Serie guter Züge. Entfällt während der Partie, weil sie „du stehst gut“ sagt. Nach einem Sieg brauchbar.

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

## 8. Offen im Ton

- **`patzer`, Akt 4:** „Atme. Ich bin neben dir.“ bleibt (Hauptchat), als Echo auf die Partie gegen Mira.
- **`hinten`, Akt 3:** „Du seufzt, ich fluche. Innerlich. Auf Französisch.“ passt zu New Orleans; Fluchen in einem Spiel für
  Kinder ab 10 bitte einmal bewusst entscheiden.
- **`dameFrueh`:** Nur richtig, wenn die Dame danach wirklich gejagt wurde. Eine frühe Dame kann gut sein.
- **Englisch:** von mir geschrieben, von niemandem mit Englisch als Muttersprache gelesen.
