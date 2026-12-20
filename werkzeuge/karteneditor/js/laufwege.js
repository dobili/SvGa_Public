/*
 * Karteneditor – Laufwege der Statisten (Stufe 3 im Dashboard, Wunsch des Autors, 20.12.2026):
 * Punkte setzen, verschieben und löschen, den Weg abspielen und in der Prüfampel prüfen.
 *
 * Warum: Ein Statist mit `von` und `bis` (Eigenschaften der Belebung) läuft in der App hin und her,
 * erst waagerecht, dann senkrecht, 1,5 Kacheln je Sekunde, mit 2 bis 6 Sekunden Pause an den Enden
 * (app/src/abenteuer/oberwelt/belebungsbewegung.ts, GANGARTEN.statist). Bisher sah man den Weg im
 * Editor nicht. Jetzt: alle Wege als Linie, der des ausgewählten Statisten mit Endpunkten V und B;
 * im Bedienfeld „Von setzen“, „Bis setzen“ (dann auf die Karte klicken; noch einmal setzen
 * verschiebt den Punkt), „Weg löschen“ (er steht dann) und „Abspielen“ im Tempo der App.
 * Mehr als zwei Punkte kennt die App nicht; ein Weg mit Zwischenpunkten bräuchte eine Änderung am
 * Spiel (Vorschlag an den Hauptchat, 20.12.2026).
 * Prüfampel (pruefampel.js): Weg über gesperrte Kacheln (mehr als die Hälfte der Feinzellen, wie
 * pipeline/abenteuer/statistenweg.py) rot; mitten auf einem schmalen Pfad (höchstens 4 Kacheln
 * breit, ab 3 Feldern, wie laufbahn.py) gelb.
 * Abhängigkeiten: geometrie.js, fein.js, pruefampel.js, blick.js (KE.zeichnePerson), panel.js.
 */
"use strict";

