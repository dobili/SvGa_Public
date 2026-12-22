/**
 * Eine Stellung als SVG-Text für Bilder zum Teilen (Tagesaufgabe, 22.12.2026).
 *
 * Rolle im Gesamtbild: Das Bild zum Teilen (teilbild.ts) wird außerhalb der Seite gerastert und
 * darf deshalb nichts nachladen: keine Bildsätze, keine Schrift. Gezeichnet wird immer mit den
 * Figuren des Buches (SkakNew, Pfade liegen in der App), unabhängig vom Figurensatz des Lesers.
 * Rein. Abhängigkeiten: ui/brett (Pfade, Farben, Geometrie).
 */
import { EINHEITEN_JE_FELD, FIGURENPFADE } from "../../brett/figurenpfade.generiert";
import { alleFelder, feldEcke, figurenAusFen } from "../../brett/geometrie";
import { BRETT, FARBEN, FELD } from "../../brett/masse";

const REIHE = 8;

/** Die 64 Felder. */
function felder(gedreht: boolean): string {
  return alleFelder(gedreht)
    .map((feld, i) => {
      const ecke = feldEcke(feld, gedreht);
      const hell = (i + Math.floor(i / REIHE)) % 2 === 0;
      const farbe = hell ? FARBEN.hell : FARBEN.dunkel;
      return ecke
        ? `<rect x="${ecke.x}" y="${ecke.y}" width="${FELD}" height="${FELD}" fill="${farbe}"/>`
        : "";
    })
    .join("");
}

/** Eine Figur an ihrem Feld. */
function figur(feld: string, zeichen: string, gedreht: boolean): string {
  const pfade = FIGURENPFADE[zeichen];
  const ecke = feldEcke(feld, gedreht);
  if (!pfade || !ecke) return "";
  const mass = FELD / EINHEITEN_JE_FELD;
  return (
    `<g transform="translate(${ecke.x} ${ecke.y}) scale(${mass})">` +
    `<path d="${pfade.schattenriss}" fill="${FARBEN.creme}"/>` +
    `<path d="${pfade.figur}" fill="${FARBEN.navy}"/></g>`
  );
}

/**
 * Das Brett aus Sicht der Seite am Zug.
 * Beispiel: Aufgabe mit Schwarz am Zug → Schwarz steht unten, wie im Trainer.
 */
export function brettbildSvg(fen: string, gedreht: boolean): string {
  const figuren = [...figurenAusFen(fen)]
    .map(([feld, zeichen]) => figur(feld, zeichen, gedreht))
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BRETT} ${BRETT}">${felder(gedreht)}${figuren}</svg>`;
}
