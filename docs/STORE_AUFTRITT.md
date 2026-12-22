# Store-Auftritt: Texte, Bilder und Test mit Fremden

Stand 22.12.2026. Alles hier ist zum Einfügen in die Play Console gedacht. Die technischen Schritte
stehen in `docs/ANDROID.md`.

## 1. Drei Auftritte, ein Bau

| Wo                                | Inhalt                    | Preis                                                 |
| --------------------------------- | ------------------------- | ----------------------------------------------------- |
| Webseite schach-von-grund-auf.com | App mit Schach-Abenteuer  | kostenlos                                             |
| Play Store „Schach von Grund auf“ | App ohne Schach-Abenteuer | kostenlos                                             |
| Play Store „Chessfare“            | nur das Schach-Abenteuer  | kostenpflichtig (Entscheidung des Autors, 22.12.2026) |

Veröffentlicht wird nur bei Google Play, Apple ist nicht geplant (Entscheidung des Autors,
22.12.2026). Auf dem iPhone installiert man die App weiter über die Webseite.

**In Store-Texten, Bildern, Neuigkeiten und Antworten auf Bewertungen steht nie, dass es App oder
Spiel auf der Webseite kostenlos gibt** (Vorgabe des Autors, 22.12.2026). Auch die Store-Fassungen
selbst geben ihre Store-Seite weiter (`istStoreApp`, `app/src/pwa/fassung.ts`).

**Achtung beim Preis von Chessfare** (Hilfe der Play Console, gelesen am 22.12.2026):

- Eine App, die einmal kostenlos angeboten wurde, lässt sich nicht mehr kostenpflichtig machen. Es
  bräuchte eine neue App mit neuem Paketnamen. Der Preis muss also vor der ersten Veröffentlichung
  stehen. Umgekehrt geht es jederzeit.
- Im geschlossenen Test müssen Tester eine kostenpflichtige App kaufen, nur im internen Test nicht.
  Für die Testphase empfiehlt sich deshalb ein niedriger Preis, der danach steigt.
- Zum Verkaufen braucht das Konto ein Zahlungsprofil.

## 2. „Schach von Grund auf“ (ohne Spiel)

**Name** (höchstens 30 Zeichen): Schach von Grund auf · Chess from the Ground Up

**Kurzbeschreibung de** (höchstens 80 Zeichen):
Schach verstehen, nicht nur spielen. Ohne Konto, ohne Werbung, auch offline.

**Short description en:**
Understand chess, don't just play it. No account, no ads, works offline.

**Lange Beschreibung de:**

```text
Du willst Schach lernen oder endlich verstehen, warum du verlierst? Diese App erklärt, statt nur zu bewerten.

NEU BEIM SCHACH?
Elf kurze Lektionen am Brett zeigen dir jede Figur, Schach, Matt und Rochade. Danach wartet deine erste Partie gegen den leichtesten Gegner.

DU SPIELST SCHON?
Spiel gegen Gegner auf deiner Stärke, vom ersten Zug bis zum Vereinsniveau. Nach der Partie siehst du in ganzen Sätzen, was gut war, was nicht und warum.

DAS STECKT DRIN
• Jeden Tag eine Tagesaufgabe, die du als Bild mit Freunden teilen kannst
• Training für Taktik, Eröffnungen, Endspiele und Pläne
• Wiederholung im richtigen Abstand, damit das Gelernte bleibt
• Werkzeuge, die Angreifer und Verteidiger zählen und Drohungen zeigen
• Schachvarianten, auch zu zweit an einem Gerät
• Eröffnungen nachschlagen und eigene Partien auswerten

MIT DEM BUCH NOCH BESSER
Zum Handbuch „Schach von Grund auf“ zeigt die App jede Abbildung als lebendiges Brett. Du brauchst das Buch aber nicht, um loszulegen.

FAIR
Keine Werbung, keine Käufe, kein Konto. Dein Lernstand bleibt auf deinem Gerät. Nach dem ersten Laden läuft alles auch ohne Internet. Der Quellcode ist offen.
```

