// Prüfung des Startpfads der Buch-Fassung: kein Spielcode beim Start (Auftrag 4.12.2026).
//
// Rolle im Gesamtbild: Die Buch-App „Schach von Grund auf“ (Fassung „buch“, src/pwa/fassung.ts)
// soll das Schach-Abenteuer (src/abenteuer/) nur nachladen, wenn es gebraucht wird. Der Prüfbericht
// vom 4.12.2026 fand Wege, über die Spielcode statisch in den Startpfad geriet (Varianten,
// Speicher). Dieses Vite-Plugin sammelt nach dem Bündeln alle Bausteine, die der Einstieg der App
// (app/index.html) statisch lädt, und bricht den Bau der Buch-Fassung ab, sobald darin Code aus
// src/abenteuer/ steckt, der nicht in der begründeten Ausnahmeliste (startpfadAusnahmen.ts) steht.
// Warum auf Ebene der Bausteine: Was in einem statisch geladenen Baustein liegt, lädt das Gerät
// beim Start, auch wenn Rollup es nur für einen Typ oder eine Konstante braucht. Der Importweg je
// Modul kommt aus dem Modulgraphen, damit die Meldung sagt, wo die Kopplung entsteht.
// Abhängigkeiten: Vite (Plugin-Schnittstelle), startpfadAusnahmen.ts.
import type { Plugin } from "vite";
import { STARTPFAD_AUSNAHMEN, type Startpfadausnahme } from "./startpfadAusnahmen";

/** Ein Baustein des Bündels, wie Rollup ihn beschreibt (nur was die Prüfung braucht). */
export interface Bausteinbeschreibung {
  readonly datei: string;
  /** Modul, für das der Baustein Einstieg ist (bei HTML-Seiten die HTML-Datei), sonst null. */
  readonly einstieg: string | null;
  /** Statisch importierte Bausteine (Dateinamen). */
  readonly importe: readonly string[];
  /** Enthaltene Module mit ihrer Größe im Bündel (Bytes nach Tree-Shaking). */
  readonly module: Readonly<Record<string, number>>;
}

/** Ein Modul im Startpfad, das die Regel verletzt. */
export interface Startpfadfund {
  /** Pfad relativ zu src/, etwa „abenteuer/varianten/nebel.ts“. */
  readonly modul: string;
  readonly bytes: number;
  /** Statischer Importweg vom Einstieg bis zum Modul (relativ zu src/), soweit bekannt. */
  readonly weg: readonly string[];
}

/** Ergebnis der Prüfung: Verstöße und Ausnahmen, die nicht mehr gebraucht werden. */
export interface Startpfadergebnis {
  readonly verstoesse: readonly Startpfadfund[];
  readonly veralteteAusnahmen: readonly Startpfadausnahme[];
}

/** Einstieg der App im Bündel (vite.config.ts, SEITEN.app). */
const EINSTIEG = "/app/index.html";

/** Ordner des Spielcodes, relativ zu src/. */
const SPIELORDNER = "abenteuer/";

/** Pfad relativ zu src/ oder null für Module außerhalb (node_modules, virtuelle Module). */
export function relativZuSrc(id: string): string | null {
  const ohneAbfrage = id.split("?")[0] ?? id;
  const stelle = ohneAbfrage.lastIndexOf("/app/src/");
  if (stelle < 0 || ohneAbfrage.includes("/node_modules/")) return null;
  return ohneAbfrage.slice(stelle + "/app/src/".length);
}

/** Kurzer Name eines Moduls für Meldungen: relativ zu src/, sonst ab dem Ordner app/. */
function kurzname(id: string): string {
  return relativZuSrc(id) ?? id.slice(id.lastIndexOf("/app/") + 1);
}

/**
 * Alle Bausteine, die ab dem Einstieg statisch geladen werden.
 *
 * Eingaben: Bausteine des Bündels und die Endung des Einstiegsmoduls (etwa „/app/index.html“).
 * Ausgabe: die Dateinamen, Einstieg eingeschlossen; dynamische Importe zählen nicht.
 * Sonderfall: ohne passenden Einstieg ein Fehler, damit die Prüfung nicht still leer bleibt.
 */
export function statischGeladen(
  bausteine: readonly Bausteinbeschreibung[],
  einstiegsendung: string,
): Set<string> {
  const nachName = new Map(bausteine.map((b) => [b.datei, b]));
  const start = bausteine.find((b) => b.einstieg?.endsWith(einstiegsendung));
  if (!start) throw new Error(`Startpfad: kein Einstieg „${einstiegsendung}“ im Bündel`);
  const gesehen = new Set<string>();
  const offen = [start.datei];
  while (offen.length > 0) {
    const datei = offen.pop() as string;
    if (gesehen.has(datei)) continue;
    gesehen.add(datei);
    offen.push(...(nachName.get(datei)?.importe ?? []));
  }
  return gesehen;
}

/**
 * Kürzester statischer Importweg im Modulgraphen (Breitensuche).
 *
 * Eingaben: Startmodul, Zielmodul, Funktion mit den statischen Importen eines Moduls.
 * Ausgabe: die Kette der Module von Start bis Ziel oder [Ziel], wenn kein Weg gefunden wird
 * (etwa weil Rollup Module zusammengelegt hat).
 */
