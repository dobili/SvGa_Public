# Android-Fassung (Play Store)

Stand 3.12.2026. Die App „Schach von Grund auf“ kommt als **Trusted Web Activity (TWA)** in den
Play Store, gebaut mit **Bubblewrap** (Google Chrome Labs). Die Android-App ist eine schmale Hülle:
Sie öffnet `https://schach-von-grund-auf.com/app/` in Chrome im Vollbild, ohne Adressleiste. Alles
Übrige (Offline-Betrieb über den Service Worker, Speicher, Engine, Abenteuer) ist die Web-App selbst.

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

| Datei                                         | Inhalt                                                                                                    |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `app/src/pwa/manifest.ts`                     | das Web-App-Manifest, eine Quelle für die PWA (vite.config.ts) und die Hülle                              |
| `app/src/android/twabeschreibung.ts`          | rechnet daraus die Beschreibung für Bubblewrap, den Versionscode und `assetlinks.json` (mit Test)         |
| `app/skripte/android.mjs`                     | schreibt `android/twa-manifest.json` und, nur mit Fingerabdruck, `app/public/.well-known/assetlinks.json` |
| `android/twa-manifest.json`                   | Beschreibung der Hülle (Paketname, Name, Farben, Symbole, Version, Fingerabdrücke)                        |
| `android/projekt.mjs`, `android/package.json` | erzeugt mit `@bubblewrap/core` das Gradle-Projekt nach `android/projekt/` (nie im Repository)             |
| `.github/workflows/android.yml`               | baut auf Knopfdruck ein unsigniertes AAB und APK und lädt sie als Artefakt hoch                           |

Festgelegt:

- Paketname `com.schachvongrundauf.app`; nach der ersten Veröffentlichung nicht mehr änderbar.
- Startadresse `/app/`, Gültigkeitsbereich die ganze Domain (Startseite, Impressum, Datenschutz
  bleiben in der Hülle). Immer die Leserfassung, nie die Beta.
- Versionscode aus der App-Version: Haupt·1000000 + Neben·1000 + Fehler, also 0.3.84 → 3084,
  1.0.0 → 1000000. Er wächst mit jeder Version; Neben- und Fehlerteil müssen unter 1000 bleiben.
- Kleinste Android-Version 7 (API 24), Ziel-API wie Bubblewrap 1.28 (API 36).
- Keine Benachrichtigungen, keine Berechtigungen außer Internet.

### assetlinks.json und das Hosting

Android prüft `https://schach-von-grund-auf.com/.well-known/assetlinks.json`, an der **Wurzel der
Domain**, nicht unter `/app/`. Das passt: Cloudflare liefert `app/dist/` an der Wurzel aus
(`app/wrangler.jsonc`, `assets.directory`), Vite kopiert `app/public/` samt `.well-known/` dorthin,
und Wrangler lädt versteckte Ordner mit hoch (es lässt nur `.assetsignore`, `_headers` und
`_redirects` aus). `app/public/_headers` setzt für die Datei `Content-Type: application/json` und
eine Stunde Zwischenspeicher; der Service Worker nimmt sie nicht in den Offline-Speicher.

Die Datei entsteht nur mit einem Fingerabdruck (`node skripte/android.mjs fingerabdruck …`). Ohne sie
liefert Cloudflare unter der Adresse die Startseite aus (`not_found_handling`); Android erkennt das
als fehlende Verknüpfung und zeigt die Adressleiste. Nach dem Eintragen prüfen:
`https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://schach-von-grund-auf.com&relation=delegate_permission/common.handle_all_urls`

Fingerabdrücke von Zertifikaten sind öffentlich (jede installierte App zeigt sie) und dürfen ins
Repository. Schlüssel, Keystores und Passwörter nie (`android/.gitignore` sperrt `*.keystore`,
`*.jks`).

## 3. Mitpflegen

**Neue App-Version:** Nichts zu tun. Die Hülle lädt die Web-App von der Domain; Leser bekommen jede
neue Version wie im Browser.

**Manifest geändert** (Name, Farben, Symbole, Ausrichtung): im Ordner `app/`
`node skripte/android.mjs beschreibung` ausführen und die geänderte `android/twa-manifest.json`
mitcommitten. Der Test `src/android/twabeschreibung.test.ts` schlägt fehl, solange die Datei nicht
zum Manifest passt. Ein neuer Store-Upload ist nur nötig, wenn sich etwas an der Hülle selbst ändern
soll (Symbol auf dem Startbildschirm, Startbildschirm, Farben der Leisten).

