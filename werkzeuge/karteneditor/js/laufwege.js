/*
 * Karteneditor – Laufwege der Statisten (Stufe 3 im Dashboard, Wunsch des Autors, 20.12.2026;
 * Wege mit mehreren Punkten seit der Freigabe desselben Tages): Punkte anhängen, einfügen,
 * verschieben und löschen, Wegart und Halte wählen, den Weg abspielen und in der Prüfampel prüfen.
 *
 * Warum: Ein Statist läuft in der App seinen Weg ab, zwischen zwei Punkten erst waagerecht, dann
 * senkrecht, 1,5 Kacheln je Sekunde, mit 2 bis 6 Sekunden Pause an den Enden
 * (app/src/abenteuer/oberwelt/belebungsbewegung.ts, laufweg.ts). Im Editor sieht man alle Wege als
 * Linie, den des ausgewählten Statisten mit nummerierten Punkten; im Bedienfeld „Punkt anhängen“,
 * je Punkt „Verschieben“, „Danach einfügen“ und „×“ (dann auf die Karte klicken), Halt in Sekunden,
 * die Wegart, „Weg löschen“ (er steht dann) und „Abspielen“ im Tempo der App.
 * Lesen und Schreiben des Formats: laufpunkte.js.
 * Prüfampel (pruefampel.js), wie pipeline/abenteuer/statistenweg.py und laufbahn.py (gemeinsame
 * Lesart laufpunkte.py): Weg über gesperrte Kacheln (mehr als die Hälfte der Feinzellen) rot;
 * „durch“, dessen letzter Punkt weder am Rand noch an einem Übergang oder Durchgang liegt, rot;
 * mitten auf einem schmalen Pfad (höchstens 4 Kacheln breit, ab 3 Feldern) gelb.
 * Abhängigkeiten: geometrie.js, fein.js, pruefampel.js, laufpunkte.js, blick.js, panel.js.
 */
"use strict";

