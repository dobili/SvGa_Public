// Prüfung X8 im Spielverlauf: Wirkungen ohne eine Zeile danach.
// Regel: MENSCHLICHES_AUGE X8 (Reaktion nach Kauf, Fund, Kartengewinn, Nadel: Wer gibt oder verkauft,
// sagt danach etwas; wer zusieht, nimmt es wahr).
//
// Der Mitleser vergleicht bei jedem Haken (Dialogbeginn, Zeile, Dialogende) den Stand mit dem vorigen:
//   karte      neue Karte in der Zeitachse (Ink `gibKarte`, Quest-Wirkung)
//   fund       neuer Fund (Ink `gibFund`, Merker gefundenX in den Folgen des Dialogs)
//   nadel      Variable nadelX steigt (nach dem Clubkampf, in der Rückmeldung nach der Partie)
//   gegenstand neuer Gegenstand durch eine Quest-Wirkung (Ladenwaren zählen nicht: das ist Kauf)
//   kauf       Ink öffnet einen Laden (`oeffneLaden`); der Laden öffnet erst am Dialogende
// Entsteht die Wirkung zwischen zwei Zeilen eines Dialogs, ist die nächste Zeile die Reaktion. Entsteht
// sie am Dialogende ohne Partie oder Runde, ist sie sofort ein Fund (der Dialog sagt nichts mehr).
// Entsteht sie nach einer Partie oder außerhalb eines Dialogs (Quest), hat der nächste Dialog (die
// Rückmeldung) eine Zeile zu liefern; der zweite Dialogbeginn ohne Zeile oder das Laufende macht sie
// zum Fund.
// Grenzen: Die Zeile danach muss nicht von der gebenden Figur sein (die Zeile wird mit Sprecher
// gemeldet, damit man es sieht). Ladenbesuche enden in der Simulation immer am Dialogende; der Fund
// „kauf“ zeigt deshalb nur, wo Ink nach `oeffneLaden` nichts mehr sagt.
"use strict";

/** So viele Dialoge dürfen beginnen, bis die Reaktion kommen muss (der erste darf noch ohne Zeile sein). */
const DIALOGE_FRIST = 1;
/** Sprecher, die nichts geben: Erzähler, Held und Ambrose. */
const OHNE_FIGUR = new Set(["erzaehler", "held", "ambrose", ""]);

/** Stand der Dinge, an dem Wirkungen erkannt werden. */
function aufnahme(st, ladenwaren) {
  const nadel = {};
  for (const [k, v] of Object.entries(st.vars))
    if (/^nadel[A-Z]/.test(k)) nadel[k] = Number(v) || 0;
  const huelle = st.folgen?.huelle || {};
  return {
    zeit: st.zeitachse.length,
    nadel,
    besitz: new Set([...st.besitz].filter((g) => !ladenwaren.has(g))),
    funde: new Set(Object.keys(huelle).filter((k) => k.startsWith("gefunden"))),
    laden: Boolean(st.folgen?.laden),
    dialog: st.inkDialoge,
  };
}

/** Was zwischen zwei Aufnahmen neu ist: Liste { art, was }. */
function unterschied(st, vor, jetzt) {
  const neu = [];
  const ab = jetzt.zeit >= vor.zeit ? vor.zeit : 0;
  for (const e of st.zeitachse.slice(ab))
    if (e.art === "karte") neu.push({ art: "karte", was: e.karte });
  for (const [k, v] of Object.entries(jetzt.nadel))
    if (v > (vor.nadel[k] || 0)) neu.push({ art: "nadel", was: k });
  for (const g of jetzt.besitz)
    if (!vor.besitz.has(g)) neu.push({ art: "gegenstand", was: g });
  // Merker und Laden gehören zum laufenden Dialog; ein neuer Dialog beginnt ohne sie.
  const gleicherDialog = jetzt.dialog === vor.dialog;
  for (const f of jetzt.funde)
    if (!gleicherDialog || !vor.funde.has(f)) neu.push({ art: "fund", was: f });
  if (jetzt.laden && (!gleicherDialog || !vor.laden))
    neu.push({ art: "kauf", was: "Laden" });
  return neu;
}

/** Die Prüfung X8. */
function reaktion(ctx) {
  const { st, welt } = ctx;
  const ladenwaren = new Set(
    welt.laeden.flatMap((l) =>
      l.angebot.filter((w) => w.art === "gegenstand").map((w) => w.kennung),
    ),
  );
  let vor = aufnahme(st, ladenwaren);
  let stelle = "";
  let wer = "";
  const offen = [];
  const fund = (p) =>
    ctx.melde({
      pruefung: "X8",
      // Gab eine Figur (nicht Erzähler, Held, Ambrose) und schweigt danach: „art“. Sonst „art-ohneFigur“
      // (Fund auf dem Boden, Erzähler beschreibt): schwächerer Befund, nur zur Sichtung.
      typ: p.art + (OHNE_FIGUR.has(p.wer) ? "-ohneFigur" : ""),
      schluessel: `${p.art}|${p.was}|${p.stelle}`,
      stelle: p.stelle,
      karte: p.karte,
      text: `${p.art === "kauf" ? "Laden geöffnet" : p.art === "karte" ? "Karte" : p.art === "nadel" ? "Nadel" : p.art === "fund" ? "Fund" : "Gegenstand"} ${p.was}: keine Zeile danach (zuletzt sprach ${p.wer || "niemand"})`,
    });
  const lies = (herkunft) => {
    const jetzt = aufnahme(st, ladenwaren);
    const neu = unterschied(st, vor, jetzt).map((w) => ({
      ...w,
      stelle,
      karte: st.karte,
      wer,
      herkunft,
      dialoge: 0,
    }));
    offen.push(...neu);
    vor = jetzt;
    return neu;
  };
  return {
    beginn(z) {
      lies("ausserhalb");
      for (const p of [...offen]) {
        p.dialoge += 1;
        if (p.dialoge > DIALOGE_FRIST) {
          fund(p);
          offen.splice(offen.indexOf(p), 1);
        }
      }
      stelle = z.knoten;
    },
    zeile(z) {
      stelle = z.stelle;
      lies("zwischen");
      wer = z.wer;
      offen.length = 0; // diese Zeile ist die Reaktion auf alles, was vorher entstand
    },
    ende(z) {
      const neu = lies("ende");
      // Nach einer Partie oder Runde öffnet sich die Rückmeldung (nachergebnis.ts): Sie darf reagieren.
      // Sonst ist der Dialog zu Ende, und der nächste gehört einem anderen Anlass.
      const f = z.folgen || {};
      if (f.partie || f.runde || f.partieform) return;
      for (const p of neu) {
        fund(p);
        offen.splice(offen.indexOf(p), 1);
      }
    },
    laufende() {
      lies("ende");
      for (const p of offen) fund(p);
    },
  };
}

module.exports = { reaktion, unterschied, aufnahme };
