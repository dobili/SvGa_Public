// Spieluhr und Tagesabläufe in der Gesamtsimulation (Auftrag des Hauptchats, 22.11.2026).
//
// Warum: Die App stellt die Figuren beim Betreten einer Karte nach der Uhr auf
// (app/src/abenteuer/regeln/tagesablauf.ts, oberwelt/tagesaufstellung.ts). Die Simulation soll
// dasselbe tun, damit pfeilziel.cjs und der Aufschieber von questverfehlen zeigen, dass jeder
// Questschritt zu jeder Tageszeit erreichbar bleibt. Regel 1 wie in der App: Wer Ziel eines
// laufenden Questschritts ist (Ziel, Umweg, Steller der Runde, Gegner, Figur des Dialogs), in
// einer Variante mit erfüllter Bedingung steht oder dessen `fest_wenn` gilt, bleibt, wo die Szene
// ihn stellt.
//
// Uhr: st.stunde (null: ohne Uhr wie bisher). Die Umgebungsvariable SIM_STUNDE setzt sie zu Beginn
// (Läufe je Phase: 7, 12, 19, 22). Ink stellt sie mit `#uhr:morgen|mittag|abend|nacht|HH`
// (regeln/spieluhr.ts, ZIELE). Kommt die Simulation nicht weiter, wartet sie wie ein Spieler auf
// der Bank bis zur nächsten Phase (warte).
"use strict";
const fs = require("fs");
const path = require("path");

const DATEN = path.join(__dirname, "..", "..", "inhalte", "abenteuer");
const STUNDEN = 24;
/** Ziele der Uhr wie ZIELE in regeln/spieluhr.ts. */
const ZIELE = { morgen: 7, mittag: 12, tag: 12, abend: 19, nacht: 22 };
/** Reihenfolge beim Warten: die nächste dieser Stunden. */
const WARTEZIELE = [7, 12, 19, 22];
/** Ziele der Lücken zwischen den Quests wie LUECKENZIELE in oberwelt/zielsuche.ts. */
const LUECKENZIELE = ["brettSchreibtisch", "juno", "coachDelgado"];
/** Phasen der Tageszeit wie PHASEN in regeln/spieluhr.ts (Beginn der Phase in Stunden). */
const PHASEN = [
  ["morgen", 6],
  ["tag", 9],
  ["abend", 18],
  ["nacht", 21],
];
/** Nacht der Kinder und aller mit `nachts_heim`, wie NACHT in regeln/nachtsheim.ts. */
const NACHT = { von: 21, bis: 7 };
/** Kachelgröße der Karten in Pixeln (Tiled-Koordinaten in Felder), wie KACHEL in tagesablauf.ts. */
const KACHEL = 16;
/** Abstand zum Szenenfeld, der noch „am Platz“ gilt, wie NAH_AM_PLATZ in regeln/ortstreue.ts. */
const NAH_AM_PLATZ = 2;
/** Ablauf einer Figur, die die Szene stellt (ABLAUF_SZENE in regeln/ortstreue.ts). */
const ABLAUF_SZENE = "szene";

/**
 * Ortsvariablen des letzten Ansprechens (angesprochen) und Merker der Reisen: kein Fortschritt.
 * Warum: Mit Uhr wechselten sie bei jeder Figur, der Stand galt nie als ruhig, und der Spieler blieb
 * bis zum Zeitbudget in Maple Falls (Lauf mit SIM_STUNDE=22, 22.12.2026). Reisen zu dritt (Befund
 * 23.12.2026): Der Zug nach Hause setzt mamaHeimgefahren, die nächste Ankunft löscht es wieder; das
 * Hin und Her in Desert Springs galt jedes Mal als Fortschritt, der Lauf endete ohne Abspann.
 */
const KEIN_FORTSCHRITT = new Set([
  "amplatz",
  "ablauf",
  "tageszeit",
  "reisenZuDritt",
  "mamaHeimgefahren",
]);

const lies = (name) =>
  JSON.parse(fs.readFileSync(path.join(DATEN, name), "utf8"));

/** Die Stunde zu Beginn: SIM_STUNDE oder null (ohne Uhr). */
function startstunde() {
  const wert = process.env.SIM_STUNDE;
  return wert === undefined || wert === "" ? null : Number(wert) % STUNDEN;
}

