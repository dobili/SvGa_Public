# 24 Figuren und Porträts: Arbeitsweise

Stand 13.11.2026. Entscheidung des Autors nach den Proben mit Juno und Ambrose: Die Kartenfiguren
entstehen mit PixelLab, die Porträts danach mit Gemini, mit dem Frontbild der Figur als Vorlage.
So passen Figur und Porträt zusammen. Die gekauften LimeZu-Figuren bleiben als Rückfall, bis eine
Figur neu ist.

## Warum so

- Die LimeZu-Figuren wirken dem Autor zu plump im Gesicht. Ein etwas größerer Kopf ist erwünscht,
  das Gesicht soll fein und lesbar sein.
- Gemini zeichnet schöne Porträts und Standbilder, hält eine Figur aber über Laufbilder nicht
  fest und trifft keine feste Pixelgröße.
- PixelLab erzeugt die Figur in der Zielgröße und in allen Richtungen; die Laufanimation mit
  „Template motion, Skeleton v3“ verändert die Figur nicht.
- Mit einer Bildvorlage („Create from Reference“) übernimmt PixelLab die Größe der Vorlage; deshalb
  entstehen die Figuren aus Text mit fester Leinwand.

## Größe

- Leinwand 32×32, Ansicht „Low Top-Down“, Detail „Highly detailed“, Umriss „Default“.
- Kinder und Jugendliche: im Prompt „short, child height“; sie werden etwa 28 Pixel hoch und passen
  unter den Türsturz (Türöffnungen sind zwei Kacheln hoch).
- Kinder von 7 bis 11 Jahren: Leinwand 24×24 (Probe mit Lily, 13.11.2026: auf 32×32 füllte das
  Kind trotz „child height“ die Leinwand und wurde größer als Juno). Die Figur wird etwa 22 Pixel
  hoch; der Paketbau füllt die Bilder auf 32×32 auf, Füße unten.
- Erwachsene: ohne diesen Zusatz; geprüft wird nach dem Erzeugen, dass sie höchstens 32 Pixel hoch
  sind.
- Kopfanteil (Kopfhöhe durch Figurhöhe, Entscheidung des Autors 10.12.2026): Neue Erwachsene und
  Alte höchstens 0,52, Ziel 0,45 bis 0,50 wie Coach Delgado; Kopf Höhe zu Breite etwa wie Delgado
  (Süd/Nord 0,93, Ost/West 0,72). Nach dem Erzeugen messen (`pipeline.abenteuer.figurstil`, Lineal-Bild)
  und bei zu großem Kopf in PixelLab neu erzeugen, nicht nachträglich beschneiden. Die bestehenden
  Figuren bleiben im Original (Befund 44/45).

## Prompt-Vorlage (englisch, für PixelLab)

```
<Alter und Art>, <child height bei Kindern>, <Wesen in zwei Wörtern>, <Haar>, <Gesicht>,
<Oberteil mit Farbe>, <Hose>, <Schuhe>, <ein Erkennungszeichen>,
slightly stylized proportions with a larger head (about one third of the body height),
detailed expressive face with clear eyes, eyebrows and mouth, soft shading
```

Beispiel Juno: „14 year old girl, short, child height, curious and lively, dark curly hair in a
low loose ponytail, freckles, bright lemon yellow rain jacket over a navy and white striped shirt,
blue jeans, white sneakers, slightly stylized proportions …“

Für Ambrose: Figur farbig erzeugen (natürliche, blasse Haut), das Geisterhafte macht das Spiel
(`#geist`, halb durchsichtig).

## Ablauf je Figur

1. PixelLab, „Create from Text“, Humanoid, v3, Einstellungen wie oben.
2. Animation: „Template motion“, Skeleton v3, Movement → Walking (ruhiger Gang), für die Richtungen
   South, East, North, West. Schrägrichtungen werden nicht gebraucht.
3. Als ZIP herunterladen. Ablage im privaten Repository unter `spiel/figuren-neu/<kennung>/` in der
   Ordnerform von PixelLab (`rotations/`, `animations/Walk/<richtung>/frame_000.png` …,
   `metadata.json`).
