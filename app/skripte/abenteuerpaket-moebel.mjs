// Möbel des Abenteuerpakets: daten/moebel.json und die Möbelbögen je Ort
// (skripte/baue-abenteuerpaket.mjs ruft `schreibeMoebel`).
//
// Warum je Ort (Auftrag „Leistung“, 16.11.2026): Bis dahin gab es einen Bogen je Ortsdatei
// (inhalte/abenteuer/moebel/<ort>.json). Eine Karte nutzt aber Möbel aus vielen Dateien (vor allem
// allgemein.json), lud im Mittel 4,8 Bögen (bis 13) und hielt dafür im Mittel 2,2 Megapixel
// Textur (8,3 MB im Grafikspeicher, bis 24 MB), von denen sie 0,12 Megapixel brauchte. Jetzt
// bekommt jeder Ort (orte.json) einen Bogen mit genau den Möbeln seiner Karten (samt Zuständen);
// Möbel, die mehrere Orte nutzen, liegen in jedem dieser Bögen. Möbel ohne Karte (nur in Daten
// oder Dialogen genannt) kommen in den Bogen „uebrige“.
// Ausgabe in moebel.json je Möbel: `bogen` und `rahmen` (erster Ort, für alte Leser) und, wenn es
// in mehreren Orten liegt, `jeOrt` { <ort>: { bogen, rahmen } } (src/abenteuer/oberwelt/moebel.ts).
// Abhängigkeiten: sharp, skripte/moebelboegen.mjs, skripte/abenteuerpaket-auswahl.mjs.
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { genutzteMoebel } from "./abenteuerpaket-auswahl.mjs";
import { baueMoebelboegen } from "./moebelboegen.mjs";

/** Name des Bogens für Möbel, die keine Karte zeigt. */
export const UEBRIGE = "uebrige";

/**
 * Alle Möbel aus inhalte/abenteuer/moebel/<ort>.json in einem Objekt Name → Angabe.
 *
 * Warum: Jeder Ort hat seit Runde 4 seine eigene Möbeldatei (weniger Merge-Konflikte, wenn mehrere
 * Helfer parallel bauen); die App kennt weiter eine einzige daten/moebel.json im Paket. Namen sind
 * über alle Dateien eindeutig (wie pipeline/abenteuer/moebelliste.py); ein doppelter Name bricht ab.
 */
async function ladeMoebelliste(quelle) {
  const ordner = join(quelle, "moebel");
  const alle = {};
  const herkunft = {};
  for (const datei of (await readdir(ordner)).filter((d) => d.endsWith(".json")).sort()) {
    const { moebel } = JSON.parse(await readFile(join(ordner, datei), "utf8"));
    for (const [name, angabe] of Object.entries(moebel)) {
      if (name in alle) throw new Error(`Möbelname doppelt: ${name} (${herkunft[name]}, ${datei})`);
      alle[name] = angabe;
      herkunft[name] = datei;
    }
  }
  return alle;
}

/**
 * Bilder einer Tür, die sich öffnet (Katalogfelder tuer_offen, tuer_zwischen; app
 * src/abenteuer/oberwelt/tuerschicht.ts): Sie stehen auf keiner Karte, müssen aber auf dem Bogen
 * der Tür liegen, damit die App den Rahmen wechseln kann (Wunsch des Autors 13.12.2026).
 * Beispiel: { tuer_offen: "rv8GlastuerNordOffen" } → ["rv8GlastuerNordOffen"].
 */
export function tuerbilder(angabe) {
  if (!angabe?.tuer_bewegung || !angabe.tuer_offen) return [];
  return [...(angabe.tuer_zwischen ?? []), angabe.tuer_offen];
}

/**
 * Alle Bilder, die neben einem Möbel auf dessen Bogen liegen müssen, obwohl keine Karte sie nennt:
 * die der Tür (tuerbilder) und die Fassungen je Sprache (Katalogfeld sprachbild, app
 * src/abenteuer/oberwelt/sprachbild.ts). Beispiel: { sprachbild: { en: "mf13PlakatZaehlenEn" } } →
 * ["mf13PlakatZaehlenEn"].
 */
