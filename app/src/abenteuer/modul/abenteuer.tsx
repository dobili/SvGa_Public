/**
 * Einstieg des Bausteins „Abenteuer“ (assets/abenteuer-*.js): alles, was die App erst auf Wunsch
 * lädt (Vertrag Abenteuermodul in schnittstelle/modul.ts).
 *
 * Rolle im Gesamtbild: Die Hülle (anbindung/AbenteuerAnsicht.tsx) importiert diese Datei
 * dynamisch; Phaser, inkjs und die Spiellogik hängen nur hier, deshalb landen sie in diesem
 * Baustein und nicht im Kern (vite.config.ts, chunkFileNames). `verbinde` nimmt die Dienste der
 * App entgegen; `useDienste` gibt sie der Oberwelt.
 * Abhängigkeiten: oberwelt/Oberwelt.tsx, schnittstelle/modul.ts.
 */
import { Oberwelt } from "../oberwelt/Oberwelt";
import { abenteuerErweiterung } from "../anbindung/Kartenleiste";
import type { Abenteuermodul, Appdienste } from "../schnittstelle/modul";
import { verbindeHeldwahl } from "../regeln/heldfigur";
import { verbindePortraetsaetze } from "../regeln/portraetsatz";
import { rivalformen, rivalinGewaehlt, rivalinJetzt, verbindeRivalwahl } from "../regeln/rivalform";
import { spielsprache, verbindeTextformen } from "../texte/texte";

let dienste: Appdienste | null = null;

/** Die Dienste der App; wirft, wenn die Hülle `verbinde` nicht aufgerufen hat. */
export function appdienste(): Appdienste {
  if (!dienste) throw new Error("Abenteuer: Dienste der App nicht verbunden");
  return dienste;
}

export const modul: Abenteuermodul = {
  verbinde: (neue) => {
    dienste = neue;
    // Spieltexte mit {rivale}, {rv_er} … folgen der Wahl im Spielstand (regeln/rivalform.ts).
    verbindeRivalwahl(() => rivalinGewaehlt(neue.liesStand()?.dialogvariablen ?? {}));
    // Szenenbilder zeigen die gewählte Figur (dialog/bildsprache.ts).
    verbindeHeldwahl(() => neue.liesStand()?.held.figur ?? null);
    // Porträts folgen der Kleidung der Person (regeln/portraetsatz.ts).
    verbindePortraetsaetze(() => neue.liesStand()?.dialogvariablen ?? {});
    verbindeTextformen(() => rivalformen(rivalinJetzt(), spielsprache()));
  },
  Oberwelt,
  partieerweiterung: abenteuerErweiterung,
  kurzstand: () => {
    const stand = dienste?.liesStand();
    if (!stand) return null;
    return {
      clubs: stand.clubs.filter((c) => c.nadel !== null).length,
      nadeln: stand.clubs.filter((c) => c.nadel !== null).length,
    };
  },
};
