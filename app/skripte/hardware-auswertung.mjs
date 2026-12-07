/**
 * Führt die Ergebnisdateien der Hardwaremessung (stufe-<N>.json, tests/durchlauf/hardware.spec.ts)
 * mehrerer Bremsstufen zu einer Tabelle zusammen und schlägt je Stufe eine Klasse vor.
 *
 * Warum: Jede Stufe läuft in einem eigenen Chat und schreibt eine eigene Datei; die Empfehlung
 * (docs/spiel/HARDWAREMESSUNG.md, „Ergebnis“) braucht alle nebeneinander.
 * Klassen (Schwellen aus dem Dokument, „Mindestens“ ist eine Annahme dieses Skripts):
 *   empfohlen: Bildzeit Median höchstens 17 ms und 99. Perzentil höchstens 33 ms beim Laufen,
 *              Kartenwechsel höchstens 1 s;
 *   Mindestens: Median höchstens 33 ms, 99. Perzentil höchstens 50 ms, Kartenwechsel höchstens 2 s;
 *   sonst: nicht empfohlen.
 * Die Engine läuft im Worker und wird von der CPU-Bremse nicht erfasst; ihre Zeit je Stufe wird
 * deshalb mit dem Verhältnis der Rechenpunkte der Leistungsprobe (Stufe 1 gegen diese Stufe)
 * umgerechnet.
 * Aufruf: node skripte/hardware-auswertung.mjs [ORDNER] [--json]   (Vorgabe ../buch/arbeit/hardware)
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const EMPFOHLEN = { median: 17, p99: 33, wechsel: 1000 };
const MINDESTENS = { median: 33, p99: 50, wechsel: 2000 };

/** Die schlechteste Bildzeit-Kennzahl der Laufstrecken (maple, arena, dauer-Mittel). */
function laufwerte(strecken) {
  const stuecke = ["maple", "arena"].map((n) => strecken[n]).filter(Boolean);
  if (stuecke.length === 0) return null;
  return {
    median: Math.max(...stuecke.map((s) => s.medianMs)),
    p99: Math.max(...stuecke.map((s) => s.p99Ms)),
    tempo: Math.min(...stuecke.map((s) => s.anteilSoll)),
  };
}

/** Klasse einer Stufe nach den Schwellen; fehlende Messwerte zählen nicht gegen die Stufe. */
export function klasse(lauf, wechselMs) {
  const innerhalb = (s) =>
    (!lauf || (lauf.median <= s.median && lauf.p99 <= s.p99)) &&
    (wechselMs === null || wechselMs <= s.wechsel);
  if (innerhalb(EMPFOHLEN)) return "empfohlen";
  if (innerhalb(MINDESTENS)) return "Mindestens";
  return "nicht empfohlen";
}

/** Liest alle Dateien des Ordners; Ausgabe: Zeilen je Stufe, nach Stufe sortiert. */
export function lies(ordner) {
  const dateien = readdirSync(ordner).filter((d) => /^stufe-.*\.json$/.test(d));
  const daten = dateien.map((d) => JSON.parse(readFileSync(join(ordner, d), "utf8")));
  const basis = daten.find((d) => d.stufe === 1)?.strecken.leistung?.rechenPunkte ?? null;
  return daten
    .sort((a, b) => a.stufe - b.stufe)
    .map((d) => {
      const s = d.strecken;
      const lauf = laufwerte(s);
      const wechselMs = s.wechsel ? s.wechsel.gesamtMsMax : null;
      const faktor = basis && s.leistung?.rechenPunkte ? basis / s.leistung.rechenPunkte : null;
      return {
        stufe: d.stufe,
        format: `${d.format}${d.dpr ? ` @${d.dpr}` : ""}`,
        rechenPunkte: s.leistung?.rechenPunkte ?? null,
        grafikPunkte: s.leistung?.grafikPunkte ?? null,
        median: lauf?.median ?? null,
        p99: lauf?.p99 ?? null,
        tempo: lauf?.tempo ?? null,
        wechselMs,
        engineMs:
          s.engine && faktor
            ? Math.round(s.engine.gesamtMs * faktor)
            : (s.engine?.gesamtMs ?? null),
        gespraechMs: s.gespraech
          ? Math.max(s.gespraech.oeffnenMs?.max ?? 0, s.gespraech.brettMs?.max ?? 0) || null
          : null,
        jsWachstumMb: s.dauer?.wachstumJsMb ?? null,
        prozessMb: s.dauer?.kurve?.at(-1)?.prozesseMb ?? s.maple?.speicher?.prozesseMb ?? null,
        klasse: klasse(lauf, wechselMs),
      };
    });
}

const zahl = (x) => (x === null || x === undefined ? "–" : String(x));

/** Markdown-Tabelle der Zeilen. */
export function tabelle(zeilen) {
  const kopf = [
    "Stufe",
    "Format",
    "Rechnen",
    "Grafik",
    "Bild Median ms",
    "Bild P99 ms",
    "Tempo (Soll=1)",
    "Wechsel max ms",
    "Engine ms (umgerechnet)",
    "Gespräch ms",
    "JS-Wachstum MB",
    "Prozesse MB",
    "Klasse",
  ];
  const reihe = (z) =>
    [
      z.stufe,
      z.format,
      z.rechenPunkte,
      z.grafikPunkte,
      z.median,
      z.p99,
      z.tempo,
      z.wechselMs,
      z.engineMs,
      z.gespraechMs,
      z.jsWachstumMb,
      z.prozessMb,
      z.klasse,
    ].map(zahl);
  const zeile = (zellen) => `| ${zellen.join(" | ")} |`;
  return [zeile(kopf), zeile(kopf.map(() => "---")), ...zeilen.map((z) => zeile(reihe(z)))].join(
    "\n",
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ordner = resolve(
    process.argv.find((a, i) => i > 1 && !a.startsWith("--")) ?? "../buch/arbeit/hardware",
  );
  const zeilen = lies(ordner);
  console.log(process.argv.includes("--json") ? JSON.stringify(zeilen, null, 2) : tabelle(zeilen));
}