/** Abläufe, Runden und Begegnungen, einmal je Welt. */
function uhrdaten(welt) {
  if (welt.uhr) return welt.uhr;
  const ablaeufe = lies("tagesablaeufe.json").figuren;
  const steller = Object.fromEntries(
    lies("runden.json").runden.map((r) => [r.kennung, r.steller]),
  );
  const gegner = Object.fromEntries(
    lies("begegnungen.json").begegnungen.map((b) => [b.kennung, b.gegner]),
  );
  // Nachschlagetafeln, damit nachUhr bei jedem objekteJetzt billig bleibt (der Lauf um 22 Uhr
  // überschritt sonst das Zeitbudget von 300 Sekunden).
  const dialogfiguren = {};
  for (const o of welt.orte)
    for (const f of o.figuren)
      if (f.dialog)
        (dialogfiguren[f.dialog] ||= []).push(
          f.kennung.slice(f.kennung.indexOf(".") + 1),
        );
  const aufKarte = {};
  for (const [p, a] of Object.entries(ablaeufe))
    for (const b of a.bloecke || [])
      if (b.karte) (aufKarte[b.karte] ||= new Set()).add(p);
  welt.uhr = {
    ablaeufe,
    steller,
    gegner,
    person: personen(welt.orte, ablaeufe),
    quest: Object.fromEntries(welt.quests.map((q) => [q.kennung, q])),
    dialogfiguren,
    aufKarte,
  };
  return welt.uhr;
}

/**
 * Kennung einer Figur („mapleFalls.carlaClub“) → Person mit Ablauf („carla“), je Ort wie in der App
 * (personenDerFiguren bekommt nur die Figuren des Orts). Warum je Ort: Zwei Personen teilen sich ein
 * Bild (botLuis im Park und Kip in der Arena); über alle Orte gezählt galt Luis als Kip und stand in
 * der Simulation nachts noch im Park (Nachtliste, 22.12.2026).
 */
function personen(orte, ablaeufe) {
  const bild = (s) => s.slice(s.lastIndexOf("/") + 1).replace(/\.png$/, "");
  const zuordnung = {};
  for (const o of orte) {
    const nachBild = {};
    for (const f of o.figuren) {
      const name = f.kennung.slice(f.kennung.indexOf(".") + 1);
      if (ablaeufe[name]) nachBild[bild(f.sprite)] = name;
    }
    for (const f of o.figuren) {
      const p = nachBild[bild(f.sprite)];
      if (p) zuordnung[f.kennung] = p;
    }
  }
  return zuordnung;
}

/** Liegt `stunde` im Block (über Mitternacht, 0 bis 0 ganzer Tag)? */
function imBlock(b, stunde) {
  const laenge = (b.bis - b.von + STUNDEN) % STUNDEN || STUNDEN;
  return (stunde - b.von + STUNDEN) % STUNDEN < laenge;
}

/** Objektnamen, die laufende Questschritte brauchen (Regel 1), wie zielangaben in der App. */
function zielobjekte(welt, st, gilt) {
  const u = uhrdaten(welt);
  const name = (kennung) =>
    kennung ? kennung.slice(kennung.indexOf(".") + 1) : null;
  const ziele = new Set();
  const laufend = st.staende.filter((s) => !s.fertig);
  // Laufende und nächste Schritte (laufende Hauptquests) und der erste Schritt jeder noch nicht
  // begonnenen Hauptquest (wie die App, oberwelt/tagesaufstellung.ts).
  const kommende = welt.quests
    .filter((q) => q.haupt && !st.staende.some((s) => s.k === q.kennung))
    .map((q) => ({ k: q.kennung, i: 0 }));
  const naechste = laufend
    .filter((s) => welt.quests.some((q) => q.haupt && q.kennung === s.k))
    .map((s) => ({ k: s.k, i: s.i + 1 }));
  for (const s of [...laufend, ...naechste, ...kommende]) {
    const schritt = u.quest[s.k]?.schritte[s.i];
    if (!schritt) continue;
    for (const umweg of schritt.umwege || [])
      if (gilt(st, umweg.wenn) && umweg.ziel.objekt)
        ziele.add(umweg.ziel.objekt);
    if (schritt.ziel?.objekt) ziele.add(schritt.ziel.objekt);
    const e = schritt.ereignis;
    if (e.ausloeser) ziele.add(e.ausloeser);
    if (e.art === "aufgaben") ziele.add(name(u.steller[e.runde]));
    if (e.art === "partie") ziele.add(name(u.gegner[e.begegnung]));
    for (const n of u.dialogfiguren[e.knoten] || []) ziele.add(n);
  }
  // Wie oberwelt/wasjetzt.ts nur bis zum Beitritt zum Schachteam; danach stünde Juno in jeder Lücke
  // zwischen zwei Quests vor der Schule und im Club zugleich fest.
  if (laufend.length === 0 && !st.vars.clubBeigetreten)
    for (const z of LUECKENZIELE) ziele.add(z);
  return ziele;
}

