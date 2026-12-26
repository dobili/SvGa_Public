/**
 * Die Seiten im Bau der eigenen Spielseite Chessfare (APP_FASSUNG=spiel, Wunsch des Autors
 * 3.12.2026, docs/spiel/CHESSFARE_WEB.md).
 *
 * Rolle im Gesamtbild: Die Spielseite entsteht aus derselben Codebasis wie die Buch-App. Nur drei
 * HTML-Seiten unterscheiden sich: Unter / und /en/ steht statt der Startseite des Buches die
 * Seite src/startseite/chessfare.html (chessfare.com, deutsch und englisch), und die Einstiegsseite der App unter /app/ heißt
 * „Chessfare“ und trägt dessen Symbol (Titel im Tab, Name und Symbol auf dem iPhone-Home-Bildschirm,
 * die nicht aus dem Manifest kommen). vite.config.ts wendet das als Plugin „spielseiten“ an,
 * bevor die Texte aus de.json eingesetzt werden.
 * Der Bau nur mit der App (OHNE_WEBSEITE=1, npm run build:chessfare-app, 26.12.2026) hat gar keine
 * Spielseite: / und /en/ führen gleich ins Spiel. Die Android-Hülle zeigt auf diese Auslieferung.
 * Abhängigkeiten: pwa/fassung.ts (Typ), pwa/manifest.ts (Name des Spiels).
 */
import type { Fassung } from "../pwa/fassung";
import { SPIELNAME } from "../pwa/manifest";
import { alsSpielrechtsseite } from "./spielrecht";

/** Pfade der Seiten, wie Vite sie beim Bauen nennt. */
export const STARTSEITE_PFAD = "/index.html";
export const APPSEITE_PFAD = "/app/index.html";
/** Englische Startseite (seit 8.12.2026): im Buchbau die Buchseite, im Spielbau die Spielseite. */
export const ENGLISCHE_STARTSEITE_PFAD = "/en/index.html";

/** Apple-Symbol und Seitensymbol der Spielseite (Chessfare-Monogramm „holz weich“). */
const APPLE_SYMBOL = "/symbole/chessfare-apple-touch-icon.png";
const SEITENSYMBOL = "/symbole/chessfare-192.png";

/** Ersetzt genau einen Treffer; fehlt er, ist das ein Fehler (sonst bliebe still der alte Wert). */
function ersetzeGenauEinmal(html: string, muster: RegExp, ersatz: string): string {
  const treffer = html.match(new RegExp(muster.source, "g"));
  if (treffer?.length !== 1) {
    throw new Error(
      `Spielbau: ${muster.source} kommt ${treffer?.length ?? 0}-mal vor statt einmal`,
    );
  }
  return html.replace(muster, ersatz);
}

/**
 * Die Einstiegsseite der App als Seite von Chessfare.
 *
 * Zweck: Titel, Symbole und iPhone-Name der App unter /app/ auf Chessfare stellen.
 * Warum: iOS nimmt Name und Symbol des Home-Bildschirms aus der Seite, nicht aus dem Manifest;
 * der Titel steht im Tab und in der Liste offener Apps.
 * Eingabe: das HTML von app/index.html. Ausgabe: dasselbe mit den Werten von Chessfare.
 * Beispiel: „<title>Schach von Grund auf</title>“ wird „<title>Chessfare</title>“.
 * Sonderfall: Fehlt eine der Stellen (app/index.html umgebaut), bricht der Bau mit Meldung ab.
 */
export function alsSpielAppseite(html: string): string {
  const schritte: readonly (readonly [RegExp, string])[] = [
    [/<title>[^<]*<\/title>/, `<title>${SPIELNAME}</title>`],
    [
      /<link rel="apple-touch-icon" href="[^"]*" \/>/,
      `<link rel="apple-touch-icon" href="${APPLE_SYMBOL}" />`,
    ],
    [
      /<link rel="icon" href="[^"]*" type="[^"]*" \/>/,
      `<link rel="icon" href="${SEITENSYMBOL}" type="image/png" />`,
    ],
    [
      /<meta name="apple-mobile-web-app-title" content="[^"]*" \/>/,
      `<meta name="apple-mobile-web-app-title" content="${SPIELNAME}" />`,
    ],
    [
      /<meta name="description" content="[^"]*" \/>/,
      `<meta name="description" content="${SPIELNAME}, das Schach-Abenteuer" />`,
    ],
  ];
  return schritte.reduce(
    (stand, [muster, ersatz]) => ersetzeGenauEinmal(stand, muster, ersatz),
    html,
  );
}

/**
 * Die Startseite im Bau nur mit der App: leitet ohne Umweg ins Spiel. Warum als Seite und nicht im
 * Worker: Offline beantwortet der Service Worker / selbst, der Worker sähe die Anfrage nicht.
 */
export const WEITER_INS_SPIEL = `<!doctype html>
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="robots" content="noindex" />
    <meta http-equiv="refresh" content="0; url=/app/" />
    <title>${SPIELNAME}</title>
  </head>
  <body>
    <a href="/app/">${SPIELNAME}</a>
  </body>
</html>
`;

/**
 * Das HTML einer Seite im Bau einer Fassung.
 *
 * Zweck: eine Stelle, die entscheidet, welche Seite im Spielbau anders aussieht.
 * Eingaben: Standardfassung des Baus, Pfad der Seite (wie Vite ihn nennt), ihr HTML und eine
 * Funktion, die die Vorlage der Spielseite liest (nur bei Bedarf); `ohneWebseite`: nur die App.
 * Ausgabe: das HTML, das Vite weiterverarbeitet.
 * Beispiel: („spiel“, „/index.html“, Startseite des Buches) → Inhalt von chessfare.html; ebenso
 * „/en/index.html“, dort mit den englischen Texten (texteInHtml nimmt für /en/ en.json).
 * Sonderfälle: Außer im Spielbau bleibt jede Seite unverändert; im Spielbau stehen Impressum und
 * Datenschutz ohne Buchteile da (spielrecht.ts, 14.12.2026), alle übrigen Seiten bleiben.
 */
export function seiteImBau(
  fassung: Fassung,
  pfad: string,
  html: string,
  liesSpielstartseite: () => string,
  ohneWebseite = false,
): string {
  if (fassung !== "spiel") return html;
  if (pfad === STARTSEITE_PFAD || pfad === ENGLISCHE_STARTSEITE_PFAD)
    return ohneWebseite ? WEITER_INS_SPIEL : liesSpielstartseite();
  if (pfad === APPSEITE_PFAD) return alsSpielAppseite(html);
  return alsSpielrechtsseite(pfad, html) ?? html;
}
