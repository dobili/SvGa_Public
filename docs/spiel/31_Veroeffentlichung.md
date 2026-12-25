# 31 Veröffentlichung des Schach-Abenteuers: Checkliste

Stand 15.11.2026, gekürzt am 25.12.2026 auf Pflichtangaben und technische Punkte. Die allgemeine
Abnahme der App steht in `docs/ABNAHME_1.0.md`, die Lizenzen stehen in `docs/spiel/LIZENZEN.md` und
`docs/LIZENZEN.md`.

Status: **erledigt** · **teilweise** · **offen** · **Autor** (nur der Autor kann es tun oder
entscheiden).

---

## 1 Lizenzen und Namensnennung

| Nr. | Punkt                                                                                         | Stand                 | Beleg, was fehlt                                                                                                                                                                                                                                                              |
| --- | --------------------------------------------------------------------------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| L1  | Jede Grafik hat Herkunft und Lizenz in `docs/spiel/LIZENZEN.md`                               | **erledigt** (15.11.) | Tabelle „Material“ neu: Es fehlten Topdown Modern – Small Town (WidseyLabs), Modern Port und Container Terminal (Cute SCKR), Winterwald (Maru), PixelLab, Gemini, Musik und Geräusche. Kenney als „nicht mehr verwendet“ markiert, Fungus Cave als „gekauft, nicht verwendet“ |
| L2  | Pflichtnennung LimeZu mit Link                                                                | **erledigt** (15.11.) | Abspann (`abspann.mitwirkende.grafik`); neu auch auf der Lizenzseite der App (`abenteuergrafik`, Link auf https://limezu.itch.io/), weil den Abspann nur sieht, wer das Spiel beendet. LimeZu: „Credits required“ (Verkaufsseite)                                             |
| L3  | Freiwillige Nennungen (WidseyLabs, Cute SCKR, Maru, RhosGFX, Pixelify Sans, Musik, Geräusche) | **erledigt** (15.11.) | Abspann um sechs Zeilen ergänzt (`grafikWeitere`, `ki`, `figuren`, `schrift`, `musik`, `geraeusche`; DiceBear heißt jetzt „Ersatzgesichter“)                                                                                                                                  |
| L6  | Geräusche: jede Datei mit Quelle                                                              | **erledigt**          | `spiel/klang/HERKUNFT.md` (privat): 221 Dateien, alle mit Eintrag (geprüft 15.11. per Skript). Keine Datei unter CC BY, NC, SA oder GPL, also keine Pflichtnennung. Offen bleiben nur bessere Aufnahmen für `bus` und `zapfsaeule` (`FEHLT.md`), keine Lizenzfrage            |
| L7  | Musik: Herkunft                                                                               | **erledigt**          | eigene Satzpläne, Instrumente VCSL, VSCO 2 CE, FreePats, je CC0 (`spiel/musik/LIESMICH.md`, privat)                                                                                                                                                                           |
| L8  | Schriften                                                                                     | **erledigt**          | Pixelify Sans, OFL 1.1, Lizenztext und Eintrag auf der Lizenzseite; sonst die Schriften der App                                                                                                                                                                               |
| L9  | Code-Bausteine (Phaser, inkjs)                                                                | **erledigt**          | Lizenzseite, `bausteine.txt`, Test `lizenzbausteine.test.ts`                                                                                                                                                                                                                  |

## 2 KI-erzeugte Inhalte

Viele Bilder des Spiels sind mit KI erstellt (PixelLab, Gemini). Das sagen der Abspann
(`abspann.mitwirkende.ki`) und die Lizenzseite der App (`abenteuerki`).

## 3 Datenschutz

| Nr. | Punkt                                           | Stand                    | Beleg, was fehlt                                                                                                                                                                                                                            |
| --- | ----------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Keine Tracker, keine Konten, keine Fremdinhalte | **erledigt**             | Spiel ruft nur das eigene Zusatzpaket ab (`paket/paketlader.ts`, drei `fetch` auf die eigene Adresse); `_headers` sperrt Kamera, Mikrofon, Ort; Datenschutzerklärung „Keine eingebundenen Inhalte anderer Anbieter“                         |
| D3  | Spiel in der Datenschutzerklärung               | **erledigt** (15.11.)    | Absatz unter „Speicher auf deinem Gerät“: Zusatzpaket von der eigenen Adresse, Spielstand mit Name der Figur bleibt auf dem Gerät und steckt in der Sicherung, keine Ranglisten, Nachrichten, Käufe. Stand auf 15.11.2026                   |
| D5  | Fehler melden aus dem Spiel                     | **erledigt**             | Meldungen nur auf Antippen, Text und auf Wunsch Geräteangaben mit der Stelle im Spiel, dazu mit eigenem Häkchen (Vorgabe aus) ein Bild der Spielwelt (25.12.2026); kein Spielstand, kein Name der Figur (Erklärung „Meldungen aus der App“) |
| D6  | Tausch per QR-Code                              | **offen (nicht gebaut)** | `schnittstelle/tausch.ts` sind nur Typen; Kamera heute gesperrt. Vor dem Bau: keine freien Texte in den Codes (nur feste Grüße), sonst tauschen Kinder Botschaften ohne Aufsicht; Datenschutzerklärung und Permissions-Policy mitziehen     |

## 5 Barrierefreiheit

| Nr. | Punkt                                | Stand         | Beleg, was fehlt                                                                                                                                                                                                                                                                                                                                          |
| --- | ------------------------------------ | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B2  | Freiwillige Barrierefreiheit der App | **erledigt**  | axe-Tests hell und dunkel, Tastatur, Tippflächen (`ABNAHME_1.0.md`, R10)                                                                                                                                                                                                                                                                                  |
| B3  | Barrierefreiheit des Spiels          | **teilweise** | Oberwelt ist eine Phaser-Leinwand, für Bildschirmleser nicht zugänglich; Dialoge, Menüs und Partie sind React. Empfehlung: im Spiel oder auf der Lizenz-/Hilfeseite ehrlich sagen, dass die Welt Sehen voraussetzt, die Partien und Aufgaben der App aber zugänglich bleiben; Ton und Musik abschaltbar (vorhanden), Steuerkreuz links/rechts (vorhanden) |

## 7 Speicherstände, Offline, Updates, Fehler

| Nr. | Punkt                          | Stand         | Beleg, was fehlt                                                                                                                                                                                                                                                                                                             |
| --- | ------------------------------ | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1  | Spielstand in der Sicherung    | **erledigt**  | Feld `abenteuer` in Format 11 (`speicher/format.ts`), eigene Version `ABENTEUER_VERSION`; Unlesbares wird `null`, blockiert nie die übrigen Daten                                                                                                                                                                            |
| S2  | Speicherverlust auf dem iPhone | **teilweise** | Safari löscht Daten von Seiten, die sieben Tage nicht besucht wurden, wenn sie nicht zum Home-Bildschirm hinzugefügt sind. Die App bittet um dauerhaften Speicher (`speicher/speicher.ts`, `navigator.storage.persist()`). Empfehlung: im Spiel nach einem Akt an die Sicherung erinnern, wenn die App nicht installiert ist |
| S3  | Offline                        | **erledigt**  | Zusatzpaket im Cache `abenteuer-<version>`, Code über den Service Worker; ältere Caches werden erst nach erfolgreichem Laden gelöscht                                                                                                                                                                                        |
| S4  | Updates mitten im Spiel        | **teilweise** | Neue Paketversion lädt neu; der Spielstand trägt eine eigene Version. Vor 1.0: Umwandlung alter Stände testen (Spielstand aus der Beta in neue Fassung laden), weil ab dann echte Leser Stände haben (Ausnahme der Beta endet)                                                                                               |
| S5  | Abstürze ohne Tracking         | **teilweise** | React-Fehlergrenzen je Bildschirm mit „Fehler melden“ nur auf Antippen. Fehler in der Phaser-Schleife (außerhalb von React) fängt keine Grenze; prüfen, ob dann eine Meldung erscheint oder das Bild einfriert                                                                                                               |

## 8 Testen auf echten Geräten

| Nr. | Punkt                          | Stand     | Beleg, was fehlt                                                                                                                                                                                                   |
| --- | ------------------------------ | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| G1  | iPhone, Safari und installiert | **Autor** | Automatisch nur WebKit in GitHub Actions. Offene Punkte des Autors, etwa N2631 (Ton am iPhone). Empfehlung: Akt 1 einmal ganz auf dem iPhone, mit Stummschalter an und aus, nach Neustart des Geräts weiterspielen |
| G2  | Ältere Android-Geräte          | **Autor** | Ein Gerät mit 3 GB Speicher oder weniger und Android 10 bis 12: Ladezeit des Zusatzpakets, Ruckeln der Oberwelt, Speicher nach Neustart                                                                            |
| G3  | Tablet, Querformat             | **Autor** | Steuerkreuz und Dialoge im Querformat (N924 betrifft die App)                                                                                                                                                      |
| G4  | Langsames Netz                 | **Autor** | Zusatzpaket über Mobilfunk laden, abbrechen, wieder aufnehmen                                                                                                                                                      |
