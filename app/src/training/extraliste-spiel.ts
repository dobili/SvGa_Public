/**
 * Die Extras aus dem Schach-Abenteuer (docs/spiel/08, E3; erweitert am 4.12.2026 nach der Liste
 * des Spiel-Chats): Rahmen, Hintergründe, Titel, Porträts und das Brett „Riverton-Pavillon“.
 *
 * Rolle im Gesamtbild: Ohne Spielstand bleiben alle unsichtbar (sichtbareExtras in extras.ts,
 * Wunsch des Autors, 8.11.2026). Freigeschaltet werden sie durch Funde (funde.json), den Akt und
 * die Liga der Handlung, Dialogvariablen und Clubnadeln; abenteuer/anbindung/extramerkmale.ts
 * liest sie aus dem Spielstand. Rahmen- und Hintergrundbilder sind eigene SVG unter
 * public/extras/; die Porträts liegen nur im privaten Abenteuer-Paket (`bild` ist dort der Pfad),
 * gespeichert wird nur die Kennung. Ortsnamen englisch (Regel RO53.6).
 * Abhängigkeiten: training/extratypen.ts (Typ).
 */
import type { Extra } from "./extratypen";

/** Rahmen mit Schmuck aus Funden und Clubnadeln. */
const SPIELRAHMEN = [
  {
    kennung: "rahmen-holzfiguren",
    art: "rahmen",
    wert: "holzfiguren",
    bedingung: {
      art: "abenteuer",
      funde: ["holzspringer", "holzlaeufer", "holzturm", "pavillonspringer"],
    },
    bild: "extras/rahmen-holzfiguren.svg",
    farbe: "#8a5a2b",
    schmuck: true,
  },
  {
    kennung: "rahmen-drache",
    art: "rahmen",
    wert: "drache",
    bedingung: { art: "abenteuer", funde: ["drachenschuppe"] },
    bild: "extras/rahmen-drache.svg",
    farbe: "#2e7d5b",
    schmuck: true,
  },
  {
    kennung: "rahmen-bison",
    art: "rahmen",
    wert: "bison",
    bedingung: { art: "abenteuer", funde: ["bisonhaar"] },
    bild: "extras/rahmen-bison.svg",
    farbe: "#7a5230",
    schmuck: true,
  },
  {
    kennung: "rahmen-falke",
    art: "rahmen",
    wert: "falke",
    bedingung: { art: "abenteuer", funde: ["falkeAusHolz"] },
    bild: "extras/rahmen-falke.svg",
    farbe: "#9c6b3c",
    schmuck: true,
  },
  {
    kennung: "rahmen-neon-k",
    art: "rahmen",
    wert: "neon-k",
    bedingung: { art: "abenteuer", funde: ["neonK"] },
    bild: "extras/rahmen-neon-k.svg",
    farbe: "#ff3fa4",
    schmuck: true,
  },
  {
    kennung: "rahmen-clubnadeln",
    art: "rahmen",
    wert: "clubnadeln",
    bedingung: { art: "nadeln", anzahl: 4 },
    bild: "extras/rahmen-clubnadeln.svg",
    farbe: "#4a6fa5",
    schmuck: true,
  },
  {
    kennung: "rahmen-alle-nadeln",
    art: "rahmen",
    wert: "alle-nadeln",
    bedingung: { art: "nadeln", anzahl: 8 },
    bild: "extras/rahmen-alle-nadeln.svg",
    farbe: "#d9a514",
    schmuck: true,
  },
] as const satisfies readonly Extra[];

/** Hintergründe: je Akt ein Stadtmotiv, dazu Leuchtturm und Arena aus Funden. */
const SPIELHINTERGRUENDE = [
  {
    kennung: "hintergrund-maple-falls",
    art: "hintergrund",
    wert: "maple-falls",
    bedingung: { art: "akt", ab: 1 },
    bild: "extras/hintergrund-maple-falls.svg",
  },
  {
    kennung: "hintergrund-port-delacroix",
    art: "hintergrund",
    wert: "port-delacroix",
    bedingung: { art: "akt", ab: 2 },
    bild: "extras/hintergrund-port-delacroix.svg",
  },
  {
    kennung: "hintergrund-summit-city",
    art: "hintergrund",
    wert: "summit-city",
    bedingung: { art: "akt", ab: 3 },
    bild: "extras/hintergrund-summit-city.svg",
  },
  {
    kennung: "hintergrund-capital",
    art: "hintergrund",
    wert: "capital",
    bedingung: { art: "akt", ab: 4 },
    bild: "extras/hintergrund-capital.svg",
  },
  {
    kennung: "hintergrund-leuchtturm",
    art: "hintergrund",
    wert: "leuchtturm",
    bedingung: { art: "abenteuer", funde: ["leuchtturmlinse"] },
    bild: "extras/hintergrund-leuchtturm.svg",
    bewegt: true,
  },
  {
    kennung: "hintergrund-arena",
    art: "hintergrund",
    wert: "arena",
    bedingung: { art: "abenteuer", funde: ["teilnehmerausweis"] },
    bild: "extras/hintergrund-arena.svg",
  },
] as const satisfies readonly Extra[];

