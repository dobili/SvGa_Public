# Android-Apps (Play Store)

Stand 3.12.2026. Aus der einen Web-App entstehen **zwei Android-Apps** im Play Store, beide als
**Trusted Web Activity (TWA)**, gebaut mit **Bubblewrap** (Google Chrome Labs):

| App                        | Paketname                         | Startadresse                                 | Inhalt                                                             |
| -------------------------- | --------------------------------- | -------------------------------------------- | ------------------------------------------------------------------ |
| „Schach von Grund auf“     | `com.schachvongrundauf.app`       | `schach-von-grund-auf.com/app/?fassung=buch` | die Buch-App; das Spiel ist nirgends zu sehen und nicht erreichbar |
| „Chessfare“ (Spiel allein) | `com.schachvongrundauf.chessfare` | `chessfare.schach-von-grund-auf.com/app/`    | startet gleich im Schach-Abenteuer, ohne Leiste der Buch-App       |

Jede Android-App ist eine schmale Hülle: Sie öffnet ihre Startadresse in Chrome im Vollbild, ohne
Adressleiste. Alles Übrige (Offline-Betrieb über den Service Worker, Speicher, Engine, Abenteuer)
ist die Web-App selbst. Im Browser und in der installierten PWA gilt auf schach-von-grund-auf.com
ohne Parameter die Fassung `voll` wie bisher.

Seit 3.12.2026 abends zeigt Chessfare auf die **eigene Spielseite**
(`chessfare.schach-von-grund-auf.com`, bis der Autor eine Adresse wählt; einzige Stelle im Code:
`SPIELDOMAIN` in `app/src/android/twabeschreibung.ts`). Sie ist ein zweiter Worker aus derselben
Codebasis, gebaut mit `npm run build:chessfare` (`APP_FASSUNG=spiel`: dort ist `spiel` die
Fassung ohne Parameter, Manifest und Symbole von Chessfare). So hängt die Spiel-App nicht davon
ab, dass das Spiel auf `main` liegt. Einrichtung: `docs/spiel/CHESSFARE_WEB.md`.

### Die Fassung

`app/src/pwa/fassung.ts` erkennt sie beim Start: zuerst der Parameter `fassung` der Adresse, nach
einem Neuladen ohne Parameter der im Sitzungsspeicher des Tabs gemerkte Wert, sonst der Verweis
`android-app://<Paketname>`, den Android beim Start aus einer Hülle setzt; ohne alles die
Standardfassung des Baus (`voll`, auf der Spielseite `spiel`).
Gemerkt wird im Sitzungsspeicher (sessionStorage), nicht im Gerätespeicher: Beide Hüllen teilen
sich die Herkunft und damit den Gerätespeicher, die Fassung darf nicht in die andere App überlaufen.

- `buch`: Kein Reiter „Abenteuer“, keine Karte auf „Spielen“, kein Sprung `#abenteuer`, kein
  Abenteuer im Adminmenü. Ein gesicherter Navigationsstapel endet vor der ersten Ansicht des Spiels.
  Das Spielpaket lädt die App ohnehin nur auf Wunsch, hier also nie.
- `spiel`: Ganz unten im Navigationsstapel liegt die Abenteuer-Ansicht (`app/fassungsstapel.ts`).
  Jeder Start beginnt mit Startbild und Hauptmenü des Spiels; „Zurück zur App“ fehlt in Haupt- und
  Spielmenü. Die Zurück-Taste auf der untersten Ansicht schließt die Android-App, statt in die
  Buch-App zu führen. Der Navigationsstapel wird nicht gesichert, damit die Buch-App nach dem
  Spielen dort weitermacht, wo der Leser war.
- `voll`: unverändert (Reiter „Abenteuer“ nur in der Beta, solange der Autor das so will).

