// Gesamtsimulation, die Nacht: wer wann nach Hause geht, wie regeln/nachtsheim.ts in der App
// (aus gesamtsimulation-uhr.cjs ausgelagert, Größengrenze 400 Zeilen).
"use strict";
const fs = require("fs");

/** Stunden eines Tages. */
const STUNDEN = 24;
/** Nacht der Kinder und aller mit `nachts_heim`, wie NACHT in regeln/nachtsheim.ts. */
const NACHT = { von: 21, bis: 7 };
/** Ruhe der Geschichte für Erwachsene an Orten mit `nachtszenen`, wie RUHE in regeln/nachtsheim.ts. */
const RUHE = { von: 23, bis: 7 };

/** Liegt `stunde` im Block (über Mitternacht, 0 bis 0 ganzer Tag)? */
function imBlock(b, stunde) {
  const laenge = (b.bis - b.von + STUNDEN) % STUNDEN || STUNDEN;
  return (stunde - b.von + STUNDEN) % STUNDEN < laenge;
}

/** Ruht die Geschichte an diesem Ort? Wie geschichteRuht in regeln/nachtsheim.ts. */
function geschichteRuht(ort, st, gilt, kind) {
  const szene = ort.nachtszenen;
  if (szene === undefined || szene === true) return false;
  return imBlock(kind ? NACHT : RUHE, st.stunde) && (szene === false || !gilt(st, szene));
}

/**
 * Nachts nach Hause wie nachtsheim in regeln/nachtsheim.ts (Befund N6, 22.12.2026): Personen, die
 * das `wenn` der Szene von 21 bis 7 Uhr nicht hält (frei), und Objekte, die dann fehlen (fehlt).
 */
function nachtsHeim(u, st, ort, ziele, gilt) {
  const frei = new Set();
  const fehlt = new Set();
  const ruht = geschichteRuht(ort, st, gilt, true);
  if (!imBlock(NACHT, st.stunde)) return { frei, fehlt, ruht };
  const person = (name) => u.person[`${ort.kennung}.${name}`];
  const gebraucht = new Set([...ziele].map((z) => person(z) || z));
  const da = ort.figuren.filter((f) => !f.wenn || gilt(st, f.wenn));
  const nameVon = (f) => f.kennung.slice(f.kennung.indexOf(".") + 1);
  const szene = (f) => f.nachtszene === true || (f.nachtszene && gilt(st, f.nachtszene));
  // Wer noch unsichtbar auf den Auftritt wartet (novaServer), hält nur sich selbst, nicht die Person.
  const wartet = (f) => Boolean(f.auftritt?.wartet) && gilt(st, f.auftritt.wartet);
  const wach = new Set(da.filter((f) => szene(f) && !wartet(f)).map((f) => person(nameVon(f)) || nameVon(f)));
  for (const f of da) {
    const name = nameVon(f);
    const p = person(name);
    if (wach.has(p || name) || szene(f)) continue;
    const ablauf = p && u.ablaeufe[p];
    if (name === "ambrose" || !geschichteRuht(ort, st, gilt, ablauf?.kind === true)) {
      const regel = f.nachts_heim;
      if (!regel || (regel !== true && !gilt(st, regel))) continue;
      if (gebraucht.has(p || name)) continue;
    }
    if (ablauf?.ort === ort.kennung && ablauf.bloecke) frei.add(p);
    else fehlt.add(name);
  }
  return { frei, fehlt, ruht };
}

/**
 * SIM_ANKUNFT=3: Jede Karte betritt die Simulation beim ersten Mal um diese Stunde. Warum (S2,
 * 23.12.2026): Die Uhr der Simulation läuft nicht von selbst, `#uhr` stellt sie schon am ersten Abend.
 * Läufe mit SIM_STUNDE=3 und 23 waren danach gleich und prüften die Nacht in den späteren Orten nicht.
 */
function ankunftszeit(st) {
  const wert = process.env.SIM_ANKUNFT;
  if (!wert || st.stunde === null || st.stunde === undefined) return;
  if (Number(wert) < st.stunde) st.tag = (st.tag ?? 1) + 1;
  st.stunde = Number(wert) % STUNDEN;
}

/** Stunden der Statisten wie STUNDEN in oberwelt/belebung.ts. */
const STATISTENZEIT = { morgen: [5, 12], tag: [6, 22], kinder: [8, 21], arbeit: [6, 18], abend: [16, 0], nacht: [20, 6] };

/** Name → Tageszeit der Statisten einer Karte wie oberwelt/statistenzeiten.ts. */
function statistenzeiten(datei) {
  const objekte = JSON.parse(fs.readFileSync(datei, "utf8")).layers.flatMap((l) => l.objects || []);
  const wann = (o) => (o.properties || []).find((p) => p.name === "wann")?.value;
  return Object.fromEntries(objekte.filter((o) => o.type === "statist").map((o) => [o.name, wann(o) || "immer"]));
}

/** Steht ein Statist mit dieser Tageszeit gerade da? Beispiel: „tag“ (6 bis 22 Uhr), 3 Uhr → false. */
function statistDa(wann, stunde) {
  const zeit = STATISTENZEIT[wann];
  return Boolean(wann) && (stunde == null || !zeit || imBlock({ von: zeit[0], bis: zeit[1] }, stunde));
}

/** Dinge, die eine Person brauchen, wie mitBraucht in regeln/brauchtfigur.ts: ohne sie „niemand_da“. */
function mitBraucht(welt, st, a, objekte, gilt) {
  // Der Auslöser kann heißen wie die Person (Henrik im Gasthaus): Er zählt nicht als sie.
  if (!a?.braucht || objekte.some((o) => o.name === a.braucht && o.typ !== "ausloeser")) return a;
  if (statistDa(welt.statisten[st.karte]?.[a.braucht], st.stunde)) return a;
  if (a.braucht_wenn && !gilt(st, a.braucht_wenn)) return a;
  return { ...a, dialog: "ansehen-dinge.niemand_da" };
}

module.exports = { statistenzeiten, statistDa, mitBraucht, imBlock, geschichteRuht, nachtsHeim, ankunftszeit };
