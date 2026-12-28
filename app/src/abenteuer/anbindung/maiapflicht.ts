/**
 * Maia ist Pflicht für das Abenteuer: „Spiel laden“ lädt Maia mit, als Teil des Spiels.
 *
 * Warum (Wunsch des Autors, 18.11.2026): Die Gegner im Spiel sollen so menschlich spielen wie die
 * Bots der App, und das leisten erst Maia zusammen mit Fehlerprofilen und Stilen. In der App bleibt
 * Maia freiwillig (Einstellungen, MaiaWahl.tsx); wer das Spiel lädt, bekommt es dazu. Ist Maia
 * schon da (vorher in der App geladen), wird nichts doppelt geladen.
 * Seit dem 20.11.2026 (Auftrag „Größe und Startzeit“) im Hintergrund: Vorher wartete der erste
 * Start auf alle 92 MB Maia; gedrosselt auf Mobilfunk mit 10 Mbit/s kam die Welt erst nach 95 s,
 * davon 73 s nur für Maia. Jetzt startet das Spiel nach dem Spielpaket; Maia lädt danach mit den
 * Geräuschen des Akts (paket/aktton.ts, ladeTonImHintergrund), und erst dann meldet das Spiel
 * „vollständig“. Eine Partie vorher spielt der Bot ohne Maia (useMaiaBereit in dienste.ts), die
 * nächste mit.
 * Abhängigkeiten: app/maiapaket.ts (Laden, Prüfen, Größe), paket/paketlader.ts (Spielpaket),
 * schnittstelle/paket.ts (Paketzustand).
 * Sonderfälle: Ohne Cache Storage meldet maiaGeladen „nein“; dann scheitert schon das Spielpaket
 * mit eigenem Fehler. Ohne Netz und ohne Maia startet ein vorhandenes Spiel trotzdem, nur ohne Maia
 * (Empfehlung umgesetzt, 18.11.2026: niemand soll vor einem gesperrten Spiel stehen); mit Netz
 * lädt es im Hintergrund weiter.
 */
import {
  ladeMaia,
  maiaGeladen,
  maiaverzeichnis,
  paketBytes,
  pruefeMaia,
  type Ladefortschritt,
} from "../../app/maiapaket";
import { speicherVoll } from "../../app/datenfluss";
import { Fortschrittsverteiler, mitZeitlimit } from "../paket/ladehilfen";
import { SERVER_ZEITLIMIT_MS } from "../paket/paketserver";
import type { Paketzustand } from "../schnittstelle/paket";

/** Hilfsfunktionen, die Tests ersetzen können (Standard: das echte Maia-Paket der App). */
export interface Maiazugriff {
  readonly geladen: () => Promise<boolean>;
  readonly groesse: () => Promise<number | undefined>;
  readonly lade: (fortschritt: Ladefortschritt) => Promise<void>;
  readonly melde: () => Promise<unknown>;
  /** Ist das Gerät gerade online? */
  readonly online: () => boolean;
}

/** Der echte Zugriff auf das Maia-Paket der App. */
export const MAIA_DER_APP: Maiazugriff = {
  geladen: () => maiaGeladen().catch(() => false),
  groesse: () => maiaverzeichnis().then(paketBytes, () => undefined),
  lade: ladeMaia,
  melde: pruefeMaia,
  online: () => typeof navigator === "undefined" || navigator.onLine,
};

/**
 * Zustand des Spielpakets mit Maia als Teil davon.
 * Eingaben: Zustand des Spielpakets allein, Maia-Zugriff. Ausgabe: „vorhanden“ bleibt vorhanden
 * (fehlt Maia, lädt es im Hintergrund nach); fehlt das Spielpaket, zählt die Größe Maia mit, wenn
 * es noch fehlt, denn es kommt beim ersten Start dazu.
 * Beispiel: Spielpaket fehlt (17 MB), Maia fehlt (96 MB) → { art: "fehlt", bytes: 113 MB }.
 * Eine neue Version auf dem Server („veraltet“) gilt mit Netz als „fehlt“ mit `neuerStand`: Die
 * Ansicht lädt sie dann gleich, der Spielstand bleibt; ohne Netz spielt man die alte Fassung weiter.
 */
