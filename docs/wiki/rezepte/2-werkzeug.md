# So änderst du ein Werkzeug oder ergänzt eines

## Ziel

Du änderst, was ein Werkzeug des Buches (Zählen, Röntgen, Planfragen …) an einer Stellung findet,
oder du legst ein neues Werkzeug an. Werkzeuge rechnen ohne Engine, nur mit den Regeln des Buches.

## Dateien

- `app/src/analyse/k<Kapitel>-<name>.ts`: ein Werkzeug je Datei, etwa `k1-zaehlen.ts`
- `app/src/analyse/k<Kapitel>-<name>.test.ts`: seine Tests mit Buchabbildungen
- `app/src/analyse/werkzeug.ts`: gemeinsame Form aller Werkzeuge
- `app/src/analyse/register.ts`: Verzeichnis, in dem jedes Werkzeug angemeldet ist
- `app/src/analyse/stellungsprofil.ts`: gemeinsame Grundlagen je Stellung
- `app/src/analyse/__referenz__/werkzeuge.txt`: festgehaltene Ergebnisse an allen Abbildungen
- `app/src/i18n/de.json`, `en.json`: Name, Regel und Erklärung unter `werkzeug.<id>.…`

## Schritte

1. Lies die Tabelle in [analyse/README.md](../../../app/src/analyse/README.md) und finde die Datei
   des Werkzeugs. Die Rechnung selbst liegt oft in `app/src/schach/`.
2. Ändere die Regel. Schreib im Kommentar dazu, woher sie im Buch kommt (Regel 3 in
   [CLAUDE.md](../../../CLAUDE.md), etwa „Regel: Kapitel 1, Zählen von Angreifern und
   Verteidigern“).
3. Ergänze im Test eine Abbildung, an der die Änderung sichtbar wird. Die Stellungen kommen aus
   den Buchdaten `app/public/daten/de/a1/kapNN.json`; erfinde keine eigenen.
4. Neues Werkzeug: Datei `kN-name.ts` anlegen, ein Objekt vom Typ `Werkzeug` mit `id`, `kapitel`,
   `name`, `regel`, `erklaerung`, `art`, `braucht` und `berechne` ausfüllen, in der Liste
   `WERKZEUGE` in `register.ts` eintragen und die drei Texte in beiden Sprachdateien anlegen.
5. Das Kapitel im Feld `kapitel` sagt, ab wann der Leser das Werkzeug sieht (`werkzeugeFuer`).

## Prüfen

```bash
cd app
npx vitest run src/analyse                                # alle Werkzeugtests
npx vitest run src/analyse/referenzergebnisse.test.ts     # zeigt, an welchen Abbildungen sich etwas verschob
npx vitest run src/analyse/referenzergebnisse.test.ts -u  # nur wenn die Verschiebung gewollt ist
npm run pruefen                                           # Typen, Stil, alle Komponententests
```

## Typische Fehler

- `referenzergebnisse.test.ts` schlägt an: Eine Änderung hat Ergebnisse an anderen Abbildungen
  verschoben. Erst ansehen, dann mit `-u` neu schreiben und im Commit begründen.
- Werkzeug angelegt, aber nicht in `register.ts` eingetragen: Es erscheint nirgends.
- Markierungen ohne Legende: `register.test.ts` verlangt für jedes Werkzeug eine Legende.
- Fehler oder zu langsam an einer Abbildung: `alleAbbildungen.test.ts` lässt die Werkzeuge über
  alle Abbildungen laufen; Werkzeuge der Art „E“ müssen unter 50 Millisekunden bleiben.
- Das Werkzeug widerspricht dem Buch: Dann nicht das Buch „korrigieren“, sondern als Befund an
  den Autor melden (Regel 1).

Mehr: [Die Ordner, Abschnitt analyse](../../codefuehrer/3-ordner.md) und
[Weg 4.2](../../codefuehrer/4-ablaeufe.md)
