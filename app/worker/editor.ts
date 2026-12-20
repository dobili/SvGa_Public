/**
 * Einsendungen des Karteneditors im Dashboard (Wunsch des Autors, 20.12.2026).
 *
 * Rolle im Gesamtbild: Der Editor läuft unter /admin/karten/ (Daten aus dem aktuellen Paket,
 * skripte/baue-editor.mjs) und schickt seine Änderungen mit „An den Chat schicken“ hierher, statt
 * dass der Autor eine Datei herunterlädt und im privaten Repository nach editor/rueck/ hochlädt.
 * Ein Chat holt die Einsendungen mit dem Service Token des Autors ab
 * (pipeline/abenteuer/editorabholen.py), schickt sie durch den Rücklauf (editorrueck.py) und legt
 * Bericht, Vorschaubilder und Stand (neu, eingearbeitet, konflikt) zurück. Der Reiter „Karten“ des
 * Dashboards (src/admin/Karten.tsx) zeigt die Liste.
 * Sicherheit: Alles liegt unter /api/admin/ (nur mit Access-Zeichen, worker/index.ts), auch die
 * Vorschaubilder: Sie zeigen gekaufte Grafik und dürfen nie öffentlich werden.
 * Speicher: D1 (Tabellen in worker/datenbank.ts). Eine Zeile in D1 fasst höchstens 2 MB; die
 * Änderungsdatei (alle Szenen vorher und nachher) kann größer sein und liegt deshalb in Teilen.
 * Schnittstellen (Pfad nach /api/admin/):
 * - POST editor { notiz, aenderungen } → { ok, id }
 * - GET editor[?stand=neu] → { einsendungen: [...] } (ohne Inhalt)
 * - GET editor/<id> → { einsendung, aenderungen }
 * - GET editor/<id>/bild/<name> → das Bild
 * - POST editor/<id>/bericht { stand, bericht, bilder?: [{ name, art, daten (Base64) }] }
 * - Notiz-Pins unter editor/pins und editor/pin/… (worker/editorpins.ts, Stufe 3)
 * Abhängigkeiten: worker/umgebung.ts.
 */
import { pinpfad, pinsAus, speicherePins } from "./editorpins";
import { fehler, jsonAntwort, type Umgebung } from "./umgebung";

export const EDITORSTAND = ["neu", "eingearbeitet", "konflikt"] as const;
export type Editorstand = (typeof EDITORSTAND)[number];

/** Kennzeichen der Änderungsdatei (werkzeuge/karteneditor/js/export.js, KE.FORMAT). */
const FORMAT = "karteneditor-aenderungen";
/** Zeichen je Teil in D1 (Grenze 2 MB je Zeile, Umlaute zählen doppelt). */
const TEIL_ZEICHEN = 900_000;
/** Größte Einsendung (Zeichen der Änderungsdatei): weit über einer Sitzung mit vielen Karten. */
const EINSENDUNG_ZEICHEN = 30_000_000;
const NOTIZ_ZEICHEN = 4000;
const BERICHT_ZEICHEN = 200_000;
/** Größtes Vorschaubild in Base64 (gut 1 MB als Bild) und höchstens so viele je Bericht. */
const BILD_ZEICHEN = 1_400_000;
const BILDER_JE_BERICHT = 60;
const EINSENDUNGEN_JE_ABRUF = 100;
const BILDARTEN = ["image/png", "image/webp", "image/jpeg"];
const BILDNAME = /^[A-Za-z0-9._-]{1,100}$/;

/** Die Karten einer Änderungsdatei als kurze Liste für die Übersicht (ohne „.json“). */
export function kartenDer(aenderungen: unknown): string {
  const szenen = (aenderungen as { szenen?: unknown }).szenen;
  if (!Array.isArray(szenen)) return "";
  return szenen
    .map((s) => (s as { datei?: unknown }).datei)
    .filter((d): d is string => typeof d === "string")
    .map((d) => d.replace(/\.json$/, ""))
    .join(", ");
}

