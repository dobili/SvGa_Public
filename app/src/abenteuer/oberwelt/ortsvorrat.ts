/**
 * Alles, was eine Karte zum Betreten braucht, in den Cache holen, bevor der Held sie betritt (N58).
 *
 * Warum: Seit dem kurzen Einstieg laden die Orte nach Akt 1 im Hintergrund. Riss das Netz dazwischen
 * ab, war die Karte da, ihre Bilder aber nicht: Der Held stand in Riverton auf leerem Pflaster ohne
 * Häuser, ohne Meldung, auch nachdem das Netz wieder da war.
 * Rolle im Gesamtbild: kern.ts (Kartenwechsel: erst holen, dann gehen) und weltdaten.ts (Fortsetzen
 * eines Spielstands). Liegt alles schon im Cache, kostet es nur das Nachsehen.
 * Abhängigkeiten: paket/paketlader.ts, kartenfassung.ts, kartenjahreszeit.ts, moebel.ts.
 */
import type { Ortdaten } from "../daten/laden";
import { halteVor, liesPaketJson } from "../paket/paketlader";
import { GRUNDSPRACHE, spielsprache } from "../texte/texte";
import { kartenfassung } from "./kartenfassung";
import { jahreszeitlich } from "./kartenjahreszeit";
import { bildquelle, lageFuer, type Moebelangabe } from "./moebel";

/** Verweis auf einen Knoten in orte.json: „riverton-aussen.buck“. */
const DIALOGVERWEIS = /"([a-z0-9-]+)\.\w+"/g;

/** Die Dialogdateien, auf die ein Ort verweist, in der Sprache des Spiels und auf Deutsch. */
export function ortsdialoge(ort: object, sprache: string = spielsprache()): string[] {
  const dateien = new Set([...JSON.stringify(ort).matchAll(DIALOGVERWEIS)].map((t) => t[1]));
  const sprachen = new Set([sprache, GRUNDSPRACHE]);
  return [...dateien].flatMap((d) => [...sprachen].map((s) => `dialoge/${s}/${d}.json`));
}

/** Die Bilder der Möbel einer Karte, jeder Bogen einmal. */
function moebelbilder(
  karte: { readonly layers?: readonly { readonly objects?: readonly unknown[] }[] },
  liste: Readonly<Record<string, Moebelangabe>>,
  ort: string,
): string[] {
  const objekte = (karte.layers ?? []).flatMap((e) => e.objects ?? []) as {
    readonly name?: string;
    readonly type?: string;
  }[];
  const pfade = objekte.flatMap((o) => {
    const angabe = o.type === "moebel" && o.name ? liste[o.name] : undefined;
    return angabe && o.name ? [bildquelle(o.name, lageFuer(angabe, ort)).pfad] : [];
  });
  return [...new Set(pfade)];
}

/**
 * Holt Karte, Hintergrund, Möbelbögen und Dialoge; wirft, wenn etwas davon nicht kommt.
 * Eingaben: Ort und Karte aus orte.json, Dialogvariablen (sie wählen Fassung und Jahreszeit).
 * Beispiel: Riverton am Morgen, erst halb geladen → riverton-1.webp, riverton.aussen.webp und
 * riverton-aussen.json kommen, danach geht der Held hinein.
 * Sonderfall: Was das Paket nicht kennt (Karte ohne eigenes Bild), zählt nicht als Fehler.
 */
export async function halteKarteVor(
  ort: Ortdaten,
  karte: Ortdaten["karten"][number],
  variablen: Readonly<Record<string, unknown>>,
): Promise<void> {
  const fassung = kartenfassung(karte, variablen);
  const [geladen, liste] = await Promise.all([
    liesPaketJson<object>(fassung.datei),
    liesPaketJson<{ moebel: Record<string, Moebelangabe> }>("daten/moebel.json")
      .then((d) => d.moebel)
      .catch(() => ({})), // ohne Liste zeichnet die Karte keine Möbel (moebel.ts), dann fehlt auch kein Bild
    halteVor(ortsdialoge(ort)),
  ]);
  const jz = jahreszeitlich(geladen, karte, variablen, karte.kennung, fassung.zustand);
  await halteVor([jz.hintergrund, ...moebelbilder(jz.karte, liste, ort.kennung)]);
}
