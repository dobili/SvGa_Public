/*
 * Karteneditor – Heldenprobe (Editor 2.0, Wunsch des Autors, 29.11.2026): „eine Heldenfigur oder
 * einen Platzhalter positionieren, damit ich sehe, wie die Z-Level sind“.
 *
 * Der Held steht pixelgenau auf der Karte (Taste J oder Knopf „Held“, dann ziehen). Er wird mit der
 * Tiefe gezeichnet, die das Spiel ihm an dieser Stelle gibt (heldtiefe.ts über das Bündel
 * apptiefe.js), zwischen den Bildteilen der Karte (tiefe.js, zeichenteile). Das Bedienfeld nennt die
 * Tiefe, welche Bilder ihn verdecken und welche unter ihm liegen, und ob er hier stehen kann.
 * Maße wie in der App (figurbilder.ts, stelleAufKachel): Rahmen 32 × 32, Maßstab 2/3 mal
 * Höhenfaktor (figurhoehen.json), innen mal 4/3; der Ursprung liegt so, dass die Füße (Zeile 30)
 * eine halbe Kachel unter dem Fußpunkt stehen; der Körper ist seit dem 30.11.2026 ein Fußstreifen
 * von 12 × 4 Pixeln unten an den Füßen (heldkoerper.ts), mit Körpertiefe (koerpertiefe.ts: über oder
 * unter dem Streifen 12 Pixel freier Boden, keine Ritzen zwischen zwei Bildern).
 * Begehbar: kein gesperrtes Feld unter dem Körper, gerechnet in Zellen von 4 Pixeln (geometrie.js,
 * fein.js, wie der Dauertest heldtiefe.karten.test.ts der App), dazu Figuren, die immer dastehen.
 */
"use strict";