**Getrennter Speicher (seit 3.12.2026 abends):** Die beiden Apps laufen auf verschiedenen
Herkünften und haben deshalb je eigene IndexedDB, Gerätespeicher und Offline-Dateien. Bis dahin
teilten sie sich `schach-von-grund-auf.com`. Folgen: Spielstände der Chessfare-App sind nicht in
der Buch-App und umgekehrt; „Alle Daten löschen“ trifft nur die eigene App; Engine und Daten liegen
bei zwei installierten Apps zweimal auf dem Gerät. Übertrag nur über eine Sicherung (siehe
`docs/spiel/CHESSFARE_WEB.md`, Abschnitt „Speicher“). Die Fassung im Sitzungsspeicher bleibt
trotzdem richtig, sie schadet auf getrennten Herkünften nicht.

**Links:** Jede App meldet sich für alle Adressen ihrer Domain an. Links zu
`schach-von-grund-auf.com` öffnet die Buch-App, Links zu `chessfare.schach-von-grund-auf.com` die
Spiel-App; Android fragt nicht mehr, womit er öffnen soll.

## 1. Die Wahl: Bubblewrap statt Capacitor

| Frage            | Trusted Web Activity (Bubblewrap)                                   | Capacitor                                                                 |
| ---------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Neue App-Version | kommt wie im Browser von selbst, ohne neuen Store-Upload            | jede Version als neues Paket durch die Prüfung des Play Stores            |
| Codebasis        | eine; die Hülle wird aus dem Web-Manifest gerechnet                 | zweite Auslieferung (Dateien im APK), eigenes Android-Projekt im Repo     |
| Laufzeit         | Chrome des Geräts, wie die getestete PWA (Playwright Chromium)      | System-WebView: andere Fehler, eigene Speicherorte, Service Worker anders |
| Offline          | Service Worker der PWA, schon vorhanden und getestet                | Dateien im Paket, eigener Update-Weg                                      |
| Größe            | unter 2 MB                                                          | ganze App samt Engine und Daten im Paket                                  |
| Pflege           | Hülle ändert sich selten (Symbole, Farben, Ziel-API einmal im Jahr) | Plugins, Gradle, Android Studio bei jeder Version                         |
| Spielstand       | derselbe Speicher wie die installierte PWA in Chrome                | getrennter Speicher in der WebView                                        |

Capacitor lohnt sich, wenn eine App native Schnittstellen braucht (Käufe, Push, Sensoren). Die App
braucht keine davon; sie ist bereits eine vollständige, offlinefähige PWA. Deshalb die TWA.

Grenzen der TWA: Ohne Chrome (oder einen anderen TWA-fähigen Browser) öffnet die Hülle die Seite als
Custom Tab (`fallbackType: customtabs`), also mit schmaler Leiste. Stimmt `assetlinks.json` nicht,
zeigt Android ebenfalls eine Adressleiste; die App läuft dann trotzdem.

## 2. Aufbau

| Datei                                           | Inhalt                                                                                                              |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `app/src/pwa/manifest.ts`                       | das Web-App-Manifest, eine Quelle für die PWA (vite.config.ts) und die Hüllen                                       |
| `app/src/pwa/fassung.ts`                        | Fassung `voll`, `buch`, `spiel` erkennen; Paketnamen beider Apps (mit Test)                                         |
| `app/src/app/fassungsstapel.ts`                 | Anfangsstapel je Fassung und das Netz, das ihn hält (mit Test; e2e `abenteuer-fassung.spec.ts`)                     |
| `app/src/android/twabeschreibung.ts`            | rechnet je App die Beschreibung für Bubblewrap, den Versionscode und `assetlinks.json` (mit Test)                   |
| `app/skripte/android.mjs`                       | schreibt `android/twa-manifest-<fassung>.json` und, nur mit Fingerabdruck, `app/public/.well-known/assetlinks.json` |
| `android/twa-manifest-buch.json`, `-spiel.json` | Beschreibung je Hülle (Paketname, Name, Startadresse, Farben, Symbole, Version, Fingerabdrücke)                     |
| `android/projekt.mjs`, `android/package.json`   | erzeugt mit `@bubblewrap/core` das Gradle-Projekt nach `android/projekt-<fassung>/` (nie im Repository)             |
| `.github/workflows/android.yml`                 | baut auf Knopfdruck beide Apps (Matrix) als unsignierte AAB und APK und lädt sie als Artefakte hoch                 |