export async function mitMaiaPflicht(
  spiel: Paketzustand,
  maia: Maiazugriff = MAIA_DER_APP,
): Promise<Paketzustand> {
  if (spiel.art === "veraltet") return maia.online() ? { art: "fehlt", neuerStand: true } : spiel;
  if (spiel.art !== "fehlt" || spiel.appZuAlt) return spiel;
  if (await maia.geladen()) return spiel;
  // Die Größe ist nur Anzeige: Antwortet der Server nicht, kommt die Startkarte ohne sie
  // (23.12.2026; vorher stand sie dann für immer bei „Spiel wird gesucht …“).
  const maiaBytes = await mitZeitlimit(maia.groesse(), SERVER_ZEITLIMIT_MS).catch(() => undefined);
  if (maiaBytes === undefined || spiel.bytes === undefined) return { art: "fehlt" };
  return { ...spiel, bytes: spiel.bytes + maiaBytes };
}

/** Name des Testschalters am Fenster (tests/e2e/abenteuer-paket.ts setzt ihn per addInitScript). */
export const TESTSCHALTER_OHNE_MAIA = "__abenteuerOhneMaia";

/**
 * Ist das Nachladen von Maia im Hintergrund abgeschaltet? Nur Oberflächentests schalten es ab.
 * Warum (Auftrag 20.11.2026): Seit Maia nach dem Start nachlädt, wartete jeder Abenteuertest auf
 * 92 MB Laden, Prüfen und Cache-Schreiben; der Job „Chromium, Abenteuer“ brauchte 26 statt etwa
 * 11 Minuten. Die meisten Tests prüfen das Spiel, nicht das Nachladen; eine Partie ohne Maia
 * spielt der Bot wie im echten Spiel vor dem Ende des Ladens (useMaiaBereit in dienste.ts).
 * Gezielte Tests (abenteuer-hintergrund.spec.ts) laden Maia wie im echten Spiel.
 * Sonderfall: Im echten Spiel setzt niemand den Schalter; ohne Fenster (Vitest) ist er aus.
 */
export function maiaImHintergrundAus(): boolean {
  if (typeof window === "undefined") return false;
  return Reflect.get(window, TESTSCHALTER_OHNE_MAIA) === true;
}

/** Der laufende Ladevorgang von Maia mit seinem Fortschritt, damit es nicht doppelt lädt. */
let maiaVorgang: {
  readonly ergebnis: Promise<boolean>;
  readonly verteiler: Fortschrittsverteiler;
} | null = null;

/** War beim letzten Laden von Maia der Speicher voll? Neue Versuche kosteten nur Daten. */
let ohnePlatz = false;

/** Passte Maia beim letzten Versuch nicht mehr auf das Gerät? */
export function maiaOhnePlatz(): boolean {
  return ohnePlatz;
}

/** Ein hängender Vorgang zählt nicht mehr; der nächste Aufruf beginnt neu (aktton.ts). */
export function vergissMaiaVorgang(): void {
  maiaVorgang = null;
}

/**
 * Lädt Maia im Hintergrund, falls es fehlt und Netz da ist (einmal zugleich).
 * Ausgabe: true, wenn Maia danach auf dem Gerät liegt. Netzfehler ergeben false; Geladenes bleibt
 * im Cache, der nächste Aufruf macht weiter. Läuft es schon, hört `fortschritt` ab jetzt mit.
 */
export function ladeMaiaImHintergrund(
  fortschritt: Ladefortschritt,
  maia: Maiazugriff = MAIA_DER_APP,
): Promise<boolean> {
  if (!maiaVorgang) {
    const verteiler = new Fortschrittsverteiler();
    const dieser = { ergebnis: ladeEinmal(maia, verteiler.melde), verteiler };
    maiaVorgang = dieser;
    void dieser.ergebnis.finally(() => {
      if (maiaVorgang === dieser) maiaVorgang = null;
    });
  }
  maiaVorgang.verteiler.hoere(fortschritt);
  return maiaVorgang.ergebnis;
}

/** Ein Ladevorgang von Maia; wirft nie. */
async function ladeEinmal(maia: Maiazugriff, fortschritt: Ladefortschritt): Promise<boolean> {
  ohnePlatz = false;
  if (await maia.geladen()) return true;
  if (!maia.online()) return false;
  try {
    await maia.lade(fortschritt);
    await maia.melde();
    return true;
  } catch (fehler: unknown) {
    ohnePlatz = speicherVoll(fehler);
    console.warn("Maia nicht nachgeladen", fehler);
    return false;
  }
}
