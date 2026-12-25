/**
 * Knopf „Freunde herausfordern“ für eine Stellung (Auftrag 25.12.2026).
 *
 * Rolle im Gesamtbild: Steht an der eigenen Stellung auf „Spielen“ (spielstart/Startstellung.tsx)
 * und bei einer beendeten Partie neben „Von hier spielen“ (varianten/PartieGabel.tsx).
 * Abhängigkeiten: Herausforderungsknopf.tsx (Linkknopf), stellungslink.ts, spiel/stellungsbau.ts.
 */
import { t } from "../../../i18n/sprache";
import { spielbar } from "../../../spiel/partie";
import { amZugVon } from "../../../spiel/stellungsbau";
import { Linkknopf } from "./Herausforderungsknopf";
import { stellungslink } from "./stellungslink";

/**
 * Der Knopf. Beispiel: Bauernendspiel mit Weiß am Zug → „Spiel hier mit Weiß weiter. Schaffst du
 * das?“ und der Link.
 * Sonderfall: Aus der Stellung lässt sich keine Partie spielen (Matt, Patt) → kein Knopf.
 */
export function Stellungsknopf({ fen }: { readonly fen: string }) {
  if (!spielbar(fen)) return null;
  const farbe = t(amZugVon(fen) === "white" ? "farbe.w" : "farbe.b");
  return <Linkknopf text={t("teilen.satz.stellung", { farbe })} adresse={stellungslink(fen)} />;
}