/**
 * Nachts nach Hause wie nachtsheim in regeln/nachtsheim.ts (Befund N6, 22.12.2026): Personen, die
 * das `wenn` der Szene von 21 bis 7 Uhr nicht hält (frei), und Objekte, die dann fehlen (fehlt).
 */
function nachtsHeim(u, st, ort, ziele, gilt) {
  const frei = new Set();
  const fehlt = new Set();
  if (!imBlock(NACHT, st.stunde)) return { frei, fehlt };
  const person = (name) => u.person[`${ort.kennung}.${name}`];
  const gebraucht = new Set([...ziele].map((z) => person(z) || z));
  for (const f of ort.figuren) {
    const regel = f.nachts_heim;
    if (!regel || (f.wenn && !gilt(st, f.wenn))) continue;
    if (regel !== true && !gilt(st, regel)) continue;
    const name = f.kennung.slice(f.kennung.indexOf(".") + 1);
    const p = person(name);
    if (gebraucht.has(p || name)) continue;
    const ablauf = p && u.ablaeufe[p];
    if (ablauf?.ort === ort.kennung && ablauf.bloecke) frei.add(p);
    else fehlt.add(name);
  }
  return { frei, fehlt };
}

/**
 * Die Objekte der Karte nach der Uhr: Figuren mit Ablauf (nicht festgehalten) gehen dorthin, wo
 * ihr Block sie hinstellt; ohne Uhr bleibt alles, wie es ist.
 */
function nachUhr(welt, st, karte, objekte, gilt) {
  if (st.stunde === null || st.stunde === undefined) return objekte;
  const u = uhrdaten(welt);
  const ort = welt.karteZuOrt[karte];
  if (!ort) return objekte;
  const heimisch = (o) =>
    o.typ === "figur" &&
    u.ablaeufe[u.person[`${ort.kennung}.${o.name}`]]?.ort === ort.kennung;
  // Niemand mit Ablauf kann hier stehen oder hinkommen: nichts zu tun (spart die Zielsuche).
  const nachtig = ort.figuren.some((f) => f.nachts_heim);
  if (!u.aufKarte[karte] && !nachtig && !objekte.some(heimisch)) return objekte;
  const ziele = zielobjekte(welt, st, gilt);
  const fest = new Set();
  // Von der Geschichte fortgeschickt: alle Figuren der Person hier mit `wenn`, keines gilt
  // (Big Joe nach Akt 3; wie fortgeschickte in regeln/tagesablauf.ts).
  const sichtbar = new Map();
  for (const f of ort.figuren) {
    const p = u.person[f.kennung];
    const name = f.kennung.slice(f.kennung.indexOf(".") + 1);
    // uhr (13.12.2026): `wenn` blendet nur aus, die Uhr stellt die Person (Sol nach dem Fest).
    if (p && (ziele.has(name) || (f.wenn && !f.uhr && gilt(st, f.wenn))))
      fest.add(p);
    // fest_wenn (28.11.2026): Ein Ankunfts- oder Szenendialog beschreibt die Person an ihrem Platz.
    const festWenn = p && u.ablaeufe[p]?.fest_wenn;
    if (festWenn && gilt(st, festWenn)) fest.add(p);
    if (p) sichtbar.set(p, sichtbar.get(p) || !f.wenn || gilt(st, f.wenn));
  }
  const heim = nachtsHeim(u, st, ort, ziele, gilt);
  for (const p of heim.frei) fest.delete(p);
  const fort = new Set([...sichtbar].filter(([, da]) => !da).map(([p]) => p));
  // fest_auf (12.12.2026, wie festAuf in regeln/tagesablauf.ts): hier fest, anderswo nicht da.
  const anderswo = new Set();
  for (const [p, a] of Object.entries(u.ablaeufe)) {
    const glied = (a.fest_auf || []).find((g) => gilt(st, g.wenn));
    if (glied && glied.karte === karte) fest.add(p);
    else if (glied) {
      anderswo.add(p);
      fest.delete(p);
    }
  }
  const woanders = (o) =>
    o.typ === "figur" &&
    (heim.fehlt.has(o.name) ||
      anderswo.has(u.person[`${ort.kennung}.${o.name}`]));
  const beweglich = (o) => {
    const p = o.typ === "figur" && u.person[`${ort.kennung}.${o.name}`];
    // Nur im Heimatort zählt die Uhr; anderswo stellt die Geschichte (Mama in Ironwood).
    return (
      p &&
      !fest.has(p) &&
      u.ablaeufe[p]?.bloecke &&
      u.ablaeufe[p].ort === ort.kennung
    );
  };
  const innen = ort.karten.find((k) => k.kennung === karte)?.innen === true;
  const neu = [];
  for (const p of u.aufKarte[karte] || []) {
    if (fest.has(p) || fort.has(p) || anderswo.has(p)) continue;
    const block = u.ablaeufe[p].bloecke.find(
      (b) => imBlock(b, st.stunde) && (!b.wenn || gilt(st, b.wenn)),
    );
    if (block?.karte !== karte) continue;
    // Ortstreue (regeln/tagesablauf.ts, nachTagesablauf): Steht der Block am Platz der Szene?
    const eigene = objekte.filter(
      (o) => o.typ === "figur" && u.person[`${ort.kennung}.${o.name}`] === p,
    );
    const felder = eigene.map((o) => [
      (o.x ?? 0) / KACHEL,
      (o.y ?? 0) / KACHEL,
    ]);
    const amplatz = amPlatz(block.feld || [], felder, innen);
    // Eigener Dialog am Platz (Block `figur`, 13.12.2026): Sol am Drachentisch → solFest.
    neu.push({
      name: block.figur || p,
      typ: "figur",
      ablauf: block.art,
      amplatz,
    });
  }
  return [...objekte.filter((o) => !beweglich(o) && !woanders(o)), ...neu];
}

