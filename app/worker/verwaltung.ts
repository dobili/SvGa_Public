/**
 * Schnittstellen des Dashboards unter /api/admin/ (nur mit gültigem Access-Zeichen, R57).
 *
 * Rolle im Gesamtbild: Die Seite /admin/ (worker/adminseite.ts) holt hier die Übersicht
 * (Ampel mit Verlauf, Zahlen der Meldungen) und die Meldungen und setzt deren Status; seit
 * 0.3.12 auch die Seiten des Wikis (worker/wiki.ts), seit 20.12.2026 die Einsendungen des
 * Karteneditors (worker/editor.ts).
 * Claude liest dieselben Schnittstellen mit dem Service Token des Autors.
 * Abhängigkeiten: worker/umgebung.ts, worker/datenbank.ts, worker/bericht.ts, worker/mail.ts.
 */
import { ladeBerichte, verlaufJePunkt } from "./bericht";
import { sorgeFuerTabellen } from "./datenbank";
import { editor } from "./editor";
import { mailEingerichtet } from "./mail";
import { fehler, jsonAntwort, type Umgebung } from "./umgebung";
import { wikiliste, wikiseite, wikisuche } from "./wiki";

export const STATUS = ["neu", "in_arbeit", "erledigt", "kein_fehler", "doppelt"] as const;
export type Meldestatus = (typeof STATUS)[number];

/** Berichte für den Verlauf je Punkt (etwa ein halbes Jahr). */
const BERICHTE_FUER_VERLAUF = 80;
/** Berichte in der Liste „Letzte Läufe“. */
const BERICHTE_IN_LISTE = 20;
/** Meldungen je Abruf. */
const MELDUNGEN_JE_ABRUF = 200;
const NOTIZ_ZEICHEN = 2000;

/** GET /api/admin/uebersicht */
async function uebersicht(env: Umgebung, wer: string): Promise<Response> {
  const berichte = await ladeBerichte(env, BERICHTE_FUER_VERLAUF);
  const { results: zahlen } = await env.ADMIN_DB.prepare(
    "SELECT status, art, COUNT(*) AS anzahl FROM meldungen GROUP BY status, art",
  ).all<{ status: string; art: string; anzahl: number }>();
  const { results: laeufe } = await env.ADMIN_DB.prepare(
    "SELECT zeit, stand, lauf, rot, gelb FROM berichte ORDER BY id DESC LIMIT ?",
  )
    .bind(BERICHTE_IN_LISTE)
    .all();
  return jsonAntwort({
    wer,
    neuesterBericht: berichte[0] ? { ...berichte[0], punkte: verlaufJePunkt(berichte) } : null,
    laeufe,
    zahlen,
    eingerichtet: {
      mail: mailEingerichtet(env),
      turnstile: Boolean(env.TURNSTILE_SECRET),
      bericht: Boolean(env.BERICHT_SCHLUESSEL),
    },
  });
}

/** Spalte „hat_foto“ (0 oder 1): Das Bild selbst holt das Dashboard erst auf Wunsch. */
const HAT_FOTO = "EXISTS (SELECT 1 FROM meldungsfotos WHERE meldung = meldungen.id) AS hat_foto";

/** GET /api/admin/meldungen/<nummer>/foto: das Bild aus dem Spiel als Daten-Adresse; 404 ohne. */
async function meldungsfoto(env: Umgebung, nummer: number): Promise<Response> {
  const zeile = await env.ADMIN_DB.prepare("SELECT daten FROM meldungsfotos WHERE meldung = ?")
    .bind(nummer)
    .first<{ daten: string }>();
  return zeile ? jsonAntwort({ daten: zeile.daten }) : fehler(404, "foto");
}

/** GET /api/admin/meldungen?status=neu (ohne status: alle offenen, also neu und in Arbeit). */
async function meldungen(env: Umgebung, url: URL): Promise<Response> {
  const status = url.searchParams.get("status");
  const abfrage =
    status && (STATUS as readonly string[]).includes(status)
      ? env.ADMIN_DB.prepare(
          `SELECT meldungen.*, ${HAT_FOTO} FROM meldungen WHERE status = ? ORDER BY id DESC LIMIT ?`,
        ).bind(status, MELDUNGEN_JE_ABRUF)
      : env.ADMIN_DB.prepare(
          `SELECT meldungen.*, ${HAT_FOTO} FROM meldungen WHERE status IN ('neu', 'in_arbeit') ORDER BY id DESC LIMIT ?`,
        ).bind(MELDUNGEN_JE_ABRUF);
  const { results } = await abfrage.all();
  return jsonAntwort({ meldungen: results });
}

/**
 * POST /api/admin/meldungen/<nummer> mit { status, doppeltVon?, notiz? }.
 * Sonderfälle: unbekannter Status, „doppelt“ ohne gültige Nummer → 400.
 */
async function aendereMeldung(env: Umgebung, nummer: number, anfrage: Request): Promise<Response> {
  let roh: Record<string, unknown>;
  try {
    roh = (await anfrage.json()) as Record<string, unknown>;
  } catch {
    return fehler(400, "json");
  }
  const { status, doppeltVon, notiz } = roh;
  if (typeof status !== "string" || !(STATUS as readonly string[]).includes(status)) {
    return fehler(400, "status");
  }
  const von = status === "doppelt" ? doppeltVon : null;
  if (status === "doppelt" && (typeof von !== "number" || !Number.isInteger(von))) {
    return fehler(400, "doppeltVon");
  }
  if (notiz !== undefined && (typeof notiz !== "string" || notiz.length > NOTIZ_ZEICHEN)) {
    return fehler(400, "notiz");
  }
  await env.ADMIN_DB.prepare(
    "UPDATE meldungen SET status = ?, doppelt_von = ?, notiz = COALESCE(?, notiz) WHERE id = ?",
  )
    .bind(status, von as number | null, (notiz as string | undefined) ?? null, nummer)
    .run();
  return jsonAntwort({ ok: true });
}

/** Verteilt die Anfragen unter /api/admin/ (Zugang ist schon geprüft). */
export async function verwalte(anfrage: Request, env: Umgebung, wer: string): Promise<Response> {
  await sorgeFuerTabellen(env.ADMIN_DB);
  const url = new URL(anfrage.url);
  const pfad = url.pathname.replace(/^\/api\/admin\/?/, "");
  if (anfrage.method === "GET" && pfad === "uebersicht") return uebersicht(env, wer);
  if (anfrage.method === "GET" && pfad === "meldungen") return meldungen(env, url);
  // Wiki (Paket D, 0.3.12)
  if (anfrage.method === "GET" && pfad === "wiki") return wikiliste(env, url);
  if (anfrage.method === "GET" && pfad === "wiki/seite") return wikiseite(env, url);
  if (anfrage.method === "GET" && pfad === "wiki/suche") return wikisuche(env, url);
  // Karteneditor (worker/editor.ts, 20.12.2026)
  if (pfad === "editor" || pfad.startsWith("editor/")) return editor(anfrage, env, wer, pfad);
  const foto = /^meldungen\/(\d+)\/foto$/.exec(pfad);
  if (anfrage.method === "GET" && foto) return meldungsfoto(env, Number(foto[1]));
  const treffer = /^meldungen\/(\d+)$/.exec(pfad);
  if (anfrage.method === "POST" && treffer?.[1]) {
    return aendereMeldung(env, Number(treffer[1]), anfrage);
  }
  return fehler(404, "unbekannt");
}
