/**
 * E-Book-Verkauf mit persönlichem Wasserzeichen (Wunsch des Autors 19.12.2026, vorerst Beta).
 *
 * Rolle im Gesamtbild: Payhip kassiert, dieser Teil des Workers liefert das Buch.
 * - POST /api/ebook/payhip: Payhip meldet jeden Kauf („paid“) und jede Erstattung („refunded“).
 *   Payhip legt jeder Meldung `signature` = SHA-256 des API-Schlüssels bei (Hilfeseite „Webhooks“
 *   von Payhip); der Schlüssel steht als Secret PAYHIP_SCHLUESSEL beim Worker. Gezählt werden
 *   nur Käufe des Produkts EBOOK_PRODUKT (Produktkennung von Payhip, falls gesetzt).
 * - POST /api/ebook/abholen: Formular der Abholseite /ebook/ mit E-Mail und Bestellnummer. Passt
 *   beides zu einem Kauf, kommt das EPUB mit Vermerk (worker/wasserzeichen.ts), höchstens
 *   DOWNLOADS_HOECHSTENS-mal. Fehler führen zurück auf die Seite mit einem Grund.
 * - POST /api/ebook/probekauf: nur mit EBOOK_PROBE = "1" (Beta, wrangler.jsonc previews):
 *   legt einen Probekauf an; Probekäufe bekommen immer die Probedatei, nie das Buch.
 * Ohne PAYHIP_SCHLUESSEL und ohne EBOOK_PROBE antwortet alles mit 404 (main bis zur Freigabe).
 * Gespeichert werden nur Bestellnummer, E-Mail, Kaufzeit, Zahl der Downloads und eine Sperre bei
 * Erstattung; gelöscht nach AUFBEWAHRUNG_KAUF_MS (worker/woche.ts, Datenschutzerklärung).
 * Abhängigkeiten: worker/umgebung.ts, worker/datenbank.ts, worker/meldungen.ts (hash, Drossel),
 * worker/wasserzeichen.ts.
 */
import { sorgeFuerTabellen } from "./datenbank";
import { darfMelden, hash } from "./meldungen";
import { fehler, jsonAntwort, type Umgebung } from "./umgebung";
import { probeEpub, stempleEpub } from "./wasserzeichen";

export const DOWNLOADS_HOECHSTENS = 5;
const TAG_MS = 24 * 60 * 60 * 1000;
/** Käufe bleiben ein Jahr abholbar und werden dann gelöscht. */
export const AUFBEWAHRUNG_KAUF_MS = 365 * TAG_MS;
/** Probekäufe der Beta verschwinden nach zwei Tagen. */
export const AUFBEWAHRUNG_PROBE_MS = 2 * TAG_MS;
/** Abholversuche je Absender und Stunde (gegen Raten von Bestellnummern). */
export const ABHOLVERSUCHE_JE_STUNDE = 20;
const STANDARD_DATEI = "schach-von-grund-auf.epub";
const LAENGSTE_ANGABE = 200;

/** Ein Kauf in der Tabelle ebookkaeufe. */
interface Kauf {
  bestellung: string;
  mail: string;
  zeit: string;
  downloads: number;
  gesperrt: number;
  probe: number;
}

/** Ist der Verkauf in diesem Worker eingeschaltet (echt oder als Probe)? */
export function ebookAn(env: Umgebung): boolean {
  return Boolean(env.PAYHIP_SCHLUESSEL) || env.EBOOK_PROBE === "1";
}

/** Vergleich in fester Zeit, damit die Antwortzeit nichts über den Schlüssel verrät. */
function gleich(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let unterschied = 0;
  for (let i = 0; i < a.length; i++) unterschied |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return unterschied === 0;
}

const textfeld = (wert: unknown): string | null =>
  typeof wert === "string" && wert.trim() !== "" && wert.length <= LAENGSTE_ANGABE
    ? wert.trim()
    : null;