/**
 * Steht ein Block am Platz des Dialogs? Wie amPlatz in regeln/ortstreue.ts: drinnen irgendwo im
 * Raum einer Szenenfigur der Person, draußen höchstens NAH_AM_PLATZ Felder vom Szenenfeld.
 * Beispiel: Lou abends auf der Bank an den Gleisen (Port Delacroix außen), ihre Szene steht in der
 * Turnhalle → false.
 */
function amPlatz(feld, szenenfelder, innen) {
  if (innen && szenenfelder.length > 0) return true;
  const [x = 0, y = 0] = feld;
  return szenenfelder.some(
    ([sx, sy]) => Math.max(Math.abs(sx - x), Math.abs(sy - y)) <= NAH_AM_PLATZ,
  );
}

/** Phase der Stunde wie phase in regeln/spieluhr.ts. Beispiel: 19 → „abend“, 3 → „nacht“. */
function phase(stunde) {
  const s = ((stunde % STUNDEN) + STUNDEN) % STUNDEN;
  let gefunden = "nacht";
  for (const [name, von] of PHASEN) if (s >= von) gefunden = name;
  return gefunden;
}

/**
 * Ansprechen wie die App (oberwelt/useAusloeser.ts, setzeVariablen; regeln/ortstreue.ts): setzt
 * `amplatz`, `ablauf`, `tageszeit` in den Stand, aus dem Objekt, das nachUhr gestellt hat; ohne
 * Objekt (Auslöser) oder von der Szene gestellt: am Platz, „szene“. Gibt den Stand zurück, damit
 * der Aufruf in dialog(welt, angesprochen(st, o), knoten) passt.
 * Warum: Ohne sie erzählte Lou abends auf der Bank draußen den Vorwurf der Turnhalle, bevor die
 * Quest dort begann (pfeilziel.cjs mit SIM_STUNDE, 30.11.2026).
 * Ohne Uhr bleibt alles: Dann stellt die Szene alle, und Ink gibt die Werte vor.
 */
function angesprochen(st, objekt) {
  if (st.stunde === null || st.stunde === undefined) return st;
  st.vars.amplatz =
    typeof objekt?.amplatz === "boolean" ? objekt.amplatz : true;
  st.vars.ablauf =
    typeof objekt?.ablauf === "string" ? objekt.ablauf : ABLAUF_SZENE;
  st.vars.tageszeit = phase(st.stunde);
  return st;
}

/** Nachlauf nach dem Ziel einer Phase wie NACHLAUF_STUNDEN in regeln/spieluhr.ts. */
const NACHLAUF_STUNDEN = 3;
/** Abend und Nacht reichen bis vor diese Stunde (DUNKEL_BIS in regeln/spieluhr.ts). */
const DUNKEL_BIS = 5;

