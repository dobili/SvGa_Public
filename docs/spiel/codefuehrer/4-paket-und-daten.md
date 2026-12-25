# Codeführer: Paket und Daten

Das Spiel kommt nicht mit der App, sondern als Zusatzpaket, das der Leser auf Wunsch lädt.

## Vom Quelltext zum Paket

1. **Quellen** in `inhalte/abenteuer/`: JSON-Verzeichnisse (Gegner, Karten, Quests, Orte,
   Begegnungen, Funde, Läden, Texte), Ink-Dialoge, Szenen und Tiled-Karten. Verträge in
   `schemas/abenteuer-*.schema.json`; `app/skripte/erzeuge-typen.mjs` macht daraus Typen.
2. **Private Grafik**: `app/skripte/hole-privatgrafik.mjs` holt beim Bau Grafik, Porträts und Ton
   aus dem privaten Repository (nur mit Zugangsschlüssel in der Bauumgebung). Ohne sie nimmt der
   Paketbau eigene Platzhalter.
3. **Paketbau**: `app/skripte/baue-abenteuerpaket.mjs` (Teil von `npm run vorbereiten`) kopiert die
   Daten, übersetzt die Ink-Dialoge, legt Möbel zusammen, wandelt Bilder nach WebP und schreibt
   `paketverzeichnis.json` mit Version, Dateien und Prüfsummen nach `app/public/abenteuer/` (erzeugt, nicht
   im Repository).

Die Tondateien bekommen beim Bau eine Opus-Fassung neben die AAC-Datei
(`app/skripte/opusfassungen.mjs`); welche ein Gerät lädt, entscheidet `paket/tonfassung.ts`.

Weitere Teile des Paketbaus seit Dezember:

- `abenteuerpaket-ton.mjs`: Musik und Geräusche je Akt mit Opus-Fassungen.
- `figurrad.mjs`: Radbögen `figurenrad/<figur>.png` mit Index für Held, Heldin und Juno.
- Fahrzeugbögen unter `fahrzeuge/pkw|bus|zug/` (Codeführer „Verkehr und Fahrzeuge“).
- Möbel mit feinem Bild bringen beide Fassungen mit: `quelle` (1×, für Prüfungen, Editor und
  Vorschau) und `quelle_fein` (1,5-, 2- oder 2,5-fach), das die App zeichnet.
- `hole-werbebilder.mjs`, `kopiere-werbebilder.mjs`: Die Bildschirmfotos der Webseiten zeigen
  gekaufte Grafik und liegen deshalb im privaten Repository; `main` holt beim Bau nur diesen Ordner,
  `beta` das ganze private Repository.

## Auslieferung bei Cloudflare

Die Beta ist die Vorschau-Adresse des Zweigs `beta`, die richtige App `main`. Seit dem 12.12.2026
filtert der Build-Befehl bei Cloudflare die Zweige selbst: Nur `main` und `beta` bauen, jeder
Helferzweig bricht nach Sekunden ab (rot im Dashboard, gewollt), damit die Build-Minuten reichen.
Der genaue Befehl und die Einstellungen im Dashboard stehen auf der Projektseite „Beta-Fassung“
(`docs/spiel/BETA_ANLEITUNG.md`, Abschnitt „Build-Minuten und Einstellungen“). Einen verpassten
Commit baut Cloudflare nicht nach; der nächste Push auf `beta` baut.

## In der App

- **`paket/paketlader.ts`**: lädt, hält vor, liest und löscht das Paket (`ladePaket`,
  `ladeNach`, `liesPaketdatei`, `liesPaketJson`, `loeschePaket`); Vertrag in
  `schnittstelle/paket.ts`. Hilfen (Zeitlimit, Prüfsumme, begrenzt gleichzeitige Abrufe) in
  `paket/ladehilfen.ts`.
- **`paket/aktton.ts`**: Ton gehört nicht zum Grundpaket und lädt im Hintergrund je Akt nach.
- **`paket/paketmerker.ts`**: Bilder des Pakets gelten bis zur nächsten Änderung am Paket. Nach
  einer neuen Version gibt der Lader alle Bildadressen frei; vorher fehlten danach Porträts.