Festgelegt:

- Paketnamen `com.schachvongrundauf.app` (Buch-App, der bisherige Name) und
  `com.schachvongrundauf.chessfare` (Spiel); nach der ersten Veröffentlichung nicht mehr änderbar.
- Startadressen `https://schach-von-grund-auf.com/app/?fassung=buch` und
  `https://chessfare.schach-von-grund-auf.com/app/`, Gültigkeitsbereich jeweils die ganze Domain
  (Startseite, Impressum, Datenschutz bleiben in der Hülle). Die Buch-App zeigt, was auf `main`
  ausgeliefert ist; die Spiel-App, was der Worker „chessfare“ ausliefert (vorerst der Zweig `beta`).
- Name der Spiel-App „Chessfare“, Symbole aus dem Manifest der Spielseite (Monogramm „C“, Fassung
  „holz weich“, Wahl des Autors 28.11.2026); die Buch-App behält den Springer. Farben gleich.
- Versionscode aus der App-Version: Haupt·1000000 + Neben·1000 + Fehler, also 0.3.84 → 3084,
  1.0.0 → 1000000. Er wächst mit jeder Version; Neben- und Fehlerteil müssen unter 1000 bleiben.
- Kleinste Android-Version 7 (API 24), Ziel-API wie Bubblewrap 1.28 (API 36).
- Keine Benachrichtigungen, keine Berechtigungen außer Internet.

### assetlinks.json und das Hosting

Android prüft `https://<Domain>/.well-known/assetlinks.json`, an der **Wurzel der Domain**, nicht
unter `/app/`: für die Buch-App auf `schach-von-grund-auf.com`, für Chessfare auf
`chessfare.schach-von-grund-auf.com`. Beide Worker liefern dasselbe `dist/` aus, also dieselbe
Datei mit beiden Apps; ein Eintrag für die jeweils andere App schadet nicht. Das passt: Cloudflare liefert `app/dist/` an der Wurzel aus
(`app/wrangler.jsonc`, `assets.directory`), Vite kopiert `app/public/` samt `.well-known/` dorthin,
und Wrangler lädt versteckte Ordner mit hoch (es lässt nur `.assetsignore`, `_headers` und
`_redirects` aus). `app/public/_headers` setzt für die Datei `Content-Type: application/json` und
eine Stunde Zwischenspeicher; der Service Worker nimmt sie nicht in den Offline-Speicher.

Es gibt eine Datei; sie enthält einen Eintrag je App mit deren
Fingerabdrücken (eine App ohne eingetragenen Fingerabdruck fehlt darin noch). Die Datei entsteht
nur mit einem Fingerabdruck (`node skripte/android.mjs fingerabdruck …`). Ohne sie
liefert Cloudflare unter der Adresse die Startseite aus (`not_found_handling`); Android erkennt das
als fehlende Verknüpfung und zeigt die Adressleiste. Nach dem Eintragen prüfen:
`https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://schach-von-grund-auf.com&relation=delegate_permission/common.handle_all_urls`
und dasselbe mit `source.web.site=https://chessfare.schach-von-grund-auf.com`.

Fingerabdrücke von Zertifikaten sind öffentlich (jede installierte App zeigt sie) und dürfen ins
Repository. Schlüssel, Keystores und Passwörter nie (`android/.gitignore` sperrt `*.keystore`,
`*.jks`).

## 3. Mitpflegen

