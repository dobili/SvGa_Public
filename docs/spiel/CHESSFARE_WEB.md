# Chessfare als eigene Web-App (Spielseite)

Stand: 3.12.2026 abends (Wunsch des Autors: „Standalone-Version des Spiels, die technologisch
genauso funktioniert wie bisher auf Beta, mit eigener Internetadresse“).

Chessfare läuft zusätzlich als eigene installierbare Web-App (PWA, offline, Updates wie die Beta)
unter einer eigenen Adresse. Sie entsteht aus derselben Codebasis wie die Buch-App und die Beta;
nur der Bau ist ein anderer:

| Was                    | Buch-App und Beta (`wrangler.jsonc`) | Spielseite Chessfare (`wrangler.chessfare.jsonc`)                      |
| ---------------------- | ------------------------------------ | ---------------------------------------------------------------------- |
| Worker bei Cloudflare  | `schach-von-grund-auf`               | `chessfare`                                                            |
| Bau                    | `npm run build`                      | `npm run build:chessfare` (`APP_FASSUNG=spiel`)                        |
| Adresse                | `schach-von-grund-auf.com`           | `chessfare.com` (seit 8.12.2026; alte Adresse leitet / um)             |
| `/`                    | Startseite des Buches                | Spielseite (deutsch, `/en/` englisch), siehe Abschnitt „Domains“ unten |
| `/app/` ohne Parameter | Buch-App (Fassung `voll`)            | gleich das Schach-Abenteuer (Fassung `spiel`)                          |
| Manifest               | „Schach von Grund auf“, Springer     | „Chessfare“ (aus `beta` gebaut: „Chessfare (Beta)“), Monogramm „C“     |
| Zweig                  | `main` (App), `beta` (Vorschau)      | vorerst `beta`, später `main`                                          |

Im Code:

- `app/vite.config.ts`: `APP_FASSUNG` (voll, buch, spiel; ein Tippfehler bricht den Bau ab) wird
  zu `__STANDARDFASSUNG__`; das Plugin „spielseiten“ ersetzt im Spielbau `/` durch
  `app/src/startseite/chessfare.html` und stellt Titel und Symbole von `/app/` auf Chessfare
  (`app/src/startseite/spielbau.ts`). Das Manifest kommt aus `pwaManifest(BETA, FASSUNG)`
  (`app/src/pwa/manifest.ts`).
- `app/src/pwa/fassung.ts`: Adresse (`?fassung=`), Sitzungsspeicher und Android-Verweis gehen
  weiter vor; erst ohne alles gilt die Standardfassung des Baus.
- Symbole: `app/public/symbole/chessfare-192.png` (aus 512 verkleinert),
  `chessfare-512.png`, `chessfare-maskierbar-512.png`, `chessfare-apple-touch-icon.png` (180),
  alle aus der gewählten Fassung „holz weich“ (28.11.2026).
- Prüfung: `src/pwa/manifest.test.ts`, `src/startseite/spielbau.test.ts`, `src/pwa/fassung.test.ts`;
  Oberfläche `tests/e2e/abenteuer-chessfare.spec.ts`, nur gegen den Spielbau
  (`APP_FASSUNG=spiel npm run build`, dann `CHESSFARE_BAU=1 npx playwright test abenteuer-chessfare`);
  CI baut die Buch-App und überspringt die Datei.
- Ohne Buch (Auftrag des Autors 14.12.2026): Texte mit Buchbezug haben eine neutrale Schwester
  „<schluessel>.ohneBuch“, die `tFassung` (`app/src/i18n/fassungstext.ts`) in Chessfare nimmt;
  `nurSpiel()` blendet Meldeart „Fehler im Buch“, Datenstand, Installationsseite, Ringfeier,
  Startanimation und Sprünge ins Buch aus. Dauertests: `src/i18n/fassungstext.test.ts` und in
  `abenteuer-chessfare.spec.ts` „kein Buch: …“ (Schirme aus „Daten und Rechtliches“, Ausnahmen
  mit Grund im Test). Impressum und Datenschutz stehen im Spielbau ohne Buchteile da
  (`src/startseite/spielrecht.ts`, Ersetzungen auf denselben Seiten, der Bau bricht ab, wenn eine
  nicht genau einmal trifft); Manifest und Beschreibung von `/app/`: „Chessfare, das
  Schach-Abenteuer“ (Entscheidung des Autors 14.12.2026).

