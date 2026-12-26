/**
 * Sprache der statischen Seiten und die Bildschirmfotos (Werbebilder) auf den Webseiten.
 *
 * Rolle im Gesamtbild: Seit dem 8.12.2026 gibt es drei Webseiten aus einer Codebasis
 * (Wunsch des Autors): die Buchseite schach-von-grund-auf.com (deutsch), die englische Buchseite
 * chess-from-the-ground-up.com (Seite /en/ desselben Baus) und die Spielseite chessfare.com
 * (deutsch unter /, englisch unter /en/). vite.config.ts (Plugin „texteInHtml“) nimmt für jede
 * Seite die Texte ihrer Sprache und setzt an „<!-- bilder: BEREICH -->“ die Bildschirmfotos ein.
 * Die Fotos zeigen die gekaufte Spielgrafik; sie liegen deshalb im privaten Repository
 * (werbung/) und kommen erst beim Bau nach public/werbung/ (skripte/kopiere-werbebilder.mjs).
 * Fotos ohne gekaufte Grafik (der Einsteigerkurs) liegen offen in app/werbebilder/. Fehlende Fotos
 * (Bau ohne Privatgrafik) entfallen ohne Lücke.
 * Abhängigkeiten: keine (reine Funktionen, auch im Bau unter Node).
 */

/** Sprachen der statischen Seiten: Deutsch, und Englisch für Seiten unter /en/. */
export type Seitensprache = "de" | "en";

/** Bereiche der Fotos: die App zum Buch und das Spiel Chessfare. */
export type Werbebereich = "app" | "spiel";

/** Die Fotos je Bereich in der Reihenfolge auf der Seite (Dateien NAME.webp, 390 × 844). */
export const WERBEBILDER: Readonly<Record<Werbebereich, readonly string[]>> = {
  // Der Einsteigerkurs zuerst (Wunsch des Autors, 22.12.2026): Die Seite spricht nicht nur Buchleser an.
  app: ["kurs", "abbildung", "training", "partie", "fortschritt"],
  // Karten seit 8.12.2026 (Wunsch des Autors: „das ist ja das Besondere“): Deckwahl, Ambroses Flüstern.
  spiel: ["titel", "welt", "gespraech", "karten", "fluestern", "partie", "karte"],
};

/**
 * Einzelne große Bilder (26.12.2026): Name der Stelle → Dateien in der Reihenfolge der Wahl. Zuerst
 * das eigene Bild der Stelle (3:2, ohne Schrift), sonst ein vorhandener Eindruck, von dem webseiten.css
 * den passenden Ausschnitt zeigt. Gibt es keins, steht der Block ohne Bild da.
 */
export const EINZELBILDER: Readonly<Record<string, readonly string[]>> = {
  kopf: ["kopf", "titel"],
  abenteuer: ["abenteuer", "kopf", "titel"],
  hilf: ["hilf", "gespraech"],
  kaempfe: ["kaempfe", "partie"],
  trickse: ["trickse", "partie-quer"],
  reise: ["reise", "welt-quer"],
  staune: ["staune"],
  gewinne: ["gewinne", "karte"],
};

/** Maße der Hochformat-Fotos in CSS-Pixeln (aufgenommen mit doppelter Pixeldichte). */
const BREITE = 390;
const HOEHE = 844;

/**
 * Die Sprache einer statischen Seite nach ihrem Pfad.
 *
 * Zweck: Seiten unter /en/ bekommen die englischen Texte aus en.json, alle übrigen die deutschen.
 * Eingabe: Pfad, wie Vite ihn nennt. Ausgabe: „de“ oder „en“.
 * Beispiel: „/en/index.html“ → „en“; „/index.html“ → „de“.
 */
export function seitensprache(pfad: string): Seitensprache {
  return pfad.startsWith("/en/") ? "en" : "de";
}

