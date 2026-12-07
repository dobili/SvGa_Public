# Schach-Abenteuer – Überblick

Stand: 7.12.2026 (Beta 0.3.143). Diese Seite ist der Einstieg ins Wiki des Spiels. Sie sagt in
wenigen Absätzen, was das Schach-Abenteuer ist, wie es mit der Schach-App zusammenhängt, was alles
dazugehört und wo die Einzelheiten stehen.

## Was das Spiel ist

Ein Erzählspiel im Pixelstil, in dem Schach die Handlung trägt. Der Held oder die Heldin (beim
Start wählbar) zieht mit der Mutter in die Kleinstadt Maple Falls, findet auf dem Dachboden ein
altes Brett und weckt den Geist Ambrose Whitlock, der seit 1866 auf das Ende einer Partie wartet.
Von dort führt die Reise in vier Akten durch zwölf Orte bis zur Landesmeisterschaft in der Capital
Arena. Unterwegs spielt der Held Partien gegen Clubchefs, Straßengegner, Freunde und einen Rivalen
(Victor oder Victoria, im ersten Spiel ausgelost), löst Aufgabenrunden, sammelt Spielkarten, Funde
und Clubnadeln und erfährt nach und nach, was Ambrose mit der Familie Hale verbindet.

## Ziel

- **Schach lernen, ohne dass es nach Lernen aussieht.** Die Gegner spielen auf der Stärke des
  Lesers (eigene Abenteuerwertung, Regelwerk R2, R3), machen Fehler nach Profil und werden mit der
  Geschichte stärker. Die Lektionen stecken in Dialogen (oft mit einem kleinen Brett, auf dem die
  Figur zeigt, was sie meint), Spielkarten und Aufgabenrunden.
- **Eine Geschichte, die für sich steht.** Das Spiel braucht das Buch nicht; Buchinhalt kommt nur
  als gesammelte Seiten vor (Entscheidung vom 13.11.2026).
- **Auf dem Handy spielbar.** Joystick und Aktionsknopf, hoch und quer, kurze Wege, offline nach
  dem ersten Laden, Ton als Nachladepaket je Akt.

## Was zum Spiel gehört

- **Die Welt lebt nach einer Uhr.** Eine eigene Spieluhr (ein Spieltag dauert zwei echte
  Stunden) färbt das Licht von Morgen bis Nacht. Die Figuren haben Tagesabläufe: Sie arbeiten,
  ruhen auf einer Bank, schlafen. Warten und Schlafen zeigt ein Zeitraffer.
- **Figuren kommen und gehen sichtbar.** Wer auftritt, kommt durch eine Tür oder über den
  Kartenrand; wer geht, geht hinaus. Hauptfiguren sprechen den Helden an, wenn er an ihnen
  vorbeiläuft. Begleiter wie Juno gehen hinter ihm her, auch über Kartenwechsel. Ambrose erscheint
  neben dem Helden, wenn er etwas sagt, und bemerkt an Blickpunkten, was für einen Mann von 1866
  neu ist. Beschreibt der Text etwas auf der Karte, schwenkt die Kamera dorthin.
- **Wegsperren.** An drei Stellen versperrt ein Testteam den Weg und lässt den Helden erst nach
  einer kurzen Stellung durch (Seite „Wegsperren“).
- **Herausforderer.** Die Bots der Schach-App wohnen in der Welt und spielen dort so stark wie in
  der App (Seite „Botbegegnungen“).
- **Nach dem Abspann.** Sieben kleine Abenteuer, die über den Poststapel bei Mama beginnen, ein
  Gegner des Tages, ein Tagesrätsel, Saisonturniere im Winter und Sommer und „Neues Spiel+“ für
  einen zweiten Durchlauf mit stärkeren Gegnern (Seite „Nach dem Abspann“).
- **Sammeln und Rückblick.** Erfolge, eine Gegnergalerie mit Bilanz und Revanche, Sammelziele und
  „Was bisher geschah“ im Tagebuch, mehrere Spielstände im Hauptmenü.
- **Schachvarianten.** An einigen Tischen wird anders gespielt, auch mit Märchenfiguren (Falke,
  Bison, Drache).

## Wie es gebaut ist

- **Teil der App, aber getrennt.** Das Spiel liegt in `app/src/abenteuer/` und wird als eigener
  Baustein erst auf Wunsch geladen (Modulgrenze in `schnittstelle/modul.ts`). Partien und
  Aufgabenrunden spielt es mit Brett, Engine und Trainern der App; der Spielstand ist das Feld
  `abenteuer` der Nutzerdaten.
- **Auch für sich allein.** Derselbe Code baut mit `npm run build:chessfare` die eigene Spielseite
  „Chessfare“: Sie startet gleich ins Spiel und zeigt auch die Menüs im Spielstil. Das Spielpaket
  lässt sich dort nachladen und wieder vom Gerät löschen.
- **Inhalte als Daten.** Gegner, Quests, Orte, Funde, Läden, Tagesabläufe und Texte liegen als JSON
  in `inhalte/abenteuer/`, die Dialoge als Ink, die Karten als Szenenbeschreibungen, aus denen die
  Pipeline Tiled-Karten baut.
- **Grafik und Ton privat.** Gekaufte Grafik (LimeZu-Lizenz), mit Gemini erzeugte Bilder, Figuren
  und Tiere aus PixelLab, Musik und Porträts liegen im privaten Repository und kommen beim Bau ins
  Zusatzpaket; ohne sie zeigt das Spiel Platzhalter. Gemini erzeugt nur Bilder; geprüft und
  beurteilt werden sie von Claude (Regel 7a).
- **Sehr viele Prüfungen.** Werkzeuge in `pipeline/abenteuer/` prüfen Karten, Kollision und
  Zeichentiefe, Übergänge, Sprache, ob Dialoge zur Karte passen, und den ganzen Spielverlauf
  (Gesamtsimulation). Die meisten laufen als Dauertest mit, der nur „0 Befunde“ durchlässt. Dazu
  spielt ein Spieler-Durchlauf im echten Browser das Spiel nur mit Spielereingaben.

## Wo was steht

- Figuren, Akte und Szenen: Seite „Story-Bibel (Überblick)“.
- Orte und Wege: Seite „Welt“.
- Regeln (Wertung, Nadeln, Karten, Aufgabenrunden): Seite „Regelwerk“.
- Wie Karten gebaut und geprüft werden: „Kartenregeln“, „Kartenprüfung“ und „Karteneditor“.
- Spielinhalte im Einzelnen: „Wegsperren (Testteam)“, „Botbegegnungen“, „Nach dem Abspann“.
- Die Vorschau für den Autor: „Beta-Fassung“.
- Alle Entscheidungen zum Spiel: Bereich „Entscheidungen“; der neueste Stand: „Fortschritt des
  Spiels“.
- Code: die Codeführer (Oberwelt, Dialog und Ink, Ton, Paket, Regeln und Spielstand, Kartenbau,
  Prüfwerkzeuge, Simulation, Editor, Dialog gegen Karte, Kollision und Tiefe, Bilder, Proben und
  Spieler-Durchlauf, Spielinhalte), die Module je Ordner, die Werkzeuge der Pipeline nach Gruppen
  und die Begriffe des Spiels.