/** Titel aus Funden, Liga und Dialogvariablen; Ligatitel in der Farbe ihrer Liga. */
const SPIELTITEL = [
  {
    kennung: "titel-postreiter",
    art: "titel",
    wert: "postreiter",
    bedingung: { art: "abenteuer", funde: ["postreiterabzeichen"] },
    bild: "extras/titel-allgemein.svg",
  },
  {
    kennung: "titel-spieler960",
    art: "titel",
    wert: "spieler960",
    bedingung: { art: "abenteuer", funde: ["setliste960"] },
    bild: "extras/titel-allgemein.svg",
  },
  {
    kennung: "titel-problemloeser",
    art: "titel",
    wert: "problemloeser",
    bedingung: { art: "abenteuer", funde: ["problemheft"] },
    bild: "extras/titel-allgemein.svg",
  },
  {
    kennung: "titel-liga-bronze",
    art: "titel",
    wert: "liga-bronze",
    bedingung: { art: "liga", stufe: "bronze" },
    bild: "extras/titel-allgemein.svg",
    ton: "bronze",
  },
  {
    kennung: "titel-liga-silber",
    art: "titel",
    wert: "liga-silber",
    bedingung: { art: "liga", stufe: "silber" },
    bild: "extras/titel-allgemein.svg",
    ton: "silber",
  },
  {
    kennung: "titel-liga-gold",
    art: "titel",
    wert: "liga-gold",
    bedingung: { art: "liga", stufe: "gold" },
    bild: "extras/titel-allgemein.svg",
    ton: "gold",
  },
  {
    kennung: "titel-rivale",
    art: "titel",
    wert: "rivale",
    bedingung: { art: "dialog", variable: "victorGesehen" },
    bild: "extras/titel-allgemein.svg",
  },
  {
    kennung: "titel-ambrose",
    art: "titel",
    wert: "ambrose",
    bedingung: { art: "dialog", variable: "abschiedGesehen" },
    bild: "extras/titel-allgemein.svg",
  },
  {
    kennung: "titel-champion",
    art: "titel",
    wert: "champion",
    bedingung: { art: "dialog", variable: "finaleBesprochen" },
    bild: "extras/titel-allgemein.svg",
  },
] as const satisfies readonly Extra[];

/**
 * Porträts der Hauptfiguren (Porträtblätter im Paket, portraets/blatt/, das neutrale Feld schneidet
 * abenteuer/anbindung/profilportraet.ts aus), frei, sobald der Held die Figur getroffen hat
 * (Dialogvariable aus den Ink-Dialogen); Held und Heldin ab Akt 1, der Rivale als Victor oder
 * Victoria nach dem Spielstand.
 */
const PORTRAETS = [
  ["held-0", { art: "akt", ab: 1 }],
  ["heldin-0", { art: "akt", ab: 1 }],
  // Sicheres, festes Ereignis (Spiel-Chat, 4.12.2026): Ende von Akt 1.
  ["ambrose", { art: "dialog", variable: "endeAkt1Gesehen" }],
  ["mira", { art: "dialog", variable: "miraCrossroadsGetroffen" }],
  ["victor", { art: "dialog", variable: "victorGesehen" }],
  ["juno", { art: "dialog", variable: "junoGetroffen" }],
  ["kira", { art: "dialog", variable: "kiraGetroffen" }],
  ["nova", { art: "dialog", variable: "novaGetroffen" }],
  ["okafor", { art: "dialog", variable: "okaforGetroffen" }],
  ["coach-delgado", { art: "dialog", variable: "coachCrossroadsGetroffen" }],
] as const;

/** Die Porträts als Extras; `bild` ist der Pfad im Paket. */
const SPIELPORTRAETS = PORTRAETS.map(([figur, bedingung]) => ({
  kennung: `portraet-${figur}`,
  art: "portraet" as const,
  wert: figur,
  bedingung,
  bild: `portraets/blatt/${figur === "victor" ? "{rivale}" : figur}.png`,
})) satisfies readonly Extra[];

/** Alle Extras aus dem Schach-Abenteuer. */
export const SPIEL_EXTRAS = [
  ...SPIELRAHMEN,
  ...SPIELHINTERGRUENDE,
  ...SPIELTITEL,
  ...SPIELPORTRAETS,
  // Bretthintergrund für den Springer aus dem Pavillon (seit 8.11.2026).
  {
    kennung: "brett-pavillon",
    art: "brett",
    wert: "pavillon",
    bedingung: { art: "abenteuer", funde: ["pavillonspringer"] },
    bild: "extras/brett-pavillon.svg",
  },
] as const;