**Neuer Store-Upload** (Hülle geändert, oder einmal im Jahr, wenn Google eine höhere Ziel-API
verlangt, meist bis Ende August; dann vorher `@bubblewrap/core` in `android/package.json` anheben):

1. Auf GitHub unter Actions den Workflow „Android bauen“ von Hand starten (Zweig `main`). Er
   schreibt die Beschreibung frisch mit der Version aus `app/package.json`, erzeugt das Projekt
   und baut. Der Versionscode muss höher sein als der zuletzt hochgeladene; sonst vorher die
   App-Version erhöhen.
2. Das Artefakt „android-unsigniert“ herunterladen (`app-release.aab`).
3. Das AAB mit dem Upload-Schlüssel signieren (auf dem eigenen Rechner, JDK 17 genügt):
   `jarsigner -keystore upload.jks -signedjar schach-signiert.aab app-release.aab upload`
4. In der Play Console hochladen, zuerst im internen Test, dann in Produktion.

Neue Fingerabdrücke (etwa ein neuer Upload-Schlüssel): im Ordner `app/`
`node skripte/android.mjs fingerabdruck NAME SHA256` (gleicher NAME ersetzt den alten), dann
committen; mit dem nächsten Deploy der Website gilt er.

## 4. Schritte des Autors

1. **Play-Console-Konto** unter play.google.com/console anlegen (einmalig 25 US-Dollar,
   Identitätsprüfung mit Ausweis). Privates Konto: Vor der ersten Veröffentlichung verlangt Google
   einen geschlossenen Test mit mindestens 12 Testern über 14 Tage. Ein Organisationskonto braucht
   stattdessen eine D-U-N-S-Nummer.
2. **App anlegen:** Name „Schach von Grund auf“, Sprache Deutsch, App (nicht Spiel), kostenlos.
3. **Upload-Schlüssel erzeugen** (eigener Rechner mit JDK):
   `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`.
   Datei und Passwort an zwei getrennten sicheren Orten aufbewahren (Passwortmanager und Kopie
   außerhalb des Rechners), nie ins Repository, nie in den Chat. Geht er verloren, kann Google ihn
   auf Antrag zurücksetzen; die App selbst signiert Google (Play App Signing, beim ersten Upload
   annehmen).
4. **Erster Upload** wie in Abschnitt 3 (Workflow, signieren, interner Test).
5. **Fingerabdrücke eintragen:** Play Console, „Testen und veröffentlichen“, „App-Integrität“,
   „App-Signatur“: die SHA-256-Werte von App-Signaturschlüssel und Upload-Schlüssel an Claude
   schicken (sie sind öffentlich). Claude trägt sie mit `fingerabdruck play …` und
   `fingerabdruck upload …` ein. Danach öffnet die App ohne Adressleiste.
6. **Datenschutz:** Adresse der Datenschutzerklärung `https://schach-von-grund-auf.com/datenschutz/`;
   sie bekommt einen Satz zur Android-App (läuft in Chrome, Google Play stellt die App bereit).
7. **Formular Datensicherheit:** Daten werden nicht weitergegeben. Erhoben nur, was „Fehler melden“
   freiwillig sendet: „Nachrichten (sonstige Inhalte von Nutzern)“ und, mit Haken, „App-Infos und
   -Leistung (Diagnose)“, beide optional, Zweck „App-Funktionen“ (Fehler beheben), keine Analyse,
   verschlüsselt übertragen, Löschung auf Anfrage per E-Mail. Kein Konto, keine Werbung, kein
   Standort.
8. **Store-Eintrag:** Kurzbeschreibung (80 Zeichen), Beschreibung, Symbol 512 × 512 (aus
   `app/public/symbole/`), Vorstellungsgrafik 1024 × 500, mindestens zwei Bildschirmfotos vom
   Handy, Kategorie „Lernen“ (oder „Brettspiele“), Kontakt-E-Mail.
9. **Inhaltseinstufung** (IARC-Fragebogen): keine Gewalt, keine Käufe, kein Austausch zwischen
   Nutzern; ergibt voraussichtlich „USK ab 0“ bzw. „PEGI 3“.
10. **Zielgruppe:** Empfehlung zuerst 13 Jahre und älter. Wer jüngere Kinder wählt, fällt unter die
    Familienrichtlinie (strengere Prüfung, Angaben zu jedem Datenfluss); die App erfüllt sie
    voraussichtlich (keine Werbung, keine Daten), das lässt sich nach dem Start nachziehen.
11. Weitere Pflichtangaben der Play Console: keine Werbung, App-Zugriff ohne Anmeldung,
    Nachrichten-App nein, Gesundheits- und Finanzfunktionen nein, Behördenbezug nein.
