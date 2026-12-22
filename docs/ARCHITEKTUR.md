# Architektur (Kurzfassung des technischen Konzepts)

Ausführlich: Technisches Konzept (Claude Docs, Link in `CLAUDE.md`). Hier das Wichtigste, Stand
Version 0.3.143 (7.12.2026).

```
 buch/a1/ (privat, nur lokal)                    schemas/  (Vertrag)
        │                                           │            │
        ▼                                           ▼            ▼
 pipeline/  lesen → prüfen → bauen  ──►  app/public/daten/de/a1/*.json
                                                    │
                                                    ▼
 app/src/  daten → schach → analyse → training/spiel → ui
           speicher (IndexedDB)       engine: Stockfish ×2 und Maia, je im Web Worker
           pwa/fassung.ts: voll · buch · spiel      nachgeladen: abenteuer/, Fairy-Stockfish
                                                    │
                                     sw.ts: Kern vorab laden, offline ausliefern
```

- **Zwei Welten:** Zur Build-Zeit macht die Python-Pipeline aus dem LaTeX geprüfte Daten. Auf dem
  Gerät läuft eine reine TypeScript-App ohne Server, die nur diese Daten liest.
- **Schemas als Vertrag:** Python prüft beim Erzeugen gegen `schemas/`, die App erzeugt ihre Typen
  aus denselben Dateien (`app/skripte/erzeuge-typen.mjs`). Die CI prüft die eingecheckten Daten
  gegen die Schemas (`python -m pipeline.pruefen.daten`).
- **Werkzeuge sind reine Funktionen** mit einer gemeinsamen Schnittstelle
  (`app/src/analyse/werkzeug.ts`), angemeldet in `analyse/register.ts` (34 Werkzeuge), mit
  Referenztests aus Buchabbildungen.
- **Engine** im Hintergrund (Web Worker), ein Auftrag zur Zeit, Werte aus Sicht von Weiß. Seit
  0.3.40 zwei Stockfish-Worker: einer für Werkzeuge, Hinweise und Bots, einer nur für die
  Auswertung der Partie (`auswertungsEngine` in `engine/engineDienst.ts`), damit sie auf einem
  anderen Kern weiterrechnet. **Maia** (Zusatzpaket, nur auf Wunsch) rechnet im eigenen Worker
  (`engine/maiaWorker.ts`, Aufträge über `engine/maia-web.ts`).
- **Bots:** 80 vorgefertigte Bots in zehn Stufen und 4 Spaß-Bots, alle mit Pixelporträt
  (`app/public/gegner/bots/`); Zugwahl über ein Wahlmodell aus Lichess-Partien, Fehlerarten des
  Buches und Maia (`engine/zugwahl.ts`). Für Schachvarianten (aus dem Schach-Abenteuer) spielt ein
  Variantenbot über Fairy-Stockfish (`ui/komponenten/partie/variantenbotzug.ts`), das als eigene
  Engine erst bei Bedarf geladen wird (`spiel/varianten/variantenengine.ts`, `sw/variantenengine.ts`).
- **Speicher:** alle Daten des Lesers in einer IndexedDB auf dem Gerät, mit Formatversion
  (`speicher/format.ts`, heute 12) und Umwandlung älterer Stände. Kleine neue Felder (Kapiteltests,
  Monatsturnier, erster Sieg je Bot, Profil, Taktikwertung) kommen ohne neue Version dazu: Ältere Stände lesen sich
  dann als leer. Belohnungen (Erfahrung, Orden, Abzeichen) werden möglichst aus vorhandenen Daten
  gerechnet (`speicher/gamifizierung.ts`). Gesichert wird über eine Datei (`speicher/sicherung.ts`);
  ist eine Sicherung fällig, erinnert ein Band auf den Startseiten (`app/sicherungshinweis.ts`).