**Neue App-Version:** Nichts zu tun. Die Hülle lädt die Web-App von der Domain; Leser bekommen jede
neue Version wie im Browser.

**Manifest geändert** (Name, Farben, Symbole, Ausrichtung): im Ordner `app/`
`node skripte/android.mjs beschreibung` ausführen (schreibt beide Beschreibungen; einzeln mit
`--fassung buch|spiel`) und die geänderten `android/twa-manifest-*.json` mitcommitten. Der Test `src/android/twabeschreibung.test.ts` schlägt fehl, solange die Datei nicht
zum Manifest passt. Ein neuer Store-Upload ist nur nötig, wenn sich etwas an der Hülle selbst ändern
soll (Symbol auf dem Startbildschirm, Startbildschirm, Farben der Leisten).

**Neuer Store-Upload** (Hülle geändert, oder einmal im Jahr, wenn Google eine höhere Ziel-API
verlangt, meist bis Ende August; dann vorher `@bubblewrap/core` in `android/package.json` anheben):

1. Auf GitHub unter Actions den Workflow „Android bauen“ von Hand starten (Zweig `main`). Er
   baut beide Apps nebeneinander: schreibt je die Beschreibung frisch mit der Version aus
   `app/package.json`, erzeugt das Projekt und baut. Beide Apps tragen denselben Versionscode;
   er muss höher sein als der zuletzt hochgeladene der jeweiligen App, sonst vorher die
   App-Version erhöhen.
2. Die Artefakte „android-buch-unsigniert“ und „android-spiel-unsigniert“ herunterladen (je
   `app-release.aab`).
3. Jedes AAB mit dem Upload-Schlüssel signieren (auf dem eigenen Rechner, JDK 17 genügt), etwa
   `jarsigner -keystore upload.jks -signedjar chessfare-signiert.aab app-release.aab upload`.
   Ein Upload-Schlüssel darf für beide Apps gelten; Google signiert jede App mit eigenem Schlüssel.
4. In der Play Console in den richtigen App-Eintrag hochladen (Paketname prüfen), zuerst im
   internen Test, dann in Produktion.

Neue Fingerabdrücke (etwa ein neuer Upload-Schlüssel): im Ordner `app/`
`node skripte/android.mjs fingerabdruck buch|spiel NAME SHA256` (gleicher NAME ersetzt den alten
dieser App), dann committen; mit dem nächsten Deploy der Website gilt er. `assetlinks.json` enthält
danach die Einträge beider Apps.

## 4. Schritte des Autors

1. **Play-Console-Konto** unter play.google.com/console anlegen (einmalig 25 US-Dollar,
   Identitätsprüfung mit Ausweis). Privates Konto: Vor der ersten Veröffentlichung verlangt Google
   einen geschlossenen Test mit mindestens 12 Testern über 14 Tage. Ein Organisationskonto braucht
   stattdessen eine D-U-N-S-Nummer.
2. **Zwei Apps anlegen:** „Schach von Grund auf“ (Sprache Deutsch, App, nicht Spiel, kostenlos)
   und „Chessfare“ (Spiel, Kategorie etwa „Brettspiele“ oder „Lernspiele“,
   kostenpflichtig, Entscheidung des Autors vom 22.12.2026). **Den Preis vor der ersten
   Veröffentlichung setzen:** Einmal kostenlos angeboten, lässt sich eine App nie mehr
   kostenpflichtig machen (`docs/STORE_AUFTRITT.md`, Abschnitt 1). Jede hat
   einen eigenen Store-Eintrag mit Beschreibung, Bildern, Inhaltseinstufung und Formular
   Datensicherheit; die Angaben unten gelten für beide. Bei einem privaten Konto braucht jede App
   ihren eigenen geschlossenen Test (12 Tester, 14 Tage).
