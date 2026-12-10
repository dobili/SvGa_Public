# Machbarkeitsstudie „Bullies“ (Blitz und Bullet mit nervigen Strategien)

Auftrag des Hauptchats (Wunsch des Autors, 10.12.2026), S4. Noch nichts gebaut.

**Wunsch:** An zwei bis vier Orten tauchen Bullies auf. Sie machen den Helden, seine Freunde und
deren „nette, langweilige“ Art zu spielen schlecht, spielen nur hartes Blitz und Bullet mit allen
nervigen Tricks und spielen sich nach jedem Sieg auf. Sie zu besiegen ist freiwillig, bemerken muss
man sie.

## 1. Recherche: nervige Blitz- und Bullet-Strategien

Quellen sind Foren und Blogs (Lichess, Chess.com, Wikipedia); die Zugfolgen der Fallen prüft vor dem
Bau Stockfish, die Namen und ersten Züge stehen in unserer Lichess-Eröffnungsliste
(`app/public/daten/eroeffnungsbaender.json`). Spalte „lehrreich“: Kann ein Einsteiger es mit den
Mitteln des Buches kontern?

| Strategie                                           | Kurz                                                                    | Quelle                                                                                                   | lehrreich zu kontern?                                                                                                           |
| --------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Schäfermatt / Wayward Queen (1.e4 e5 2.Dh5)         | früher Damenausflug, Matt auf f7                                        | Liste „Wayward Queen Attack“ (Lichess-Namen); Chess.com „10 opening traps“                               | ja: Drohung sehen, f7 decken, Dame mit Tempo vertreiben (Buch: „Was will der Gegner?“, Kapitel 4 und 12; Werkzeug „Was droht?“) |
| Stafford-Gambit (1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6)      | „die fallenreichste Eröffnung“, objektiv zweifelhaft                    | Chess.com-Blogs zum Stafford, Lichess-Blog „Stafford Gambit – the refutation“                            | ja, mit ruhiger Entwicklung (3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3); Fallen um Lc5/Sg4 und Matt auf f2                                    |
| Englund-Gambit (1.d4 e5)                            | Fallen bis zum Damenverlust (…Db4+ und Dxb2)                            | Chess.com „Englund Gambit“: „nicht korrekt, Fallen leicht zu meiden“                                     | ja: Bauern zurückgeben, entwickeln                                                                                              |
| Fishing Pole (Spanisch, …Sg4/…Lg4 und h5)           | Köder auf g4, nach hxg4 öffnet die h-Linie                              | Wikipedia „Fishing Pole (chess)“, Chess.com-Blogs                                                        | ja: Köder nicht nehmen (Buch: Falle oder Köder, Trainer „Falle“)                                                                |
| Fried Liver (Zweispringer, Sxf7)                    | Opferangriff auf den König in der Mitte                                 | bekannt aus der Zweispringerverteidigung (nicht eigens belegt)                                           | eher für Fortgeschrittene; Einsteiger meiden mit 4…d5 5.exd5 Sa5                                                                |
| Halloween-Gambit, Elefantengambit, Damiano          | wilde Gambits mit Fallen                                                | Lichess-Namen in unserer Liste                                                                           | ja: Material nehmen, sicher entwickeln                                                                                          |
| Légal-Matt                                          | Damenopfer, Matt mit leichten Figuren                                   | Klassiker, Lehrbuchfall                                                                                  | ja (Fesselung prüfen)                                                                                                           |
| Früher Bauernsturm (g4, h4)                         | Stil „Draufgänger“, nervt durch Tempo                                   | Stilachse „Bauernsturm“ der Bots (engine/stile.ts)                                                       | ja: Zentrum öffnen, Gegenschlag in der Mitte                                                                                    |
| Premoves                                            | Züge vorab, kosten fast keine Zeit; Köder gegen Premover (Lefong-Köder) | Lichess-Forum „premove tricks in bullet“, Lichess-Blog „Dirty bullet“ (nikonoel); Wikipedia „Premove“    | nur Bullet-Praxis, kein Buchinhalt                                                                                              |
| Flagging (auf Zeit spielen)                         | in schlechter Stellung schnell, sichere Züge, Gegner verliert auf Zeit  | Chess.com-Forum „Dirty flaggers really grind my gears“; Lichess-Blog: „Flaggen ist im Bullet Ausspielen“ | teils: Zeiteinteilung (Buch Kapitel 12), Ambroses Zeit-Hinweise gibt es schon                                                   |
| Spite-Schachs                                       | sinnlose Schachs in Zeitnot oder kurz vor Matt                          | Lichess-Forum (Schachs in Zeitnot nerven, wenn man mit anderen Figuren ziehen muss)                      | ja: König aus dem Schach, Matt nicht vergessen                                                                                  |
| Nicht aufgeben, mit dem König weglaufen, Pattfallen | verlorene Stellung ausspielen, auf Patt hoffen                          | Chess.com-Hilfe „Ist Aufgeben unhöflich?“, Lichess-Forum „etiquette“                                     | ja: Patt erkennen (Grundregeln), Mattbilder                                                                                     |
| Bongcloud (1.e4 e5 2.Ke2)                           | Verhöhnung                                                              | Chess.com-Blog „How to disrespect annoying opponents“                                                    | als Spott, nicht als Lehre; leicht zu bestrafen (entwickeln)                                                                    |
| Berserk                                             | eigene Zeit halbieren für mehr Punkte (Lichess-Turniere)                | Lichess-Forum „berserk“ (Turnierregel)                                                                   | als Prahlerei: Bully nimmt sich weniger Zeit („Ich brauch nur die Hälfte“)                                                      |

