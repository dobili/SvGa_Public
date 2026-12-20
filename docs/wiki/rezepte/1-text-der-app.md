# So änderst du einen Text der App

## Ziel

Du änderst einen Satz, den die App zeigt, etwa eine Überschrift oder einen Knopf. Alle Texte stehen
in zwei Sprachdateien, nie im Code selbst (Regel 6 in [CLAUDE.md](../../../CLAUDE.md)).

## Dateien

- `app/src/i18n/de.json`: alle deutschen Texte, je Zeile ein Schlüssel und ein Text
- `app/src/i18n/en.json`: dieselben Schlüssel auf Englisch
- `app/src/i18n/ungenutzt.test.ts`, `en.test.ts`, `doppelt.test.ts`: Tests der Sprachdateien
- `app/vite.config.ts`, Funktion `texteInHtml`: setzt Texte in die statischen Seiten ein
- `app/index.html`, `app/en/index.html`, `app/installieren/index.html` und weitere: statische
  Seiten mit Feldern wie `{{schluessel}}`

## Schritte

1. Suche den Text, so wie du ihn in der App siehst, in `de.json`. Am Anfang derselben Zeile steht
   der Schlüssel, etwa `"werkzeug.k1-zaehlen.name": "Zählen"`.
2. Ändere nur den Text rechts vom Doppelpunkt. Der Schlüssel links bleibt gleich.
3. Steht im Text etwas in geschweiften Klammern wie `{name}`, ist das ein Platzhalter. Lass ihn
   stehen; die App setzt dort einen Wert ein.
4. Ändere denselben Schlüssel in `en.json` mit, damit die englische Fassung passt.
5. Neuer Text: Lege den Schlüssel in beiden Dateien an. Der Code ruft ihn über `t("schluessel")`
   auf (`app/src/i18n/sprache.ts`).
6. Statische Seiten (Startseite, Installieren, Impressum): Dort steht `{{schluessel}}`. Beim Bauen
   ersetzt `texteInHtml` das Feld durch den Text; Seiten unter `/en/` nehmen `en.json`.

## Prüfen

```bash
cd app
npx vitest run src/i18n      # Sprachdateien: gleiche Schlüssel, Platzhalter, keine Doppelten
npm run stil                 # Schreibweise der Dateien (Prettier)
npm run build                # bricht ab, wenn eine statische Seite einen fehlenden Schlüssel nennt
```

## Typische Fehler

- Schlüssel nur in `de.json` angelegt: `en.test.ts` meldet ihn als fehlend in `en.json`.
- Platzhalter auf Englisch anders geschrieben (`{Name}` statt `{name}`): `en.test.ts` schlägt an.
- Neuer Schlüssel, den kein Code benutzt: `ungenutzt.test.ts` meldet ihn. Text löschen oder im Code
  verwenden.
- Derselbe Schlüssel zweimal in einer Datei: `doppelt.test.ts` meldet ihn; sonst gewänne still der
  letzte.
- Vergessenes Komma am Zeilenende: Die Datei ist kein gültiges JSON mehr, alle Tests brechen ab.
- Texte des Schach-Abenteuers stehen nicht hier, sondern in `inhalte/abenteuer/texte/de.json`.

Mehr: [Wo finde ich …?](../../codefuehrer/5-wo-finde-ich.md)