4. Porträt in Gemini, in zwei Schritten im selben Chat (Stand 14.11.2026, nach den Proben mit
   Victor): Schritt 1 ein einzelnes neutrales Porträt mit zwei Vorlagen, der Stilvorlage
   (`ki-roh/stilvorlage_portraet.png`, Victors gelungenes Blatt) für Pixelgröße und Feinheit und
   dem Standbild „south“ nur für Farben, Frisur und Kleidung; Schritt 2 das Blatt (oder bei
   Nebenfiguren das Lächeln) mit dem neutralen Porträt als Vorlage. Grund: Mit der 32-Pixel-Figur
   allein malte Gemini grobe Blöcke, vor allem im Haar, und ein Nachsatz half nur halb. Ausdrücke
   neutral, lächelt, nachdenklich, überrascht, bitter, lacht, grüner Grund. Der Hauptchat schneidet
   und rechnet auf 64×64 herunter (`python -m pipeline.abenteuer.portraetblatt`).
5. Nebenfiguren mit wenig Text brauchen nur das neutrale Porträt und eines mit Lächeln.
   Probe mit Victor (14.11.2026): Mit der kleinen Spielfigur als Vorlage übernimmt Gemini deren
   grobe Pixel (ein Gesicht aus etwa 16 Pixeln), Einzelporträts geraten dagegen fein und in anderem
   Stil. Deshalb verlangt der Prompt ausdrücklich etwa 64 × 64 Pixel je Feld und nur Farben, Frisur
   und Kleidung aus der Vorlage; Einzelporträts nehmen ein Feld des fertigen Blatts als Vorlage. Zweite Probe (14.11.2026):
   gelungen; im selben Chat hält Gemini den feinen Stil, wenn das erste Bild fein war. Je Figur ein
   eigener Chat. Keine Schrift auf Kleidung verlangen (Gemini malt sonst Zeichensalat).
6. Sitzen und Liegen (berichtigt am 21.11.2026 nach den Proben des Autors): „Template motion →
   Sitting“ gibt es in PixelLab nicht. Stattdessen „New State“: eine Fassung derselben Figur mit
   eigenen Ansichten in acht Richtungen (`<ordner>/rotations/<richtung>.png`, 32 × 32). Diese
   Beschreibungen haben funktioniert:
   - Stuhl: „Sitting on an invisible chair, eyes open, hands on lap“. Ohne „eyes open“ döst die
     Figur.
   - Boden: „sitting down cross-legged on the floor“ (Juno auf der Tribüne, Nova an der
     Podiumskante, Mira auf dem Bordstein).
   - Liegen: „Sleeping, lying on the side in an invisible bed“. Brauchbar sind nur Ost und West
     (seitlich im Profil); Süd steht mit geschlossenen Augen, Nord steht auf dem Kopf.

   Ablage: Jeden Zustand als eigenes ZIP herunterladen und in `spiel/figuren-neu/<kennung>/zustaende/`
   entpacken, in einen Ordner mit festem Namen: `sitzstuhl`, `sitzboden` oder `schlaf`. Die Namen
   bei PixelLab werden abgeschnitten („Sitting on a invisib“), deshalb zählt der Ordnername. Wird
   eine ganze Gruppe in einem ZIP exportiert, erkennt der Paketbau die Zustände ersatzweise an
   Wörtern im Namen oder in der Beschreibung (chair, cross-legged/floor, sleep/lying).

   Danach `python -m pipeline.abenteuer.sitzrumpf PRIVAT` und `zustandshoehen PRIVAT`: Am Boden ist die
   Figur höchstens neun Zehntel so hoch wie im Stand, auf dem Stuhl nicht höher. Dafür fallen Zeilen am
   Rumpf weg, der Kopf bleibt gleich groß (Befund des Autors, 25.12.2026; Prüfung `kopfgroesse`).

   Der Paketbau (`app/skripte/figurenzustaende.mjs`) verkleinert die Zustände auf die Kopfbreite
   des Standbilds (PixelLab zeichnet sie etwa ein Fünftel größer) und legt sie in den Bogen:
   - Reihe 3 (ab Rahmen 48): Stuhl, rechts, oben, links, unten.
   - Reihe 4 (ab Rahmen 72): Boden, ebenso.
   - Reihe 5 (Rahmen 96 und 97): Liegen, Kopf rechts (West) und Kopf links (Ost).

   **Animationen aus einer anderen Grundhaltung** (Tipp des Autors, 11.12.2026): Beginnt eine
   Animation nicht im Idle der Figur, erst die Grundhaltung als neuen State anlegen und die Animation
   dann von diesem State aus erzeugen. Beispiel Vögel: erst den State „fliegend“ (Flügel offen, in der
   Luft), dann den Flugzyklus von dort. Ebenso Sitzen (Lesen, Schreiben, Schachziehen im Sitzen erst
   vom State `sitzstuhl`), Liegen, Schwimmen. Von der stehenden Figur aus erzeugt, springt die
   Animation sonst aus dem Stand in die Haltung oder verliert die Form. Über die Schnittstelle:
   `POST /create-character-state` (bzw. `/objects/{id}/states`), danach die Animation mit dem neuen
   State (`python -m pipeline.abenteuer.pixellabapi`, Dateikopf).

   Welches Bild die App zeigt: Sitzt die Figur auf einem Sitzmöbel, das Stuhlbild; ohne Sitzmöbel
   das Bodenbild. Im Bett (`#stelle … >liegt`) das Liegebild mit dem Kopf zur Seite des Betts
   (`KopfRechts`/`KopfWest` im Katalognamen; ohne Angabe Kopf rechts). Fehlt ein Zustand, gilt der
   bisherige Ersatz: Standbild sechs Pixel höher auf dem Stuhl, Standbild am Boden, im Bett das
   gekippte Standbild. Ein alter Export mit `animations/Sitting/` füllt Reihe 3 weiterhin.

   Fahrrad (9.12.2026, Held, Heldin, Juno): drei Zustände auf der Leinwand 48 × 48 (Figur im
   selben Maßstab wie auf 32 × 32): „sitting on a small … bicycle“ mit Tretanimation in acht
   Richtungen (Ordner `radfahren`), „standing still on the bicycle“ nur Standbilder (`radstehen`)
   und „pushing a small … bicycle“ mit Aufsteigeanimation in vier Richtungen (`radaufsteigen`).
   Die Exporte liegen als `ki-roh/<figur>_rad_09-12.zip`; `python -m pipeline.abenteuer.pixellabrad
PRIVAT` legt sie unter `zustaende/<ordner>/rotations/` und `…/animations/<richtung>/` ab (auch
   nach jedem vollen Import). Der Paketbau (`app/skripte/figurrad.mjs`) baut daraus einen eigenen
   Radbogen `figurenrad/<figur>.png` mit Rahmen 48 × 48 (je Richtung Standbild und Fahrbilder,
   danach je Richtung Aufsteigen; fehlende Aufsteigerichtungen nimmt er von der nächstliegenden)
   und den Index `figurenrad/index.json`; die Reifen stehen je Richtung auf Zeile 46 wie die Füße
   der Gehbögen. Die App zeigt ihn draußen mit Fahrrad (`oberwelt/heldbild.ts`, `radbild.ts`;
   Knopf „Absteigen“/„Aufsteigen“ neben dem Joystick, drinnen immer zu Fuß; Juno fährt mit).