/** Maskiert Text für HTML (Inhalt und Attribute in doppelten Anführungszeichen). */
function maskiere(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Pfad eines Fotos in der Auslieferung, englisch mit deutschem Ersatz.
 *
 * Warum der Ersatz: Das Spiel ist noch nicht ganz übersetzt; fehlt ein englisches Foto, zeigt die
 * englische Seite das deutsche, statt eine Lücke zu lassen.
 * Ausgabe: etwa „werbung/spiel/en/welt.webp“, oder null, wenn es das Foto in keiner Sprache gibt.
 */
export function werbebildPfad(
  bereich: Werbebereich,
  name: string,
  sprache: Seitensprache,
  vorhanden: (pfad: string) => boolean,
): string | null {
  const kandidaten = [sprache, "de"].map((code) => `werbung/${bereich}/${code}/${name}.webp`);
  return kandidaten.find(vorhanden) ?? null;
}

/**
 * Die Bilderreihe eines Bereichs als HTML.
 *
 * Zweck: zeigt auf den Webseiten, wie App und Spiel aussehen (Wunsch des Autors, 8.12.2026).
 * Eingaben: Bereich, Sprache der Seite, Prüfung „liegt die Datei in public/?“ und die Texte der
 * Seite (Bildunterschrift je Foto unter „werbung.BEREICH.NAME“).
 * Ausgabe: eine waagerecht wischbare Reihe von Bildern mit Unterschrift, oder "" ohne Fotos.
 * Beispiel: („spiel“, „de“, …) → <div class="bilderreihe">…5 Bilder…</div>.
 * Sonderfall: Fehlt ein Text, bricht der Bau ab (wie bei jedem Doppelklammer-Feld).
 */
export function bilderreiheHtml(
  bereich: Werbebereich,
  sprache: Seitensprache,
  vorhanden: (pfad: string) => boolean,
  text: (schluessel: string) => string,
): string {
  const bilder = WERBEBILDER[bereich].flatMap((name) => {
    const pfad = werbebildPfad(bereich, name, sprache, vorhanden);
    if (pfad === null) return [];
    const unterschrift = maskiere(text(`werbung.${bereich}.${name}`));
    return [
      `<figure class="bilderreihe-bild"><img src="/${pfad}" alt="${unterschrift}" ` +
        `width="${BREITE}" height="${HOEHE}" loading="lazy" decoding="async" />` +
        `<figcaption>${unterschrift}</figcaption></figure>`,
    ];
  });
  if (bilder.length === 0) return "";
  // Wischbare Reihe: mit der Tastatur erreichbar und benannt (axe scrollable-region-focusable).
  const name = maskiere(text(`werbung.${bereich}.reihe`));
  return (
    `<div class="bilderreihe" data-testid="bilderreihe-${bereich}" tabindex="0" role="region" ` +
    `aria-label="${name}">${bilder.join("")}</div>`
  );
}

/**
 * Ein großes Bild aus dem Spiel als HTML, oder "" ohne Datei.
 *
 * Eingaben: Name der Stelle (EINZELBILDER), Sprache der Seite, Prüfung „liegt die Datei in public/?“.
 * Ausgabe: <img class="spielbild" data-bild="DATEI">, das Bild der Stelle „kopf“ gleich beim Öffnen, alle
 * übrigen beim Rollen. Beispiel: („hilf“, „de“, …) → „/werbung/spiel/de/gespraech.webp“, solange
 * hilf.webp fehlt. Ohne Alternativtext, weil Überschrift und Satz daneben dasselbe sagen.
 * Sonderfall: Eine unbekannte Stelle ist ein Fehler im Aufbau der Seite und bricht den Bau ab.
 */
export function spielbildHtml(
  stelle: string,
  sprache: Seitensprache,
  vorhanden: (pfad: string) => boolean,
): string {
  const namen = EINZELBILDER[stelle];
  if (namen === undefined) throw new Error(`Unbekanntes Spielbild: ${stelle}`);
  for (const name of namen) {
    const pfad = werbebildPfad("spiel", name, sprache, vorhanden);
    if (pfad === null) continue;
    const laden = stelle === "kopf" ? 'fetchpriority="high"' : 'loading="lazy"';
    return `<img class="spielbild" data-bild="${name}" src="/${pfad}" alt="" width="1200" height="800" ${laden} decoding="async" />`;
  }
  return "";
}