**Long description en:**

```text
Want to learn chess, or finally understand why you lose? This app explains instead of just scoring.

NEW TO CHESS?
Eleven short lessons on the board show you every piece, check, checkmate and castling. Then your first game against the easiest opponent is waiting.

ALREADY PLAYING?
Play opponents at your level, from your first moves to club strength. After the game you read in plain sentences what went well, what didn't, and why.

WHAT'S INSIDE
• A daily puzzle you can share with friends as a picture
• Training for tactics, openings, endgames and plans
• Spaced repetition, so that what you learn sticks
• Tools that count attackers and defenders and point out threats
• Chess variants, also for two players on one device
• Look up openings and review your own games

EVEN BETTER WITH THE BOOK
The app turns every figure of the handbook “Chess from the Ground Up” into a live board. You don't need the book to get started.

FAIR
No ads, no purchases, no account. Your progress stays on your device. After the first download everything also works offline. The source code is open.
```

**Bilder:** acht Handyfotos (1080 × 1920) mit kurzer Zeile und die Vorstellungsgrafik (1024 × 500), je
deutsch und englisch. Erzeugen: `cd app && npm run build && STOREBILDER=ORDNER npx playwright test
--config playwright.storebilder.config.ts`. Regeln von Google, die die Bilder einhalten: Zeile
höchstens ein Fünftel des Bildes, kein „Kostenlos“, „Neu“ oder „Beste“, keine Aufforderung wie
„Jetzt laden“.

## 3. „Chessfare“ (nur das Spiel, kostenpflichtig)

**Kurzbeschreibung de:** Ein Geist, ein altes Schachbrett und eine Partie, die seit 1866 offen ist.

**Short description en:** A ghost, an old chessboard and one game left unfinished since 1866.

**Lange Beschreibung de:**

```text
Neue Stadt, neues Zimmer, überall Umzugskisten. Auf dem Dachboden in Maple Falls findest du ein altes Schachbrett, und plötzlich bist du nicht mehr allein: Ambrose Whitlock, ein Geist, wartet seit 1866 auf das Ende einer einzigen Partie. Was ist damals passiert?

Chessfare ist ein Schach-Abenteuer im Pixelstil. Du reist durch ein ganzes Land, triffst Clubchefs und Straßenspieler, findest Freunde, legst dich mit deinem Rivalen an und kommst Ambroses Geheimnis Stück für Stück näher, bis zur Landesmeisterschaft in der Capital Arena.

DAS ERWARTET DICH
• Mehr als zehn Stunden Geschichte in vier Akten, mit zwölf Hauptorten und vielen Wegen dazwischen
• Gegner mit eigenem Stil, die sich nach deiner Stärke richten und Fehler machen wie echte Menschen
• Spielkarten für deine Partien: Nimm einen Patzer zurück oder lass dir von Ambrose gute Züge zuflüstern
• Rätselrunden und Schachvarianten, sogar mit Märchenfiguren wie Falke, Bison und Drache
• Eine lebendige Welt mit Tag und Nacht, Wetter, eigener Musik für jeden Ort und Leuten, die ihrem Alltag nachgehen
• Clubnadeln, Funde und eine Galerie deiner Gegner zum Sammeln, und nach dem Abspann geht es weiter

AUCH FÜR EINSTEIGER
Du kannst noch nicht gut Schach? Ambrose und die Leute im Club zeigen dir vieles direkt am Brett. Wer schon spielt, bekommt stärkere Gegner.

FAIR
Einmal kaufen, alles drin: keine Werbung, keine Käufe im Spiel, kein Konto. Dein Spielstand bleibt auf deinem Gerät. Nach dem ersten Laden läuft das Spiel auch ohne Internet.
```

**Long description en:**