7. Rennen (Nachtrag 21.11.2026): Animation „Running“ für die vier Richtungen, wie das Gehen. Im
   Export `animations/Running/<richtung>/`; der Paketbau legt sie als Reihe 6 in den Bogen (ab
   Rahmen 120, sechs Bilder je Richtung). Ohne sie rennt die Figur mit den Gehbildern bei höherer
   Bildrate. Brauchen: der Held (draußen), Victor, Juno, Kira, die Joggerin und die rennenden
   Kinder vor der Arena; die volle Liste schreibt `python -m pipeline.abenteuer.figurenzustaende`.

## Kosten

Eine Figur mit vier Laufrichtungen kostet etwa 6 Generierungen (2 für die Figur, 4 für die
Animation). Für rund 100 Figuren reicht die Gratisprobe nicht; das Abo kostet 24 $ im Monat
(Entscheidung des Autors, wann).

## Technik

- **Sitzen in den Szenen:** Figur `{ "name": …, "feld": …, "sitzt": "unten" }` (oder `true` für
  unten) auf einem Stuhl-, Bank-, Sessel- oder Sofafeld; Statist mit `"eigenschaften": { "sitzt":
"unten" }`, er läuft dann nicht. Kartenbau und Regel 10.55 akzeptieren das (ein stehender
  Statist auf dem Feld einer Bank oder eines Stuhls ist seit 2.12.2026 ein Befund, belebung.py)
  (`pipeline/abenteuer/kartenbau.py`, `sitzrichtung`), die App liest es in
  `app/src/abenteuer/oberwelt/sitzrichtung.ts`.
- **Kleinere Leinwand (jüngere Kinder 24×24):** Der Paketbau liest die Leinwand aus
  `metadata.json` und füllt jedes Bild unten bündig und mittig auf 32×32 auf
  (`app/skripte/figurenbogen.mjs`).

Die App zeigt das neue Format mit Fußpunkt unten Mitte; Kollision bleibt bei den Füßen. Umsetzung
bei mittel-2 (Auftrag 13.11.2026), mit LimeZu-Figur als Rückfall je Figur.

## Heldin (Wunsch des Autors, 22.11.2026)

