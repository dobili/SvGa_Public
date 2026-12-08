/**
 * Weiche nach Domain: Weiterleitungen und die englische Buchseite (8.12.2026).
 *
 * Rolle im Gesamtbild: Seit dem 8.12.2026 hat das Projekt drei Domains (Wunsch des Autors):
 * - schach-von-grund-auf.com: deutsche Buchseite und App (Worker „schach-von-grund-auf“).
 * - chess-from-the-ground-up.com: englische Buchseite, derselbe Worker und derselbe Bau. Unter /
 *   liefert er die Seite /en/ aus, die App unter /app/ heißt dort englisch (Titel, Manifest) und
 *   startet auf Englisch (src/app/sprachwahl.ts).
 * - chessfare.com: Spielseite (Worker „chessfare“, Spielbau).
 * Dazu leiten www.-Adressen auf die Domain ohne www um und die alte Spieladresse
 * chessfare.schach-von-grund-auf.com mit ihrer Startseite auf chessfare.com. Ihre App unter /app/
 * bleibt dort erreichbar, weil Spielstände an der Adresse hängen (Speicher des Browsers).
 * Der Worker sieht nur die Pfade unter run_worker_first (wrangler.jsonc, wrangler.chessfare.jsonc);
 * alles andere liefert Cloudflare direkt aus.
 * Abhängigkeiten: umgebung.ts (Typ der Dateien).
 */
import type { Dateien } from "./umgebung";

/** Die englische Buchdomain. */
export const ENGLISCHE_BUCHDOMAIN = "chess-from-the-ground-up.com";
/** Die Spieldomain und die alte Spieladresse vor dem 8.12.2026. */
export const SPIELDOMAIN = "chessfare.com";
const ALTE_SPIELADRESSE = "chessfare.schach-von-grund-auf.com";
/** Dauerhafte Umleitung (Suchmaschinen übernehmen die neue Adresse). */
export const DAUERHAFT = 301;

/** Name und Beschreibung der App auf der englischen Domain (Manifest, Tab, iPhone). */
const ENGLISCHER_NAME = "Chess from the Ground Up";
const ENGLISCHER_KURZNAME = "Chess";
const ENGLISCHE_BESCHREIBUNG = "The app for the book “Chess from the Ground Up”";

/** Startseite einer Domain: „/“ oder „/index.html“. */
function istStartseite(pfad: string): boolean {
  return pfad === "/" || pfad === "/index.html";
}

/**
 * Ziel einer Umleitung, wenn die Adresse umgeleitet wird.
 *
 * Zweck: www. auf die Domain ohne www (gleicher Pfad), die Startseite der alten Spieladresse auf
 * chessfare.com. Eingabe: die Adresse der Anfrage. Ausgabe: neue Adresse oder null.
 * Beispiel: https://www.chessfare.com/en/ → https://chessfare.com/en/;
 * https://chessfare.schach-von-grund-auf.com/ → https://chessfare.com/.
 * Sonderfall: /app/ der alten Spieladresse bleibt (Spielstände hängen an der Adresse).
 */
export function umleitungsziel(adresse: URL): string | null {
  if (adresse.hostname.startsWith("www.")) {
    return `https://${adresse.hostname.slice("www.".length)}${adresse.pathname}${adresse.search}`;
  }
  if (adresse.hostname === ALTE_SPIELADRESSE && istStartseite(adresse.pathname)) {
    return `https://${SPIELDOMAIN}/`;
  }
  return null;
}

/** Ersetzt im HTML der App Titel und iPhone-Namen durch die englischen. */
export function alsEnglischeAppseite(html: string): string {
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${ENGLISCHER_NAME}</title>`)
    .replace(
      /<meta name="apple-mobile-web-app-title" content="[^"]*" \/>/,
      `<meta name="apple-mobile-web-app-title" content="${ENGLISCHER_KURZNAME}" />`,
    )
    .replace(/<html lang="de">/, '<html lang="en">');
}

/** Das Manifest mit englischem Namen, Kurznamen, Beschreibung und Sprache. */
export function alsEnglischesManifest(text: string): string {
  const manifest = JSON.parse(text) as Record<string, unknown>;
  const beta = typeof manifest.name === "string" && manifest.name.includes("(Beta)");
  return JSON.stringify({
    ...manifest,
    name: beta ? `${ENGLISCHER_NAME} (Beta)` : ENGLISCHER_NAME,
    short_name: beta ? `${ENGLISCHER_KURZNAME} Beta` : ENGLISCHER_KURZNAME,
    description: ENGLISCHE_BESCHREIBUNG,
    lang: "en",
  });
}

/** Holt eine Datei und gibt sie mit umgeschriebenem Text zurück (Kopfzeilen bleiben). */
async function umgeschrieben(
  dateien: Dateien,
  anfrage: Request,
  wandle: (text: string) => string,
): Promise<Response> {
  const datei = await dateien.fetch(anfrage);
  if (!datei.ok) return datei;
  const antwort = new Response(wandle(await datei.text()), datei);
  antwort.headers.delete("Content-Length");
  antwort.headers.delete("ETag");
  return antwort;
}

/**
 * Antwort für die englische Buchdomain, oder null für alle anderen Domains und Pfade.
 *
 * Zweck: Auf chess-from-the-ground-up.com zeigt / die englische Buchseite (/en/), und die App
 * heißt englisch. Eingaben: Anfrage und statische Dateien. Ausgabe: Antwort oder null.
 * Beispiel: GET https://chess-from-the-ground-up.com/ → Inhalt von /en/index.html.
 */
export async function englischeBuchdomain(
  anfrage: Request,
  dateien: Dateien,
): Promise<Response | null> {
  const adresse = new URL(anfrage.url);
  if (adresse.hostname !== ENGLISCHE_BUCHDOMAIN) return null;
  const pfad = adresse.pathname;
  if (istStartseite(pfad)) {
    return dateien.fetch(new Request(new URL("/en/", adresse), anfrage));
  }
  if (pfad === "/app/" || pfad === "/app/index.html") {
    return umgeschrieben(dateien, anfrage, alsEnglischeAppseite);
  }
  if (pfad === "/manifest.webmanifest") {
    return umgeschrieben(dateien, anfrage, alsEnglischesManifest);
  }
  return null;
}
