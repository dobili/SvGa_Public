/**
 * Suche des Porträts im Paket in der Reihenfolge des Dateikopfs von Portraet.tsx (ausgelagert am
 * 23.12.2026): großes Einzelbild, Porträtblatt, Ersatzporträt, Sprechbogen, Ersatzbild.
 *
 * Rolle im Gesamtbild: Portraet.tsx zeigt, was diese Suche findet.
 * Abhängigkeiten: paket/paketlader.ts, paket/paketmerker.ts, portraetpfad.ts, portraetblatt.ts.
 */
import {
  liesPaketJson,
  paketdateiAlsAdresse,
  paketdateiAlsAdresseOderNull,
} from "../paket/paketlader";
import { paketmerkliste } from "../paket/paketmerker";
import { blattpfad, type Blattaufbau } from "./portraetblatt";
import { ersatzpfad, grossePortraets, portraetpfad } from "./portraetpfad";

/** Ein geladenes Porträt. */
export type Bild =
  | { readonly art: "gross" | "bogen" | "svg"; readonly adresse: string }
  | { readonly art: "blatt"; readonly adresse: string; readonly aufbau: Blattaufbau };

/** Einmal geladene Bilder je Schlüssel (null: fehlt), damit nicht jede Zeile neu lädt. */
const geladen = paketmerkliste<Promise<Bild | null>>();
/** Der Aufbau der Blätter, einmal je Paket (einziger Schlüssel AUFBAU). */
const blattaufbau = paketmerkliste<Promise<Blattaufbau | null>>();
const AUFBAU = "daten/portraetblatt.json";

function einmal(schluessel: string, laden: () => Promise<Bild | null>): Promise<Bild | null> {
  let bild = geladen.get(schluessel);
  if (!bild) {
    bild = laden();
    geladen.set(schluessel, bild);
  }
  return bild;
}

/** Der Aufbau der Blätter aus dem Paket; ohne ihn gibt es keine Blätter (erwarteter Rückfall). */
function aufbau(): Promise<Blattaufbau | null> {
  let a = blattaufbau.get(AUFBAU);
  if (!a) {
    a = liesPaketJson<Blattaufbau>(AUFBAU).catch(() => null);
    blattaufbau.set(AUFBAU, a);
  }
  return a;
}

/** 1. Großes Einzelbild der Fassung. */
async function ladeGross(pfad: string): Promise<Bild | null> {
  for (const datei of grossePortraets(pfad)) {
    const adresse = await paketdateiAlsAdresseOderNull(datei);
    if (adresse) return { art: "gross", adresse };
  }
  return null;
}

/** 2. Porträtblatt der Figur. */
async function ladeBlatt(pfad: string): Promise<Bild | null> {
  const [a, adresse] = await Promise.all([aufbau(), paketdateiAlsAdresseOderNull(pfad)]);
  return a && adresse ? { art: "blatt", adresse, aufbau: a } : null;
}

/** 3. Ersatzporträt aus der eigenen Figur (Name ohne Fassung). */
async function ladeErsatz(sprecher: string): Promise<Bild | null> {
  const adresse = await paketdateiAlsAdresseOderNull(ersatzpfad(sprecher));
  return adresse ? { art: "gross", adresse } : null;
}

/** 4. und 5. Sprechbogen, sonst Ersatzbild. */
async function ladeBogenOderSvg(pfad: string): Promise<Bild | null> {
  const bogen = await paketdateiAlsAdresseOderNull(pfad.replace(/\.svg$/, ".png"));
  if (bogen) return { art: "bogen", adresse: bogen };
  // Ohne SVG gibt es kein Porträt (gewollter Rückfall: nicht jede Figur hat eins, etwa der Held).
  const svg = await paketdateiAlsAdresse(pfad).catch(() => null);
  return svg ? { art: "svg", adresse: svg } : null;
}

/** 1. und 2.: die gezeichneten Porträts eines Sprechers oder Satzes. */
async function sucheGezeichnet(name: string, stimmung: string | null): Promise<Bild | null> {
  const pfad = portraetpfad(name, stimmung);
  const blatt = blattpfad(name, stimmung);
  return (
    (await einmal(`gross:${pfad}`, () => ladeGross(pfad))) ??
    (await einmal(`blatt:${blatt}`, () => ladeBlatt(blatt)))
  );
}

/**
 * Das Bild zu Sprecher und Stimmung in der Reihenfolge des Dateikopfs. Beispiel: („nova“, null,
 * „novaPullover“) → Blatt nova-pullover, ohne dieses Bild im Paket das Blatt nova.
 */
export async function suchePortraet(
  sprecher: string,
  stimmung: string | null,
  satz: string | null,
): Promise<Bild | null> {
  const eigenes = satz ? await sucheGezeichnet(satz, stimmung) : null;
  if (eigenes) return eigenes;
  const pfad = portraetpfad(sprecher, stimmung);
  const grund = portraetpfad(sprecher, null);
  return (
    (await sucheGezeichnet(sprecher, stimmung)) ??
    (await einmal(`ersatz:${sprecher}`, () => ladeErsatz(sprecher))) ??
    (await einmal(`bogen:${pfad}`, () => ladeBogenOderSvg(pfad))) ??
    (pfad === grund ? null : await einmal(`bogen:${grund}`, () => ladeBogenOderSvg(grund)))
  );
}
