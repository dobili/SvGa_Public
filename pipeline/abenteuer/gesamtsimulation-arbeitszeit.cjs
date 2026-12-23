// Gesamtsimulation, Nachholen nach der Uhr: Figuren zu der Zeit ansprechen, zu der sie arbeiten.
//
// Warum: Mit Uhr meldete der Lauf „Hilfskarten ohne Weg: gruebelfalle, klaresFluestern“ (23.12.2026).
// Dash steht nur zu bestimmten Stunden am Food-Truck, Mr. Okoro nur tagsüber in seinem Laden; der
// Spieler kam immer dazwischen vorbei. Ein Mensch kommt wieder, wenn das Schild „geöffnet“ sagt.
// Ohne Uhr (SIM_STUNDE leer) steht jeder an seinem Platz, und hier geschieht nichts.
"use strict";
const { readFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");
const { kartenOhneWeg } = require("./gesamtsimulation-bericht.cjs");

const DIALOGE = join(__dirname, "../../inhalte/abenteuer/dialoge/de");
/** Anläufe je Arbeitszeit: genug für Gespräch, Partie in allen Ausgängen und Dank. */
const ANLAEUFE = 40;

/** Läden, die eine Hilfskarte verkaufen. Beispiel: „klaresFluestern“ → [desertSprings.antiquariat]. */
const verkaeufer = (welt, karte) =>
  welt.laeden.filter((l) => l.angebot.some((w) => w.kennung === karte)).map((l) => l.kennung);

/** Ink-Dateien (ohne Endung), die eine Hilfskarte schenken oder ihren Laden öffnen. */
function dateienMit(welt, karte) {
  const rufe = [
    `gibKarte("${karte}")`,
    ...verkaeufer(welt, karte).map((l) => `oeffneLaden("${l}")`),
  ];
  return readdirSync(DIALOGE)
    .filter((d) => d.endsWith(".ink"))
    .filter((d) => {
      const text = readFileSync(join(DIALOGE, d), "utf8");
      return rufe.some((r) => text.includes(r));
    })
    .map((d) => d.slice(0, -".ink".length));
}

/** Tagesblöcke {karte, stunde} der Figuren, deren Dialog in einer der Dateien steht. */
function arbeitszeiten(welt, dateien) {
  const { ablaeufe, person } = welt.uhr;
  const wer = new Set(
    welt.orte
      .flatMap((o) => o.figuren)
      .filter((f) => f.dialog && dateien.includes(f.dialog.split(".")[0]))
      .map((f) => person[f.kennung]),
  );
  return [...wer]
    .flatMap((p) => ablaeufe[p]?.bloecke || [])
    .filter((b) => b.karte)
    .map((b) => ({ karte: b.karte, stunde: b.von }));
}

/**
 * Holt fehlende Hilfskarten nach: je Karte zu jedem Tagesblock der Figur, die sie gibt oder
 * verkauft, und dort bleiben, bis die Karte einen Weg hat. `hin` kommt aus
 * gesamtsimulation-rueckkehr.cjs. Die Uhr steht dabei: `bleibe` stellt sie gleich nach dem ersten
 * Besuch auf die nächste Tageszeit, und Dash war beim zweiten Wort schon weg (23.12.2026). Ausgabe: die nachgeholten Karten.
 * Beispiel (Start 9 Uhr): Dash um 8 Uhr am Food-Truck → „gruebelfalle“.
 */
function arbeitszeitenNachholen(welt, st, frist, { hin, h }) {
  if (st.stunde === null || st.stunde === undefined || !welt.uhr) return [];
  const geholt = [];
  for (const karte of kartenOhneWeg(welt, st)) {
    const fertig = () => !kartenOhneWeg(welt, st).includes(karte);
    for (const zeit of arbeitszeiten(welt, dateienMit(welt, karte))) {
      const ort = welt.karteZuOrt[zeit.karte];
      if (fertig() || Date.now() > frist) break;
      if (!ort || !st.besucht.has(ort.kennung)) continue;
      if (zeit.stunde < st.stunde) st.tag = (st.tag ?? 1) + 1;
      st.zielOrte = new Set([ort.kennung]);
      for (let n = 0; n < ANLAEUFE && !fertig(); n++) {
        st.stunde = zeit.stunde;
        st.versuche = {};
        hin(welt, st, zeit.karte);
        h.besucheKarte(welt, st);
      }
    }
    if (fertig()) geholt.push(karte);
  }
  st.zielOrte = null;
  return geholt;
}

module.exports = { arbeitszeitenNachholen, dateienMit };
