/*
 * Karteneditor – Laufwege der Statisten als Punktliste (Freigabe des Autors 20.12.2026).
 *
 * Warum: Ein Statist lief bis dahin nur zwischen `von` und `bis` hin und her. Jetzt kann er einen
 * Weg mit mehreren Punkten haben (Eigenschaften `weg`, `wegart`, `halt`), wie ihn die App liest
 * (app/src/abenteuer/oberwelt/laufweg.ts) und die Pipeline prüft (pipeline/abenteuer/laufpunkte.py).
 * Diese Datei ist das Modell dafür im Editor: lesen, schreiben, Abschnitte, Kacheln, Lage beim
 * Abspielen. Bedienung und Prüfampel stehen in laufwege.js.
 * Format:
 * - `weg`: „x,y x,y …“ (mindestens zwei Punkte); fehlt er, gilt `von` ↔ `bis` wie bisher.
 * - `wegart`: „hin_zurueck“ (Vorgabe), „runde“ (vom letzten Punkt zum ersten weiter), „durch“ (am
 *   letzten Punkt geht die Figur fort, nach 20 bis 40 Sekunden kommt sie am ersten wieder).
 * - `halt`: „x,y:Sekunden“ an Punkten des Wegs.
 * Schreiben: Ein Weg mit zwei Punkten, hin und zurück, ohne Halt wird wieder `von`/`bis` (damit
 * alte Karten gleich bleiben); sonst `weg` und dazu `von`/`bis` als erster und letzter Punkt.
 * Abhängigkeiten: keine (KE aus zustand.js).
 */
"use strict";