/** Enthält die Meldung das E-Book (oder ist kein Produkt eingestellt)? */
function enthaeltBuch(meldung: Record<string, unknown>, produkt: string | undefined): boolean {
  if (!produkt) return true;
  const posten = Array.isArray(meldung["items"]) ? (meldung["items"] as unknown[]) : [];
  return posten.some((p) => {
    const eintrag = (p ?? {}) as Record<string, unknown>;
    return eintrag["product_key"] === produkt || eintrag["product_id"] === produkt;
  });
}

/** Speichert einen Kauf; ein zweites Mal dieselbe Meldung ändert nichts. */
async function speichereKauf(env: Umgebung, k: Omit<Kauf, "downloads" | "gesperrt">) {
  await sorgeFuerTabellen(env.ADMIN_DB);
  await env.ADMIN_DB.prepare(
    `INSERT OR IGNORE INTO ebookkaeufe (bestellung, mail, zeit, downloads, gesperrt, probe)
     VALUES (?, ?, ?, 0, 0, ?)`,
  )
    .bind(k.bestellung, k.mail.toLowerCase(), k.zeit, k.probe)
    .run();
}

/** Eine Meldung von Payhip: Kauf speichern oder bei voller Erstattung sperren. */
export async function nimmPayhipAn(anfrage: Request, env: Umgebung): Promise<Response> {
  if (!env.PAYHIP_SCHLUESSEL) return fehler(404, "nicht_eingerichtet");
  let meldung: Record<string, unknown>;
  try {
    meldung = (await anfrage.json()) as Record<string, unknown>;
  } catch {
    return fehler(400, "kein_json");
  }
  const erwartet = await hash(env.PAYHIP_SCHLUESSEL);
  if (!gleich(String(meldung["signature"] ?? ""), erwartet)) return fehler(403, "signatur");
  const bestellung = textfeld(meldung["id"]);
  const mail = textfeld(meldung["email"]);
  // Fremde Produkte und unbekannte Arten bestätigen wir, sonst wiederholt Payhip sie stündlich.
  if (!bestellung || !mail || !enthaeltBuch(meldung, env.EBOOK_PRODUKT))
    return jsonAntwort({ ok: true });
  if (meldung["type"] === "paid") {
    await speichereKauf(env, { bestellung, mail, zeit: new Date().toISOString(), probe: 0 });
  } else if (meldung["type"] === "refunded" && meldung["amount_refunded"] === meldung["price"]) {
    await sorgeFuerTabellen(env.ADMIN_DB);
    await env.ADMIN_DB.prepare("UPDATE ebookkaeufe SET gesperrt = 1 WHERE bestellung = ?")
      .bind(bestellung)
      .run();
  }
  return jsonAntwort({ ok: true });
}

/** Zurück auf die Abholseite mit Grund (und der Bestellnummer, damit das Feld gefüllt bleibt). */
function zurueck(anfrage: Request, angaben: Record<string, string>): Response {
  const ziel = new URL("/ebook/", anfrage.url);
  for (const [name, wert] of Object.entries(angaben)) ziel.searchParams.set(name, wert);
  return new Response(null, { status: 303, headers: { Location: ziel.toString() } });
}

/** Die Datei für einen Kauf: Probekäufe immer die Probedatei, sonst das Buch aus dem Speicher. */
async function dateiFuer(kauf: Kauf, env: Umgebung): Promise<Uint8Array<ArrayBuffer> | null> {
  if (kauf.probe === 1) return probeEpub();
  const objekt = await env.EBOOK_DATEIEN?.get(env.EBOOK_DATEI ?? STANDARD_DATEI);
  return objekt ? new Uint8Array(await objekt.arrayBuffer()) : null;
}

/** Sucht den Kauf zu E-Mail und Bestellnummer (Groß- und Kleinschreibung egal). */
async function findeKauf(env: Umgebung, mail: string, bestellung: string): Promise<Kauf | null> {
  await sorgeFuerTabellen(env.ADMIN_DB);
  return env.ADMIN_DB.prepare(
    "SELECT * FROM ebookkaeufe WHERE bestellung = ? COLLATE NOCASE AND mail = ?",
  )
    .bind(bestellung, mail.toLowerCase())
    .first<Kauf>();
}