## Einmalig einrichten (Autor, Cloudflare-Dashboard)

1. **Worker anlegen:** Workers & Pages › „Create“ › „Import a repository“ › GitHub
   `dobili/SvGa_Public` wählen.
2. **Bauwerte:**
   - Project name: `chessfare` (muss zum Namen in `wrangler.chessfare.jsonc` passen).
   - Production branch: `beta` (die Spielseite folgt technisch der Beta; später auf `main`
     umstellbar, dann heißt sie ohne „(Beta)“).
   - Path (Root directory): `app`
   - Build command: `npm ci && npm run build:chessfare`
   - Deploy command: `npx wrangler deploy --config wrangler.chessfare.jsonc`
   - Vorschau-Builds anderer Zweige („Non-production branch builds“): aus. Nicht nötig, und jeder
     Push auf andere Zweige baute sonst ein zweites Mal.
3. **Variablen und Geheimnisse** (Settings › Variables and Secrets, und für den Bau unter
   Settings › Build › Variables): dieselben Namen wie beim Worker `schach-von-grund-auf`, mit
   denselben Werten:
   - für den Bau: `NODE_VERSION` (= 22) und `GRAFIK_TOKEN` (ohne ihn baut die Spielseite mit
     Platzhaltergrafik);
   - für den Worker: `TURNSTILE_SECRET`, `RESEND_KEY`, `MAIL_AN`, `MAIL_VON`,
     `BERICHT_SCHLUESSEL` (soweit beim Buch-Worker gesetzt).
     Datenbank (`svga-admin`) und Access-Werte stehen schon in `wrangler.chessfare.jsonc`: „Fehler
     melden“ und Absturzberichte der Spielseite landen im selben Dashboard.
4. **Adresse:** Workers & Pages › `chessfare` › Settings › „Domains & Routes“ › „Add“ › „Custom
   domain“ › `chessfare.schach-von-grund-auf.com`. Cloudflare legt den DNS-Eintrag selbst an (die
   Domain liegt schon bei Cloudflare); das Zertifikat kommt nach wenigen Minuten.
5. **Optional, solange das Spiel nicht öffentlich sein soll:** Zero Trust › Access › Applications ›
   „Add an application“ › Self-hosted, Domain `chessfare.schach-von-grund-auf.com`, Policy Allow
   mit deiner E-Mail, Session duration ein Monat (wie bei der Beta). Achtung: Eine Android-App
   (Chessfare im Play Store) kommt durch Access nicht durch; vor der Veröffentlichung Access
   wieder entfernen.
6. **Prüfen:** `https://chessfare.schach-von-grund-auf.com/` zeigt die Spielseite mit „Spielen“;
   `/app/` beginnt mit dem Titelbild von Chessfare; `/manifest.webmanifest` heißt „Chessfare“.
   Am Handy „Zum Startbildschirm“: Das Symbol ist das „C“ mit dem goldenen Bauern.

## Nur die App: app.chessfare.com (26.12.2026)

Die Android-Hülle (`docs/ANDROID.md`) zeigt auf eine eigene Auslieferung derselben App: Worker
`chessfare-app` (`app/wrangler.chessfare-app.jsonc`), Adresse `app.chessfare.com`. Gründe: eigener
Speicher, und der Zeitpunkt einer neuen Fassung lässt sich getrennt von der Webseite wählen.

- Bau: `npm run build:chessfare-app` (`OHNE_WEBSEITE=1`). `/` und `/en/` führen gleich nach `/app/`
  (`WEITER_INS_SPIEL` in `app/src/startseite/spielbau.ts`), auch offline; der Name trägt kein
  „(Beta)“, obwohl der Bau nicht aus `main` kommt. Sonst dieselben Dateien wie die Spielseite.