(function (KE) {
  const K = 16;
  const Z = 4; // Feinzellen je Kachelseite
  const GRENZE = (Z * Z) / 2; // statistenweg.py: mehr als die Hälfte gesperrt
  const SCHMAL = 4; // laufbahn.py
  const MINDEST = 3;
  const TEMPO = 1.5; // Kacheln je Sekunde (GANGARTEN.statist)
  const PAUSE_S = 2; // kürzeste Pause der App an den Enden
  const MS_JE_S = 1000;
  const FARBE = "rgba(80, 200, 120, 0.9)";
  const FARBE_LEISE = "rgba(80, 200, 120, 0.45)";

  const feldAus = (text) => {
    const teile = String(text || "")
      .split(",")
      .map(Number);
    return teile.length === 2 && teile.every(Number.isFinite) ? teile : null;
  };
  const laeufer = (szene) =>
    (szene.belebung || []).filter(
      (b) => b.typ === "statist" && feldAus(b.eigenschaften?.von) && feldAus(b.eigenschaften?.bis),
    );

  /** Kacheln des Wegs wie die App: erst waagerecht, dann senkrecht (statistenweg.weg). */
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

  /** Kacheln mit mehr als der Hälfte gesperrter Feinzellen. */
  function gesperrteKacheln(szene, stuecke) {
    const zaehler = new Map();
    for (const z of KE.grundzellen(szene, stuecke)) {
      const [x, y] = z.split(",").map(Number);
      const k = Math.floor(x / Z) + "," + Math.floor(y / Z);
      zaehler.set(k, (zaehler.get(k) || 0) + 1);
    }
    return new Set([...zaehler].filter(([, n]) => n > GRENZE).map(([k]) => k));
  }

  /** Freie, vom Start erreichbare Kacheln (laufbahn.freie_felder, Kachelraster). */
  function freieKacheln(szene, stuecke) {
    const gesperrt = KE.sperrkacheln(szene, stuecke);
    const zeilen = szene.raster || [];
    const frei = (x, y) =>
      y >= 0 && y < zeilen.length && x >= 0 && x < zeilen[y].length && !gesperrt.has(x + "," + y);
    const starts = (szene.ausloeser || []).filter((a) => a.name === "start");
    const quelle = starts.length ? starts : (szene.ausloeser || []).slice(0, 1);
    const gesehen = new Set();
    const schlange = quelle.map((a) => a.feld).filter(([x, y]) => frei(x, y));
    for (const [x, y] of schlange) gesehen.add(x + "," + y);
    while (schlange.length) {
      const [x, y] = schlange.pop();
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const k = x + dx + "," + (y + dy);
        if (!gesehen.has(k) && frei(x + dx, y + dy)) {
          gesehen.add(k);
          schlange.push([x + dx, y + dy]);
        }
      }
    }
    return gesehen;
  }

  /** Gerade Strecke von von bis bis (laufbahn.strecke), beide Enden eingeschlossen. */
  function strecke(von, bis) {
    const schritte = Math.max(Math.abs(bis[0] - von[0]), Math.abs(bis[1] - von[1]), 1);
    const felder = new Map();
    for (let i = 0; i <= schritte; i++) {
      const f = [
        Math.round(von[0] + ((bis[0] - von[0]) * i) / schritte),
        Math.round(von[1] + ((bis[1] - von[1]) * i) / schritte),
      ];
      felder.set(f.join(","), f);
    }
    return [...felder.values()];
  }

  /** Liegt das Feld mitten auf einem freien Streifen von höchstens SCHMAL Kacheln (quer)? */
  function mittenAufSchmalem([x, y], [qx, qy], frei) {
    let links = 0;
    let rechts = 0;
    while (frei.has(x - (links + 1) * qx + "," + (y - (links + 1) * qy)) && links <= SCHMAL)
      links++;
    while (frei.has(x + (rechts + 1) * qx + "," + (y + (rechts + 1) * qy)) && rechts <= SCHMAL)
      rechts++;
    return links + rechts + 1 <= SCHMAL && links > 0 && rechts > 0;
  }

  /** Befunde der Laufwege für die Prüfampel. */
  KE.laufwegbefunde = function (szene, stuecke = KE.platziere(szene)) {
    const liste = laeufer(szene).filter((b) => b.eigenschaften.von !== b.eigenschaften.bis);
    if (!liste.length) return [];
    const gesperrt = gesperrteKacheln(szene, stuecke);
    const frei = freieKacheln(szene, stuecke);
    // Mit Grund freigegeben (GEPRUEFT der Pipeline, editorpruefdaten.geprueft): nicht melden.
    const ausnahmen = KE.zustand.daten.pruefdaten?.geprueft || {};
    const stamm = String(KE.zustand.datei || "").replace(/\.json$/, "");
    const frei_gegeben = (regel, name) => (ausnahmen[regel] || []).includes(`${stamm}:${name}`);
    const befunde = [];
    for (const b of liste) {
      const von = feldAus(b.eigenschaften.von);
      const bis = feldAus(b.eigenschaften.bis);
      const treffer = [...KE.laufweg(von, bis), ...KE.laufweg(bis, von)].filter((f) =>
        gesperrt.has(f.join(",")),
      );
      if (treffer.length && !frei_gegeben("statistenweg", b.name))
        befunde.push({
          stufe: "rot",
          art: "Laufweg",
          text: `${b.name}: Weg über gesperrte Kacheln (${treffer[0]})`,
          feld: treffer[0],
          uid: b._uid,
        });
      const quer = Math.abs(bis[1] - von[1]) >= Math.abs(bis[0] - von[0]) ? [1, 0] : [0, 1];
      const mitte = strecke(von, bis).filter(
        (f) => frei.has(f.join(",")) && mittenAufSchmalem(f, quer, frei),
      );
      if (mitte.length >= MINDEST && !frei_gegeben("laufbahn", b.name))
        befunde.push({
          stufe: "gelb",
          art: "Laufweg",
          text: `${b.name}: läuft ${mitte.length} Felder mitten auf einem schmalen Pfad`,
          feld: mitte[0],
          uid: b._uid,
        });
    }
    return befunde;
  };

  // In die Prüfampel einhängen (pruefampel.js lädt vorher).
  const pruefe = KE.pruefe;
  KE.pruefe = function (szene, stuecke = KE.platziere(szene)) {
    const befunde = [...pruefe(szene, stuecke), ...KE.laufwegbefunde(szene, stuecke)];
    return befunde.sort((a, b) => (a.stufe === b.stufe ? 0 : a.stufe === "rot" ? -1 : 1));
  };

  // ---- Setzen, Löschen, Abspielen -------------------------------------------------------------

  let setzen = null; // { uid, punkt: "von" | "bis" }
  let spiel = null; // { uid, start }

  const ausgewaehlterLaeufer = () => {
    const a = KE.ausgewaehlt();
    return a.length === 1 && a[0].liste === "belebung" && a[0].eintrag.typ === "statist"
      ? a[0].eintrag
      : null;
  };

  /** Setzt `von` oder `bis` des Statisten auf die Kachel (ein Schritt im Verlauf). */
  KE.setzeLaufpunkt = function (eintrag, punkt, feld) {
    KE.schritt("Laufweg", [KE.zustand.datei], () => {
      eintrag.eigenschaften = { ...(eintrag.eigenschaften || {}) };
      eintrag.eigenschaften[punkt] = feld.join(",");
      const andere = punkt === "von" ? "bis" : "von";
      if (!eintrag.eigenschaften[andere]) eintrag.eigenschaften[andere] = eintrag.feld.join(",");
    });
  };

  /** Löscht den Weg (der Statist steht dann an seinem Feld). */
  KE.loescheLaufweg = function (eintrag) {
    KE.schritt("Laufweg löschen", [KE.zustand.datei], () => {
      if (!eintrag.eigenschaften) return;
      delete eintrag.eigenschaften.von;
      delete eintrag.eigenschaften.bis;
    });
  };

  /** Lage des abgespielten Statisten in Kartenpixeln zur Zeit t (Sekunden), mit Pausen. */
  function lageZur(von, bis, t) {
    const felder = KE.laufweg(von, bis);
    const dauer = (felder.length - 1) / TEMPO;
    const runde = 2 * (dauer + PAUSE_S);
    let s = t % runde;
    let weg = felder;
    if (s > dauer + PAUSE_S) {
      s -= dauer + PAUSE_S;
      weg = KE.laufweg(bis, von);
    }
    const pos = Math.min(s, dauer) * TEMPO;
    const i = Math.min(Math.floor(pos), weg.length - 1);
    const a = weg[i];
    const b = weg[Math.min(i + 1, weg.length - 1)];
    const f = pos - i;
    return [(a[0] + (b[0] - a[0]) * f) * K, (a[1] + (b[1] - a[1]) * f) * K];
  }

  function bild() {
    if (!spiel) return;
    KE.zeichne();
    requestAnimationFrame(bild);
  }

  /** Abspielen an oder aus für den ausgewählten Statisten. */
  KE.spieleLaufweg = function (eintrag) {
    spiel =
      spiel && spiel.uid === eintrag._uid ? null : { uid: eintrag._uid, start: performance.now() };
    if (spiel) requestAnimationFrame(bild);
    KE.meldeAenderung(
      spiel
        ? `Laufweg von ${eintrag.name} im Tempo der App (1,5 Kacheln je Sekunde)`
        : "Abspielen aus",
    );
  };

  /** Zeichnet alle Wege der Szene, den ausgewählten mit V und B, und den abgespielten Statisten. */
  function zeichneWege(ctx) {
    const szene = KE.szene();
    if (!szene || KE.zustand.schalter.vorher) return;
    const auswahl = ausgewaehlterLaeufer();
    ctx.save();
    for (const b of laeufer(szene)) {
      const von = feldAus(b.eigenschaften.von);
      const bis = feldAus(b.eigenschaften.bis);
      const gewaehlt = auswahl === b;
      ctx.strokeStyle = gewaehlt ? FARBE : FARBE_LEISE;
      ctx.lineWidth = gewaehlt ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(von[0] * K + K / 2, von[1] * K + K / 2);
      ctx.lineTo(bis[0] * K + K / 2, von[1] * K + K / 2);
      ctx.lineTo(bis[0] * K + K / 2, bis[1] * K + K / 2);
      ctx.stroke();
      if (gewaehlt) {
        ctx.fillStyle = FARBE;
        ctx.font = "8px sans-serif";
        ctx.fillText("V", von[0] * K + 2, von[1] * K + 9);
        ctx.fillText("B", bis[0] * K + 2, bis[1] * K + 9);
      }
      if (spiel && spiel.uid === b._uid) {
        const [x, y] = lageZur(von, bis, (performance.now() - spiel.start) / MS_JE_S);
        const marke = {
          liste: "belebung",
          eintrag: b,
          uid: b._uid,
          x,
          y,
          b: K,
          h: K,
        };
        if (!KE.zeichnePerson(ctx, marke, K)) ctx.fillRect(x + 4, y + 4, K - 8, K - 8);
      }
    }
    ctx.restore();
  }

  // Nach dem Zeichnen der Karte die Wege obendrauf (im Kartenmaßstab).
  const zeichne = KE.zeichne;
  KE.zeichne = function () {
    zeichne();
    const canvas = document.getElementById("leinwand");
    const ctx = canvas.getContext("2d");
    const a = KE.zustand.ansicht;
    ctx.setTransform(a.zoom, 0, 0, a.zoom, -a.x * a.zoom, -a.y * a.zoom);
    zeichneWege(ctx);
  };

  // Klick auf die Karte im Setzmodus: Kachel als Punkt übernehmen (vor der normalen Bedienung).
  document.addEventListener(
    "mousedown",
    (e) => {
      if (!setzen || e.target.id !== "leinwand") return;
      const r = e.target.getBoundingClientRect();
      const a = KE.zustand.ansicht;
      const feld = [
        Math.floor((a.x + (e.clientX - r.left) / a.zoom) / K),
        Math.floor((a.y + (e.clientY - r.top) / a.zoom) / K),
      ];
      const eintrag = KE.finde(setzen.uid)?.eintrag;
      const punkt = setzen.punkt;
      setzen = null;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!eintrag) return;
      KE.setzeLaufpunkt(eintrag, punkt, feld);
      KE.meldeAenderung(`${punkt === "von" ? "Von" : "Bis"} von ${eintrag.name} auf (${feld})`);
    },
    true,
  );

  /** Bedienfeld „Laufweg“ für einen ausgewählten Statisten. */
  KE.laufwegfeld = function (ziel) {
    const eintrag = ausgewaehlterLaeufer();
    if (!eintrag) return;
    const e = eintrag.eigenschaften || {};
    const box = KE.el("div", "laufwegfeld");
    box.append(KE.el("div", "zwischentitel", "Laufweg"));
    box.append(
      KE.el("div", "", e.von && e.bis ? `von (${e.von}) bis (${e.bis})` : "steht (kein Weg)"),
    );
    const knopf = (text, tu) => {
      const k = KE.el("button", "", text);
      k.type = "button";
      k.addEventListener("click", tu);
      box.append(k);
    };
    for (const punkt of ["von", "bis"])
      knopf(`${punkt === "von" ? "Von" : "Bis"} setzen`, () => {
        setzen = { uid: eintrag._uid, punkt };
        KE.status(`Auf die Kachel klicken, auf die „${punkt}“ kommt.`);
      });
    if (e.von && e.bis) {
      knopf("Weg löschen", () => {
        KE.loescheLaufweg(eintrag);
        KE.meldeAenderung(`Laufweg von ${eintrag.name} gelöscht`);
      });
      knopf(spiel && spiel.uid === eintrag._uid ? "Abspielen aus" : "Abspielen", () =>
        KE.spieleLaufweg(eintrag),
      );
    }
    ziel.append(box);
  };
})(window.KE);