/**
 * `#uhr:…` aus Ink: die Uhr auf diese Stunde (nur mit Uhr), wie uhrNachAngabe in regeln/spieluhr.ts:
 * Ein Name lässt die Uhr in derselben Phase und kurz nach seinem Ziel stehen (Spieltest Akt 1,
 * 7.12.2026: `#uhr:abend` um 22 Uhr ist noch derselbe Abend). Beispiel: 22, „abend“ → bleibt 22;
 * 22, „morgen+1“ → 7.
 */
function stelleUhr(st, tags) {
  if (st.stunde === null || st.stunde === undefined) return;
  for (const tag of tags || []) {
    // `#uhr:tag+9`: neun Tage später um 12 Uhr (Spieltest Akt 2, 8.12.2026); st.tag zählt die Tage.
    const m = /^uhr:(\w+)(\+\d{1,2})?$/.exec(tag.trim());
    if (!m) continue;
    const name = ZIELE[m[1]];
    const ziel = name ?? Number(m[1]);
    if (!Number.isInteger(ziel)) continue;
    const danach = (st.stunde - ziel + STUNDEN) % STUNDEN;
    // Abend und Nacht bis vor DUNKEL_BIS wie in regeln/spieluhr.ts (Spieltest 8.12.2026 abends).
    const dunkel =
      ziel >= ZIELE.abend && (st.stunde >= ziel || st.stunde < DUNKEL_BIS);
    const gleich =
      phase(st.stunde) === phase(ziel) || danach <= NACHLAUF_STUNDEN || dunkel;
    const bleibt = m[2] === undefined && name !== undefined && gleich;
    if (bleibt) continue;
    // Spieltag wie die App (Wechsel um Mitternacht): `+N` N Tage weiter, sonst über Mitternacht.
    const plus = m[2] ? Number(m[2].slice(1)) : 0;
    st.tag = (st.tag ?? 1) + (plus || (ziel % STUNDEN < st.stunde ? 1 : 0));
    st.stunde = ziel % STUNDEN;
  }
}

/**
 * Uhr wie variablenAusBesitz in der App (Spieleabend bei Greta, S2 14.12.2026): `stunde` und
 * `spieleabendTag` (gerader Spieltag); ohne Uhr keine. Beispiel: Tag 2, 19 Uhr → {19, true}.
 */
function uhrvariablen(st) {
  if (st.stunde === null || st.stunde === undefined) return {};
  return { stunde: st.stunde, spieleabendTag: (st.tag ?? 1) % 2 === 0 };
}

/** Warten wie ein Spieler auf der Bank: zur nächsten Phase (7, 12, 19, 22). */
function warte(st) {
  if (st.stunde === null || st.stunde === undefined) return;
  const naechste = WARTEZIELE.find((h) => h > st.stunde);
  if (naechste === undefined) st.tag = (st.tag ?? 1) + 1; // über Mitternacht
  st.stunde = naechste ?? WARTEZIELE[0];
}

/**
 * Ein Bot der App („botTom“, docs/spiel/33_Botbegegnungen.md), den der Spieler schon getroffen hat
 * (`getroffenBotTom`)? Herausforderer sind freiwillig: Der gründliche Spieler spricht jeden einmal
 * an; sonst spielte er nach jeder Partie mit geändertem Stand endlos Revanchen.
 */
function schonHerausgefordert(st, name, welt) {
  if (!/^bot[A-Z]/.test(name) || st.vars["getroffenB" + name.slice(1)] !== true)
    return false;
  // Ausnahme (Nach dem Abspann, 5.12.2026): Ist der Bot Ziel des laufenden Schritts einer Quest
  // (Nora und das Gästebuch, ghostTown.steinName) oder eines seiner Umwege (Die übrigen Säcke:
  // Brief an Opa Heinz), spricht ihn der Spieler wieder an.
  return !(st.staende || []).some((s) => {
    const q = !s.fertig && welt?.quests.find((x) => x.kennung === s.k);
    const sch = q && q.schritte[s.i];
    return (
      sch &&
      [sch.ziel, ...(sch.umwege || []).map((u) => u.ziel)].some(
        (z) => z?.objekt === name,
      )
    );
  });
}

module.exports = {
  KEIN_FORTSCHRITT,
  schonHerausgefordert,
  uhrvariablen,
  nachUhr,
  startstunde,
  stelleUhr,
  warte,
  imBlock,
  angesprochen,
};
