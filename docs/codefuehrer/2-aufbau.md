# Der Aufbau im Ganzen

```
 Buch (LaTeX, privat)                              Lichess-Daten, Messungen
        │                                                     │
        ▼                                                     ▼
 pipeline/ (Python, nur beim Bauen)          app/skripte/ (Messläufe, Auswertungen)
        │  liest, prüft, baut                                 │  erzeugen *-daten.ts
        ▼                                                     ▼
 app/public/daten/  ── JSON je Kapitel ──►  app/src/  (die App auf dem Gerät)
                                                 │
   ┌─────────────────────────────────────────────┼──────────────────────────────┐
   │ ui/  Bildschirme und Bausteine der Oberfläche (alles, was man sieht)       │
   │      auch Lernpfad, Erfolge, Bot-Album, Monatsturnier, Kapiteltest       │
   ├────────────┬───────────┬────────────┬────────────┬──────────────┬──────────┤
   │ analyse/   │ training/ │ spiel/     │ engine/    │ speicher/    │ app/     │
   │ Werkzeuge  │ Trainer,  │ Partie,    │ Stockfish, │ Daten auf    │ Start,   │
   │ des Buches │ Tests,    │ Auswertung,│ Bots, Maia,│ dem Gerät,   │ Navigation│
   │            │ Turnier   │ Varianten  │ Porträts   │ Sicherung    │ Hinweise │
   ├────────────┴───────────┴────────────┴────────────┴──────────────┴──────────┤
   │ schach/  Schachlogik in den Begriffen des Buches  ·  daten/  Buchdaten laden │
   │ i18n/  alle Texte (de.json, en.json)  ·  pwa/  Fassung und Manifest          │
   └──────────────────────────────────────────────────────────────────────────────┘
        sw.ts: Service Worker, hält alles für den Offline-Betrieb bereit
        im Hintergrund: zwei Stockfish-Engines und Maia, je in einem eigenen Thread
        nur auf Wunsch nachgeladen: abenteuer/ (das Schach-Abenteuer) und Fairy-Stockfish
```

Die wichtigste Regel des Aufbaus: **Die Abhängigkeiten zeigen nach unten.** Die Oberfläche
(`ui/`) benutzt alle anderen Teile, aber kein anderer Teil kennt die Oberfläche. Die
Schachlogik (`schach/`) weiß nichts von Bildschirmen, die Werkzeuge (`analyse/`) nichts vom
Speicher. So lässt sich jeder Teil allein prüfen, und eine Änderung am Aussehen kann keine
Schachregel verändern.

Zur Zeit des Bauens macht die Python-Pipeline aus dem LaTeX des Buches geprüfte Daten (eine
JSON-Datei je Kapitel mit allen Abbildungen, Pfeilen, Feldmarken und Bildunterschriften). Auf
dem Gerät läuft danach nur noch die App, ganz ohne Server; sie liest diese Daten. Einen fremden
Server fragt sie nur auf Knopfdruck des Lesers: beim Holen eigener Partien von Lichess oder
Chess.com (`app/partienabruf.ts`, siehe [Weg 4.15](4-ablaeufe.md)).

## Drei Fassungen aus einem Code

Aus demselben Code entstehen drei Fassungen. Welche gilt, erkennt `pwa/fassung.ts` beim Start
(aus der Adresse, etwa `?fassung=buch`, oder aus der Android-Hülle):

| Fassung | Was der Leser sieht                                                | Wo                                         |
| ------- | ------------------------------------------------------------------ | ------------------------------------------ |
| `voll`  | Buch-App und, in der Beta, das Schach-Abenteuer                    | schach-von-grund-auf.com/app/ ohne Zusatz  |
| `buch`  | nur die Buch-App; vom Spiel ist nichts zu sehen und nichts geladen | Android-App „Schach von Grund auf“         |
| `spiel` | nur das Schach-Abenteuer, ohne Leiste der Buch-App                 | Chessfare (eigene Web-App und Android-App) |

Damit die Buch-Fassung beim Start keinen Spielcode lädt, prüft der Bau jeden Weg vom Start aus
(`bau/startpfad.ts`, Ausnahmen mit Grund in `bau/startpfadAusnahmen.ts`). Die Stellen, an denen
das Spiel in die App greift, laden es erst bei Bedarf nach (`app/nachladen.tsx`). Was App und
Spiel voneinander wissen müssen, steht als kleiner Vertrag in `abenteuer/schnittstelle/`.

## Die fünf Bereiche der Leiste

Die Leiste unten (`ui/komponenten/rahmen/Leiste.tsx`, Reihenfolge in `leistenreiter.ts`) führt
zu fünf Startseiten:

| Bereich      | Bildschirm         | Was oben steht                                                                                                                                 |
| ------------ | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Buch         | `Buch.tsx`         | Karte „Heute“ (Woche, nächster Schritt), Nummernfeld, Kapitel, Knopf zum Lernpfad; jede Kapitelseite (`Kapitel.tsx`) endet mit dem Kapiteltest |
| Training     | `Training.tsx`     | Stapel der fälligen Wiederholungen, Wischreihen mit Trainern je Buchteil                                                                       |
| Spielen      | `Spielen.tsx`      | laufende Partie, „Schnell eine Partie“, Rivale, Karte des Monatsturniers, Kacheln zu den Unterseiten                                           |
| Nachschlagen | `Nachschlagen.tsx` | Glossar, Denkroutine, Checkliste, Steckbriefe, Werkzeuge                                                                                       |
| Profil       | `Ich.tsx`          | Name und Porträt, Wertung, Fortschritt, Erfolge, Bot-Album, Partien, Einstellungen                                                             |