export function nebenbilder(angabe) {
  return [...tuerbilder(angabe), ...Object.values(angabe?.sprachbild ?? {})];
}

/**
 * Ergänzt die genutzten Möbel um die Bilder ihrer Türen, die sich öffnen (tuer_zwischen,
 * tuer_offen), und ihre Sprachfassungen. Warum: Diese Namen stehen nur im Katalog, nie in einer Karte oder einem Dialog,
 * deshalb fielen sie aus `genutzteMoebel` heraus, und der Paketbau fand ihre Angabe nicht.
 * Beispiel: { rv8GlastuerNord } → { rv8GlastuerNord, rv8GlastuerNordZwischen1, …, rv8GlastuerNordOffen }.
 * Sonderfall: Ein Türbild, das im Katalog fehlt, bleibt weg (der Katalogtest meldet es).
 */
export function mitTuerbildern(genutzt, alle) {
  const ergebnis = { ...genutzt };
  for (const angabe of Object.values(genutzt))
    for (const bild of nebenbilder(angabe)) if (alle[bild]) ergebnis[bild] = alle[bild];
  return ergebnis;
}

/** „karten/maple-falls-park.json“ → „maple-falls-park.json“ (Schlüssel der Kartentexte). */
function dateiname(pfad) {
  return pfad.split("/").pop();
}

/**
 * Die Möbel je Ort: Namen der Objekte vom Typ „moebel“ in allen Karten des Orts (Grundkarte und
 * Zustände), soweit sie in `moebel` stehen. Eingaben: orte.json, Kartentexte je Dateiname.
 * Ausgabe: Map Ort → sortierte Namen; Orte ohne Möbel fehlen.
 * Beispiel: mapleFalls → [„bett“, „sofa“, …] aus Dachboden, Zimmer, Wohnzimmer, Park …
 */
export function moebelJeOrt(orte, kartentexte, moebel) {
  const jeOrt = new Map();
  for (const ort of orte.orte) {
    const namen = new Set();
    for (const karte of ort.karten) {
      for (const datei of [karte.datei, ...Object.values(karte.zustaende ?? {})]) {
        const text = kartentexte.get(dateiname(datei));
        if (!text) continue;
        for (const ebene of JSON.parse(text).layers ?? []) {
          for (const o of ebene.objects ?? []) {
            if (o.type === "moebel" && o.name && o.name in moebel) namen.add(o.name);
          }
        }
      }
    }
    for (const name of [...namen]) for (const bild of nebenbilder(moebel[name])) namen.add(bild);
    if (namen.size > 0) jeOrt.set(ort.kennung, [...namen].sort());
  }
  return jeOrt;
}

/**
 * Das Bild eines Möbels aus dem privaten Repository, sonst der Platzhalter in der angegebenen
 * Größe, damit Karten immer vollständig laden.
 */
async function moebelbild(privatWurzel, angabe, platzhalter) {
  // Umgefärbte Fassung zuerst: durchscheinender statt grauer Festschatten (werkzeuge/schatten.py
  // im privaten Repository; Rückmeldung des Autors zum grauen Schleier, 9.11.2026).
  // Feine Fassung zuerst (Katalogfeld `quelle_fein` mit `fein`, Wunsch des Autors 4.12.2026): das
  // Bild in `fein`-facher Auflösung (Gemini-Teile seit 10.12.2026 mit 1,5, vorher 2), die App
  // zeichnet es mit 1/fein (oberwelt/feinbild.ts).
  if (angabe.quelle_fein && existsSync(join(privatWurzel, angabe.quelle_fein))) {
    return readFile(join(privatWurzel, angabe.quelle_fein));
  }
  const umgefaerbt = join(privatWurzel, "spiel/schatten", angabe.quelle);
  const quelle = existsSync(umgefaerbt) ? umgefaerbt : join(privatWurzel, angabe.quelle);
  if (!existsSync(quelle)) return platzhalter(angabe.breite, angabe.hoehe);
  if (!angabe.ausschnitt) return readFile(quelle);
  // Kachel aus einem Bogen (pipeline/abenteuer/bodenkacheln.py): links, oben, rechts, unten.
  const [links, oben, rechts, unten] = angabe.ausschnitt;
  return sharp(await readFile(quelle))
    .extract({ left: links, top: oben, width: rechts - links, height: unten - oben })
    .png()
    .toBuffer();
}

