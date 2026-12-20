/**
 * Notiz-Pins des Karteneditors (Stufe 3 im Dashboard, Wunsch des Autors, 20.12.2026).
 *
 * Rolle im Gesamtbild: Der Autor setzt im Editor einen Pin mit Text (wahlweise mit einem
 * Ausschnitt-Foto) auf eine Karte. Die Pins gehen mit der Einsendung (worker/editor.ts,
 * aenderungen.pins) an den Chat; hier liegen sie einzeln mit Stand (offen, beantwortet, erledigt)
 * und der Antwort des Chats, damit der Editor sie am Pin zeigt und das Dashboard sie listet.
 * Die Fotos liegen nur hier (nicht in den Teilen der Einsendung) und sind wie alles unter
 * /api/admin/ nur mit Access erreichbar: Sie zeigen gekaufte Grafik.
 * Schnittstellen (Pfad nach /api/admin/):
 * - GET editor/pins[?datei=…] → { pins: [...] } (ohne Foto, mit `foto`: true/false)
 * - GET editor/pin/<id>/foto → das Bild
 * - POST editor/pin/<id> { stand, antwort? } (Antwort des Chats, editorabholen.py --pin)
 * Abhängigkeiten: worker/umgebung.ts.
 */
import { fehler, jsonAntwort, type Umgebung } from "./umgebung";

export const PINSTAND = ["offen", "beantwortet", "erledigt"] as const;
export type Pinstand = (typeof PINSTAND)[number];

const KENNUNG = /^[A-Za-z0-9_-]{1,64}$/;
const DATEI = /^[A-Za-z0-9/_.-]{1,120}\.json$/;
const TEXT_ZEICHEN = 2000;
const ANTWORT_ZEICHEN = 4000;
/** Größtes Foto als data-URL (Zeichen); der Editor verkleinert auf höchstens 320 Pixel. */
const FOTO_ZEICHEN = 600_000;
const FOTO = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/;
const PINS_JE_EINSENDUNG = 100;
const PINS_JE_ABRUF = 500;

/** Ein Pin aus der Einsendung, geprüft. */
export interface Pin {
  id: string;
  datei: string;
  x: number;
  y: number;
  text: string;
  foto: string | null;
}

/** Prüft einen Pin aus dem Editor; null, wenn etwas nicht passt. */
export function gepruefterPin(roh: unknown): Pin | null {
  const { id, datei, x, y, text, foto = null } = (roh ?? {}) as Record<string, unknown>;
  if (typeof id !== "string" || !KENNUNG.test(id)) return null;
  if (typeof datei !== "string" || !DATEI.test(datei)) return null;
  if (!Number.isInteger(x) || !Number.isInteger(y)) return null;
  if (typeof text !== "string" || !text.trim() || text.length > TEXT_ZEICHEN) return null;
  if (
    foto !== null &&
    (typeof foto !== "string" || foto.length > FOTO_ZEICHEN || !FOTO.test(foto))
  ) {
    return null;
  }
  return { id, datei, x: x as number, y: y as number, text, foto: foto as string | null };
}

/**
 * Nimmt die Pins aus den Änderungen einer Einsendung. Ausgabe: die Änderungen ohne Fotos (die
 * liegen in editor_pins) und die geprüften Pins, oder ein Fehlergrund („pins“, „pin“).
 */
export function pinsAus(
  aenderungen: Record<string, unknown>,
): { aenderungen: Record<string, unknown>; pins: Pin[] } | string {
  const roh = aenderungen.pins;
  if (roh === undefined) return { aenderungen, pins: [] };
  if (!Array.isArray(roh) || roh.length > PINS_JE_EINSENDUNG) return "pins";
  const pins = roh.map(gepruefterPin);
  if (pins.some((p) => p === null)) return "pin";
  const gepruefte = pins as Pin[];
  const ohneFotos = gepruefte.map(({ foto, ...rest }) => ({ ...rest, foto: foto !== null }));
  return { aenderungen: { ...aenderungen, pins: ohneFotos }, pins: gepruefte };
}

