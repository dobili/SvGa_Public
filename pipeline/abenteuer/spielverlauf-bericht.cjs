// Bericht der Prüfungen im Spielverlauf (spielverlauf.cjs): je Prüfung die Funde nach Häufigkeit.
// Spalten: Fehlertyp, Stelle (Datei.Knoten), Karte, Zeile, Läufe, Fundschlüssel (für GEPRUEFT).
"use strict";

const TITEL = {
  G7: "G7 Gegenstände (fehlt oder doppelt)",
  G5: "G5 Erledigt, aber noch verlangt",
  G10: "G10 Wiederholung",
  X1: "X1 Angesprochene nicht da",
  X8: "X8 Reaktion nach Kauf, Fund, Kartengewinn, Nadel",
  P13: "P13 Belohnung durch Neuladen",
};
const KURZ = 140;

/** Markdown-Text: Kopf mit Läufen, dann je Prüfung eine Tabelle, sortiert nach Läufen und Zahl. */
function berichtText(funde, antworten, pruefungen) {
  const zeilen = ["# Spieltest P2b: Prüfungen im Spielverlauf", ""];
  zeilen.push(
    `Läufe: ${antworten.map((a) => a.art + (a.fehler ? ` (${a.fehler})` : "")).join(", ")}`,
    "",
  );
  for (const p of Object.keys(TITEL)) {
    if (!pruefungen.includes(p.toLowerCase())) continue;
    const meine = funde
      .filter((f) => f.pruefung === p)
      .sort(
        (a, b) =>
          b.laeufe.length - a.laeufe.length ||
          (b.zahl || b.anzahl) - (a.zahl || a.anzahl),
      );
    zeilen.push(`## ${TITEL[p]}: ${meine.length} Funde`, "");
    const typen = {};
    for (const f of meine) typen[f.typ] = (typen[f.typ] || 0) + 1;
    if (meine.length)
      zeilen.push(
        `Typen: ${Object.entries(typen)
          .map(([t, n]) => `${t} ${n}`)
          .join(", ")}`,
        "",
      );
    meine.forEach((f, i) => {
      const text = f.text.replace(/\s+/g, " ");
      zeilen.push(
        `${i + 1}. **${f.typ}** \`${f.stelle}\` · Karte ${f.karte} · Läufe ${f.laeufe.length} (${f.laeufe.join(", ")})` +
          `\n   „${text.length > KURZ ? text.slice(0, KURZ) + "…" : text}“` +
          (f.extra ? `\n   ${f.extra}` : "") +
          `\n   Schlüssel: \`${f.schluessel}\``,
      );
    });
    zeilen.push("");
  }
  for (const a of antworten)
    if (a.neuladen?.length) {
      zeilen.push(
        `## P13 Neuladen-Protokoll ${a.art} (Münzen, Karten, Gegenstände vor → nach)`,
        "",
      );
      for (const n of a.neuladen)
        zeilen.push(
          `- ${n.knoten}: ${JSON.stringify(n.vorher)} → ${JSON.stringify(n.nachher)}`,
        );
      zeilen.push("");
    }
  return zeilen.join("\n");
}

module.exports = { berichtText, TITEL };
