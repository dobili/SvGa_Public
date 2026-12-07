// Prüfung G7 im Spielverlauf: Gegenstände, die ein Dialog dem Helden zuschreibt, ohne dass er sie hat,
// und Gegenstände, die zweimal gegeben werden.
// Regel: MENSCHLICHES_AUGE G7 (Gegenstand fehlt oder doppelt: Figur bedankt sich für ein Buch, das der
// Held nicht hat; Held bekommt etwas zweimal).
//
// Zwei Befunde:
//   fehlt   Eine Zeile spricht vom Gegenstand, als hätte der Held ihn („dein Schachbuch“, „zeig mir die
//           Lupe“, „danke für die Laterne“), während `st.besitz` ihn nicht enthält.
//   doppelt Ein Gegenstand wird dem Helden gegeben (Quest-Wirkung), obwohl er ihn schon hat. Käufe im
//           Laden zählen nicht: Die Simulation legt Ladenwaren bei jedem Besuch erneut in den Besitz,
//           die App verhindert das (kaufhindernis „schonDa“).
// Die Liste der Gegenstände kommt aus den Daten (Läden, Quest-Wirkungen, Texte `gegenstand.*`); ihre
// Wortformen stehen hier von Hand (STAMM), ein Dauertest prüft, dass jede Kennung eine hat.
"use strict";
const fs = require("fs");
const path = require("path");

const DATEN = path.join(__dirname, "..", "..", "inhalte", "abenteuer");

/** Wortstamm je Gegenstandskennung (Regex-Teil, ohne Beugung); Namen wie in texte/de.json. */
const STAMM = {
  fahrrad: "Fahrrad|Rad\\b",
  gluecksbringer: "Glücksbauer|Glücksbringer",
  laterne: "Laterne",
  limo: "Limo\\b",
  marshmallows: "Marshmallow",
  monatskarte: "Monatskarte",
  reisebrett: "Reisebrett",
  schachbuch: "Schachbuch",
  schachuhr: "Schachuhr",
  schal: "Schal\\b",
  seilbahnkarte: "Seilbahnkarte",
  teilnehmeranstecker: "Teilnehmeranstecker|Anstecker",
  taschenlampe: "Taschenlampe",
  lupe: "Lupe\\b",
  notizbuch: "Turnierheft|Notizbuch",
  halesSeite: "Hales Seite",
  batterie: "Bootsbatterie",
  foto2001: "Foto von 2001",
  umschlagOhneBrief: "Umschlag",
  ohrempfaenger: "Ohrempfänger",
  notizbuchseite: "Notizbuchseite",
  gummistiefel: "Gummistiefel",
};

/** Alle Gegenstandskennungen der Daten (Läden, Quest-Wirkungen). */
function gegenstandsliste() {
  const lesen = (datei) =>
    JSON.parse(fs.readFileSync(path.join(DATEN, datei), "utf8"));
  const kennungen = new Set();
  for (const l of lesen("laeden.json").laeden)
    for (const w of l.angebot)
      if (w.art === "gegenstand") kennungen.add(w.kennung);
  for (const q of lesen("quests.json").quests)
    for (const s of q.schritte)
      for (const w of s.wirkungen || [])
        if (w.art === "gegenstand" || w.art === "gegenstandWeg")
          kennungen.add(w.gegenstand);
  return [...kennungen];
}

/**
 * Muster „so gesprochen, als hätte der Held ihn“: Besitz mit „dein“ („dein Schachbuch“, „deine Lupe“),
 * Aufforderung („zeig mir die Lupe“, „gib mir das Schachbuch“), Dank („danke für die Laterne“) und
 * „du hast / trägst / hältst … <Gegenstand>“ im selben Satz.
 */
function muster(stamm) {
  const g = `(?:${stamm})`;
  const wort = "[\\wäöüÄÖÜß-]*";
  return new RegExp(
    [
      `\\bdein(?:e|en|em|er|es)?\\s+(?:${wort}\\s+)?${g}`,
      `\\b(?:zeig|zeige|gib|gebt|reich|reiche|leih|leihe)\\s+mir\\s+(?:mal\\s+)?(?:die|den|das|deine|deinen|dein)\\s+(?:${wort}\\s+)?${g}`,
      `\\b(?:danke|dank)\\s+(?:dir\\s+)?für\\s+(?:die|den|das|deine|deinen|dein)\\s+(?:${wort}\\s+)?${g}`,
      `\\bdu\\s+(?:hast|trägst|hältst|hattest)\\b[^.!?]{0,30}${g}`,
    ].join("|"),
    "i",
  );
}

/** Besitzt der Held den Gegenstand? Die Nadel ist kein Gegenstand, sondern der Stand `nadel…`. */
function besitzt(st, kennung) {
  return st.besitz.has(kennung);
}

/** Ein Set, das merkt, wenn ein Quest-Gegenstand erneut hineingelegt wird (Stapel mit „wirke“). */
class BesitzMitProtokoll extends Set {
  constructor(werte, beiDoppelt) {
    super(werte);
    this.beiDoppelt = beiDoppelt;
  }
  add(g) {
    if (this.has(g) && /\bwirke\b/.test(new Error().stack)) this.beiDoppelt(g);
    return super.add(g);
  }
}

/** Die Prüfung G7. */
function gegenstaende(ctx) {
  const { st } = ctx;
  const liste = gegenstandsliste().filter((k) => STAMM[k]);
  const muster_ = liste.map((k) => [k, muster(STAMM[k])]);
  let knoten = "";
  st.besitz = new BesitzMitProtokoll(st.besitz, (g) =>
    ctx.melde({
      pruefung: "G7",
      typ: "doppelt",
      schluessel: `${g}|${knoten}`,
      stelle: knoten,
      karte: st.karte,
      text: `Gegenstand „${g}“ wird gegeben, obwohl der Held ihn schon hat`,
    }),
  );
  return {
    beginn(z) {
      knoten = z.knoten;
    },
    zeile(z) {
      if (z.wer === "held") return;
      for (const [kennung, m] of muster_) {
        if (besitzt(st, kennung) || !m.test(z.text)) continue;
        ctx.melde({
          pruefung: "G7",
          typ: "fehlt",
          schluessel: `${z.stelle}|${kennung}`,
          stelle: z.stelle,
          karte: z.karte,
          text: z.text,
          extra: kennung,
        });
      }
    },
  };
}

module.exports = {
  gegenstaende,
  gegenstandsliste,
  STAMM,
  muster,
  BesitzMitProtokoll,
};