/** Speichert die Pins einer Einsendung mit Stand „offen“. */
export async function speicherePins(env: Umgebung, einsendung: number, pins: Pin[]): Promise<void> {
  if (!pins.length) return;
  const zeit = new Date().toISOString();
  await env.ADMIN_DB.batch(
    pins.map((p) =>
      env.ADMIN_DB.prepare(
        `INSERT OR REPLACE INTO editor_pins (id, einsendung, datei, x, y, text, foto, stand, zeit)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'offen', ?)`,
      ).bind(p.id, einsendung, p.datei, p.x, p.y, p.text, p.foto, zeit),
    ),
  );
}

/** GET editor/pins[?datei=…]: alle Pins (neueste zuerst), ohne Fotos. */
async function liste(env: Umgebung, url: URL): Promise<Response> {
  const datei = url.searchParams.get("datei");
  const spalten =
    "id, einsendung, datei, x, y, text, foto IS NOT NULL AS foto, stand, antwort, zeit, aktualisiert";
  const abfrage =
    datei && DATEI.test(datei)
      ? env.ADMIN_DB.prepare(
          `SELECT ${spalten} FROM editor_pins WHERE datei = ? ORDER BY zeit DESC LIMIT ?`,
        ).bind(datei, PINS_JE_ABRUF)
      : env.ADMIN_DB.prepare(`SELECT ${spalten} FROM editor_pins ORDER BY zeit DESC LIMIT ?`).bind(
          PINS_JE_ABRUF,
        );
  const { results } = await abfrage.all<Record<string, unknown>>();
  return jsonAntwort({ pins: results.map((p) => ({ ...p, foto: Boolean(p.foto) })) });
}

/** GET editor/pin/<id>/foto: das Ausschnitt-Foto eines Pins. */
async function foto(env: Umgebung, id: string): Promise<Response> {
  const zeile = await env.ADMIN_DB.prepare("SELECT foto FROM editor_pins WHERE id = ?")
    .bind(id)
    .first<{ foto: string | null }>();
  const treffer = zeile?.foto ? FOTO.exec(zeile.foto) : null;
  if (!treffer?.[1] || !treffer[2]) return fehler(404, "foto");
  const bytes = Uint8Array.from(atob(treffer[2]), (z) => z.charCodeAt(0));
  return new Response(bytes, {
    headers: { "Content-Type": treffer[1], "Cache-Control": "no-store" },
  });
}

/** POST editor/pin/<id>: Stand und Antwort des Chats. */
async function antworte(anfrage: Request, env: Umgebung, id: string): Promise<Response> {
  let roh: Record<string, unknown>;
  try {
    roh = (await anfrage.json()) as Record<string, unknown>;
  } catch {
    return fehler(400, "json");
  }
  const { stand, antwort = null } = roh ?? {};
  if (typeof stand !== "string" || !(PINSTAND as readonly string[]).includes(stand)) {
    return fehler(400, "stand");
  }
  if (antwort !== null && (typeof antwort !== "string" || antwort.length > ANTWORT_ZEICHEN)) {
    return fehler(400, "antwort");
  }
  const da = await env.ADMIN_DB.prepare("SELECT id FROM editor_pins WHERE id = ?").bind(id).first();
  if (!da) return fehler(404, "pin");
  await env.ADMIN_DB.prepare(
    "UPDATE editor_pins SET stand = ?, antwort = COALESCE(?, antwort), aktualisiert = ? WHERE id = ?",
  )
    .bind(stand, antwort as string | null, new Date().toISOString(), id)
    .run();
  return jsonAntwort({ ok: true });
}

/** Verteilt editor/pins und editor/pin/… (Zugang ist schon geprüft). Null: kein Pin-Pfad. */
export function pinpfad(anfrage: Request, env: Umgebung, pfad: string): Promise<Response> | null {
  if (pfad === "editor/pins") {
    return anfrage.method === "GET"
      ? liste(env, new URL(anfrage.url))
      : Promise.resolve(fehler(405, "methode"));
  }
  const teil = /^editor\/pin\/([^/]+)(\/foto)?$/.exec(pfad);
  if (!teil?.[1]) return null;
  if (!KENNUNG.test(teil[1])) return Promise.resolve(fehler(400, "pin"));
  if (teil[2])
    return anfrage.method === "GET" ? foto(env, teil[1]) : Promise.resolve(fehler(405, "methode"));
  return anfrage.method === "POST"
    ? antworte(anfrage, env, teil[1])
    : Promise.resolve(fehler(405, "methode"));
}