/**
 * Die Angabe für daten/moebel.json: ohne `quelle_fein` (Pfad im privaten Paket) und mit `fein`
 * nur, wenn die feine Fassung im Bogen liegt; sonst zeichnete die App das grobe Bild zu klein. Der
 * Wert kommt unverändert aus dem Katalog (2 oder 1,5).
 * Beispiel: { quelle, quelle_fein, fein: 2 } mit vorhanden = false → { quelle }.
 */
export function mitFeinheit(angabe, vorhanden) {
  const rest = { ...angabe };
  delete rest.quelle_fein;
  delete rest.fein;
  return vorhanden && angabe.fein ? { ...rest, fein: angabe.fein } : rest;
}

/**
 * Schreibt die Möbelbögen je Ort (moebelboegen/<ort>-<n>.png, als WebP im Paket) und
 * daten/moebel.json. Eingaben: { quelle (inhalte/abenteuer), privatWurzel, texte (alle
 * geschriebenen Texte, für genutzteMoebel), orte, kartentexte (Dateiname → Text),
 * schreibe(pfad, inhalt, gruppe), platzhalter(breite, hoehe) }.
 * Ausgabe: Zahlen für die Konsole { boegen, moebel, doppelt }.
 */
export async function schreibeMoebel({
  quelle,
  privatWurzel,
  texte,
  orte,
  kartentexte,
  schreibe,
  platzhalter,
}) {
  const alle = await ladeMoebelliste(quelle);
  const moebel = mitTuerbildern(genutzteMoebel(alle, texte), alle);
  const gruppen = moebelJeOrt(orte, kartentexte, moebel);
  const verortet = new Set([...gruppen.values()].flat());
  const uebrige = Object.keys(moebel).filter((n) => !verortet.has(n));
  if (uebrige.length > 0) gruppen.set(UEBRIGE, uebrige.sort());
  const bilder = new Map();
  const bild = (name) => {
    if (!bilder.has(name)) bilder.set(name, moebelbild(privatWurzel, moebel[name], platzhalter));
    return bilder.get(name);
  };
  const lagen = {};
  let boegen = 0;
  for (const [gruppe, namen] of [...gruppen].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const eingaben = await Promise.all(
      namen.map(async (name) => ({ name, bild: await bild(name) })),
    );
    const gebaut = await baueMoebelboegen(gruppe, eingaben);
    for (const { name, png } of gebaut.boegen)
      await schreibe(`moebelboegen/${name}.png`, png, "grafik");
    boegen += gebaut.boegen.length;
    for (const [name, lage] of Object.entries(gebaut.rahmen)) (lagen[name] ??= {})[gruppe] = lage;
  }
  const mitLage = Object.fromEntries(
    Object.entries(moebel).map(([name, angabe]) => {
      const jeOrt = lagen[name] ?? {};
      const erste = Object.values(jeOrt)[0] ?? {};
      const mehrere = Object.keys(jeOrt).length > 1;
      const vorhanden = Boolean(
        angabe.quelle_fein && existsSync(join(privatWurzel, angabe.quelle_fein)),
      );
      return [name, { ...mitFeinheit(angabe, vorhanden), ...erste, ...(mehrere ? { jeOrt } : {}) }];
    }),
  );
  // Ohne Einrückung wie die Karten (abenteuerpaket-auswahl.mjs): eingerückt war die Datei mit
  // `jeOrt` gut 900 KB groß, fast alles Leerzeichen und Zeilen der Rahmen.
  await schreibe("daten/moebel.json", JSON.stringify({ moebel: mitLage }) + "\n", "daten");
  const doppelt = [...gruppen.values()].flat().length - Object.keys(moebel).length;
  return { boegen, moebel: Object.keys(moebel).length, doppelt };
}