In der Beta steht hinter „Spielen“ ein sechster Reiter „Abenteuer“ (Landkarte). Er führt ins
Schach-Abenteuer und fehlt in der Fassung für die Leser und in der Buch-Fassung.

## Listen zum Eintragen

Viele Teile der App sind **Listen**, in die ein neues Paket eine Zeile einträgt, statt bestehende
Bildschirme zu ändern (Wunsch des Autors: „später noch ergänzen können“):

| Liste                   | Datei                                         | Wofür                                                                                      |
| ----------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `ZUSATZANSICHTEN`       | `app/zusatzansichten.ts`                      | weitere Bildschirme (Lernpfad, Rückblick, Kapiteltest, „Mit Ziel ausspielen“, Bot-Album …) |
| `STARTKARTEN`           | `ui/komponenten/start/startkarten.ts`         | Karten oben im Buch (Heute, Rivale, Rückblick)                                             |
| `PROFILKARTEN`          | `ui/komponenten/profilkarten/profilkarten.ts` | Karten im Profil (Themen, Rekorde, Ziele, Bot-Album …)                                     |
| `NACH_DER_RUNDE`        | `ui/trainer/nachDerRunde.ts`                  | Meldungen am Ende einer Trainerrunde                                                       |
| `NACH_PARTIEENDE`       | `speicher/partieprotokoll.ts`                 | was nach jeder Partie eingetragen wird (auch das Ergebnis im Monatsturnier)                |
| `SPIELSEITEN`           | `ui/komponenten/spielstart/spielseiten.tsx`   | Unterseiten von „Spielen“ (auch „Monatsturnier“)                                           |
| `ABZEICHEN`             | `ui/komponenten/fortschritt/abzeichen.ts`     | Abzeichen, mit Teillisten wie `abzeichen-botalbum.ts` und `abzeichen-turnier.ts`           |
| `APP_EXTRAS`            | `training/extraliste.ts`                      | Brettfarben, Rahmen, Hintergründe, Anstecker, Titel und ihre Bedingungen                   |
| `TOUREN`, `STARTTOUREN` | `tour/touren.ts`, `tour/starttouren.ts`       | Schritte der Touren                                                                        |

## Was außerhalb von `app/src/` liegt

| Ort                                                  | Inhalt                                                                                                                                                                             |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pipeline/`                                          | Python: liest das LaTeX des Buches, prüft es, baut die App-Daten und den Bericht der Befunde; dazu Trainerdaten (`pipeline/trainer/`), Wartung und die beiden Wikis des Dashboards |
| `schemas/`                                           | Der „Vertrag“ zwischen Pipeline und App: wie die Daten aufgebaut sein müssen                                                                                                       |
| `inhalte/`                                           | Zugfolgen (PGN), vorbereitete Texte, Trainerdaten, englische Übersetzungen, Lichess-Listen, Fundstücke                                                                             |
| `app/public/`                                        | Was die App ausliefert: Buchdaten, Bretter und Figuren, Porträts der Bots und der Sammlung, Extras, Stockfish, Maia, die Variantenengine                                           |
| `app/skripte/`                                       | Hilfsprogramme: Daten kopieren, Bilder erzeugen, Messläufe, Auswertungen, Android-Hülle, Konzeptkarte                                                                              |
| `app/tests/e2e/`                                     | Oberflächentests: ein Roboter bedient die App wie ein Mensch (Playwright)                                                                                                          |
| `app/worker/`, `app/admin/`                          | Der Server-Teil des Dashboards unter /admin/: Meldungen aus der App, Prüfberichte, Wochenmail, Wiki (Cloudflare Worker mit Datenbank)                                              |
| `app/wrangler.jsonc`, `app/wrangler.chessfare.jsonc` | Auslieferung über Cloudflare: die Buch-App und, als zweiter Worker aus demselben Code, Chessfare                                                                                   |
| `android/`                                           | Die beiden Android-Apps als Trusted Web Activity: eine schmale Hülle, die die Web-App in Chrome öffnet (Anleitung `docs/ANDROID.md`)                                               |
| `.github/workflows/`                                 | Prüfungen bei jedem Push (`pruefen.yml`), Wartungslauf mit Wiki (`wartung.yml`), Bau der Android-Hüllen (`android.yml`)                                                            |
| `werkzeuge/`                                         | Bau der einkernigen Variantenengine (Fairy-Stockfish) und der Karteneditor des Spiels                                                                                              |
| `docs/`                                              | Dieser Codeführer, Entscheidungen, Fortschritt, Aufgaben für dich                                                                                                                  |

## Was nicht zur Buch-App gehört

- **Das Schach-Abenteuer** (Chessfare) liegt im selben Repository, ist aber ein eigener Teil:
  Code in `app/src/abenteuer/`, Inhalte in `inhalte/abenteuer/`, Werkzeuge in
  `pipeline/abenteuer/`, Beschreibung in `docs/spiel/` mit einem **eigenen Wiki** und eigenem
  Codeführer (`docs/spiel/codefuehrer/`). Bilder und Musik des Spiels liegen in einem privaten
  Paket, nicht im öffentlichen Repository. Diese Seiten beschreiben das Spiel nur dort, wo es die
  App berührt.
- **Die Startseite** des Buches unter / mit Impressum und Datenschutz wird aus `app/src/startseite/`
  gebaut; sie ist keine App, sondern eine statische Seite.
- **Das Buch selbst** (LaTeX) liegt nur lokal und im privaten Repository der Buchquellen; das
  E-Book des Buches entsteht nicht hier.

---

Zurück zur [Übersicht](README.md) · Diese Seite bearbeiten: auf GitHub oben rechts das Stift-Symbol.