Hinweis: Die Fallenzüge (vor allem Fishing Pole und Fried Liver) sind in den Fundstellen nicht Zug
für Zug belegt; vor dem Bau prüft sie Stockfish.

Quellen: [Lichess-Forum: Premove tricks in bullet](https://lichess.org/forum/general-chess-discussion/premove-tricks-in-bullet?page=1),
[Lichess-Blog: Dirty bullet (nikonoel)](https://az.lichess.org/@/nikonoel/blog/dirty-bullet-practical-tips-i-learned-playing-lefongs/7f1dv9Ob),
[Lichess-Blog: Bullet Tricks for 2000s](https://lichess.org/@/Miles080309/blog/bullet-tricks-for-2000s/mgC0BEEy),
[Chess.com-Forum: Dirty flaggers](https://www.chess.com/forum/view/for-beginners/dirty-flaggers-really-grind-my-gears),
[Chess.com-Blog: A Short Look Into Chess's Annoying Side](https://www.chess.com/blog/TheChessKnight2000/a-short-look-into-chesss-annoying-side),
[Chess.com: Stafford Gambit – the trappiest opening ever?](https://www.chess.com/blog/fastcheckmater/stafford-gambit-the-trappiest-opening-ever),
[Lichess-Blog: Stafford Gambit – the refutation](https://lichess.org/@/Avetik_ChessMood/blog/stafford-gambit--the-refutation/exkllgmI),
[Chess.com: Englund Gambit](https://www.chess.com/openings/Englund-Gambit),
[Chess.com: 10 Opening Traps That Actually Work](https://www.chess.com/article/view/10-opening-traps-that-work),
[Wikipedia: Fishing Pole (chess)](<https://en.wikipedia.org/wiki/Fishing_Pole_(chess)>),
[Chess.com-Hilfe: Ist Aufgeben unhöflich?](https://support.chess.com/article/676-is-it-rude-to-resign-or-should-i-play-to-checkmate),
[Lichess-Forum: What happened to chess etiquette](https://lichess.org/forum/general-chess-discussion/what-happened-to-chess-etiquette?page=2),
[Chess.com-Blog: How to Disrespect Annoying Opponents](https://www.chess.com/blog/hippotamer/how-to-disrespect-annoying-opponents-in-online-chess),
[Lichess-Forum: Berserk](https://lichess.org/forum/general-chess-discussion/beserk),
[Wikipedia: Premove](https://en.wikipedia.org/wiki/Premove).

## 2. Machbarkeit in der App

**Schachuhr: gibt es.** Partien im Abenteuer haben eine Uhr (`schnittstelle/partie.ts`, `uhr`;
Anzeige `anbindung/Huellenuhr.tsx`). Begegnungen legen sie fest (11 mit 3+2, 5 mit 10+5, 3 mit
5+3) oder lassen wählen (107 „wahl“). Blitz 3+0 und 3+2 sind sofort möglich (auch die App kennt
3+0, `spiel/uhr.ts`). Bullet 1+0 geht technisch auch, ist am Handy aber kaum spielbar: Die App hat
keine Premoves, und Ziehen per Tippen kostet etwa 1 bis 2 Sekunden je Zug. Empfehlung: Bullet nur als
Prahlerei der Bullies („Ich spiel sonst nur Bullet“), gespielt wird 3+0 oder 2+1; Premoves zu bauen
lohnt nicht (Aufwand etwa 12 bis 16 Stunden, nur für diese Gegner).

**Engine-Stil: weitgehend vorhanden, einiges neu.**

- Fallen-Eröffnungen: ja. Gegner haben schon feste Eröffnungen aus der Lichess-Liste
  (`gegner.json`: `"eroeffnung": {"art": "fest", "eroeffnungen": ["praxis:…"]}`). Stafford,
  Englund, Halloween, Elefantengambit, Damiano und Wayward Queen stehen darin. Für echte Fallen
  braucht es ein kleines Fallenbuch mit der Fortsetzung, wenn der Held hineintappt (etwa 4 Stunden).
- Bauernsturm: ja, Stil „draufgaenger“ und die Stilachse Bauernsturm (`engine/stile.ts`).
- Schnelle, schlechtere Züge: teilweise. Die Bedenkzeit der Bots folgt menschlichen Lichess-Daten
  (`engine/bedenkzeit.ts`, Zeitnot eingeschlossen). Ein Faktor „zieht doppelt so schnell“ und etwas
  mehr Fehler dabei ist klein (etwa 3 Stunden).
- Mauern oder Weglaufen bei Verlust, auf Zeit spielen, Spite-Schachs: neu. Ein „Trotzmodus“ für
  verlorene Stellungen mit Zeitvorsprung: sichere, schnelle Züge statt der besten, Schachs bevorzugt,
  nie aufgeben, Patt suchen (Engine prüft mehrere Kandidaten). Etwa 8 bis 10 Stunden mit Tests.

**Sprechen in der Partie: vorhanden.** Tischgespräch (`regeln/tischgespraech.ts`, Tischblase) mit
Temperamenten (frech, ehrgeizig …) und Ereignissen der Partie; Ansagen vor der Partie
(`ansagen.json`). Leitsatz 5 verbietet Spott bei Niederlage des Helden. Die Bullies brauchen eine
Ausnahme: ein neues Temperament „grossspurig“ mit Sprüchen nach Fallen, eigenen Siegen und Flagging,
nie beleidigend (etwa 3 Stunden Code; Texte S1/S2).

**Bemerkt werden:** Sie sprechen den Helden selbst an (vorhanden: Hauptfiguren sprechen an,
`regeln/ansprechen.ts`) oder stehen an einem Ort, an dem man vorbeikommt, ohne den Weg zu sperren.
Der Hauptpfeil zeigt nicht auf sie. Eine Nebenquest im Tagebuch („Die Blitz-Jungs“) macht sie
sichtbar, ohne zu drängen.

**Belohnung und Fairness:** Sieg bringt Münzen, eine Karte (etwa „Ruhig bleiben“) und ein Tagebuchbild.
Fairness: Der Leser wählt Blitz 3+2 statt 3+0, oder die Bullies geben „großzügig“ Zeitvorgabe
(Held 5 Minuten, Bully 3); nach zwei Niederlagen bietet Ambrose an, ruhig 10+5 zu spielen („Lass ihn
reden“). Stärke wie bei Straßengegnern nach der Wertung des Lesers.

## 3. Vorschlag

**Umfang:** eine Gruppe aus drei Bullies (ein Wortführer, zwei Mitläufer), an drei Orten in Akt 2
bis 4. Etwa: Riverton (Bahnhofshalle oder Pavillon), Silicon Bay (Akademie-Umfeld, „Bullet-Kids“),
Capital Arena (vor dem Finale, letzte Abrechnung). Jeder Ort ein Bully mit eigener Masche:

1. Fallenspieler (Stafford, Schäfermatt; nach jeder Falle ein Spruch),
2. Bauernstürmer (g4/h4 in jeder Partie),
3. Flagger (zieht schnell, gibt nie auf, Spite-Schachs, Pattfallen).

**Aufteilung:**

- S4 (App): Fallenbuch mit Fortsetzungen und Stockfish-Prüfung, Tempo-Faktor, Trotzmodus,
  Temperament „grossspurig“ mit Ereignissen (Falle gelungen, Flagging, eigener Sieg), Zeitvorgabe,
  Tests und Messlauf. Etwa 25 bis 30 Stunden.
- S1/S2 (Ink, Szenen): Auftritte, Gespräche vor und nach der Partie, Reaktion von Juno und Ambrose,
  Nebenquest, Tischsprüche. Etwa 10 bis 14 Stunden.
- S3 (Figuren, Bilder): drei Figuren mit Porträtblatt, eventuell ein Handy- oder Lautsprecher-Requisit.
  Etwa 6 bis 8 Stunden.

**Empfehlung:** machen, aber klein beginnen: zuerst ein Bully (Fallenspieler, 3+2) an einem Ort,
mit Fallenbuch und Sprüchen. Damit misst man, ob es Spaß macht und nervt, ohne zu frustrieren. Danach
Trotzmodus und die anderen beiden. Kein echtes Bullet, keine Premoves.

**Offene Fragen an den Autor:**

1. Darf ein Bully den Helden nach dessen Niederlage verspotten (Ausnahme von Leitsatz 5), oder
   nur prahlen („Wieder einer mehr“)?
2. Bullet nur als Gerede, gespielt wird Blitz 3+2: einverstanden?
3. Welche Orte? Vorschlag Riverton, Silicon Bay, Capital Arena.
4. Soll ein Sieg über alle drei etwas freischalten (etwa Rivale Victor kommentiert es)?
5. Alter der Bullies: Jugendliche (wie Juno) oder Erwachsene?
