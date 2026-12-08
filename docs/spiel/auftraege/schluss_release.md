# Schlussrunde: Freigabestand vorbereiten (Helfer, 8.12.2026)

Zweig `schluss/release` (von beta 0.3.159). Keine Versionsnummer erhöht, nichts nach main.
Laufende Liste: erledigt / offen mit Grund.

## B Cloudflare-Bau „schach-von-grund-auf“

**Befund:** Seit dem 7.12.2026, 18:09 Uhr, meldet fast jeder Push auf beta `failure`
(24 von etwa 30 Bauten; zuletzt 0.3.158). Erfolgreich waren dazwischen nur einzelne
Vorschaubauten (beta, paketbau-moebelwurzel). Die Prüfmeldung in GitHub enthält nur die Build-ID,
kein Protokoll; das Protokoll sieht nur der Autor im Dashboard von Cloudflare. Der Bau von
`chessfare` (gleiches Repository, ohne Privatgrafik) läuft weiter grün. main (0.3.55) ist
unberührt und grün.

**Wahrscheinliche Ursache (aus dem Repository):** `skripte/hole-privatgrafik.mjs` klonte bei
jedem Bau das ganze private Repository `schach-abenteuer-inhalte`. Es ist auf etwa 3,3 GB
gewachsen (1,5 GB Git-Daten, 944 MB Rohbilder in `ki-roh`, Hörproben, Editor, 53 000 Dateien).
Das kostet Bauzeit und Platte im Bau-Container und passt zeitlich: Seit dem 7.12. kamen viele
Rohbilder und Spieltest-Fotos dazu. Den genauen Abbruchgrund (Zeit, Platte, Speicher) kann nur das
Protokoll bestätigen.

**Behoben:** Der Bau holt jetzt ohne Dateiinhalte (`--filter=blob:none`) und checkt nur die
Ordner aus, die der Paketbau liest (`spiel`, `modern-exteriors`, `modern-interiors`,
`modern-farm`, `modern-office`, `hafen-16`): 1,2 GB statt 3,3 GB, 30 s statt mehrerer Minuten.
Geht das nicht, folgt der volle Klon wie bisher. Geprüft: Paket aus Teilklon und vollem Klon
gleich (`0.3.159-4b459452`, 3026 Dateien). Dauertest `paket/privatgrafik.test.ts`: Jeder Ordner,
auf den ein Möbel zeigt, ist dabei.

**Beim Autor:** nach dem nächsten Bau von beta im Dashboard nachsehen (Rückfrage in
AUFGABEN_AUTOR Teil 2).

## C Feinschliff

- **Eröffnungsnamen in der Lupe (erledigt):** Die Lupe vor der Partie zeigte die englischen
  Lichess-Namen („Eröffnung: French Defense“). Jetzt deutsche Namen über die Spieltexte
  (`steckbrief.eroeffnungsname.*`, englisch weiter die Lichess-Namen), Test: jede Eröffnung aller
  Gegner hat einen deutschen Namen.
- **Namen der Stufen nach Messung (erledigt):** Stufe 9 hieß „Großmeister“, gemessen sind 2050
  (Lichess-Schnellschach, etwa FIDE 1800), Stufe 8 „Meister“ bei 1977. Nach der Titelregel (ab
  2400) heißen sie jetzt: 7 „Erfahrener Vereinsspieler“ (1746, vorher „Experte“), 8
  „Turnierspieler“ (1977), 9 „Starker Turnierspieler“ (2050); englisch „Experienced club player“,
  „Tournament player“, „Strong tournament player“. Dauertest in `engine/titelregel.test.ts`: kein
  „Meister“/„Master“ in Stufennamen unter 2400. Großmeisterin Ward im Spiel bleibt (Figur der
  Geschichte, kein Bot der App).
- **Bot-Beschreibungen (erledigt):** alle 81 Bots der App gegen gemessene Stärke, Persönlichkeit
  und Stil gelesen. Persönlichkeit und Text passen überall (Damenfans greifen mit der Dame an,
  Königswanderer lassen den König in der Mitte, Hektiker ziehen schnell …). Zu stark klangen nur
  Holger (994, „grundsolide“, „Fehler seiner Stufe“), Lars („die Stufe verstanden“) und Nele (1012,
  „verzeiht noch seltener“): deutsch und englisch neu gefasst. Henry (478, Angreifer mit kräftigem
  Stil) passt: Er will sofort matt setzen und vergisst den eigenen König.
