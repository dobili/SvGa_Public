/**
 * Zeitbrücken in der Oberwelt (Regeln in regeln/zeitbruecken.ts): Gilt die Bedingung einer
 * Zeitbrücke, zählt der Hook freie Spielzeit; ist ihre Spanne um, spielt er den Klang (falls
 * angegeben) und öffnet kurz danach ihren Dialog dort, wo der Held steht.
 *
 * Rolle im Gesamtbild: Hook für oberwelt/Oberwelt.tsx (über useRuheereignisse.ts). Er sieht in
 * einem ruhigen Takt nach, ohne in die Szene einzugreifen; der Dialog setzt seine Variable selbst.
 * Die Uhren leben, solange die Oberwelt offen ist, über Kartenwechsel hinweg; nach dem Neuladen
 * beginnen sie neu.
 * Abhängigkeiten: kern.ts, eingang.ts, paket/paketlader.ts, ton/tonregie.ts, regeln/zeitbruecken.ts.
 */
import { imHintergrund } from "../../app/tonruhe";
import { useEffect, useRef, useState } from "react";
import { liesPaketJson } from "../paket/paketlader";
import { tonregie } from "../ton/tonregie";
import {
  brueckentakt,
  faelligeBruecke,
  KLANG_VORLAUF_MS,
  liesZeitbruecken,
  nachBruecke,
  ZEITBRUECKEN_PFAD,
  type Brueckenuhren,
  type Zeitbruecke,
} from "../regeln/zeitbruecken";
import { stundeJetzt } from "../regeln/spieluhr";
import { eingangsdialog } from "./eingang";
import { type Oberweltkern } from "./kern";

/** So oft sieht der Hook nach (ms); für eine Minute genügt ein ruhiger Takt. */
const TAKT_MS = 500;

/** Die Einträge, einmal je Sitzung geladen. */
let geladen: Promise<readonly Zeitbruecke[]> | null = null;

/** Lädt zeitbruecken.json aus dem Paket; ohne die Datei (älteres Paket) gibt es keine. */
function ladeZeitbruecken(): Promise<readonly Zeitbruecke[]> {
  geladen ??= liesPaketJson<unknown>(ZEITBRUECKEN_PFAD).then(
    liesZeitbruecken,
    (fehler: unknown) => {
      console.warn("Zeitbrücken nicht geladen:", fehler);
      return [];
    },
  );
  return geladen;
}

/** Die Einträge, sobald eine Welt geladen ist; bis dahin leer. */
function useZeitbrueckendaten(bereit: boolean): readonly Zeitbruecke[] {
  const [daten, setzeDaten] = useState<readonly Zeitbruecke[]>([]);
  useEffect(() => {
    if (!bereit) return;
    let aktiv = true;
    void ladeZeitbruecken().then((d) => {
      if (aktiv) setzeDaten(d);
    });
    return () => {
      aktiv = false;
    };
  }, [bereit]);
  return daten;
}

/** Was der Hook zwischen zwei Takten weiß: Uhren und der Klang, der gerade vor einem Dialog läuft. */
interface Brueckenzustand {
  uhren: Brueckenuhren;
  klang: { readonly kennung: string; readonly seit: number } | null;
}

/**
 * Klang vor dem Dialog: beim ersten fälligen Takt spielen, den Dialog erst KLANG_VORLAUF_MS danach.
 * Ausgabe: true, wenn der Dialog jetzt aufgehen darf (ohne Klang sofort).
 */
function klangVorbei(z: Brueckenzustand, b: Zeitbruecke, jetzt: number): boolean {
  if (!b.klang) return true;
  if (z.klang?.kennung !== b.kennung) {
    z.klang = { kennung: b.kennung, seit: jetzt };
    tonregie.klangEinmal(b.klang);
  }
  return jetzt - z.klang.seit >= KLANG_VORLAUF_MS;
}

/**
 * Ein Takt: Uhren weiterzählen (nur frei, ohne Eingangsdialog und offene Rückmeldung) und die
 * fällige Brücke auslösen. Ausgabe: der Dialog, der jetzt aufgehen soll, oder null.
 */
function brueckenschritt(
  k: Oberweltkern,
  karte: string,
  bruecken: readonly Zeitbruecke[],
  z: Brueckenzustand,
  frei: boolean,
): string | null {
  const stand = k.standRef.current;
  const welt = k.weltRef.current;
  if (!stand || welt?.kennung !== karte || welt.erinnerung) return null;
  // `stunde` von jetzt: Im Stand steht die des letzten Gesprächs (Mama schläft ab 23 Uhr).
  const variablen = { ...stand.dialogvariablen, stunde: stundeJetzt(stand) };
  const wartet =
    Boolean(stand.rueckmeldungOffen) || eingangsdialog(welt.ort, karte, variablen) !== null;
  const lage = { karte, variablen, frei: frei && !wartet };
  z.uhren = brueckentakt(z.uhren, bruecken, lage, TAKT_MS);
  const faellig = lage.frei ? faelligeBruecke(z.uhren, bruecken, karte, variablen) : null;
  if (!faellig || !klangVorbei(z, faellig, Date.now())) return null;
  z.klang = null;
  z.uhren = nachBruecke(z.uhren, faellig.kennung);
  return faellig.dialog;
}

/**
 * Zählt freie Spielzeit je Zeitbrücke und löst die fällige aus.
 * Eingaben: Kern der Oberwelt; `frei` (kein Fenster, keine Meldung, kein Warten, kein Hinweis);
 * `oeffneDialog` aus useDialogende.ts.
 * Beispiel: Nach den Studientagen eine Minute in Ironwood herumlaufen → das Telefon klingelt,
 * „ironwood-aussen.joe_ruft_an“ öffnet sich.
 * Sonderfälle: Geht in der Zeit des Klangs ein Fenster auf, wartet der Dialog bis zum nächsten
 * freien Takt (die Uhr bleibt voll). Ein Eingangsdialog oder eine offene Rückmeldung hält die Uhr an.
 */
export function useZeitbruecken(
  k: Oberweltkern,
  frei: boolean,
  oeffneDialog: (verweis: string) => void,
): void {
  const karte = k.welt?.kennung ?? null;
  const bruecken = useZeitbrueckendaten(karte !== null);
  const freiRef = useRef(frei);
  const oeffne = useRef(oeffneDialog);
  const zustand = useRef<Brueckenzustand>({ uhren: {}, klang: null });
  useEffect(() => {
    freiRef.current = frei;
    oeffne.current = oeffneDialog;
  });
  useEffect(() => {
    if (!karte || bruecken.length === 0) return;
    const takt = window.setInterval(() => {
      if (imHintergrund()) return; // gesperrt oder andere App: keine Spielzeit, kein Gespräch
      const dialog = brueckenschritt(k, karte, bruecken, zustand.current, freiRef.current);
      if (dialog) oeffne.current(dialog);
    }, TAKT_MS);
    return () => window.clearInterval(takt);
    // Je Karte ein Takt; Stand, Welt und `frei` liest er über Refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [karte, bruecken]);
}