```text
A new town, a new room, moving boxes everywhere. In the attic in Maple Falls you find an old chessboard, and suddenly you are no longer alone: Ambrose Whitlock, a ghost, has been waiting since 1866 for a single game to end. What happened back then?

Chessfare is a pixel-art chess adventure. Travel across a whole country, meet club captains and street players, make friends, take on your rival and uncover Ambrose's secret piece by piece, all the way to the national championship at the Capital Arena.

WHAT AWAITS YOU
• More than ten hours of story in four acts, with twelve main places and many roads in between
• Opponents with their own style who adapt to your strength and slip up like real people
• Playing cards for your games: take back a blunder or let Ambrose whisper good moves to you
• Puzzle rounds and chess variants, even with fairy pieces like the falcon, the bison and the dragon
• A living world with day and night, weather, music for every place and people going about their day
• Club pins, finds and a gallery of your opponents to collect, and it goes on after the credits

BEGINNERS WELCOME
Not good at chess yet? Ambrose and the people at the club show you a lot right on the board. If you already play, you get stronger opponents.

FAIR
Buy once, get everything: no ads, no in-game purchases, no account. Your save stays on your device. After the first download the game also runs offline.
```

**Bilder:** nimmt der Hauptchat des Spiels auf, weil sie die gekaufte Spielgrafik zeigen.

## 4. Testbogen für fremde Tester

Der geschlossene Test verlangt mindestens 12 Tester über 14 Tage. Am meisten bringen Leute, die das
Buch nicht kennen: etwa vier ohne Schachkenntnisse, vier Gelegenheitsspieler, vier Vereinsspieler,
auf möglichst verschiedenen Handys.

**Nachricht an die Tester:**

```text
Hallo! Danke, dass du „Schach von Grund auf“ testest. Bitte installiere die App über den Link und lass sie 14 Tage auf dem Handy. Öffne sie an ein paar Tagen für fünf Minuten. Ich erkläre dir absichtlich nichts: Wenn etwas unklar ist, ist das genau das, was ich wissen will. Am Ende beantworte bitte die zehn Fragen, gern in Stichworten.
```

**Aufgaben (ohne Hilfe):**

1. Starte die App und tu, was dir als Erstes sinnvoll vorkommt.
2. Spiel eine Partie und sieh dir danach an, was die App dazu sagt.
3. Löse an zwei Tagen die Tagesaufgabe.
4. Schalte das Internet aus und benutze die App weiter.

**Fragen:**

1. Welches Handy benutzt du, und wie gut spielst du Schach?
2. Was hast du in der ersten Minute gedacht, wofür die App da ist?
3. An welcher Stelle wusstest du nicht weiter?
4. Was hast du gesucht und nicht gefunden?
5. War etwas langsam, zu klein oder schwer zu treffen?
6. Hast du nach einer Partie etwas Neues verstanden? Was?
7. An wie vielen Tagen hast du die App geöffnet, und warum an den anderen nicht?
8. Was würdest du als Erstes weglassen?
9. Wem würdest du sie empfehlen, wem nicht?
10. Was müsste passieren, damit du sie nach dem Test behältst?

**Auswertung:** Nennen drei oder mehr Tester dieselbe Stelle bei Frage 3 oder 4, wird sie vor der
Veröffentlichung geändert. Einzelwünsche kommen auf eine Liste.

## 5. Start auf günstigen Handys

Gemessen am 22.12.2026 mit gedrosseltem Chromium (`tests/store/startmessung.spec.ts`), leerer
Speicher, bis die Startseite der App steht:

| Gerät (nachgestellt)           | erster Start | geladen bis dahin | zweiter Start |
| ------------------------------ | ------------ | ----------------- | ------------- |
| Mittelklasse, 4G               | 0,8 s        | 0,9 MB            | 0,6 s         |
| günstig (4-fach langsamer), 4G | 1,9 s        | 0,9 MB            | 1,2 s         |
| sehr alt (6-fach), 3G          | 5,8 s        | 0,9 MB            | 1,7 s         |

Danach lädt die App im Hintergrund den Offline-Vorrat (höchstens 23,3 MB ohne Sprachpaket). Akku
und Wärme lassen sich so nicht messen; dafür dient die Testphase (Frage 5).