- **Paket löschen**: Im Spielmenü löscht „Spielpaket vom Gerät löschen“ das Paket nach einer
  Rückfrage im Knopf (`anbindung/Paketloeschknopf.tsx`); der Spielstand bleibt.
- **`daten/laden.ts`**: liest die Spieldaten (Gegner, Karten, Quests, Orte, Begegnungen) aus dem
  Paket und hält sie vor.
- **`modul/abenteuer.tsx`**: Einstieg des Bausteins, den die App erst auf Wunsch lädt; die Grenze
  zwischen App und Spiel beschreibt `schnittstelle/modul.ts` (Dienste der App, Ansichten des
  Spiels).
- **`texte/texte.ts`**: Spieltexte je Sprache, getrennt von den Texten der App;
  `texte/uebersetzung.ts` prüft eine Übersetzung gegen die deutsche Quelle.

## Spielstände und Hauptmenü

Seit dem 27.11.2026 gibt es beliebig viele Spielstände. Der gespielte liegt weiter im Feld
`abenteuer`, die übrigen ruhen in `abenteuerplaetze` (`anbindung/speicherplaetze.ts`). Das
Hauptmenü (`anbindung/Hauptmenue.tsx`) bietet Fortsetzen, Neues Spiel (mit Wahl von Name und Held
oder Heldin, `Startkarte.tsx`, `Heldwahl.tsx`), nach dem Abspann Neues Spiel+
(`NeuesSpielPlus.tsx`), Spielstand laden und löschen, Erfolge und Einstellungen. Vor einem neuen
Start zeigt `Startbild.tsx` ein kurzes Startbild der Reise.

## Chessfare: das Spiel für sich

Dieselbe Codebasis baut auch eine eigene Spielseite: `npm run build:chessfare` setzt die Fassung
`spiel` (`APP_FASSUNG=spiel`, ausgewertet in `app/vite.config.ts` und `app/src/pwa/fassung.ts`).
Dann ist `/` eine schlichte Spielseite (`app/src/startseite/chessfare.html`), `/app/` startet gleich
ins Spiel, und Menüs, die sonst aus der Buch-App kommen, erscheinen im Spielstil. Fenster und
Wahlknöpfe im Spieldesign stehen seit 0.3.142 in `spielfenster.css` (dazu `spielfarben.css` und
`hauptmenue.css`). Einrichtung bei Cloudflare: `docs/spiel/CHESSFARE_WEB.md`.

## Schnittstellen zur App

`schnittstelle/` enthält nur Verträge: Partieauftrag und Partieergebnis (`partie.ts`),
Aufgabenrunden (`aufgaben.ts`), Gegnerprofil, Spielkarten, Spielstand, Erfolge, Fehler mit
Textschlüssel und Tausch per QR-Code. `anbindung/` setzt sie mit den Teilen der App um (Partie in
der Spielhülle, Aufgabenrunde, Spielkarten am Brett, Tischgespräch, Partiebesprechung).

Neu seit 7.12.2026 in `anbindung/`:

- Karten am Brett: `kartenablauf.ts` (Wirkung einer gespielten Karte), `kartenwirken.ts` und
  `useKartendauer.ts` (Anzeige in jeder neuen Stellung, solange die Karte wirkt),
  `kartenaktionen.ts` (Knöpfe der herausgehobenen Karte). Zeichenerklärung (10.12.2026: Wer das Buch
  nicht hat, soll jede Markierung verstehen): `kartenzeichen.ts`, `zeichenerklaerung.ts`,
  `Brettzeichen.tsx`, `Zeichenliste.tsx`.
- Partie: `useVorauszug.ts` und `vorauszugsprotokoll.ts` (Vorauszüge), `appwertung.ts` (Partie
  gegen einen Bot der App zählt in der App), `spiegelung.ts` (gespiegelte Wiederholung).
- Besprechung: `Besprechungsblase.tsx` (feste Höhe, das Brett springt nicht),
  `besprechungswarten.ts` (Ambrose sagt, wo er gerade ist, solange die Engine auswertet).