export function importweg(
  start: string,
  ziel: string,
  importeVon: (id: string) => readonly string[],
): string[] {
  const vorgaenger = new Map<string, string | null>([[start, null]]);
  const schlange = [start];
  for (let i = 0; i < schlange.length; i++) {
    const id = schlange[i] as string;
    if (id === ziel) break;
    for (const naechstes of importeVon(id)) {
      if (vorgaenger.has(naechstes)) continue;
      vorgaenger.set(naechstes, id);
      schlange.push(naechstes);
    }
  }
  if (!vorgaenger.has(ziel)) return [ziel];
  const weg: string[] = [];
  for (let id: string | null = ziel; id !== null; id = vorgaenger.get(id) ?? null) weg.unshift(id);
  return weg;
}

/** Passt das Modul (relativ zu src/) zur Ausnahme? Muster mit „/“ am Ende gelten für Ordner. */
function passt(modul: string, ausnahme: Startpfadausnahme): boolean {
  return ausnahme.muster.endsWith("/")
    ? modul.startsWith(ausnahme.muster)
    : modul === ausnahme.muster;
}

/**
 * Prüft die statisch geladenen Bausteine gegen die Regel „kein Spielcode beim Start“.
 *
 * Eingaben: Bausteine, Endung des Einstiegs, Ausnahmeliste, Importweg je Modul-ID.
 * Ausgabe: Verstöße (Module unter src/abenteuer/ mit Code im Bündel, ohne Ausnahme) und
 * Ausnahmen, auf die kein Modul mehr passt (die Liste soll nur Nötiges enthalten).
 * Beispiel: lädt spiel/varianten/alle.ts statisch abenteuer/varianten/sonderformen.ts, meldet die
 * Prüfung dieses Modul mit dem Weg main.tsx → … → alle.ts → sonderformen.ts.
 * Sonderfall: Module mit 0 Bytes (nur Typen oder ganz weggeschüttelt) zählen nicht.
 */
export function pruefeStartpfad(
  bausteine: readonly Bausteinbeschreibung[],
  einstiegsendung: string,
  ausnahmen: readonly Startpfadausnahme[],
  wegZu: (id: string) => readonly string[],
): Startpfadergebnis {
  const geladen = statischGeladen(bausteine, einstiegsendung);
  const verstoesse: Startpfadfund[] = [];
  const benutzt = new Set<Startpfadausnahme>();
  for (const baustein of bausteine.filter((b) => geladen.has(b.datei))) {
    for (const [id, bytes] of Object.entries(baustein.module)) {
      const modul = relativZuSrc(id);
      if (modul === null || !modul.startsWith(SPIELORDNER) || bytes === 0) continue;
      const ausnahme = ausnahmen.find((a) => passt(modul, a));
      if (ausnahme) benutzt.add(ausnahme);
      else verstoesse.push({ modul, bytes, weg: wegZu(id).map(kurzname) });
    }
  }
  verstoesse.sort((a, b) => a.modul.localeCompare(b.modul));
  return { verstoesse, veralteteAusnahmen: ausnahmen.filter((a) => !benutzt.has(a)) };
}

/** Lesbare Meldung zu einem Ergebnis mit Verstößen oder veralteten Ausnahmen. */
export function startpfadMeldung(ergebnis: Startpfadergebnis): string {
  const zeilen = ergebnis.verstoesse.map(
    (f) => `  ${f.modul} (${f.bytes} Bytes)\n    Weg: ${f.weg.join(" → ")}`,
  );
  const veraltet = ergebnis.veralteteAusnahmen.map(
    (a) => `  Ausnahme „${a.muster}“ passt auf kein Modul mehr: aus startpfadAusnahmen.ts löschen`,
  );
  return [
    "Spielcode im Startpfad der Buch-Fassung (src/bau/startpfad.ts):",
    ...zeilen,
    ...veraltet,
  ].join("\n");
}

/**
 * Vite-Plugin: prüft im Bau der Buch-Fassung den Startpfad von app/index.html.
 *
 * Eingabe: die Fassung des Baus (APP_FASSUNG). Nur „buch“ prüft; die anderen Fassungen dürfen das
 * Abenteuer beim Start laden (Chessfare ist das Spiel).
 */
export function startpfadPruefung(fassung: string): Plugin {
  return {
    name: "startpfad-pruefung",
    apply: "build",
    generateBundle(_optionen, buendel) {
      if (fassung !== "buch") return;
      const bausteine: Bausteinbeschreibung[] = Object.values(buendel).flatMap((b) =>
        b.type === "chunk"
          ? [
              {
                datei: b.fileName,
                einstieg: b.isEntry ? b.facadeModuleId : null,
                importe: b.imports,
                module: Object.fromEntries(
                  Object.entries(b.modules).map(([id, m]) => [id, m.renderedLength]),
                ),
              },
            ]
          : [],
      );
      const start = bausteine.find((b) => b.einstieg?.endsWith(EINSTIEG))?.einstieg ?? "";
      const importeVon = (id: string) => this.getModuleInfo(id)?.importedIds ?? [];
      const ergebnis = pruefeStartpfad(bausteine, EINSTIEG, STARTPFAD_AUSNAHMEN, (id) =>
        importweg(start, id, importeVon),
      );
      if (ergebnis.verstoesse.length > 0 || ergebnis.veralteteAusnahmen.length > 0) {
        this.error(startpfadMeldung(ergebnis));
      }
    },
  };
}
