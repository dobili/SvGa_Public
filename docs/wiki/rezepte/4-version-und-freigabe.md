# So erhöhst du die Version und gibst sie frei

## Ziel

Ein fertiger Stand bekommt eine neue Versionsnummer, kommt erst zum Testen auf die Beta und nach
deiner Freigabe auf `main`, die echte App unter schach-von-grund-auf.com.

## Dateien

- `app/package.json`: Feld `"version"`, etwa `"0.4.5"`; die App zeigt sie in den Einstellungen
- `app/package-lock.json`: dieselbe Nummer steht dort zweimal oben
- `docs/FORTSCHRITT.md`: neuer Absatz „Stand: … **0.4.6** für beta …“ ganz oben
- `docs/AUFGABEN_AUTOR.md`: Testpunkte für dich (Format „- [ ] N307. Text“)
- `.github/workflows/pruefen.yml`: die Prüfungen bei jedem Push

## Schritte

1. Der Weg führt über drei Zweige: **Arbeitszweig → `beta` → `main`**. Im **Arbeitszweig** entsteht die Arbeit; Helfer committen und
   pushen nicht selbst, sie übergeben an den Hauptchat (Arbeitsablauf, Punkt 6 in
   [CLAUDE.md](../../../CLAUDE.md)). Der Hauptchat führt zusammen und pusht auf **`beta`**;
   Cloudflare baut daraus die Beta mit eigener Adresse
   ([Beta-Fassung](../../spiel/BETA_ANLEITUNG.md)). **`main`** ist die veröffentlichte App.
2. Versionsnummer um eins erhöhen, in `package.json` und `package-lock.json` gleich.
3. Alle Prüfungen lokal laufen lassen (Rezept [Tests](5-tests.md)).
4. `docs/FORTSCHRITT.md` und `docs/AUFGABEN_AUTOR.md` nachtragen. Commit mit deutschem Text, der
   das Warum nennt; Push auf `beta`.
5. Auf GitHub im Reiter „Actions“ warten, bis der Lauf „Prüfen“ grün ist.
6. Du testest die Beta am Handy nach `docs/AUFGABEN_AUTOR.md` und gibst frei („N3515 ok“).
7. Erst dann kommt derselbe Stand auf `main`. Nach jedem Push auf `main` läuft zusätzlich
   „Wartung“ (`.github/workflows/wartung.yml`) und schickt das Wiki ins Dashboard.

## Prüfen

```bash
grep -n '"version"' app/package.json
cd app && npm run pruefen && npm run build
cd .. && python -m pytest -q
```

## Typische Fehler

- Version nicht erhöht: Einstellungen und `/version.json` zeigen die alte Nummer, und die
  Wartungsprüfung kann nicht erkennen, ob Cloudflare den neuen Stand ausliefert
  (`versionsdatei` in `app/vite.config.ts`).
- Nummer nur in `package.json` geändert: `package-lock.json` passt nicht mehr dazu.
- Push auf einen Helferzweig erwartet einen Bau bei Cloudflare: Nur `main` und `beta` bauen,
  andere Zweige brechen dort gewollt nach Sekunden ab (rot im Dashboard).
- Push trotz roter Prüfung: Jeder gespeicherte Stand muss alle Tests bestehen (Regel 5).
- Zweige löschen geht über den Proxy der Cloud-Sitzung nicht; das machst du auf GitHub.