(function (KE) {
  const K = 16;
  const TEMPO = 1.5; // Kacheln je Sekunde (GANGARTEN.statist)
  const PAUSE_S = 2; // kürzeste Zufallspause der App an den Enden
  const FORT_S = 20; // kürzeste Zeit, die eine Figur bei „durch“ fort ist (laufweg.ts)
  KE.WEGARTEN = ["hin_zurueck", "runde", "durch"];
  const VORGABE = "hin_zurueck";

  const feldAus = (text) => {
    const teile = String(text || "")
      .split(",")
      .map(Number);
    return teile.length === 2 && teile.every(Number.isInteger) ? teile : null;
  };
  const text = (f) => f.join(",");

  /** „3,41 30,41“ → [[3, 41], [30, 41]]; null, wenn es keine zwei gültigen Punkte sind. */
  KE.liesWegpunkte = function (wert) {
    const teile = String(wert || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const punkte = teile.map(feldAus);
    return punkte.length >= 2 && punkte.every(Boolean) ? punkte : null;
  };

  /** „30,48:8“ → { "30,48": 8 }; Ungültiges fällt weg. */
  function liesHalte(wert) {
    const halte = {};
    for (const teil of String(wert || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)) {
      const [ort, s] = teil.split(":");
      if (feldAus(ort) && Number.isFinite(Number(s)) && Number(s) >= 0) halte[ort] = Number(s);
    }
    return halte;
  }

  /**
   * Der Weg eines Statisten: { punkte, art, halte } oder null (kein Weg). Mit `weg` die Punktliste,
   * sonst von und bis. Beispiel: { von: "1,1", bis: "4,1" } → punkte [[1,1],[4,1]], art hin_zurueck.
   */
  KE.laufpunkte = function (eintrag) {
    if (!eintrag || eintrag.typ !== "statist") return null;
    const e = eintrag.eigenschaften || {};
    let punkte = KE.liesWegpunkte(e.weg);
    if (!punkte) {
      const von = feldAus(e.von);
      const bis = feldAus(e.bis);
      punkte = von && bis ? [von, bis] : null;
    }
    if (!punkte) return null;
    const art = KE.WEGARTEN.includes(e.wegart) ? e.wegart : VORGABE;
    return { punkte, art, halte: liesHalte(e.halt) };
  };

  /** Steht der Weg still (alle Punkte gleich)? */
  KE.laufStill = (w) => !w || new Set(w.punkte.map(text)).size < 2;

  /** Schreibt den Weg in die Eigenschaften (innerhalb von KE.schritt); null löscht ihn. */
  KE.schreibeLaufpunkte = function (eintrag, w) {
    const e = (eintrag.eigenschaften = { ...(eintrag.eigenschaften || {}) });
    for (const k of ["von", "bis", "weg", "wegart", "halt"]) delete e[k];
    if (!w || !w.punkte.length) return;
    const punkte = w.punkte.length === 1 ? [w.punkte[0], w.punkte[0]] : w.punkte;
    e.von = text(punkte[0]);
    e.bis = text(punkte[punkte.length - 1]);
    const auf = new Set(punkte.map(text));
    const halte = Object.entries(w.halte || {}).filter(([k]) => auf.has(k));
    if (punkte.length === 2 && w.art === VORGABE && !halte.length) return;
    e.weg = punkte.map(text).join(" ");
    if (w.art !== VORGABE) e.wegart = w.art;
    if (halte.length) e.halt = halte.map(([k, s]) => `${k}:${s}`).join(" ");
  };

  /** Kacheln von a nach b wie die App: erst waagerecht, dann senkrecht (statistenweg.weg). */
  KE.laufweg = function (von, bis) {
    const [x0, y0] = von;
    const [x1, y1] = bis;
    const sx = x1 >= x0 ? 1 : -1;
    const sy = y1 >= y0 ? 1 : -1;
    const felder = [];
    for (let x = x0; x !== x1 + sx; x += sx) felder.push([x, y0]);
    for (let y = y0 + sy; y !== y1 + sy; y += sy) felder.push([x1, y]);
    return felder;
  };

  /** Abschnitte, die die Figur geht (laufpunkte.abschnitte): hin und zurück, Runde, durch. */
  KE.laufabschnitte = function (w) {
    const vor = w.punkte.slice(1).map((b, i) => [w.punkte[i], b]);
    if (w.art === "runde") return [...vor, [w.punkte[w.punkte.length - 1], w.punkte[0]]];
    if (w.art === "durch") return vor;
    return [...vor, ...vor.map(([a, b]) => [b, a]).reverse()];
  };

  /** Alle Kacheln des Wegs ohne Doppelte. */
  KE.laufkacheln = function (w) {
    const felder = new Map();
    for (const [a, b] of KE.laufabschnitte(w))
      for (const f of KE.laufweg(a, b)) felder.set(text(f), f);
    return [...felder.values()];
  };

  /** Pause nach der Ankunft am Ende des Abschnitts i (wie laufweg.ts, pauseNachAnkunft). */
  function pauseNach(w, abschnitte, i) {
    const ziel = abschnitte[i][1];
    const halt = w.halte[text(ziel)];
    if (w.art === "durch" && i === abschnitte.length - 1) return FORT_S;
    if (halt !== undefined) return halt;
    const ende = w.punkte[0];
    const letzter = w.punkte[w.punkte.length - 1];
    const amEnde = text(ziel) === text(ende) || (w.art === VORGABE && text(ziel) === text(letzter));
    return amEnde ? PAUSE_S : 0;
  }

  /**
   * Lage beim Abspielen zur Zeit t (Sekunden) in Kartenpixeln, null, solange die Figur bei „durch“
   * fort ist. Tempo der App, kürzeste Pausen.
   */
  KE.laufLage = function (w, t) {
    const abschnitte = KE.laufabschnitte(w);
    const teile = abschnitte.map(([a, b], i) => {
      const felder = KE.laufweg(a, b);
      return { felder, dauer: (felder.length - 1) / TEMPO, pause: pauseNach(w, abschnitte, i) };
    });
    const runde = teile.reduce((s, x) => s + x.dauer + x.pause, 0) || 1;
    let s = t % runde;
    for (const [i, teil] of teile.entries()) {
      if (s <= teil.dauer) return zwischen(teil.felder, s * TEMPO);
      s -= teil.dauer;
      if (s <= teil.pause) {
        const fort = w.art === "durch" && i === teile.length - 1;
        return fort ? null : zwischen(teil.felder, teil.felder.length - 1);
      }
      s -= teil.pause;
    }
    return zwischen(teile[0].felder, 0);
  };

  function zwischen(felder, pos) {
    const i = Math.min(Math.floor(pos), felder.length - 1);
    const a = felder[i];
    const b = felder[Math.min(i + 1, felder.length - 1)];
    const f = pos - i;
    return [(a[0] + (b[0] - a[0]) * f) * K, (a[1] + (b[1] - a[1]) * f) * K];
  }

  /** Ersetzt einen Punkt (Text „x,y“) überall im Weg (Figur verschoben, bearbeiten.js). */
  KE.ersetzeLaufpunkt = function (eintrag, alt, neu) {
    const w = KE.laufpunkte(eintrag);
    if (!w || !w.punkte.some((p) => text(p) === alt)) return;
    const halte = Object.fromEntries(
      Object.entries(w.halte).map(([k, s]) => [k === alt ? neu : k, s]),
    );
    const punkte = w.punkte.map((p) => (text(p) === alt ? feldAus(neu) : p));
    KE.schreibeLaufpunkte(eintrag, { ...w, punkte, halte });
  };

  /** Verschiebt den ganzen Weg um (dx, dy) Kacheln (Kopie daneben, markierungen.js). */
  KE.verschiebeLaufweg = function (eintrag, dx, dy) {
    const w = KE.laufpunkte(eintrag);
    if (!w) return;
    const plus = (k) => text(feldAus(k).map((v, i) => v + (i ? dy : dx)));
    const halte = Object.fromEntries(Object.entries(w.halte).map(([k, s]) => [plus(k), s]));
    const punkte = w.punkte.map((p) => [p[0] + dx, p[1] + dy]);
    KE.schreibeLaufpunkte(eintrag, { ...w, punkte, halte });
  };
})(window.KE);