Beim Spielbeginn und im Spielmenü wählt der Leser Held oder Heldin (Spielstand `held.figur`:
`held-0` oder `heldin-0`, `app/src/abenteuer/regeln/heldfigur.ts`). Die Wahl ändert nur das Bild;
die Texte sind geschlechtsneutral (Bibel 5.2, Dauertest `python -m pipeline.abenteuer.heldneutral`).

- **Bogen:** `spiel/figuren-neu/heldin-0/` im privaten Paket, gleiche Einstellungen und Animationen
  wie `held-0` (Stehen, Gehen, Rennen, Liegen, Sitzen am Stuhl und am Boden; Liste:
  `python -m pipeline.abenteuer.figurenzustaende`). Der Paketbau legt ihn wie jeden PixelLab-Bogen
  nach `figuren32/heldin-0.png`.
- **Bis er da ist:** Die Wahl zeigt einen Platzhalter („Bild folgt“), im Spiel steht der Held.
- **Porträt:** Seit 29.11.2026 haben Held und Heldin je ein Porträtblatt im Gemini-Stil
  (`spiel/portraets/blatt/held-0.png`, `heldin-0.png`, sechs Stimmungen) und ein großes neutrales
  Porträt (`gross/held-0.png`, `heldin-0.png`). Das Hauptmenü („Fortsetzen“, Ladeliste) und die
  Figurenwahl zeigen das große Porträt (anbindung/useHeldportraet.ts); im Gespräch spricht der
  Held weiter ohne Porträt.

## Rivalin Victoria (Wunsch des Autors, 22.11.2026)

Nach der Heldenwahl wählt der Leser Rivale Victor oder Rivalin Victoria (Dialogvariable
`rivalin`, `app/src/abenteuer/regeln/rivalform.ts`; Schreibregel: Story-Bibel 5.2a).

- **Bögen:** `victoria` und `victoria-pullover` (wie `victor` und `victor-pullover`, gleiche
  Animationen). Die Welt lädt sie in der Rivalin-Fassung zuerst; fehlen sie, steht Victors Bogen da.
- **Porträts:** `portraets/victoria…` (Blatt, Sprechbogen, groß), gleiche Stimmungen wie Victor. Der
  Dialog sucht für `#sprecher:victor` zuerst Victoria, sonst Victor.
- **Bis sie da sind:** Die Wahl zeigt einen Platzhalter, im Spiel stehen Victors Bilder.

## PixelLab-Import der Menschen (23.11.2026)

Der Autor hat alle Menschen in PixelLab gezeichnet und als Sammelexporte geliefert
(`ki-roh/selected_characters*.zip` im privaten Repository; Zuordnung Gruppe → Figur über die
Prompts in `ki-roh/zuordnung_23-11.json`).

- **Import** (`pipeline/abenteuer/pixellabimport.py`): je Figur `spiel/figuren-neu/<name>/` mit
  den vier Richtungen, Gehen und Rennen aus dem Zustand, an dem sie hängen, und den Zuständen
  Stuhl, Boden und Schlaf.
  - Das Standbild wählt `pixellabtabelle.py` je Figur mit Grund. Abe hält an der Sternwarte sein
    Teleskop, der Bläser seine Posaune; die Straßenmusikerin trägt das Instrument auf dem Rücken,
    weil Statisten umherlaufen. Sonst gilt der Zustand mit der Laufanimation.
  - Victoria im Pullover ist eine eigene Figur (`victoria-pullover`), wie `victor-pullover`.
  - Die 40 alten Statistenbögen (`statist-01` … `statist-40`) zeigen ihren neuen Typ: 1–8 Kinder
    (abwechselnd Mädchen, Junge), 9–16 Rentnerin und Rentner, ab 17 nach Ort (Kantine Arbeiter,
    Diner-Hinterzimmer Fahrer, Weg Wandernde, Wegsperre Jugendliche), sonst reihum Alltagstypen.
  - Ohne Export (`owen`, `statist.bauer`) bleibt der alte Bogen.
- **Höhen** (`pixellabhoehen.py`): PixelLab liefert alle auf 32 × 32 und übergeht „short, child
  height“ bei Jugendlichen. Je Figur ein Höhenfaktor auf die Zielhöhe der Altersgruppe
  (Erwachsene 30,5, Alte 29,5, Jugendliche 27,5, Kinder 24, bis acht Jahre 23 Pixel, bis
  25.12.2026 alle Kinder 22; nur verkleinern, höchstens
  × 1,1). Die App zeichnet die Figur damit (`figurhoehen.json`, `figurbogen.ts`,
  `figurbilder.ts`): Die Füße bleiben auf der Kachel, der Körper für Kollisionen bleibt eine
  Kachel. Im Spiel statt im Bogen skaliert, damit die Pixelzeichnung nicht neu gerastert wird.
