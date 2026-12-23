// Gesamtsimulation, Nachholen nach der Uhr: Figuren zu der Zeit ansprechen, zu der sie arbeiten.
//
// Warum: Mit Uhr meldete der Lauf „Hilfskarten ohne Weg: gruebelfalle, klaresFluestern“ (23.12.2026).
// Dash steht nur zu bestimmten Stunden am Food-Truck, Mr. Okoro nur tagsüber in seinem Laden; der
// Spieler kam immer dazwischen vorbei. Ein Mensch kommt wieder, wenn das Schild „geöffnet“ sagt.
// Seit 23.12.2026 gilt dasselbe für nie begonnene Nebenquests: „Dots Partie“ und „Netze flicken“
// blieben in jedem Lauf mit Uhr liegen, weil Dot und Old Pete gerade unterwegs waren.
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

/** Nebenquests in besuchten Orten, die ein Dialog beginnt und die noch nie begonnen haben. */
const unbegonnen = (welt, st) =>
  welt.quests.filter(
    (q) =>
      !q.haupt &&
      q.start?.art === "dialog" &&
      st.besucht.has(q.ort) &&
      !st.staende.some((s) => s.k === q.kennung),
  );

/** Was noch fehlt: je Ziel Name, Dateien der Figuren und die Frage, ob es erreicht ist. */
function ziele(welt, st) {
  const karten = kartenOhneWeg(welt, st).map((karte) => ({
    name: karte,
    dateien: dateienMit(welt, karte),
    fertig: () => !kartenOhneWeg(welt, st).includes(karte),
  }));
  const quests = unbegonnen(welt, st).map((q) => ({
    name: q.kennung,
    dateien: [q.start.knoten.split(".")[0]],
    fertig: () => !unbegonnen(welt, st).includes(q),
  }));
  return [...karten, ...quests];
}

/**
 * Holt fehlende Hilfskarten und nie begonnene Nebenquests nach: je Ziel zu jedem Tagesblock der
 * Figur, die es gibt, und dort bleiben, bis es erreicht ist. `hin` kommt aus
 * gesamtsimulation-rueckkehr.cjs. Die Uhr steht dabei: `bleibe` stellt sie gleich nach dem ersten
 * Besuch auf die nächste Tageszeit, und Dash war beim zweiten Wort schon weg (23.12.2026).
 * Ausgabe: die nachgeholten Ziele. Beispiel (Start 9 Uhr): Dash um 8 Uhr am Food-Truck →
 * „gruebelfalle“; Old Pete um 9 Uhr am Netzgestell → „pelikaninsel.netze“.
 */
function arbeitszeitenNachholen(welt, st, frist, { hin, h }) {
  if (st.stunde === null || st.stunde === undefined || !welt.uhr) return [];
  const geholt = [];
  for (const ziel of ziele(welt, st)) {
    for (const zeit of arbeitszeiten(welt, ziel.dateien)) {
      const ort = welt.karteZuOrt[zeit.karte];
      if (ziel.fertig() || Date.now() > frist) break;
      if (!ort || !st.besucht.has(ort.kennung)) continue;
      if (zeit.stunde < st.stunde) st.tag = (st.tag ?? 1) + 1;
      st.zielOrte = new Set([ort.kennung]);
      for (let n = 0; n < ANLAEUFE && !ziel.fertig(); n++) {
        st.stunde = zeit.stunde;
        st.versuche = {};
        hin(welt, st, zeit.karte);
        h.besucheKarte(welt, st);
      }
    }
    if (ziel.fertig()) geholt.push(ziel.name);
  }
  st.zielOrte = null;
  return geholt;
}

module.exports = { arbeitszeitenNachholen, dateienMit };
