# Hier anfangen

Dieses Wiki erklärt, wie das Schach-Abenteuer programmiert ist. Lies die Seiten in dieser
Reihenfolge; danach findest du dich in den übrigen Seiten allein zurecht, und die Rezepte zeigen
Schritt für Schritt, wie du selbst etwas änderst.

## Der Lesepfad

1. [Überblick](../UEBERBLICK.md): was das Spiel ist, wie es mit der Schach-App zusammenhängt und
   wo die Einzelheiten stehen.
2. [Begriffe des Spiels](../BEGRIFFE.md): Szene, Karte, Auslöser, Quest und die anderen Wörter,
   die im Code immer wieder vorkommen.
3. [Oberwelt](../codefuehrer/1-oberwelt.md): wie die Welt auf dem Bildschirm entsteht und sich der
   Held bewegt.
4. [Dialog und Ink](../codefuehrer/2-dialog-und-ink.md): wie Gespräche geschrieben werden und im
   Spiel ablaufen.
5. [Paket und Daten](../codefuehrer/4-paket-und-daten.md): wie aus Quellen, Grafik und Ton das
   Spielpaket wird, das die App lädt.
6. [Regeln und Spielstand](../codefuehrer/5-regeln-und-spielstand.md): was gespeichert wird und
   wer die Regeln des Spiels umsetzt.
7. [Kartenbau](../codefuehrer/6-kartenbau.md): wie aus einer Szene eine Karte wird.
8. [Prüfwerkzeuge](../codefuehrer/7-pruefwerkzeuge.md): die vielen Prüfungen, die Fehler finden,
   bevor ein Spieler sie sieht.

Danach die Rezepte, kurze Anleitungen „So änderst du …“ mit Dateien, Schritten und Prüfbefehl:

- [So änderst du eine Dialogzeile in Ink](rezepte/7-dialogzeile-in-ink.md)
- [So stellst du eine Figur oder einen Statisten auf eine Karte](rezepte/8-figur-auf-karte.md)
- [So änderst du den Tagesablauf einer Figur](rezepte/9-tagesablauf.md)
- [So baust du ein neues Bild aus der Bildauftragsmappe ein](rezepte/10-bild-aus-der-mappe.md)
- [So passt du die Kollision eines Objekts an](rezepte/11-kollision.md)
- [So änderst du einen Questschritt](rezepte/12-quest-schritt.md)
- [So änderst du eine Partie oder Begegnung](rezepte/13-begegnung.md)

## Der Weg einer Spielszene

```mermaid
flowchart TD
  Szene["Szene: inhalte/abenteuer/szenen/DATEI.json"] --> Kartenbau["kartenbau.py: Wände, Möbel, Böden, Auslöser, Prüfungen"]
  Kartenbau --> Tiled["kartentiled.py: Tiled-Karte in inhalte/abenteuer/karten/"]
  Tiled --> Bild["kartenbild.py: Hintergrundbild aus der gekauften Grafik (privat)"]
  Tiled --> Paket["baue-abenteuerpaket.mjs: Spielpaket nach app/public/abenteuer/"]
  Bild --> Paket
  Dialoge["Ink-Dialoge, Quests, Orte"] --> Paket
  Paket --> Lader["paket/paketlader.ts lädt das Paket auf das Gerät"]
  Lader --> Oberwelt["oberwelt/: die Karte im Spiel, mit Held, Figuren und Auslösern"]
```

## So liest du eine Seite

- Oben steht, wo du bist (Wiki, Bereich, Seite), darunter die Quelle im Repository mit dem Tag der
  letzten Änderung. Ein Tipp auf die Quelle öffnet die Datei auf GitHub.
- Längere Seiten beginnen mit einem Inhaltsverzeichnis; sehr lange Regelwerke sind in Unterseiten
  geteilt.
- Entscheidungen und Fortschritt stehen zugeklappt unter „Verlauf“.