- **Hohe Leinwand 32 × 48, nur der Schiffskoch** (25.11.2026, Mütze auf 32 × 32 oben
  abgeschnitten): Ist das Südbild im Export höher als breit, schreibt der Import diese Größe in
  `metadata.json`; `figurenbogen.mjs` baut dann Rahmen von 32 × 48 (Füße auf Zeile 46, Kopf ragt
  höher), der Paketbau nennt die Höhe im Index `figuren32/rahmenhoehen.json`, die App lädt den
  Bogen in dieser Höhe (`figurbogen.ts`). Kein Höhenfaktor (`pixellabtabelle.OHNE_FAKTOR`): Kopf
  und Körper sind so hoch wie bei den anderen, nur die Mütze ragt höher. Alle anderen Figuren
  bleiben 32 × 32 und byte-gleich.
- **Übersicht für den Autor**: `pixellabuebersicht.py` (nur lokal, `buch/arbeit/pixellab/`).

## Verdeckung beim Sitzen und Liegen (23.11.2026)

Wunsch des Autors: Wer sitzt, wird vom vorderen Teil seines Möbels verdeckt; wer im Bett liegt, liegt
unter der Decke.

- **Sitzen** (`app/src/abenteuer/oberwelt/vordergrund.ts`, `figurensitz.ts`): Beim Hinsetzen legt die
  App einen Ausschnitt des Möbelbilds ein zweites Mal über die Figur, je nach Blick (Korrektur vom
  23.11.2026 nach Fotos aus dem Clubraum: seitlich deckte 0,55 den ganzen Rumpf):
  - Blick zum Betrachter („unten“): nichts davor, die Füße baumeln vor dem Möbel.
  - Blick seitlich („links“, „rechts“, auch ruhende Tiere): nur, was unter der Sitzfläche liegt
    (Beine, Unterkante als 1-px-Kante). Die Grenze wird im Bild gemessen: von unten das erste Band
    aus mindestens zwei Zeilen, die 60 % der sichtbaren Breite decken; sonst 0,8 der sichtbaren
    Höhe. Je Möbel im Katalog: `vordergrund: {"seite": …}`. Rumpf und Oberschenkel bleiben frei.
  - Blick nach hinten („oben“): die Lehne vor dem Rücken, ab einem Anteil der sichtbaren Höhe (Stuhl
    und Bank 0,55, Hocker 0,45, Sessel, Sofa und Couch 0,6; je Möbel `vordergrund: {"ab": …}`); der
    obere Teil der Lehne bleibt frei, der Kopf ragt darüber. `ab` 1 heißt: nie Vordergrund.
  - Über einem leeren Möbel deckt sich der Ausschnitt mit dem Bild darunter und fällt nicht auf.
- **Liegen** (`deckeZu`): das Bettbild über der Liegenden, ohne die Kopfseite (30 % der Breite,
  `vordergrund: {"kopf": …}`).
  - Gilt für `#stelle … >liegt` und für Liegende aus den Tagesabläufen. Beim Aufstehen verschwindet
    die Decke.
  - Die Kopfseite steht im Namen des Betts (KopfRechts, KopfLinks), sonst rechts.
- **Werkzeug** `pipeline/abenteuer/verdeckung.py` mit Dauertest „0 Befunde“: alle 246 Sitz- und
  Liegestellen aus Szenen, Tagesabläufen und Ink, je mit Möbel und Art. Ausnahmen mit Grund:
  - Mira auf dem Bordstein: wie der Boden, nichts verdeckt.
  - Oma Ruths Bett: keine Kopfseite im Namen, darum die Vorgabe rechts.
  - Die erste Nacht steht in `maple-falls-dachboden.ink`, spielt aber im Zimmer des Helden: Das Bett
    `rv5BettKopfRechts` auf (12, 7) deckt ihn zu. Das Werkzeug sucht das Bett darum auch auf den
    anderen Karten des Orts.
- **Tiere**, die auf einem Sitzmöbel sitzen oder schlafen (Katze auf dem Sessel), liegen knapp über
  dem Möbel unter seinem vorderen Teil (belebungsschicht.ts). Heute ruht keines auf einem Sitzmöbel;
  das Werkzeug listet ruhende Tiere mit.
- **Karteneditor 1.9** zeigt den Vordergrund der Sitzenden ebenso.
