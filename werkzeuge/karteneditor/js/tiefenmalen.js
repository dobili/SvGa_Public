/*
 * Karteneditor – Zeichentiefe auf der Karte zeigen und ziehen (Editor 2.0, Wunsch des Autors,
 * 29.11.2026: „im Editor zeigen, wie du es gemacht hast, und editierbar machen“).
 *
 * Mit „Tiefe“ (Taste T) und einem gewählten Bild:
 * - Pixel: rot sperrt (dort steht der Fuß nie), gelb verdeckt den Helden, wenn er dahinter steht
 *   (über der Linie seines Teils), grün liegt unter ihm (unter der Linie, Bodenebene). Das ist die
 *   Klasseneinteilung der Pipeline (bauteilausgabe.pixelklassen) aus den Teilen, die die App rechnet.
 * - Linien: türkis je Bildteil auf seiner Tiefe; gestrichelt, wenn sie aus der Regel der Maske kommt.
 * - Teilbereiche orange, der gewählte gelb mit Ecken; Bodenbereiche (boden_bereiche) grün gestrichelt.
 * Ziehen: Linie hoch und runter, Teilbereich verschieben, an einer Ecke die Größe ändern, nach
 * „+ Teilbereich“ ein neues Rechteck aufziehen. Ein Zug ist ein Schritt (Strg+Z).
 * Warum keine Maske je Pixel: siehe docs/spiel/KARTENEDITOR.md, Abschnitt 6c.
 */
"use strict";