- **Erweiterbar über Listen:** neue Bildschirme (`app/zusatzansichten.ts`), Karten oben im Buch
  (`ui/komponenten/start/startkarten.ts`) und auf den Seiten des Profils
  (`ui/komponenten/profilkarten/`, Seiten in `ui/komponenten/profilseiten/`),
  Meldungen am Rundenende (`ui/trainer/nachDerRunde.ts`) und nach der Partie
  (`speicher/partieprotokoll.ts`, auch Monatsturnier) tragen je eine Zeile ein, ohne Router oder
  Bildschirme zu ändern. So kamen Kapiteltest, Bot-Album, Monatsturnier und „Mit Ziel ausspielen“
  dazu.
- **Fassungen:** Aus einem Code entstehen drei Fassungen (`pwa/fassung.ts`): `voll` (Buch-App und in
  der Beta das Schach-Abenteuer), `buch` (ohne Spiel) und `spiel` (Chessfare, nur das Spiel). Das
  Schach-Abenteuer (`app/src/abenteuer/`, eigenes Wiki aus `docs/spiel/`) wird erst bei Bedarf
  nachgeladen (`app/nachladen.tsx`); der Bau der Buch-Fassung bricht ab, sobald Spielcode im
  Startpfad steckt (`bau/startpfad.ts`). Der Vertrag zwischen App und Spiel liegt in
  `abenteuer/schnittstelle/`.
- **Netz:** Die App braucht keinen Server. Einen fremden Server fragt sie nur auf Knopfdruck: beim
  Holen eigener Partien von Lichess oder Chess.com (`app/partienabruf.ts`, erlaubt in der Content
  Security Policy `startseite/csp.ts`).
- **Offline:** Der Service Worker lädt beim ersten Aufruf den Kern vorab, weitere Sprachen erst bei
  Bedarf (`sw/dateiliste.ts`); Größenbudget 35 MB für alles zusammen (bis 1.11.2026: 25 MB), geprüft beim Build
  (`app/skripte/pruefe-groesse.mjs`). Neue Versionen werden gemeldet, aktualisiert wird nur nach
  Tippen.
- **Navigation** als Stapel ohne Adressen (`app/stapel.ts`); die Zurück-Taste von Android führt
  eine Ansicht zurück. Sprünge in der Adresse („#abb-6.20“, „#aufgabe-…“) öffnen eine Stelle
  direkt (`app/spruenge.ts`).
- **Texte** nur in `app/src/i18n/de.json` und `en.json` (gleiche Schlüssel, ein Test prüft das).
- **Hosting:** Cloudflare Workers mit statischen Dateien (`app/wrangler.jsonc`); Chessfare als
  zweiter Worker aus demselben Code (`app/wrangler.chessfare.jsonc`, `npm run build:chessfare`).
  Dashboard unter /admin/ (`app/worker/`, `app/admin/`) mit Meldungen, Prüfberichten, Wochenmail
  und zwei Wikis („app“ und „spiel“).
- **Android:** Zwei Apps im Play Store als Trusted Web Activity (Bubblewrap): eine schmale Hülle
  um die Web-App, „Schach von Grund auf“ (Fassung `buch`) und „Chessfare“ (Fassung `spiel`).
  Neue Versionen kommen ohne Store-Upload. Hülle in `android/`, Anleitung `docs/ANDROID.md`.
- **Prüfungen:** `.github/workflows/pruefen.yml` (Pipeline, App, Playwright mit Chromium und
  WebKit) bei jedem Push, dazu der Bau der Buch-Fassung mit Startpfad-Prüfung;
  `.github/workflows/wartung.yml` wöchentlich und nach jedem Push nach `main` (Wartungsprüfungen,
  danach das Wiki über `python -m pipeline.wiki --senden`); `.github/workflows/android.yml` baut die
  beiden Android-Hüllen.

Wegweiser je Ordner: `pipeline/README.md`, `app/src/README.md` und die README-Dateien der Module.
In Worten für den Autor: `docs/codefuehrer/`, als Karte aller Dateien: `docs/konzeptkarte.html`
(Daten aus `app/skripte/konzeptkarte.mjs`).