3. **Upload-Schlüssel erzeugen** (eigener Rechner mit JDK):
   `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`.
   Datei und Passwort an zwei getrennten sicheren Orten aufbewahren (Passwortmanager und Kopie
   außerhalb des Rechners), nie ins Repository, nie in den Chat. Geht er verloren, kann Google ihn
   auf Antrag zurücksetzen; die App selbst signiert Google (Play App Signing, beim ersten Upload
   annehmen).
4. **Erster Upload** wie in Abschnitt 3 (Workflow, signieren, interner Test), je App.
5. **Fingerabdrücke eintragen:** Play Console, je App „Testen und veröffentlichen“,
   „App-Integrität“, „App-Signatur“: die SHA-256-Werte von App-Signaturschlüssel und
   Upload-Schlüssel an Claude schicken, mit dem Namen der App (sie sind öffentlich). Claude trägt
   sie mit `fingerabdruck buch play …`, `fingerabdruck spiel play …` usw. ein. Danach öffnen beide
   Apps ohne Adressleiste.
6. **Datenschutz:** Adresse der Datenschutzerklärung `https://schach-von-grund-auf.com/datenschutz/`;
   sie bekommt einen Satz zur Android-App (läuft in Chrome, Google Play stellt die App bereit).
7. **Formular Datensicherheit:** Daten werden nicht weitergegeben. Erhoben nur, was „Fehler melden“
   freiwillig sendet: „Nachrichten (sonstige Inhalte von Nutzern)“ und, mit Haken, „App-Infos und
   -Leistung (Diagnose)“, beide optional, Zweck „App-Funktionen“ (Fehler beheben), keine Analyse,
   verschlüsselt übertragen, Löschung auf Anfrage per E-Mail. Kein Konto, keine Werbung, kein
   Standort.
8. **Store-Einträge** (fertige Texte und Bilder: `docs/STORE_AUFTRITT.md`): je App Kurzbeschreibung (80 Zeichen), Beschreibung, Symbol 512 × 512 (vorerst
   für beide aus `app/public/symbole/`; für Chessfare besser ein eigenes), Vorstellungsgrafik
   1024 × 500, mindestens zwei Bildschirmfotos vom Handy, Kategorie (Buch-App „Lernen“, Chessfare
   „Brettspiele“), Kontakt-E-Mail.
9. **Inhaltseinstufung** (IARC-Fragebogen): keine Gewalt, keine Käufe, kein Austausch zwischen
   Nutzern; ergibt voraussichtlich „USK ab 0“ bzw. „PEGI 3“.
10. **Zielgruppe:** Empfehlung zuerst 13 Jahre und älter. Wer jüngere Kinder wählt, fällt unter die
    Familienrichtlinie (strengere Prüfung, Angaben zu jedem Datenfluss); die App erfüllt sie
    voraussichtlich (keine Werbung, keine Daten), das lässt sich nach dem Start nachziehen.
11. Weitere Pflichtangaben der Play Console: keine Werbung, App-Zugriff ohne Anmeldung,
    Nachrichten-App nein, Gesundheits- und Finanzfunktionen nein, Behördenbezug nein.

## Test-APK zum direkten Installieren (3.12.2026)

Android installiert keine unsignierte App, auch nicht im Entwicklermodus. Jeder Lauf von „Android
bauen“ legt deshalb zusätzlich je App das Artefakt `android-<fassung>-testinstallation` ab: eine APK,
signiert mit einem Schlüssel, der im Lauf entsteht und danach verworfen wird (nicht der
Upload-Schlüssel). Installation: Zip aus Actions laden, die APK aufs Handy, öffnen, „Aus dieser
Quelle zulassen“. Ein neuer Testbau ersetzt den alten erst nach dem Deinstallieren (anderer
Schlüssel). Ohne passenden Fingerabdruck in assetlinks.json zeigt die App oben eine schmale
Adresszeile; sonst verhält sie sich wie die spätere Store-App. Die Spiel-App braucht die Spielseite
(chessfare.schach-von-grund-auf.com) erst eingerichtet.