/** Liest den Körper als Objekt; null, wenn er kein JSON-Objekt ist. */
async function objektAus(anfrage: Request): Promise<Record<string, unknown> | null> {
  try {
    const roh: unknown = await anfrage.json();
    return roh && typeof roh === "object" && !Array.isArray(roh)
      ? (roh as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** POST editor: nimmt eine Einsendung an und legt sie in Teilen ab. */
async function nimmAn(anfrage: Request, env: Umgebung, wer: string): Promise<Response> {
  const roh = await objektAus(anfrage);
  if (!roh) return fehler(400, "json");
  const { notiz = "", aenderungen } = roh;
  if (typeof notiz !== "string" || notiz.length > NOTIZ_ZEICHEN) return fehler(400, "notiz");
  if (!aenderungen || (aenderungen as { format?: unknown }).format !== FORMAT) {
    return fehler(400, "format");
  }
  // Notiz-Pins (Stufe 3, worker/editorpins.ts): einzeln mit Foto ablegen, in den Teilen ohne Foto.
  const mitPins = pinsAus(aenderungen as Record<string, unknown>);
  if (typeof mitPins === "string") return fehler(400, mitPins);
  const text = JSON.stringify(mitPins.aenderungen);
  if (text.length > EINSENDUNG_ZEICHEN) return fehler(413, "zu_gross");
  const teile = Math.ceil(text.length / TEIL_ZEICHEN);
  const zeile = await env.ADMIN_DB.prepare(
    `INSERT INTO editor_einsendungen (zeit, wer, notiz, karten, stand, teile)
     VALUES (?, ?, ?, ?, 'neu', ?) RETURNING id`,
  )
    .bind(new Date().toISOString(), wer, notiz, kartenDer(aenderungen), teile)
    .first<{ id: number }>();
  if (!zeile) return fehler(500, "speichern");
  const abfragen = Array.from({ length: teile }, (_, nummer) =>
    env.ADMIN_DB.prepare(
      "INSERT INTO editor_teile (einsendung, nummer, text) VALUES (?, ?, ?)",
    ).bind(zeile.id, nummer, text.slice(nummer * TEIL_ZEICHEN, (nummer + 1) * TEIL_ZEICHEN)),
  );
  await env.ADMIN_DB.batch(abfragen);
  await speicherePins(env, zeile.id, mitPins.pins);
  return jsonAntwort({ ok: true, id: zeile.id });
}

/** GET editor[?stand=…]: die Einsendungen ohne Inhalt, neueste zuerst, mit Namen der Bilder. */
async function liste(env: Umgebung, url: URL): Promise<Response> {
  const stand = url.searchParams.get("stand");
  const spalten = "id, zeit, wer, notiz, karten, stand, bericht, aktualisiert";
  const abfrage =
    stand && (EDITORSTAND as readonly string[]).includes(stand)
      ? env.ADMIN_DB.prepare(
          `SELECT ${spalten} FROM editor_einsendungen WHERE stand = ? ORDER BY id DESC LIMIT ?`,
        ).bind(stand, EINSENDUNGEN_JE_ABRUF)
      : env.ADMIN_DB.prepare(
          `SELECT ${spalten} FROM editor_einsendungen ORDER BY id DESC LIMIT ?`,
        ).bind(EINSENDUNGEN_JE_ABRUF);
  const { results } = await abfrage.all<{ id: number }>();
  const { results: bilder } = await env.ADMIN_DB.prepare(
    "SELECT einsendung, name FROM editor_bilder ORDER BY einsendung, name",
  ).all<{ einsendung: number; name: string }>();
  const { results: pins } = await env.ADMIN_DB.prepare(
    "SELECT id, einsendung, datei, text, stand, antwort FROM editor_pins ORDER BY zeit",
  ).all<{ einsendung: number }>();
  const einsendungen = results.map((e) => ({
    ...e,
    bilder: bilder.filter((b) => b.einsendung === e.id).map((b) => b.name),
    pins: pins.filter((p) => p.einsendung === e.id),
  }));
  return jsonAntwort({ einsendungen });
}

/** GET editor/<id>: Kopf und die ganze Änderungsdatei (für den Rücklauf im Chat). */
async function eine(env: Umgebung, id: number): Promise<Response> {
  const einsendung = await env.ADMIN_DB.prepare("SELECT * FROM editor_einsendungen WHERE id = ?")
    .bind(id)
    .first();
  if (!einsendung) return fehler(404, "einsendung");
  const { results } = await env.ADMIN_DB.prepare(
    "SELECT text FROM editor_teile WHERE einsendung = ? ORDER BY nummer",
  )
    .bind(id)
    .all<{ text: string }>();
  const aenderungen: unknown = JSON.parse(results.map((t) => t.text).join(""));
  return jsonAntwort({ einsendung, aenderungen });
}

/** GET editor/<id>/bild/<name>: ein Vorschaubild des Berichts. */
async function bild(env: Umgebung, id: number, name: string): Promise<Response> {
  const zeile = await env.ADMIN_DB.prepare(
    "SELECT art, daten FROM editor_bilder WHERE einsendung = ? AND name = ?",
  )
    .bind(id, name)
    .first<{ art: string; daten: string }>();
  if (!zeile) return fehler(404, "bild");
  const bytes = Uint8Array.from(atob(zeile.daten), (z) => z.charCodeAt(0));
  return new Response(bytes, {
    headers: { "Content-Type": zeile.art, "Cache-Control": "no-store" },
  });
}

/** Ein Vorschaubild aus dem Bericht, geprüft; null, wenn etwas nicht passt. */
function gepruefterBild(b: unknown): { name: string; art: string; daten: string } | null {
  const { name, art, daten } = (b ?? {}) as Record<string, unknown>;
  if (typeof name !== "string" || !BILDNAME.test(name)) return null;
  if (typeof art !== "string" || !BILDARTEN.includes(art)) return null;
  if (typeof daten !== "string" || daten.length > BILD_ZEICHEN) return null;
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(daten)) return null;
  return { name, art, daten };
}

/** POST editor/<id>/bericht: Stand, Bericht und Vorschaubilder (ersetzt die bisherigen). */
async function berichte(anfrage: Request, env: Umgebung, id: number): Promise<Response> {
  const roh = await objektAus(anfrage);
  if (!roh) return fehler(400, "json");
  const { stand, bericht = "", bilder = [] } = roh;
  if (typeof stand !== "string" || !(EDITORSTAND as readonly string[]).includes(stand)) {
    return fehler(400, "stand");
  }
  if (typeof bericht !== "string" || bericht.length > BERICHT_ZEICHEN) {
    return fehler(400, "bericht");
  }
  if (!Array.isArray(bilder) || bilder.length > BILDER_JE_BERICHT) return fehler(400, "bilder");
  const gepruefte = bilder.map(gepruefterBild);
  if (gepruefte.some((b) => b === null)) return fehler(400, "bild");
  const da = await env.ADMIN_DB.prepare("SELECT id FROM editor_einsendungen WHERE id = ?")
    .bind(id)
    .first();
  if (!da) return fehler(404, "einsendung");
  const db = env.ADMIN_DB;
  await db.batch([
    db
      .prepare(
        "UPDATE editor_einsendungen SET stand = ?, bericht = ?, aktualisiert = ? WHERE id = ?",
      )
      .bind(stand, bericht, new Date().toISOString(), id),
    db.prepare("DELETE FROM editor_bilder WHERE einsendung = ?").bind(id),
  ]);
  const neue = gepruefte.filter((b) => b !== null);
  if (neue.length) {
    await db.batch(
      neue.map((b) =>
        db
          .prepare("INSERT INTO editor_bilder (einsendung, name, art, daten) VALUES (?, ?, ?, ?)")
          .bind(id, b.name, b.art, b.daten),
      ),
    );
  }
  return jsonAntwort({ ok: true });
}

/**
 * Verteilt die Anfragen unter /api/admin/editor (Zugang ist schon geprüft, worker/index.ts).
 * Eingabe: `pfad` ohne /api/admin/, etwa „editor/3/bild/vorschau.png“.
 */
export async function editor(
  anfrage: Request,
  env: Umgebung,
  wer: string,
  pfad: string,
): Promise<Response> {
  const url = new URL(anfrage.url);
  const pin = pinpfad(anfrage, env, pfad);
  if (pin) return pin;
  if (pfad === "editor") {
    if (anfrage.method === "POST") return nimmAn(anfrage, env, wer);
    if (anfrage.method === "GET") return liste(env, url);
    return fehler(405, "methode");
  }
  const teil = /^editor\/(\d+)(?:\/(bericht)|\/bild\/([^/]+))?$/.exec(pfad);
  if (!teil?.[1]) return fehler(404, "unbekannt");
  const id = Number(teil[1]);
  if (teil[2] === "bericht") {
    return anfrage.method === "POST" ? berichte(anfrage, env, id) : fehler(405, "methode");
  }
  if (anfrage.method !== "GET") return fehler(405, "methode");
  if (teil[3] !== undefined) {
    return BILDNAME.test(teil[3]) ? bild(env, id, teil[3]) : fehler(400, "bild");
  }
  return eine(env, id);
}
