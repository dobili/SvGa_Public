# Hier anfangen

Dieses Wiki erklärt, wie die App „Schach von Grund auf“ programmiert ist. Lies die Seiten in dieser
Reihenfolge; jede baut auf der vorigen auf. Danach findest du dich in den übrigen Seiten allein
zurecht, und die Rezepte zeigen Schritt für Schritt, wie du selbst etwas änderst.

## Der Lesepfad

1. [Grundbegriffe](../codefuehrer/1-grundbegriffe.md): Datei, Funktion, Komponente, Import. Was du
   brauchst, um eine Codedatei zu lesen.
2. [Der Aufbau im Ganzen](../codefuehrer/2-aufbau.md): vom LaTeX des Buches zur App auf dem Handy
   und die Ebenen der App.
3. [Die Ordner](../codefuehrer/3-ordner.md): welcher Ordner was enthält, mit den wichtigsten
   Dateien.
4. [Sechzehn Wege durch den Code](../codefuehrer/4-ablaeufe.md): was beim Start, bei einem Zug oder
   beim Speichern der Reihe nach passiert.
5. [Wo finde ich …?](../codefuehrer/5-wo-finde-ich.md): häufige Fragen und die Datei dazu, zum
   Nachschlagen.
6. [Architektur](../ARCHITEKTUR.md): die technischen Entscheidungen in Kurzform.
7. [Arbeitsregeln](../../CLAUDE.md): wie im Projekt gearbeitet wird, mit allen Befehlen.
8. Die Rezepte: kurze Anleitungen „So änderst du …“ mit Dateien, Schritten und Prüfbefehl.
   - [So änderst du einen Text der App](rezepte/1-text-der-app.md)
   - [So änderst du ein Werkzeug oder ergänzt eines](rezepte/2-werkzeug.md)
   - [So ergänzt du Aufgaben im Training](rezepte/3-aufgabe-im-training.md)
   - [So erhöhst du die Version und gibst sie frei](rezepte/4-version-und-freigabe.md)
   - [So lässt du die Tests laufen, lokal und in CI](rezepte/5-tests.md)
   - [So richtest du das Projekt lokal ein](rezepte/6-lokal-einrichten.md)

## Das Projekt auf einen Blick

```mermaid
flowchart TD
  Buch["Buch (LaTeX, nur lokal)"] --> Pipeline["pipeline/ (Python): lesen, prüfen, Daten bauen"]
  Pipeline --> Daten["app/public/daten/ (JSON je Kapitel)"]
  Daten --> App["app/src/ (React-App, läuft offline auf dem Gerät)"]
  Inhalte["inhalte/abenteuer/ (Szenen, Dialoge, Spieldaten)"] --> Paket["Spielpaket (baue-abenteuerpaket.mjs)"]
  Privat["privates Repository (gekaufte Grafik, Ton)"] --> Paket
  Paket --> App
  App -->|"Meldungen, Absturzberichte"| Worker["Worker bei Cloudflare (app/worker/)"]
  Worker --> Dashboard["Dashboard /admin/ mit Wiki"]
```

## Vom Commit zur veröffentlichten App

```mermaid
flowchart LR
  Zweig["Arbeitszweig"] --> CI["GitHub Actions: Prüfungen (pruefen.yml)"]
  CI --> Beta["beta: Vorschau bei Cloudflare"]
  Beta -->|"Autor testet und gibt frei"| Main["main: schach-von-grund-auf.com"]
  Main --> Wartung["Lauf „Wartung“ (wartung.yml)"]
  Wartung --> Bericht["Prüfbericht im Dashboard"]
  Wartung --> Wiki["dieses Wiki"]
```

## So liest du eine Seite

- Oben steht, wo du bist (Wiki, Bereich, Seite), darunter die Quelle im Repository mit dem Tag der
  letzten Änderung. Ein Tipp auf die Quelle öffnet die Datei auf GitHub.
- Längere Seiten beginnen mit einem Inhaltsverzeichnis.
- Links auf andere Seiten des Wikis öffnen sich hier im selben Fenster, Links auf Codedateien auf
  GitHub.
- Entscheidungen und Fortschritt stehen zugeklappt unter „Verlauf“: Sie erklären, warum etwas so
  ist, sind aber zum Einstieg nicht nötig.