(function (KE) {
  const GREIFEN = 4; // Bildschirmpixel um Linie und Ecke
  const DECKT_AB = 40; // Deckkraft, ab der ein Pixel zählt (wie vordergrund.ts)
  const FARBEN = { s: [255, 60, 60], h: [255, 210, 40], v: [60, 220, 120] };
  const ANTEIL = 0.55;
  const getoent = new Map(); // Schlüssel → Canvas mit den Pixelklassen

  /** Das Stück, an dem die Tiefe gezeigt wird: ein gewähltes Objekt bei „Tiefe“. */
  function aktiv() {
    if (!KE.zustand.schalter.tiefe) return null;
    return KE.tiefenstueck();
  }

  /** Die Bildteile eines Stücks mit Rechteck im Bild und Tiefe (aus der App, tiefe.js). */
  function teileVon(szene, stuecke, s) {
    return KE.zeichenteile(szene, stuecke)
      .filter((t) => t.s.uid === s.uid)
      .map((t) => ({ ...t, r: t.ausschnitt || { x: 0, y: 0, breite: s.b, hoehe: s.h } }));
  }

  /** Gesperrte Zellen (4 px) der App-Angabe im Bild: feine Maske oder Kachelmaske. */
  function sperre(m) {
    const a = m.angabe;
    const zellen = new Set();
    if (!(m.kollision ?? a.kollision)) return zellen;
    if (a.maske_fein)
      a.maske_fein.forEach((z, y) =>
        [...z].forEach((c, x) => c === "#" && zellen.add(x + "," + y)),
      );
    else
      for (const [x, y] of KE.maskenfelder(a))
        for (let i = 0; i < 16; i++)
          zellen.add(x * 4 + (i % 4) + "," + (y * 4 + Math.floor(i / 4)));
    return zellen;
  }

  /** Canvas mit den Pixelklassen eines ungeformten Bildes (zwischengespeichert). */
  function toenung(s, teile) {
    const roh = KE.zustand.daten.moebel[s.kennung];
    const pixel = roh && KE.bildpixel(roh.bild);
    const e = s.eintrag;
    // Skaliert oder gespiegelt (ohne Drehung und Zuschnitt): im Katalogbild gerechnet, dann wie das
    // Bild gezeichnet; die Sperre ist die Kontur des Katalogs, die mit dem Bild wächst (massstab.js).
    const nurSkaliert = !((e.drehung || 0) % 360) && !KE.zuschnittVon(e);
    const m0 = teile[0]?.m;
    if (!pixel || !m0 || (KE.hatForm(e) && !nurSkaliert)) return null;
    const f = KE.hatForm(e) ? s.b / pixel.width : 1;
    const m = f === 1 ? m0 : { ...m0, angabe: KE.appKatalog(s.kennung) };
    const schluessel = JSON.stringify([
      s.kennung,
      s.y,
      f,
      teile.map((t) => [t.r, t.tiefe]),
      m.angabe.maske_fein,
      m.angabe.maske,
    ]);
    if (getoent.has(schluessel)) return getoent.get(schluessel);
    const c = document.createElement("canvas");
    c.width = pixel.width;
    c.height = pixel.height;
    const ctx = c.getContext("2d");
    const bild = ctx.createImageData(c.width, c.height);
    const zu = sperre(m);
    const boden = (KE.hatForm(e) ? [] : m.angabe.boden_bereiche || []).map(([x0, y0, x1, y1]) => ({
      x: x0,
      y: y0,
      breite: x1 - x0,
      hoehe: y1 - y0,
    }));
    const drin = (r, x, y) => x >= r.x && x < r.x + r.breite && y >= r.y && y < r.y + r.hoehe;
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        if (pixel.data[i + 3] < DECKT_AB) continue;
        const teil = teile.find((t) => drin(t.r, x * f, y * f));
        const linie = teil ? (teil.tiefe - s.y) / f : Infinity;
        const klasse = zu.has(Math.floor(x / 4) + "," + Math.floor(y / 4))
          ? "s"
          : y >= linie || boden.some((r) => drin(r, x, y))
            ? "v"
            : "h";
        [bild.data[i], bild.data[i + 1], bild.data[i + 2]] = FARBEN[klasse];
        bild.data[i + 3] = 255 * ANTEIL;
      }
    ctx.putImageData(bild, 0, 0);
    getoent.set(schluessel, c);
    return c;
  }

  function strich(ctx, zoom, farbe, gestrichelt) {
    ctx.strokeStyle = farbe;
    ctx.lineWidth = 1.5 / zoom;
    ctx.setLineDash(gestrichelt ? [4 / zoom, 3 / zoom] : []);
  }

  /** Zeichnet Pixelklassen, Linien und Rechtecke des gewählten Bildes (zeichnen.js). */
  KE.zeichneTiefe = function (ctx, szene, stuecke, zoom) {
    const s = aktiv();
    if (!s || !window.KE_APP) return;
    const teile = teileVon(szene, stuecke, s);
    const bild = toenung(s, teile);
    if (bild) {
      ctx.save();
      ctx.translate(s.x + (s.eintrag.spiegeln ? s.b : 0), s.y);
      ctx.scale(s.eintrag.spiegeln ? -1 : 1, 1);
      ctx.drawImage(bild, 0, 0, s.b, s.h);
      ctx.restore();
    }
    const w = KE.tiefeVon(s.eintrag);
    for (const t of teile) {
      const y = t.tiefe;
      if (y < s.y - 2 || y > s.y + s.h + 32) continue; // Boden, Wand: keine Linie im Bild
      strich(ctx, zoom, "#2fe0e0", t.ausschnitt ? false : w.sortierlinie === null);
      ctx.beginPath();
      ctx.moveTo(s.x + t.r.x, y);
      ctx.lineTo(s.x + t.r.x + t.r.breite, y);
      ctx.stroke();
    }
    const geformt = KE.hatForm(s.eintrag);
    w.teilbereiche.forEach((b, i) => {
      if (geformt) return;
      const [x0, y0, x1, y1] = b.rechteck;
      const gewaehlt = KE.zustand.tiefeTeil === i;
      strich(ctx, zoom, gewaehlt ? "#ffe14d" : "#ff9a3c", !gewaehlt);
      ctx.strokeRect(s.x + x0, s.y + y0, x1 - x0, y1 - y0);
      if (gewaehlt)
        for (const [x, y] of ecken(b))
          ctx.fillRect(s.x + x - 2 / zoom, s.y + y - 2 / zoom, 4 / zoom, 4 / zoom);
    });
    for (const [x0, y0, x1, y1] of geformt
      ? []
      : KE.zustand.daten.moebel[s.kennung]?.boden_bereiche || []) {
      strich(ctx, zoom, "#4dff88", true);
      ctx.strokeRect(s.x + x0, s.y + y0, x1 - x0, y1 - y0);
    }
    if (KE.zustand.tiefeZug?.neu) {
      const r = KE.zustand.tiefeZug.neu;
      strich(ctx, zoom, "#ffe14d", false);
      ctx.strokeRect(s.x + r[0], s.y + r[1], r[2] - r[0], r[3] - r[1]);
    }
    ctx.setLineDash([]);
  };

  const ecken = (b) => {
    const [x0, y0, x1, y1] = b.rechteck;
    return [
      [x0, y0],
      [x1, y0],
      [x0, y1],
      [x1, y1],
    ];
  };

  /** Was unter dem Klick liegt: Linie, Ecke, Teilbereich, neues Rechteck oder nichts. */
  function greife(s, w, teile, px, py, zoom) {
    const nah = GREIFEN / zoom;
    const lx = px - s.x;
    const ly = py - s.y;
    const sel = KE.zustand.tiefeTeil;
    const b = sel !== null ? w.teilbereiche[sel] : null;
    const ecke = b
      ? ecken(b).findIndex(([x, y]) => Math.abs(lx - x) <= nah && Math.abs(ly - y) <= nah)
      : -1;
    if (ecke >= 0) return { typ: "ecke", teil: sel, ecke };
    const innen = (t) => lx >= t.r.x && lx < t.r.x + t.r.breite;
    const linie = teile.find((t) => innen(t) && Math.abs(py - t.tiefe) <= nah);
    if (linie) {
      const nummer = w.teilbereiche.findIndex(
        (tb) =>
          JSON.stringify(tb.rechteck) ===
          JSON.stringify([
            linie.r.x,
            linie.r.y,
            linie.r.x + linie.r.breite,
            linie.r.y + linie.r.hoehe,
          ]),
      );
      const eigeneLinie = nummer >= 0 && typeof w.teilbereiche[nummer].sortierlinie === "number";
      return { typ: "linie", teil: eigeneLinie ? nummer : -1 };
    }
    if (KE.zustand.tiefeAufziehen && lx >= 0 && ly >= 0 && lx <= s.b && ly <= s.h)
      return { typ: "neu" };
    const drin = w.teilbereiche.findIndex(
      ({ rechteck: r }) => lx >= r[0] && lx < r[2] && ly >= r[1] && ly < r[3],
    );
    return drin >= 0 ? { typ: "teil", teil: drin } : null;
  }

  /** Beginnt einen Zug auf der Karte; null, wenn der Klick nichts der Tiefe trifft. */
  KE.tiefeStart = function (ereignis, px, py) {
    const s = aktiv();
    if (!s || KE.hatForm(s.eintrag) || !window.KE_APP) return null;
    const szene = KE.szene();
    const w = KE.tiefeVon(s.eintrag);
    const g = greife(
      s,
      w,
      teileVon(szene, KE.platziere(szene), s),
      px,
      py,
      KE.zustand.ansicht.zoom,
    );
    if (!g) return null;
    if (g.typ === "teil" || g.typ === "ecke") KE.zustand.tiefeTeil = g.teil;
    const geltung = KE.zustand.tiefeGeltung;
    const dateien = geltung === "katalog" ? [KE.KATALOG] : [KE.zustand.datei];
    const zug = {
      art: "tiefe",
      ...g,
      s,
      w,
      start: KE.kopie(w),
      px,
      py,
      geltung,
      vorher: KE.schnappschuss(dateien),
    };
    if (g.typ === "neu")
      KE.zustand.tiefeZug = { neu: [px - s.x, py - s.y, px - s.x, py - s.y].map(Math.round) };
    return zug;
  };

  const klemme = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));

  /** Zieht Linie, Ecke oder Teilbereich (Pixel des Bildes, ganzzahlig, im Bild). */
  KE.tiefeZiehen = function (zug, px, py) {
    const { s, start } = zug;
    const w = KE.kopie(start);
    const dx = Math.round(px - zug.px);
    const dy = Math.round(py - zug.py);
    if (zug.typ === "neu") {
      KE.zustand.tiefeZug.neu = [zug.px - s.x, zug.py - s.y, px - s.x, py - s.y].map(Math.round);
      return KE.zeichne();
    }
    if (zug.typ === "linie") {
      const tb = zug.teil >= 0 ? w.teilbereiche[zug.teil] : null;
      const basis = tb
        ? tb.sortierlinie
        : (start.sortierlinie ??
          Math.round(
            KE.zeichenteile(KE.szene(), KE.platziere(KE.szene())).find(
              (t) => t.s.uid === s.uid && !t.ausschnitt,
            )?.tiefe - s.y,
          ));
      const neu = klemme(basis + dy, 0, s.h + 16);
      if (tb) tb.sortierlinie = neu;
      else ((w.sortierlinie = neu), (w.boden = false));
    } else {
      const r = w.teilbereiche[zug.teil].rechteck;
      if (zug.typ === "teil") {
        const bx = klemme(dx, -r[0], s.b - r[2]);
        const by = klemme(dy, -r[1], s.h - r[3]);
        [r[0], r[1], r[2], r[3]] = [r[0] + bx, r[1] + by, r[2] + bx, r[3] + by];
      } else {
        const [ix, iy] = [
          [0, 1],
          [2, 1],
          [0, 3],
          [2, 3],
        ][zug.ecke];
        r[ix] = klemme(r[ix] + dx, 0, s.b);
        r[iy] = klemme(r[iy] + dy, 0, s.h);
      }
    }
    KE.schreibeTiefe(s.eintrag, w, zug.geltung);
    KE.zeichne();
  };

  /** Schließt den Zug als Schritt ab; ein aufgezogenes Rechteck wird ein neuer Teilbereich. */
  KE.tiefeEnde = function (zug) {
    if (zug.typ === "neu") {
      const [ax, ay, bx, by] = KE.zustand.tiefeZug.neu;
      KE.zustand.tiefeZug = null;
      KE.zustand.tiefeAufziehen = false;
      const r = [
        klemme(Math.min(ax, bx), 0, zug.s.b),
        klemme(Math.min(ay, by), 0, zug.s.h),
        klemme(Math.max(ax, bx), 0, zug.s.b),
        klemme(Math.max(ay, by), 0, zug.s.h),
      ];
      if (r[2] - r[0] < 2 || r[3] - r[1] < 2)
        return KE.status("Teilbereich zu klein, nichts angelegt.");
      const w = KE.kopie(zug.start);
      w.teilbereiche.push({ rechteck: r, sortierlinie: r[3] });
      KE.schreibeTiefe(zug.s.eintrag, w, zug.geltung);
      KE.zustand.tiefeTeil = w.teilbereiche.length - 1;
    }
    KE.schrittAbschliessen(
      zug.typ === "neu" ? "Teilbereich angelegt" : "Tiefe gezogen",
      zug.vorher,
    );
  };
})(window.KE);
