/**
 * Abrufe des Dashboards bei /api/admin/ (R57).
 *
 * Rolle im Gesamtbild: Die Seite /admin/ liegt hinter Cloudflare Access; der Browser schickt das
 * Anmeldecookie von Access von selbst mit, der Worker prüft es (worker/zugang.ts). Hier stehen
 * die Typen der Antworten (aus dem Worker übernommen) und die drei Abrufe.
 * Abhängigkeiten: worker/bericht.ts, worker/meldungen.ts, worker/verwaltung.ts (nur Typen).
 */
import type { PunktMitVerlauf } from "../../worker/bericht";
import type { Meldeart } from "../../worker/meldungen";
import type { Editorstand } from "../../worker/editor";
import type { Pinstand } from "../../worker/editorpins";
import type { Meldestatus } from "../../worker/verwaltung";
import type { Wikiname } from "./wikiadresse";

export type { Meldeart, Meldestatus, PunktMitVerlauf };

export interface Lauf {
  zeit: string;
  stand: string | null;
  lauf: string | null;
  rot: number;
  gelb: number;
}

export interface Uebersicht {
  wer: string;
  neuesterBericht: {
    zeit: string;
    stand: string | null;
    lauf: string | null;
    punkte: PunktMitVerlauf[];
  } | null;
  laeufe: Lauf[];
  zahlen: { status: Meldestatus; art: Meldeart; anzahl: number }[];
  eingerichtet: { mail: boolean; turnstile: boolean; bericht: boolean };
}

/** Eine gespeicherte Meldung, wie D1 sie liefert. */
export interface GespeicherteMeldung {
  id: number;
  zeit: string;
  art: Meldeart;
  text: string;
  version: string | null;
  geraet: string | null;
  bildschirm: string | null;
  sprache: string | null;
  stellung: string | null;
  abbildung: string | null;
  seite: string | null;
  status: Meldestatus;
  doppelt_von: number | null;
  notiz: string | null;
  /** 1, wenn ein Bild aus dem Spiel dabei ist (holeMeldungsfoto); fehlt bei älterem Worker. */
  hat_foto?: number;
}

/** Fehler mit Statuscode, damit die Seite „Kein Zugang“ von anderen Fehlern trennen kann. */
export class Abruffehler extends Error {
  constructor(readonly status: number) {
    super(`Abruf gescheitert: ${status}`);
  }
}

async function hole<T>(pfad: string, init?: RequestInit): Promise<T> {
  const antwort = await fetch(pfad, { credentials: "same-origin", ...init });
  if (!antwort.ok) throw new Abruffehler(antwort.status);
  return (await antwort.json()) as T;
}

/** Holt die Übersicht des Dashboards: Kennzahlen und Prüfpunkte mit ihrem Verlauf. */
export const ladeUebersicht = () => hole<Uebersicht>("/api/admin/uebersicht");

/** Meldungen mit einem Status; ohne Status die offenen (neu und in Arbeit). */
export const ladeMeldungen = (status: Meldestatus | null) =>
  hole<{ meldungen: GespeicherteMeldung[] }>(
    status ? `/api/admin/meldungen?status=${status}` : "/api/admin/meldungen",
  ).then((d) => d.meldungen);

/** Das Bild aus dem Spiel zu einer Meldung, als Daten-Adresse. */
export const holeMeldungsfoto = (id: number) =>
  hole<{ daten: string }>(`/api/admin/meldungen/${id}/foto`).then((d) => d.daten);

export interface Aenderung {
  status: Meldestatus;
  doppeltVon?: number;
  notiz?: string;
}

/** Ändert eine Meldung (Status oder Notiz des Autors), gekennzeichnet durch ihre Nummer. */
export const aendereMeldung = (id: number, aenderung: Aenderung) =>
  hole<{ ok: true }>(`/api/admin/meldungen/${id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(aenderung),
  });

/** Eine Seite des Wikis in der Liste (ohne Inhalt). */
export interface Wikieintrag {
  pfad: string;
  bereich: Wikibereich;
  titel: string;
  quelle: string;
  laenge: number;
  stand: string | null;
  zeit: string;
  /** Tag der letzten Änderung der Quelldatei (seit 20.12.2026; ältere Sendungen ohne). */
  geaendert?: string | null;
}

/** Bereiche des Wikis in der Reihenfolge der Liste (worker/wiki.ts, BEREICHE). */
export const WIKIBEREICHE = ["start", "projekt", "code", "rezepte", "verlauf"] as const;
export type Wikibereich = (typeof WIKIBEREICHE)[number];

export interface Wikitreffer {
  pfad: string;
  bereich: string;
  titel: string;
  ausschnitt: string;
}

/** Alle Seiten eines Wikis (Paket D; seit 17.11.2026 „app“ oder „spiel“). */
export const ladeWikiliste = (wiki: Wikiname) =>
  hole<{ seiten: Wikieintrag[] }>(`/api/admin/wiki?wiki=${wiki}`).then((d) => d.seiten);

/** Eine Seite mit Inhalt. */
export const ladeWikiseite = (wiki: Wikiname, pfad: string) =>
  hole<{ seite: Wikieintrag & { inhalt: string } }>(
    `/api/admin/wiki/seite?wiki=${wiki}&pfad=${encodeURIComponent(pfad)}`,
  ).then((d) => d.seite);

/** Suche in Titeln und Texten eines Wikis. */
export const sucheImWiki = (wiki: Wikiname, begriff: string) =>
  hole<{ treffer: Wikitreffer[] }>(
    `/api/admin/wiki/suche?wiki=${wiki}&q=${encodeURIComponent(begriff)}`,
  ).then((d) => d.treffer);

/** Eine Einsendung des Karteneditors (worker/editor.ts), ohne die Änderungsdatei selbst. */
export interface Einsendung {
  id: number;
  zeit: string;
  wer: string;
  notiz: string;
  karten: string;
  stand: Editorstand;
  bericht: string | null;
  aktualisiert: string | null;
  bilder: string[];
  /** Notiz-Pins der Einsendung (worker/editorpins.ts, Stufe 3). */
  pins: { id: string; datei: string; text: string; stand: Pinstand; antwort: string | null }[];
}

/** Die Einsendungen des Karteneditors, neueste zuerst (Reiter „Karten“). */
export const ladeEinsendungen = () =>
  hole<{ einsendungen: Einsendung[] }>("/api/admin/editor").then((d) => d.einsendungen);