- Zweig: `chessfare-app`, bekommt nur Stände, die auf `main` abgenommen sind.
- Cloudflare wie oben, mit anderen Werten: Project name `chessfare-app`, Production branch
  `chessfare-app`, Build command `npm ci && npm run build:chessfare-app`, Deploy command
  `npx wrangler deploy --config wrangler.chessfare-app.jsonc`, Custom domain `app.chessfare.com`.
  Kein Access davor.
- Die Spielseite `chessfare.com` und die Beta ändern sich dadurch nicht.

## Laufender Betrieb

- Jeder Push auf `beta` baut die Beta und die Spielseite neu; die installierte Spielseite meldet
  das Update wie die App („Neue Version“).
- Kein Cron-Auslöser im Worker `chessfare`: Das tägliche Aufräumen der gemeinsamen Datenbank macht
  der Buch-Worker; ein zweiter Lauf schickte montags die Wochenübersicht doppelt.
- `/admin` bleibt auf `schach-von-grund-auf.com/admin/`; auf der Spielseite ist es gesperrt.
- Die Android-App Chessfare (`docs/ANDROID.md`) zeigt seit dem 26.12.2026 auf `app.chessfare.com`.
  `/.well-known/assetlinks.json` kommt aus demselben `dist/` und liegt damit auf beiden Adressen.
- Buchseiten (`/training/`, `/installieren/`, `/messplan/`) sind im Spielbau noch vorhanden, aber
  nirgends verlinkt.

## Speicher

Die Spielseite ist eine eigene Herkunft: Spielstände der Beta oder der Buch-App sind dort nicht,
und umgekehrt. Übertrag über eine Sicherung:

1. In der Beta (oder Buch-App): Profil › Einstellungen › „Deine Daten“ › Sicherung speichern.
2. Im Browser `https://chessfare.schach-von-grund-auf.com/app/?fassung=voll` öffnen (die volle App
   auf der Spielseite, mit Leiste), Profil › Einstellungen › „Deine Daten“ › Sicherung einspielen.
3. Danach die installierte App oder in einem neuen Tab `https://chessfare.schach-von-grund-auf.com/app/`
   öffnen (der Tab aus Schritt 2 bleibt bei der vollen App).

Im Spiel selbst (Fassung `spiel`) führt „Daten und Rechtliches“ (Hauptmenü und Spielmenü, seit
3.12.2026) zu „Deine Daten“ (Sicherung speichern und einspielen), „Über die App“ (Fehler melden),
Lizenzen, Impressum und Datenschutz; damit geht Schritt 2 auch ohne `?fassung=voll`.
Android teilt den Speicher zwischen Chrome und installierter Spielseite, das iPhone nicht (dort geht der Weg oben nur im
Safari-Tab, die Sicherung über „Daten und Rechtliches“ auch in der installierten Spielseite).

## Später: eigene Domain

Eine eigene Domain (etwa `chessfare.de` oder `chessfare.com`) geht jederzeit: kaufen (bei
Cloudflare oder anderswo, dann die Nameserver zu Cloudflare), in Schritt 4 als zweite Custom Domain
eintragen und `SPIELDOMAIN` in `app/src/android/twabeschreibung.ts` ändern, danach
`node skripte/android.mjs beschreibung`. Eine schon installierte Spielseite unter der alten Adresse
bleibt eine eigene App mit eigenem Speicher; deshalb die Adresse am besten vor dem ersten Leser
festlegen.

## Domains (8.12.2026)

Seit dem 8.12.2026 hat Chessfare die Domain `chessfare.com` (Custom Domain am Worker
`chessfare`, dazu `www.chessfare.com`). Die Spielseite unter `/` und `/en/` wirbt für das Spiel
und ausführlich für das Buch, verlinkt die Buchseite aber nicht; „Jetzt schon spielen“ steht ganz
unten im entfernbaren Baustein `app/src/startseite/teile/chessfaredownload.html`.
`chessfare.schach-von-grund-auf.com/` leitet auf `chessfare.com` um, `/app/` bleibt dort
erreichbar (Spielstände). Einzelheiten und die englische Buchdomain: `docs/ENTSCHEIDUNGEN.md`,
Eintrag „Drei Webseiten“; Weiche nach Domain in `app/worker/domains.ts`.