/** Prüft den Kauf und gibt den Grund zurück, warum er nicht abholbar ist (oder null). */
function hinderungsgrund(kauf: Kauf | null, env: Umgebung): string | null {
  if (!kauf) return "unbekannt";
  if (kauf.probe === 1 && env.EBOOK_PROBE !== "1") return "unbekannt";
  if (kauf.gesperrt === 1) return "erstattet";
  if (kauf.downloads >= DOWNLOADS_HOECHSTENS) return "aufgebraucht";
  return null;
}

/** Formular der Abholseite: das gestempelte EPUB oder zurück mit Grund. */
export async function holeEbook(anfrage: Request, env: Umgebung, jetzt: Date): Promise<Response> {
  if (!ebookAn(env)) return fehler(404, "nicht_eingerichtet");
  const formular = await anfrage.formData();
  const mail = textfeld(formular.get("mail"));
  const bestellung = textfeld(formular.get("bestellung"));
  if (!mail || !bestellung) return zurueck(anfrage, { fehler: "angaben" });
  await sorgeFuerTabellen(env.ADMIN_DB);
  const ip = anfrage.headers.get("CF-Connecting-IP") ?? "unbekannt";
  if (!(await darfMelden(env, ip, jetzt, ABHOLVERSUCHE_JE_STUNDE, "ebook|"))) {
    return zurueck(anfrage, { fehler: "drossel", bestellung });
  }
  const kauf = await findeKauf(env, mail, bestellung);
  const grund = hinderungsgrund(kauf, env);
  if (grund || !kauf) return zurueck(anfrage, { fehler: grund ?? "unbekannt", bestellung });
  const datei = await dateiFuer(kauf, env);
  if (!datei) return zurueck(anfrage, { fehler: "datei", bestellung });
  const lizenz = { mail: kauf.mail, bestellung: kauf.bestellung, datum: kauf.zeit.slice(0, 10) };
  const gestempelt = await stempleEpub(datei, lizenz);
  await env.ADMIN_DB.prepare(
    "UPDATE ebookkaeufe SET downloads = downloads + 1 WHERE bestellung = ?",
  )
    .bind(kauf.bestellung)
    .run();
  const name = kauf.probe === 1 ? "Probedatei.epub" : "Schach-von-Grund-auf.epub";
  return new Response(gestempelt, {
    headers: {
      "Content-Type": "application/epub+zip",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}

/** Probekauf der Beta: legt einen Kauf mit Probenummer an und füllt die Abholseite vor. */
export async function legeProbekaufAn(
  anfrage: Request,
  env: Umgebung,
  jetzt: Date,
): Promise<Response> {
  if (env.EBOOK_PROBE !== "1") return fehler(404, "nicht_eingerichtet");
  const mail = textfeld((await anfrage.formData()).get("mail"));
  if (!mail || !mail.includes("@")) return zurueck(anfrage, { fehler: "angaben" });
  await sorgeFuerTabellen(env.ADMIN_DB);
  const ip = anfrage.headers.get("CF-Connecting-IP") ?? "unbekannt";
  if (!(await darfMelden(env, ip, jetzt, ABHOLVERSUCHE_JE_STUNDE, "ebook|"))) {
    return zurueck(anfrage, { fehler: "drossel" });
  }
  const bestellung = `PROBE-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  await speichereKauf(env, { bestellung, mail, zeit: jetzt.toISOString(), probe: 1 });
  return zurueck(anfrage, { bestellung, probe: "1" });
}

/** Löscht abgelaufene Käufe und Probekäufe (täglicher Zeitplan, Datenschutzerklärung). */
export async function raeumeKaeufeAuf(env: Umgebung, jetzt: Date): Promise<void> {
  const db = env.ADMIN_DB;
  const kaeufe = new Date(jetzt.getTime() - AUFBEWAHRUNG_KAUF_MS).toISOString();
  const proben = new Date(jetzt.getTime() - AUFBEWAHRUNG_PROBE_MS).toISOString();
  await db.batch([
    db.prepare("DELETE FROM ebookkaeufe WHERE zeit < ?").bind(kaeufe),
    db.prepare("DELETE FROM ebookkaeufe WHERE probe = 1 AND zeit < ?").bind(proben),
  ]);
}