(function (KE) {
  const K = 16;
  const Z = 4; // Feinzellen je Kachelseite
  const GRENZE = (Z * Z) / 2; // statistenweg.py: mehr als die Hälfte gesperrt
  const SCHMAL = 4; // laufbahn.py
  const MINDEST = 3;
  const MS_JE_S = 1000;
  const FARBE = "rgba(80, 200, 120, 0.9)";
  const FARBE_LEISE = "rgba(80, 200, 120, 0.45)";
  const NACHBARN = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const ARTNAMEN = { hin_zurueck: "hin und zurück", runde: "Runde", durch: "durch (geht fort)" };

  const laeufer = (szene) =>
    (szene.belebung || [])
      .map((b) => ({ b, w: KE.laufpunkte(b) }))
      .filter(({ w }) => w && !KE.laufStill(w));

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
      for (const [dx, dy] of NACHBARN) {
        const k = x + dx + "," + (y + dy);
        if (!gesehen.has(k) && frei(x + dx, y + dy)) {
          gesehen.add(k);
          schlange.push([x + dx, y + dy]);
        }
      }
    }
    return gesehen;
  }

  /** Gerade Strecke von a bis b (laufbahn.strecke), beide Enden eingeschlossen. */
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

  /**
   * Felder aller Abschnitte mitten auf einem schmalen Pfad (laufbahn.mitten_im_weg): von und bis als
   * gerade Linie wie bisher, ein schräger Abschnitt eines Mehrpunktwegs erst waagerecht, dann senkrecht.
   */
  function mittenImWeg(w, frei, mehrpunkt) {
    const felder = new Map();
    for (const [a, b] of KE.laufabschnitte(w)) {
      const ecke = [b[0], a[1]];
      const strecken = mehrpunkt
        ? [
            [a, ecke],
            [ecke, b],
          ]
        : [[a, b]];
      for (const [s, z] of strecken) {
        if (mehrpunkt && s[0] === z[0] && s[1] === z[1]) continue;
        const quer = Math.abs(z[1] - s[1]) >= Math.abs(z[0] - s[0]) ? [1, 0] : [0, 1];
        for (const f of strecke(s, z))
          if (frei.has(f.join(",")) && mittenAufSchmalem(f, quer, frei)) felder.set(f.join(","), f);
      }
    }
    return [...felder.values()];
  }

  /** Am Rand oder höchstens eine Kachel neben Übergang oder Durchgang (statistenweg.am_ausgang)? */
  function amAusgang([x, y], szene) {
    const zeilen = szene.raster || [];
    const breite = zeilen[0]?.length || 0;
    if (x <= 0 || y <= 0 || x >= breite - 1 || y >= zeilen.length - 1) return true;
    return (szene.ausloeser || []).some((a) => {
      const art = KE.regel ? KE.regel(szene.karte, a.name)?.art : null;
      const tuer = art === "uebergang" || a.eigenschaften?.durchgang;
      return tuer && Math.abs(a.feld[0] - x) <= 1 && Math.abs(a.feld[1] - y) <= 1;
    });
  }

  /** Befunde der Laufwege für die Prüfampel. */
  KE.laufwegbefunde = function (szene, stuecke = KE.platziere(szene)) {
    const liste = laeufer(szene);
    if (!liste.length) return [];
    const gesperrt = gesperrteKacheln(szene, stuecke);
    const frei = freieKacheln(szene, stuecke);
    // Mit Grund freigegeben (GEPRUEFT der Pipeline, editorpruefdaten.geprueft): nicht melden.
    const ausnahmen = KE.zustand.daten.pruefdaten?.geprueft || {};
    const stamm = String(KE.zustand.datei || "").replace(/\.json$/, "");
    const freiGegeben = (regel, name) => (ausnahmen[regel] || []).includes(`${stamm}:${name}`);
    const befunde = [];
    const melde = (stufe, b, text, feld) =>
      befunde.push({ stufe, art: "Laufweg", text: `${b.name}: ${text}`, feld, uid: b._uid });
    for (const { b, w } of liste) {
      const treffer = KE.laufkacheln(w).filter((f) => gesperrt.has(f.join(",")));
      if (treffer.length && !freiGegeben("statistenweg", b.name))
        melde("rot", b, `Weg über gesperrte Kacheln (${treffer[0]})`, treffer[0]);
      const ende = w.punkte[w.punkte.length - 1];
      if (w.art === "durch" && !amAusgang(ende, szene))
        melde("rot", b, `geht bei (${ende}) fort, dort ist weder Übergang noch Rand`, ende);
      const mitte = mittenImWeg(w, frei, Boolean(b.eigenschaften?.weg));
      if (mitte.length >= MINDEST && !freiGegeben("laufbahn", b.name))
        melde("gelb", b, `läuft ${mitte.length} Felder mitten auf einem schmalen Pfad`, mitte[0]);
      const art = b.eigenschaften?.wegart;
      if (art && !KE.WEGARTEN.includes(art))
        melde("gelb", b, `wegart „${art}“ unbekannt (die App nimmt hin und zurück)`, w.punkte[0]);
    }
    return befunde;
  };

  // In die Prüfampel einhängen (pruefampel.js lädt vorher).
  const pruefe = KE.pruefe;
  KE.pruefe = function (szene, stuecke = KE.platziere(szene)) {
    const befunde = [...pruefe(szene, stuecke), ...KE.laufwegbefunde(szene, stuecke)];
    return befunde.sort((a, b) => (a.stufe === b.stufe ? 0 : a.stufe === "rot" ? -1 : 1));
  };

  // ---- Punkte setzen, Löschen, Abspielen -----------------------------------------------------

  let setzen = null; // { uid, aktion: "anhaengen" | "verschieben" | "einfuegen", index }
  let spiel = null; // { uid, start }

  const ausgewaehlterLaeufer = () => {
    const a = KE.ausgewaehlt();
    return a.length === 1 && a[0].liste === "belebung" && a[0].eintrag.typ === "statist"
      ? a[0].eintrag
      : null;
  };

  /** Der Weg zum Bearbeiten: der vorhandene oder ein neuer, der am Feld des Statisten beginnt. */
  const wegVon = (eintrag) =>
    KE.laufpunkte(eintrag) || { punkte: [[...eintrag.feld]], art: "hin_zurueck", halte: {} };

  /** Ändert den Weg in einem Schritt des Verlaufs. */
  KE.aendereLaufweg = function (eintrag, name, aendern) {
    KE.schritt(name, [KE.zustand.datei], () => {
      const w = wegVon(eintrag);
      const neu = { ...w, punkte: w.punkte.map((p) => [...p]), halte: { ...w.halte } };
      aendern(neu);
      KE.schreibeLaufpunkte(eintrag, neu);
    });
  };

  /** Setzt `von` (erster Punkt) oder `bis` (letzter Punkt) des Statisten auf die Kachel. */
  KE.setzeLaufpunkt = function (eintrag, punkt, feld) {
    KE.aendereLaufweg(eintrag, "Laufweg", (w) => {
      if (punkt === "von") w.punkte[0] = feld;
      else if (w.punkte.length < 2) w.punkte.push(feld);
      else w.punkte[w.punkte.length - 1] = feld;
    });
  };

  /** Punkt anhängen, verschieben, einfügen (nach index) oder löschen. */
  KE.bearbeiteLaufpunkt = function (eintrag, aktion, index, feld) {
    KE.aendereLaufweg(eintrag, "Laufweg", (w) => {
      if (aktion === "anhaengen") w.punkte.push(feld);
      if (aktion === "verschieben") w.punkte[index] = feld;
      if (aktion === "einfuegen") w.punkte.splice(index + 1, 0, feld);
      if (aktion === "loeschen") w.punkte.splice(index, 1);
    });
  };

  /** Löscht den Weg (der Statist steht dann an seinem Feld). */
  KE.loescheLaufweg = function (eintrag) {
    KE.schritt("Laufweg löschen", [KE.zustand.datei], () => KE.schreibeLaufpunkte(eintrag, null));
  };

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

  /** Zeichnet alle Wege der Szene, den ausgewählten mit Nummern, und den abgespielten Statisten. */
  KE.zeichneLaufwege = function (ctx, szene) {
    const auswahl = ausgewaehlterLaeufer();
    const mitte = (v) => v * K + K / 2;
    for (const { b, w } of laeufer(szene)) {
      const gewaehlt = auswahl === b;
      ctx.strokeStyle = gewaehlt ? FARBE : FARBE_LEISE;
      ctx.lineWidth = gewaehlt ? 2 : 1;
      ctx.beginPath();
      for (const [a, z] of KE.laufabschnitte(w)) {
        ctx.moveTo(mitte(a[0]), mitte(a[1]));
        ctx.lineTo(mitte(z[0]), mitte(a[1]));
        ctx.lineTo(mitte(z[0]), mitte(z[1]));
      }
      ctx.stroke();
      if (gewaehlt) {
        ctx.fillStyle = FARBE;
        ctx.font = "8px sans-serif";
        w.punkte.forEach((p, i) => ctx.fillText(String(i + 1), p[0] * K + 2, p[1] * K + 9));
      }
      if (spiel && spiel.uid === b._uid) {
        const lage = KE.laufLage(w, (performance.now() - spiel.start) / MS_JE_S);
        if (!lage) continue; // „durch“: fort
        const [x, y] = lage;
        const marke = { liste: "belebung", eintrag: b, uid: b._uid, x, y, b: K, h: K };
        if (!KE.zeichnePerson(ctx, marke, K)) ctx.fillRect(x + 4, y + 4, K - 8, K - 8);
      }
    }
  };

  // Nach dem Zeichnen der Karte die Wege obendrauf (im Kartenmaßstab).
  const zeichne = KE.zeichne;
  KE.zeichne = function () {
    zeichne();
    const szene = KE.szene();
    if (!szene || KE.zustand.schalter.vorher) return;
    const ctx = document.getElementById("leinwand").getContext("2d");
    const a = KE.zustand.ansicht;
    ctx.save();
    ctx.setTransform(a.zoom, 0, 0, a.zoom, -a.x * a.zoom, -a.y * a.zoom);
    KE.zeichneLaufwege(ctx, szene);
    ctx.restore();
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
      const { aktion, index } = setzen;
      setzen = null;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!eintrag) return;
      KE.bearbeiteLaufpunkt(eintrag, aktion, index, feld);
      KE.meldeAenderung(`Laufweg von ${eintrag.name}: Punkt (${feld})`);
    },
    true,
  );

  /** Bedienfeld „Laufweg“ für einen ausgewählten Statisten (Zeilen je Punkt: laufwegzeilen). */
  KE.laufwegfeld = function (ziel) {
    const eintrag = ausgewaehlterLaeufer();
    if (!eintrag) return;
    const w = KE.laufpunkte(eintrag);
    const box = KE.el("div", "laufwegfeld");
    box.append(KE.el("div", "zwischentitel", "Laufweg"));
    const still = KE.laufStill(w);
    const kopf = still ? "steht (kein Weg)" : `${w.punkte.length} Punkte, ${ARTNAMEN[w.art]}`;
    box.append(KE.el("div", "", kopf));
    const knopf = (eltern, text, tu) => {
      const k = KE.el("button", "", text);
      k.type = "button";
      k.addEventListener("click", tu);
      eltern.append(k);
      return k;
    };
    const warte = (aktion, index, hinweis) => () => {
      setzen = { uid: eintrag._uid, aktion, index };
      KE.status(hinweis);
    };
    if (w) laufwegzeilen(box, eintrag, w, knopf, warte);
    knopf(box, "Punkt anhängen", warte("anhaengen", 0, "Auf die Kachel klicken, die dazukommt."));
    if (!still) {
      knopf(box, "Weg löschen", () => {
        KE.loescheLaufweg(eintrag);
        KE.meldeAenderung(`Laufweg von ${eintrag.name} gelöscht`);
      });
      const an = spiel && spiel.uid === eintrag._uid;
      knopf(box, an ? "Abspielen aus" : "Abspielen", () => KE.spieleLaufweg(eintrag));
    }
    ziel.append(box);
  };

  /** Wegart und je Punkt eine Zeile: Nummer, Feld, Verschieben, Danach einfügen, ×, Halt. */
  function laufwegzeilen(box, eintrag, w, knopf, warte) {
    const art = KE.el("select", "wegart");
    for (const name of KE.WEGARTEN) {
      const o = KE.el("option", "", ARTNAMEN[name]);
      o.value = name;
      o.selected = name === w.art;
      art.append(o);
    }
    art.addEventListener("change", () => {
      KE.aendereLaufweg(eintrag, "Wegart", (neu) => (neu.art = art.value));
      KE.meldeAenderung(`Wegart von ${eintrag.name}: ${ARTNAMEN[art.value]}`);
    });
    box.append(art);
    w.punkte.forEach((p, i) => {
      const zeile = KE.el("div", "laufpunkt", `${i + 1} (${p}) `);
      const neuePosition = `Auf die neue Kachel für Punkt ${i + 1} klicken.`;
      knopf(zeile, "Verschieben", warte("verschieben", i, neuePosition));
      knopf(zeile, "Danach einfügen", warte("einfuegen", i, "Auf die Kachel des neuen Punkts."));
      knopf(zeile, "×", () => {
        KE.bearbeiteLaufpunkt(eintrag, "loeschen", i);
        KE.meldeAenderung(`Laufweg von ${eintrag.name}: Punkt ${i + 1} gelöscht`);
      });
      const halt = KE.el("input", "halt");
      halt.type = "number";
      halt.min = "0";
      halt.title = "Halt in Sekunden (leer: keine Pause, an den Enden die Pause der App)";
      halt.value = w.halte[p.join(",")] ?? "";
      halt.addEventListener("change", () => {
        KE.aendereLaufweg(eintrag, "Halt", (neu) => {
          if (halt.value === "") delete neu.halte[p.join(",")];
          else neu.halte[p.join(",")] = Math.max(0, Number(halt.value));
        });
        KE.meldeAenderung(`Halt an Punkt ${i + 1} von ${eintrag.name}`);
      });
      zeile.append(halt, KE.el("span", "", " s"));
      box.append(zeile);
    });
  }
})(window.KE);
