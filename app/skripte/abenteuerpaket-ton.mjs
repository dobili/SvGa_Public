/**
 * Ton fürs Abenteuerpaket (ausgelagert aus baue-abenteuerpaket.mjs, das sonst über 400 Zeilen
 * hatte, 9.12.2026): Musik und Geräusche je Akt aus dem privaten Repository, dazu die kleinen
 * Tontabellen und die passenden Opus-Fassungen.
 * Abhängigkeiten: node:fs, node:path, opusfassungen.mjs.
 */
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { opusname, passendeOpusfassung } from "./opusfassungen.mjs";

/** Letzter Akt des Abenteuers (Ton je Akt in akt2 … akt4). */
const LETZTER_AKT = 4;

/**
 * Musik und Geräusche aus dem privaten Repository (Ordner musik/ und klang/, Atmosphäre T1 und T2,
 * docs/spiel/23_Technik_Atmosphaere.md): m4a und ogg, je in ihrer Paketgruppe, dazu je m4a die
 * passende Opus-Fassung (webm, RO41, skripte/opusfassungen.mjs). Ohne Ordner nichts; das Spiel
 * bleibt dann still (abenteuer/ton/tonspieler.ts). Eingaben: privates Wurzelverzeichnis, Ordner,
 * Opus-Vermerk und die Schreibfunktion des Paketbaus. Ausgabe: Zahl der m4a ohne passende Opus-Fassung.
 */
export async function kopiereTon(privat, ordner, vermerk, schreibe) {
  const quelle = join(privat, ordner);
  if (!existsSync(quelle)) return 0;
  // Akt 1 liegt direkt im Ordner, Akt 2 bis 4 in Unterordnern akt2 … akt4. Ton gehört nicht zum
  // Grundpaket: Das Spiel startet ohne ihn; Akt 1 lädt gleich danach im Hintergrund, spätere
  // Akte beim Betreten (Entscheidung des Autors, 13.11.2026; Messung „zugang“, 15.11.2026: 25 MB
  // Ton hielten den Spielstart auf). Fehlt ein Ton noch, bleibt es still (ton/tonspieler.ts).
  // Im Paket liegen alle flach unter <ordner>/, damit die Kennung im Dialog gleich bleibt.
  const quellen = [{ pfad: quelle, akt: 1 }];
  for (let akt = 2; akt <= LETZTER_AKT; akt++) {
    const unter = join(quelle, `akt${akt}`);
    if (existsSync(unter)) quellen.push({ pfad: unter, akt });
  }
  // Kleine Tabellen zum Ton (musik/einmal.json: Stücke ohne Schleife; klang/pegel.json: Anhebung
  // leiser Geräusche) gehören zum Grundpaket; der Tonspieler liest sie einmal (ton/tonangaben.ts).
  for (const name of (await readdir(quelle)).filter((d) => d.endsWith(".json")).sort()) {
    await schreibe(`${ordner}/${name}`, await readFile(join(quelle, name)), ordner);
  }
  let ohneOpus = 0;
  for (const { pfad, akt } of quellen) {
    const namen = (await readdir(pfad)).filter((d) => /\.(m4a|ogg)$/.test(d));
    for (const name of namen.sort()) {
      const bytes = await readFile(join(pfad, name));
      await schreibe(`${ordner}/${name}`, bytes, ordner, 1, akt);
      const schluessel = relative(privat, join(pfad, name)).split(sep).join("/");
      const opus = await passendeOpusfassung(vermerk, pfad, schluessel, name, bytes);
      if (opus) await schreibe(`${ordner}/${opusname(name)}`, opus, ordner, 1, akt);
      else if (name.endsWith(".m4a")) ohneOpus++;
    }
  }
  return ohneOpus;
}
