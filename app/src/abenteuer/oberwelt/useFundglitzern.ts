/**
 * Hält das Glitzern der Fundstellen aktuell (fundglitzern.ts): neu gerechnet bei neuer Karte und
 * bei jedem Fund.
 *
 * Rolle im Gesamtbild: Bindeglied zwischen Spielstand und Szene, gerufen von useZielhinweis.ts.
 * Fährt die Szene noch hoch, versucht es der Hook kurz später noch einmal.
 * Abhängigkeiten: kern.ts, ausloeserebene.ts, fundglitzern.ts, weltmassstab.ts.
 */
import { useEffect } from "react";
import { liesAusloeser } from "./ausloeserebene";
import type { Tiledkarte } from "./begehbar";
import { glitzerfelder, glitzertiefe, zeigeGlitzern } from "./fundglitzern";
import { szeneAus, type Oberweltkern } from "./kern";

const KACHEL = 16;
const WARTEN_MS = 200;
const VERSUCHE = 25;

/** Lässt die offenen Fundstellen der Karte glitzern. */
export function useFundglitzern(k: Oberweltkern): void {
  const { welt, stand } = k;
  const funde = (stand?.funde ?? []).map((f) => f.kennung).join(",");
  useEffect(() => {
    if (!welt) return;
    const objekte = (welt.karte as Tiledkarte).layers.flatMap((e) => e.objects ?? []);
    const felder = glitzerfelder(
      welt.kennung,
      welt.ort.ausloeser ?? [],
      liesAusloeser(objekte, KACHEL),
      new Set(funde.split(",")),
    ).map((f) => ({ ...f, tiefe: glitzertiefe(f, welt.moebel, KACHEL) }));
    let uhr: ReturnType<typeof setTimeout> | undefined;
    const gib = (versuch: number) => {
      const szene = szeneAus(k.spiel);
      if (szene) zeigeGlitzern(szene, felder, KACHEL);
      else if (versuch < VERSUCHE) uhr = setTimeout(() => gib(versuch + 1), WARTEN_MS);
    };
    gib(0);
    return () => clearTimeout(uhr);
  }, [welt, funde, k.spiel]);
}