(function (KE) {
  const K = 16;
  const ZP = 4;
  const RAHMEN = 32;
  const FUSSZEILE = 30; // RAHMEN − GROSS_FUSSRAND (figurbilder.ts)
  const MASSSTAB = 2 / 3; // GROSS_MASSSTAB (weltmassstab.ts)
  const INNEN = 4 / 3; // INNEN_FIGURFAKTOR (weltmassstab.ts)
  // Fußkörper (heldkoerper.ts): halbe Breite, Ober- und Unterkante unter dem Fußpunkt.
  const koerper = () => ({
    halb: window.KE_APP?.KOERPER_HALB ?? 6,
    oben: window.KE_APP?.KOERPER_OBEN ?? 4,
    unten: window.KE_APP?.KOERPER_UNTEN ?? 8,
  });
  KE.koerper = koerper; // auch für die Prüfampel (pruefampel.js)
  const RICHTUNGEN = ["unten", "links", "rechts", "oben"];
  const el = (...a) => KE.el(...a);
  const bilder = {};
  let merker = { schluessel: null, wert: null };

  /** Die Probe der offenen Karte oder null. */
  KE.probe = () => {
    const p = KE.zustand.heldprobe;
    return p && p.datei === KE.zustand.datei ? p : null;
  };

  /** Heldenprobe an (in der Mitte der Ansicht) oder aus. */
  KE.heldprobe = function () {
    const z = KE.zustand;
    if (!z.datei) return;
    if (KE.probe()) {
      z.heldprobe = null;
      return KE.meldeAenderung("Heldenprobe aus");
    }
    const [x, y] = KE.mitte().map(Math.round);
    const figur =
      z.heldprobe?.figur || Object.keys(z.daten.held || {})[0] || "held-0";
    z.heldprobe = { datei: z.datei, x, y, blick: "unten", figur };
    KE.meldeAenderung("Heldenprobe: Held ziehen (pixelgenau), Tiefe rechts");
  };

  /** Maßstab und Bildrechteck des Helden wie getBounds in der App. */
  KE.heldmasse = function (p) {
    const daten = KE.zustand.daten.held?.[p.figur];
    const innen = KE.zustand.nachDatei[p.datei]?.innen;
    const m = MASSSTAB * (daten?.faktor ?? 1) * (innen ? INNEN : 1);
    const seite = RAHMEN * m;
    const oben = p.y - (FUSSZEILE - K / 2 / m) * m;
    return {
      m,
      bild: { x: p.x - seite / 2, y: oben, breite: seite, hoehe: seite },
    };
  };

  /** Ob der Fußkörper (12 × 4 an den Füßen) frei ist und die Körpertiefe reicht; sonst der Grund. */
  function begehbarkeit(szene, stuecke, p) {
    const [b, h] = KE.kartengroesse(szene);
    const k = koerper();
    if (
      p.x - k.halb < 0 ||
      p.y + k.oben < 0 ||
      p.x + k.halb > b ||
      p.y + k.unten > h
    )
      return "am Kartenrand";
    const zellen = KE.grundzellen(szene, stuecke);
    const fest = KE.figurensperren(szene).fest;
    for (let x = Math.floor((p.x - k.halb) / ZP); x * ZP < p.x + k.halb; x++)
      for (
        let y = Math.floor((p.y + k.oben) / ZP);
        y * ZP < p.y + k.unten;
        y++
      ) {
        if (zellen.has(x + "," + y))
          return `gesperrt (Zelle bei ${x * ZP}, ${y * ZP})`;
        if (fest.has(Math.floor(x / 4) + "," + Math.floor(y / 4)))
          return "eine Figur steht hier";
      }
    const frei = (zx, zy) =>
      zx >= 0 &&
      zy >= 0 &&
      zx * ZP < b &&
      zy * ZP < h &&
      !zellen.has(zx + "," + zy);
    if (
      window.KE_APP?.tiefeReicht &&
      !window.KE_APP.tiefeReicht(frei, p.x, p.y)
    )
      return "zu eng: über oder unter den Füßen keine 12 Pixel Boden (Ritze)";
    return null;
  }

  const schneiden = (a, b) =>
    a.x < b.x + b.breite &&
    b.x < a.x + a.breite &&
    a.y < b.y + b.hoehe &&
    b.y < a.y + a.hoehe;

  /** Rechteck eines Bildteils in der Karte. */
  function teilrechteck(t) {
    const a = t.ausschnitt;
    return a
      ? { x: t.s.x + a.x, y: t.s.y + a.y, breite: a.breite, hoehe: a.hoehe }
      : { x: t.s.x, y: t.s.y, breite: t.s.b, hoehe: t.s.h };
  }

  /**
   * Tiefe des Helden und was ihn betrifft: { tiefe, widerspruch, frei (null oder Grund), ueber,
   * unter } (ueber: Bildteile, die ihn verdecken; unter: die er verdeckt), zwischengespeichert.
   */
  KE.heldAuswertung = function (szene, stuecke) {
    const p = KE.probe();
    if (!p || !window.KE_APP) return null;
    const schluessel = JSON.stringify([
      p,
      szene.objekte,
      szene.freigeben,
      szene.freigeben_fein,
      KE.zustand.katalog,
    ]);
    if (merker.schluessel === schluessel) return merker.wert;
    const { bild } = KE.heldmasse(p);
    const moebel = KE.tiefenmoebelDer(szene, stuecke);
    const { tiefe, widerspruch } = window.KE_APP.heldtiefe(
      p.x,
      p.y,
      bild,
      moebel,
      K,
    );
    const ueber = [];
    const unter = [];
    for (const t of KE.zeichenteile(szene, stuecke)) {
      if (t.s.fehlt || !schneiden(teilrechteck(t), bild)) continue;
      (t.tiefe > tiefe ? ueber : unter).push(t);
    }
    const wert = {
      tiefe,
      widerspruch,
      frei: begehbarkeit(szene, stuecke, p),
      ueber,
      unter,
      bild,
    };
    merker = { schluessel, wert };
    return wert;
  };

  /**
   * Zeichenreihenfolge der Karte mit dem Helden: die Bildteile (tiefe.js) und, mit Probe, der Held
   * hinter dem letzten Teil, dessen Tiefe nicht größer ist (im Spiel entsteht er nach den Möbeln
   * und liegt bei gleicher Tiefe darüber).
   */
  KE.zeichenfolge = function (szene, stuecke, sichtbar) {
    const zeigen = new Set(sichtbar.map((s) => s.uid));
    const teile = KE.zeichenteile(szene, stuecke).filter((t) =>
      zeigen.has(t.s.uid),
    );
    const auswertung = KE.heldAuswertung(szene, stuecke);
    if (!auswertung) return teile;
    const stelle = teile.findIndex((t) => t.tiefe > auswertung.tiefe);
    const held = { held: { probe: KE.probe(), auswertung } };
    if (stelle < 0) teile.push(held);
    else teile.splice(stelle, 0, held);
    return teile;
  };

  /** Zeichnet die Bilder der Karte in der Reihenfolge des Spiels, mit Deckkraft (deckkraft.js). */
  KE.zeichneBilder = function (ctx, szene, stuecke, sichtbar) {
    for (const t of KE.zeichenfolge(szene, stuecke, sichtbar)) {
      if (t.held) {
        KE.zeichneHeld(ctx, t.held);
        continue;
      }
      ctx.globalAlpha = KE.deckkraftVon(t.s.eintrag) / 100;
      KE.zeichneTeil(ctx, t);
    }
    ctx.globalAlpha = 1;
  };

  function bildAus(url) {
    if (!url) return null;
    if (!bilder[url]) {
      bilder[url] = new Image();
      bilder[url].onload = () => KE.zeichne();
      bilder[url].src = url;
    }
    return bilder[url].complete && bilder[url].naturalWidth
      ? bilder[url]
      : null;
  }

  /** Der Held als Bild, ohne Bild im Paket als Platzhalter in Figurengröße (Kopf und Körper). */
  KE.zeichneHeld = function (ctx, { probe, auswertung }) {
    const r = auswertung.bild;
    const b = bildAus(
      KE.zustand.daten.held?.[probe.figur]?.bilder?.[probe.blick],
    );
    if (b) return ctx.drawImage(b, r.x, r.y, r.breite, r.hoehe);
    const mitte = probe.x;
    ctx.fillStyle = "#e8a23a";
    ctx.fillRect(mitte - 4, probe.y - 14, 8, 20); // Körper bis zu den Füßen (eine halbe Kachel tiefer)
    ctx.beginPath();
    ctx.arc(mitte, probe.y - 17, 4, 0, Math.PI * 2);
    ctx.fill();
  };

  /** Fußpunkt und Körper der Probe: grün begehbar, rot gesperrt (über allem). */
  KE.zeichneHeldmarke = function (ctx, zoom) {
    const p = KE.probe();
    const a = p && KE.heldAuswertung(KE.szene(), KE.platziere(KE.szene()));
    if (!a) return;
    ctx.strokeStyle = a.frei ? "#ff4d4d" : "#4dff88";
    ctx.lineWidth = 1 / zoom;
    const k = koerper();
    ctx.strokeRect(p.x - k.halb, p.y + k.oben, 2 * k.halb, k.unten - k.oben);
    ctx.beginPath();
    ctx.moveTo(p.x - 3, p.y);
    ctx.lineTo(p.x + 3, p.y);
    ctx.moveTo(p.x, p.y - 3);
    ctx.lineTo(p.x, p.y + 3);
    ctx.stroke();
    // Umriss des Bildes gestrichelt: auch wenn ein Bild den Helden ganz verdeckt, sieht man ihn.
    ctx.setLineDash([2 / zoom, 2 / zoom]);
    ctx.strokeRect(a.bild.x, a.bild.y, a.bild.breite, a.bild.hoehe);
    ctx.setLineDash([]);
  };

  /** Beginnt das Ziehen, wenn der Klick den Helden trifft (Bild oder Körper). */
  KE.heldStart = function (px, py) {
    const p = KE.probe();
    if (!p) return null;
    const { bild } = KE.heldmasse(p);
    const imBild =
      px >= bild.x &&
      px < bild.x + bild.breite &&
      py >= bild.y &&
      py < bild.y + bild.hoehe;
    const halb = koerper().halb;
    const amFuss = Math.abs(px - p.x) <= halb && Math.abs(py - p.y) <= halb;
    return imBild || amFuss
      ? { art: "held", dx: px - p.x, dy: py - p.y }
      : null;
  };

  /** Ziehen: pixelgenau, ohne Einrasten (Wunsch des Autors). */
  KE.heldZiehen = function (ziehen, px, py) {
    const p = KE.probe();
    if (!p) return;
    p.x = Math.round(px - ziehen.dx);
    p.y = Math.round(py - ziehen.dy);
    KE.zeichne();
    KE.zeichnePanel();
  };

  /** Rückt den Helden um dx, dy Pixel (Pfeile im Bedienfeld). */
  function schiebe(dx, dy) {
    const p = KE.probe();
    if (!p) return;
    p.x += dx;
    p.y += dy;
    KE.meldeAenderung();
  }

  const name = (t) => KE.zustand.daten.moebel[t.s.kennung]?.name || t.s.kennung;
  const zahl = (wert) =>
    Number.isInteger(wert) ? String(wert) : wert.toFixed(2);
  function liste(titel, teile) {
    const box = el("div", "heldliste");
    box.append(el("div", "", titel));
    if (!teile.length) box.append(el("div", "leer", "–"));
    for (const t of teile) {
      const zeile = el(
        "button",
        "heldteil",
        `${name(t)} (Tiefe ${zahl(t.tiefe)}${t.ausschnitt ? ", Teil" : ""})`,
      );
      zeile.title = "Dieses Bild auswählen";
      zeile.addEventListener("click", () => {
        KE.zustand.auswahl = new Set([t.s.uid]);
        KE.meldeAenderung();
      });
      box.append(zeile);
    }
    return box;
  }

  /** Bedienfeld der Heldenprobe (oben im Eigenschaftenfeld). */
  KE.heldfeld = function (ziel) {
    const p = KE.probe();
    const a = p && KE.heldAuswertung(KE.szene(), KE.platziere(KE.szene()));
    if (!a) return;
    const box = el("div", "heldfeld");
    box.append(el("div", "titel", "Heldenprobe"));
    box.append(
      el(
        "div",
        "",
        `Fuß (${p.x}, ${p.y}), Kachel (${Math.floor(p.x / K)}, ${Math.floor(p.y / K)})`,
      ),
    );
    box.append(
      el("div", "heldtiefe", `Tiefe des Helden ${zahl(a.tiefe)} (Fuß ${p.y})`),
    );
    box.append(
      el(
        "div",
        a.frei ? "heldgesperrt" : "heldfrei",
        a.frei
          ? `Hier kann er nicht stehen: ${a.frei}`
          : "Hier kann er stehen.",
      ),
    );
    if (a.widerspruch)
      box.append(
        el(
          "div",
          "warnung",
          "Widerspruch: hinter einem Bild und zugleich vor einem tieferen; das Spiel nimmt den Fußpunkt.",
        ),
      );
    box.append(
      liste("Verdeckt den Helden:", a.ueber),
      liste("Liegt unter dem Helden:", a.unter),
    );
    const reihe = el("div", "knopfreihe");
    for (const [dx, dy, z] of [
      [-1, 0, "←"],
      [0, -1, "↑"],
      [0, 1, "↓"],
      [1, 0, "→"],
    ]) {
      const k = el("button", "", z);
      k.title = "Held 1 Pixel verschieben";
      k.addEventListener("click", () => schiebe(dx, dy));
      reihe.append(k);
    }
    const blick = el("select", "heldblick");
    for (const r of RICHTUNGEN)
      blick.append(Object.assign(el("option", "", r), { value: r }));
    blick.value = p.blick;
    blick.title = "Blickrichtung des Helden";
    blick.addEventListener(
      "change",
      () => ((p.blick = blick.value), KE.meldeAenderung()),
    );
    const figur = el("select", "heldfigur");
    for (const f of Object.keys(KE.zustand.daten.held || {}))
      figur.append(
        Object.assign(el("option", "", f === "heldin-0" ? "Heldin" : "Held"), {
          value: f,
        }),
      );
    figur.value = p.figur;
    figur.addEventListener(
      "change",
      () => ((p.figur = figur.value), KE.meldeAenderung()),
    );
    const weg = el("button", "heldweg", "Held wegnehmen");
    weg.addEventListener("click", () => KE.heldprobe());
    reihe.append(blick, figur, weg);
    box.append(reihe);
    ziel.append(box);
  };
})(window.KE);
