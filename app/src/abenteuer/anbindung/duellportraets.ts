/**
 * Die beiden Porträts des Duellbilds (Duellbild.tsx), immer in derselben Feinheit.
 *
 * Warum: Neben einem fein gezeichneten Gesicht wirkt ein 64-Pixel-Porträt wie aus einem anderen Spiel
 * (Wunsch des Autors, 26.12.2026). Hat der Gegner eine feine Fassung (`bilder/duell-<name>.webp`),
 * nimmt auch der Held seine; sonst zeigen beide ihr 64-Pixel-Porträt. Welche Gegner eine feine Fassung
 * haben, sagt allein das Paket: Ein neues Bild wirkt ohne Änderung am Code.
 * Abhängigkeiten: paket/paketlader.ts, dialog/portraetsuche.ts, regeln/heldfigur.ts, regeln/rivalform.ts.
 */
import { useEffect } from "react";
import { suchePortraet, type Bild } from "../dialog/portraetsuche";
import { paketdateiAlsAdresseWennDa } from "../paket/paketlader";
import { ERSATZFIGUR, heldfassung } from "../regeln/heldfigur";
import { rivalinJetzt, rivalinsprecher } from "../regeln/rivalform";
import type { Heldfigur } from "../schnittstelle/spielstand";
import { standJetzt } from "./dienste";
import { sprecherAusPfad } from "./huellentexte";
import { heldportraetpfad } from "./useHeldportraet";

/** Beide Porträts eines Duells. */
export interface Duellportraets {
  readonly fein: boolean;
  readonly held: Bild;
  readonly gegner: Bild;
}

/** Ein ganzes Bild aus dem Paket, oder null, wenn es fehlt. */
async function ganzesBild(pfad: string): Promise<Bild | null> {
  const adresse = await paketdateiAlsAdresseWennDa(pfad);
  return adresse ? { art: "gross", adresse } : null;
}

/** Der Held in 64 Pixeln: mit entschlossenem Blick, sonst das Porträt aus dem Menü. */
async function kleinerHeld(figur: Heldfigur): Promise<Bild | null> {
  return (
    (await ganzesBild(heldportraetpfad(`${figur}-entschlossen`))) ??
    (await ganzesBild(heldportraetpfad(figur)))
  );
}

/** Das 64-Pixel-Porträt des Gegners wie im Dialog; Sprechbögen und Ersatzbilder zählen nicht. */
async function kleinerGegner(sprecher: string): Promise<Bild | null> {
  const bild = await suchePortraet(sprecher, null, null);
  return bild?.art === "gross" || bild?.art === "blatt" ? bild : null;
}

/**
 * Lädt beide Porträts. Eingaben: Sprecherkennung des Gegners („coach-delgado“), Figur des Helden.
 * Ausgabe: beide fein, beide klein, oder null, wenn eins fehlt (Bau ohne Bilderpaket).
 * Sonderfall: Ist {rivale} Victoria, gilt ihr Bild, nie das von Victor.
 */
export async function ladeDuellportraets(
  sprecher: string,
  figur: Heldfigur,
): Promise<Duellportraets | null> {
  const name = rivalinsprecher(sprecher, rivalinJetzt()) ?? sprecher;
  const [heldFein, gegnerFein] = await Promise.all([
    ganzesBild(`bilder/duell-${heldfassung(figur)}.webp`),
    ganzesBild(`bilder/duell-${name}.webp`),
  ]);
  if (heldFein && gegnerFein) return { fein: true, held: heldFein, gegner: gegnerFein };
  const [held, gegner] = await Promise.all([kleinerHeld(figur), kleinerGegner(name)]);
  return held && gegner ? { fein: false, held, gegner } : null;
}

/**
 * Holt beide Porträts schon, während der Leser sein Deck wählt; der Paketlader behält sie.
 *
 * Warum: Das Duellbild wartet nur kurz auf seine Bilder (Duellbild.tsx). Auf langsamen Geräten
 * begann das Laden erst mit dem Brett und dauerte länger: Das Bild fiel dann ganz aus.
 * Eingabe: Porträtpfad des Gegners aus seinem Profil; null ohne offene Deckwahl.
 */
export function useDuellvorlauf(portraet: string | null): void {
  useEffect(() => {
    const sprecher = sprecherAusPfad(portraet ?? undefined);
    if (!sprecher) return;
    ladeDuellportraets(sprecher, standJetzt()?.held.figur ?? ERSATZFIGUR).catch(
      (fehler: unknown) => {
        console.warn("Duellbild nicht vorgeladen", fehler);
      },
    );
  }, [portraet]);
}
