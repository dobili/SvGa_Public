/**
 * Worker der Website: statische Dateien plus Meldungen, Prüfberichte und Dashboard (R57).
 *
 * Rolle im Gesamtbild: Bis 0.2.123 lieferte Cloudflare nur die Dateien aus dist/ aus. Seit R57
 * laufen nur diese Pfade zuerst durch den Worker (run_worker_first in wrangler.jsonc), alles
 * andere bleibt unverändert und schnell:
 * - POST /api/melden: Meldungen aus App und Website (öffentlich, gedrosselt).
 * - POST /api/bericht: Prüfbericht aus GitHub Actions (gemeinsamer Schlüssel).
 * - POST /api/wiki: Seiten des Wikis aus GitHub Actions (derselbe Schlüssel, Paket D).
 * - POST /api/ebook/payhip, /api/ebook/abholen, /api/ebook/probekauf: E-Book-Verkauf mit
 *   Wasserzeichen (ebook.ts, 19.12.2026, vorerst nur auf der Beta eingeschaltet).
 * - /api/admin/*: Schnittstellen des Dashboards (nur mit Cloudflare Access).
 * - /admin/: die Seite des Dashboards (statische Datei, nur mit Cloudflare Access).
 * - /, /index.html, /app/, /app/index.html, /manifest.webmanifest: Weiche nach Domain
 *   (domains.ts, seit 8.12.2026: englische Buchdomain, www., alte Spieladresse).
 * Zeitplan: täglich aufräumen (Datenschutz), montags eine Wochenübersicht per Mail.
 * Abhängigkeiten: alle Dateien in worker/.
 */
import { nimmBerichtAn } from "./bericht";
import { holeEbook, legeProbekaufAn, nimmPayhipAn } from "./ebook";
import { DAUERHAFT, englischeBuchdomain, umleitungsziel } from "./domains";
import { nimmMeldungAn } from "./meldungen";
import { taeglich } from "./woche";
import { fehler, type Ausfuehrung, type Umgebung } from "./umgebung";
import { verwalte } from "./verwaltung";
import { nimmWikiAn } from "./wiki";
import { zugangVon } from "./zugang";

const SEITE = "https://schach-von-grund-auf.com";
/**
 * Strenge Inhaltsregeln für das Dashboard: nur eigene Skripte, keine Einbettung, keine Formulare
 * nach außen. Zusätzlicher Schutz, falls je ein Lesertext doch als HTML ankäme.
 */
export const ADMIN_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

const GESPERRT_TEXT =
  "Kein Zugang. Das Dashboard ist nur über Cloudflare Access unter schach-von-grund-auf.com/admin/ erreichbar.";

/** Nur der Autor (oder sein Service Token) kommt durch; sonst 403 ohne weitere Angaben. */
async function nurMitZugang(
  anfrage: Request,
  env: Umgebung,
  weiter: (wer: string) => Promise<Response>,
): Promise<Response> {
  const wer = await zugangVon(anfrage, env);
  if (!wer)
    return new Response(GESPERRT_TEXT, { status: 403, headers: { "Cache-Control": "no-store" } });
  return weiter(wer);
}

/** Antwort der statischen Seite /admin/, nie zwischengespeichert und nie eingebettet. */
async function adminseite(anfrage: Request, env: Umgebung): Promise<Response> {
  const datei = await env.ASSETS.fetch(anfrage);
  const antwort = new Response(datei.body, datei);
  antwort.headers.set("Cache-Control", "no-store");
  antwort.headers.set("X-Robots-Tag", "noindex");
  antwort.headers.set("Content-Security-Policy", ADMIN_CSP);
  return antwort;
}

/**
 * Statische Dateien, vorher die Weiche nach Domain (domains.ts, 8.12.2026): www. und die alte
 * Spieladresse leiten um, die englische Buchdomain bekommt ihre Startseite und englische Namen.
 */
async function statisch(anfrage: Request, env: Umgebung): Promise<Response> {
  const ziel = umleitungsziel(new URL(anfrage.url));
  if (ziel !== null) return Response.redirect(ziel, DAUERHAFT);
  return (await englischeBuchdomain(anfrage, env.ASSETS)) ?? env.ASSETS.fetch(anfrage);
}

/** Schnittstellen des E-Books (ebook.ts), alle nur mit POST. */
const EBOOK_PFADE: Record<string, (anfrage: Request, env: Umgebung) => Promise<Response>> = {
  "/api/ebook/payhip": nimmPayhipAn,
  "/api/ebook/abholen": (a, env) => holeEbook(a, env, new Date()),
  "/api/ebook/probekauf": (a, env) => legeProbekaufAn(a, env, new Date()),
};

/** Verteilt eine Anfrage; Fehler landen im Protokoll und als 500 beim Aufrufer. */
async function beantworte(
  anfrage: Request,
  env: Umgebung,
  ausfuehrung: Ausfuehrung,
): Promise<Response> {
  const { pathname } = new URL(anfrage.url);
  if (pathname === "/api/melden") {
    return anfrage.method === "POST"
      ? nimmMeldungAn(anfrage, env, ausfuehrung)
      : fehler(405, "methode");
  }
  if (pathname === "/api/bericht") {
    return anfrage.method === "POST" ? nimmBerichtAn(anfrage, env) : fehler(405, "methode");
  }
  if (pathname === "/api/wiki") {
    return anfrage.method === "POST" ? nimmWikiAn(anfrage, env) : fehler(405, "methode");
  }
  const ebook = EBOOK_PFADE[pathname];
  if (ebook) return anfrage.method === "POST" ? ebook(anfrage, env) : fehler(405, "methode");
  if (pathname.startsWith("/api/admin")) {
    // Ändernde Anfragen nur von der eigenen Seite (gegen untergeschobene Anfragen fremder Seiten).
    const herkunft = anfrage.headers.get("Origin");
    if (anfrage.method !== "GET" && herkunft !== null && herkunft !== SEITE) {
      return fehler(403, "herkunft");
    }
    return nurMitZugang(anfrage, env, (wer) => verwalte(anfrage, env, wer));
  }
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return nurMitZugang(anfrage, env, () => adminseite(anfrage, env));
  }
  if (pathname.startsWith("/api/")) return fehler(404, "unbekannt");
  return statisch(anfrage, env);
}

export default {
  async fetch(anfrage: Request, env: Umgebung, ausfuehrung: Ausfuehrung): Promise<Response> {
    try {
      return await beantworte(anfrage, env, ausfuehrung);
    } catch (grund) {
      console.error("Fehler im Worker", grund);
      return fehler(500, "intern");
    }
  },
  async scheduled(_ereignis: unknown, env: Umgebung, ausfuehrung: Ausfuehrung): Promise<void> {
    ausfuehrung.waitUntil(taeglich(env, new Date()));
  },
};
