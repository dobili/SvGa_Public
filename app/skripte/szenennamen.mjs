/**
 * Namen in den Szenenkarten (Spieltest P1 und P6, 7.12.2026): Figurenkennungen der Karte als
 * lesbare Namen, Sprecher ohne angeklebten Flüsterzusatz, Abgleich „Sprecher im Ausschnitt“.
 *
 * Warum: Die Karte kennt Figuren nur als Kennung („mae“, „gefolge:juno“, „gegnerin“), der Dialog
 * zeigt Namen („Mae“, „Nia“). Ein Modell, das die Karten prüft, hielt „gegnerin“ für eine
 * unerklärte Figur und „Sprecher im Ausschnitt: nein“ für einen Spielfehler (P6, Karten 030 bis 032).
 * Eigene Datei, damit szenenkarten.mjs unter 400 Zeilen bleibt.
 * Abhängigkeiten: Node (Dateien), inhalte/abenteuer/texte/de.json.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Spieltexte mit den Namen der Figuren (`figur.<kennung>.name`). */
const SPIELTEXTE = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../inhalte/abenteuer/texte/de.json",
);
/** Zusatz der App bei geflüsterten Zeilen (Dialog.tsx, `dialog.nurDu`), im Text an den Namen geklebt. */
const FLUESTERN = /^(.*\S)\s*(nur du hörst (?:ihn|sie|es))$/i;
/** Präfixe der Szene für Begleiter (gefolge:, begleiter:), im Bericht als „(Begleitung)“. */
const BEGLEITPRAEFIX = /^(?:gefolge|begleiter):/;
/** Sprecher, die nie eine Figur der Karte vertreten (Erzähler, der Geist neben dem Helden). */
const KEIN_VERTRETER = /^(?:$|Ambrose)/;

let namen = null;

/** Name zur Grundkennung; Kartenfassungen wie „junoClub“ fallen auf die längste bekannte Grundkennung „juno“ zurück. */
function grundname(roh) {
  if (roh === "held") return "Held";
  if (namen[`figur.${roh}.name`]) return namen[`figur.${roh}.name`];
  for (let ende = roh.length - 1; ende >= 3; ende--) {
    const name = namen[`figur.${roh.slice(0, ende)}.name`];
    if (name && /[A-Z0-9]/.test(roh[ende] ?? "")) return name;
  }
  return roh;
}

/**
 * Lesbarer Name einer Figurenkennung aus den Spieltexten, ohne Präfix „gefolge:“ oder „begleiter:“.
 * `alias` (Kennung → Sprechername der Szene) hilft bei Kennungen ohne Namen in den Spieltexten.
 * Beispiel: „gefolge:juno“ → „Juno (Begleitung)“, „junoClub“ → „Juno“, „gegnerin“ mit Alias Nia →
 * „Nia (Kennung gegnerin)“.
 * Sonderfall: unbekannte Kennung ohne Alias bleibt stehen.
 */
export function figurName(kennung, alias = new Map()) {
  if (namen === null) {
    namen = existsSync(SPIELTEXTE) ? JSON.parse(readFileSync(SPIELTEXTE, "utf8")) : {};
  }
  const begleitung = BEGLEITPRAEFIX.test(kennung);
  const grund = kennung.replace(BEGLEITPRAEFIX, "");
  const bekannt = grundname(grund);
  const ersatz = alias.get(grund);
  const name = bekannt === grund && ersatz ? `${ersatz} (Kennung ${grund})` : bekannt;
  return begleitung ? `${name} (Begleitung)` : name;
}

/**
 * Sprechername ohne angeklebten Flüsterzusatz.
 * Beispiel: „Ambrosenur du hörst ihn“ → „Ambrose (geflüstert, nur du hörst ihn)“.
 */
export function sprecherName(roh) {
  const glatt = (roh ?? "").trim();
  const m = FLUESTERN.exec(glatt);
  return m ? `${m[1]} (geflüstert, ${m[2]})` : glatt;
}

/**
 * Wen die angesprochene Figur in der Szene spricht: Hat ihre Kennung keinen Namen in den
 * Spieltexten (etwa „gegnerin“), gilt der häufigste Sprecher der Szene (ohne Erzähler und Ambrose)
 * als ihr Name. Ausgabe: Map Kennung → Name (leer, wenn nichts zu ersetzen ist).
 * Beispiel: Anlass „gegnerin“, Zeilen von Nia → Map { gegnerin → Nia }.
 */
export function sprecherAlias(szene) {
  const ding = szene.anlass?.ding;
  if (!ding || figurName(ding) !== ding) return new Map();
  const zahl = new Map();
  for (const z of szene.zeilen) {
    const name = sprecherName(z.sprecher);
    if (KEIN_VERTRETER.test(name)) continue;
    zahl.set(name, (zahl.get(name) ?? 0) + 1);
  }
  const haeufigst = [...zahl.entries()].sort((a, b) => b[1] - a[1])[0];
  return haeufigst ? new Map([[ding, haeufigst[0]]]) : new Map();
}

/**
 * Steht der Sprecher einer Zeile im Kameraausschnitt? „ja“, „nein“ oder „Erzähler“.
 * Vergleich ohne Groß- und Kleinschreibung über den ersten Namensteil, mit Kennung und lesbarem
 * Namen (auch über `alias`). Grenze: Der Ausschnitt ist der ganze Kamerablick, auch der Teil unter
 * dem Dialogfenster.
 */
export function sprecherImBild(zeile, alias = new Map()) {
  const name = sprecherName(zeile.sprecher).split(/[\s(]/)[0].toLowerCase();
  if (!name) return "Erzähler";
  const da = (zeile.figuren ?? []).some(
    (f) =>
      f.name.toLowerCase().includes(name) ||
      figurName(f.name, alias).toLowerCase().startsWith(name),
  );
  return da ? "ja" : "nein";
}

/** Namen, Felder und Blick der Figuren einer Zeile als Text. */
export function figurenText(figuren, alias = new Map()) {
  if (!figuren || figuren.length === 0) return "keine Angabe (Haken lieferte nichts)";
  return figuren
    .map(
      (f) => `${figurName(f.name, alias)} (${f.x},${f.y}${f.blick ? `, blickt ${f.blick}` : ""})`,
    )
    .join(", ");
}

/** Namen aller Figuren, die in irgendeiner Zeile der Szene im Ausschnitt standen. */
export function anwesende(zeilen, alias = new Map()) {
  return [
    ...new Set(zeilen.flatMap((z) => (z.figuren ?? []).map((f) => figurName(f.name, alias)))),
  ];
}
