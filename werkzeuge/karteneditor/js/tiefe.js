/*
 * Karteneditor – Zeichentiefe wie im Spiel (Editor 2.0, Wunsch des Autors, 29.11.2026: „ob der Held
 * an einer Stelle vor oder hinter dem Asset liegen würde“).
 *
 * Warum so: Die Regel selbst kommt aus der App (js/apptiefe.js, gebündelt aus
 * app/src/abenteuer/oberwelt/editortiefe.ts, global KE_APP). Diese Datei baut daraus nur das
 * Tiled-Objekt, das der Kartenbau für ein Objekt der Szene schreiben würde (pipeline/abenteuer/
 * kartentiled.py: tiefe, kollision, Form, eigene Maske, Tiefe der Stelle), und gibt es an
 * KE_APP.moebellage wie die App (moebel.ts). Dass das Tiled-Objekt gleich ist, prüft der Test
 * app/src/abenteuer/oberwelt/editortiefe.karten.test.ts über alle Karten.
 * Dazu: Tiefe je Katalogeintrag, die der Autor hier ändert (zustand.katalog, Geltung „Katalog“), und
 * die Zeichenreihenfolge der Bildteile für zeichnen.js (Teilbereiche mit eigener Tiefe).
 */
"use strict";

(function (KE) {
  const K = 16;
  /** Felder der Katalogangabe, die die App für Lage, Kollision und Tiefe liest (moebel.json). */
  KE.APP_FELDER = [
    "breite",
    "hoehe",
    "kollision",
    "art",
    "maske",
    "maske_fein",
    "frei_unten",
    "sortierlinie",
    "ebene",
    "teilbereiche",
    "boden_bereiche",
  ];
  /** Tiefenfelder, die der Autor im Katalog ändert (katalogfeld.HANDTIEFE_FELDER). */
  KE.TIEFENFELDER = ["sortierlinie", "ebene", "teilbereiche"];
  const app = () => window.KE_APP;

  /** Die Tiefe eines Katalogeintrags: geänderte Fassung (zustand.katalog) oder die des Pakets. */
  KE.katalogtiefe = function (kennung) {
    const neu = KE.zustand.katalog?.[kennung];
    const roh = KE.zustand.daten.moebel[kennung] || {};
    const quelle = neu || roh;
    const tiefe = {};
    for (const f of KE.TIEFENFELDER)
      if (quelle[f] !== undefined && quelle[f] !== null) tiefe[f] = quelle[f];
    return tiefe;
  };

  /** Die Katalogangabe so, wie die App sie aus moebel.json liest, mit geänderter Tiefe. */
  KE.appKatalog = function (kennung) {
    const roh = KE.zustand.daten.moebel[kennung];
    if (!roh) return null;
    const angabe = {};
    for (const f of KE.APP_FELDER) if (roh[f] !== undefined) angabe[f] = roh[f];
    // Die Art aus dem Katalog des privaten Repositorys kennt die App nicht (editorkatalog.py).
    if (roh.art_katalog) delete angabe.art;
    for (const f of KE.TIEFENFELDER) delete angabe[f];
    return { ...angabe, ...KE.katalogtiefe(kennung) };
  };

  /** Ob ein Objekt auf der Bodenebene liegt: `bodenebene` der Stelle, sonst der Katalog. */
  KE.istBodenebene = function (e) {
    if (typeof e.bodenebene === "boolean") return e.bodenebene;
    return KE.katalogtiefe(e.moebel).ebene === "boden";
  };

  const ZP = 4; // Pixel je Zelle (kollisionfein.ZP)
  const Z = K / ZP; // Zellen je Kachelkante

  /** Zellen „x,y“, die ein Pixelrechteck berührt (kollisionfein.zellen_im_rechteck). */
  function zellenImRechteck(px, py, b, h) {
    const aus = [];
    for (let x = Math.floor(px / ZP); x <= Math.floor((px + b - 1) / ZP); x++)
      for (let y = Math.floor(py / ZP); y <= Math.floor((py + h - 1) / ZP); y++)
        aus.push(x + "," + y);
    return aus;
  }

  /** Gesperrte Zellen relativ zur Ecke (kollisionfein.maskenzellen): feine Maske oder Kachelmaske. */
  function maskenzellen(a) {
    if (Array.isArray(a.maske_fein)) {
      const z = [];
      a.maske_fein.forEach((r, y) => [...r].forEach((c, x) => c === "#" && z.push([x, y])));
      return z;
    }
    const z = [];
    for (const [a0, b0] of KE.maskenfelder(a))
      for (let i = 0; i < Z; i++) for (let j = 0; j < Z; j++) z.push([a0 * Z + i, b0 * Z + j]);
    return z;
  }

  /** Grobe Freigaben (kollisionspinsel.gib_frei): Maskenkacheln, die eine Freigabe berühren, fallen weg. */
  function gibFrei(s, a, frei) {
    const zellen = KE.maskenfelder(a);
    const bleiben = zellen.filter(
      ([x, y]) => !KE.beruehrt(s.x + x * K, s.y + y * K).some((k) => frei.has(k)),
    );
    if (bleiben.length === zellen.length) return null;
    const drin = new Set(bleiben.map(([x, y]) => x + "," + y));
    const spalten = Math.max(1, Math.floor(s.b / K));
    const reihen = Math.max(1, Math.floor(s.h / K));
    const maske = Array.from({ length: reihen }, (_, y) =>
      Array.from({ length: spalten }, (_, x) => (drin.has(x + "," + y) ? "#" : ".")).join(""),
    );
    const neu = { ...a, maske };
    if (Array.isArray(a.maske_fein))
      neu.maske_fein = a.maske_fein.map((z, y) =>
        [...z]
          .map((c, x) => (drin.has(Math.floor(x / Z) + "," + Math.floor(y / Z)) ? c : "."))
          .join(""),
      );
    return neu;
  }

  /** Feine Freigaben (kollisionfein.gib_frei_fein): Zellen, die eine freie Zelle berühren, fallen weg. */
  function gibFreiFein(s, a, freiZellen) {
    const lokal = maskenzellen(a);
    const welt = (c, r) => zellenImRechteck(s.x + c * ZP, s.y + r * ZP, ZP, ZP);
    const freieKacheln = new Set([...freiZellen].map(KE.kachelVonZelle));
    const kacheln = lokal.flatMap(([c, r]) => welt(c, r)).map(KE.kachelVonZelle);
    if (!kacheln.some((k) => freieKacheln.has(k))) return null;
    const bleiben = lokal.filter(([c, r]) => !welt(c, r).some((z) => freiZellen.has(z)));
    if (bleiben.length === lokal.length) return null;
    const drin = new Set(bleiben.map(([x, y]) => x + "," + y));
    const breite = Math.max(Math.max(1, Math.floor(s.b / K)) * Z, ...bleiben.map(([x]) => x + 1));
    const hoehe = Math.max(Math.max(1, Math.floor(s.h / K)) * Z, ...bleiben.map(([, y]) => y + 1));
    const fein = Array.from({ length: hoehe }, (_, y) =>
      Array.from({ length: breite }, (_, x) => (drin.has(x + "," + y) ? "#" : ".")).join(""),
    );
    return { ...a, maske_fein: fein, maske: KE.grobAusFein(fein) };
  }

  /**
   * Die Masken eines Stücks nach dem Kollisionspinsel, wie der Kartenbau (gib_frei, dann
   * gib_frei_fein); null, wenn der Pinsel nichts wegnimmt.
   */
  function nachPinsel(s, frei, freiZellen) {
    if (!s.kollision) return null;
    let a = s.angabe;
    let geaendert = false;
    for (const [menge, schritt] of [
      [frei, gibFrei],
      [freiZellen, gibFreiFein],
    ]) {
      const neu = menge.size ? schritt(s, a, menge) : null;
      if (neu) [a, geaendert] = [neu, true];
    }
    return geaendert ? a : null;
  }

  const eig = (name, value) => ({ name, value });

  /** Formfelder als Tiled-Eigenschaften (objektform.formeigenschaften), nur mit Form. */
  function formeigenschaften(e) {
    if (!KE.hatForm(e)) return [];
    const aus = [];
    if ("drehung" in e) aus.push(eig("drehung", Math.trunc(Number(e.drehung))));
    if ("spiegeln" in e) aus.push(eig("spiegeln", !!e.spiegeln));
    if ("massstab" in e) aus.push(eig("massstab", Number(e.massstab)));
    const z = KE.zuschnittVon(e);
    if ("zuschnitt" in e && z) aus.push(eig("zuschnitt", z.join(",")));
    return aus;
  }

  /** Tiefe der Stelle als Tiled-Eigenschaften (pipeline/abenteuer/objekttiefe.eigenschaften). */
  function tiefeneigenschaften(e) {
    const aus = [];
    if ("sortierlinie" in e) aus.push(eig("sortierlinie", Math.trunc(Number(e.sortierlinie))));
    if ("teilbereiche" in e) aus.push(eig("teilbereiche", JSON.stringify(e.teilbereiche)));
    if ("bodenebene" in e) aus.push(eig("bodenebene", !!e.bodenebene));
    return aus;
  }

  /**
   * Das Tiled-Objekt eines Stücks, wie kartentiled.tiled es schreibt: { name, x, y, properties }.
   * frei: Kacheln „x,y“ der Freigaben des Kollisionspinsels (gib_frei).
   */
  KE.tiledObjekt = function (s, frei = new Set(), wenn = null, freiZellen = new Set()) {
    const e = s.eintrag;
    const a = s.angabe;
    const props = [eig("tiefe", s.tiefe), eig("kollision", s.kollision)];
    props.push(...formeigenschaften(e), ...tiefeneigenschaften(e));
    const amObjekt = Array.isArray(a.maske_fein) && (Array.isArray(e.maske_fein) || KE.hatForm(e));
    const skaliert = s.kollision && Array.isArray(a.maske) && Number(e.massstab ?? 1) !== 1;
    let maske = Array.isArray(e.maske) || amObjekt || skaliert ? a.maske : null;
    let fein = amObjekt ? a.maske_fein : null;
    const neu = nachPinsel(s, frei, freiZellen);
    if (neu) {
      maske = neu.maske;
      if (Array.isArray(neu.maske_fein)) fein = neu.maske_fein;
    }
    if (maske) props.push(eig("maske", maske.join("/")));
    if (fein) props.push(eig("maske_fein", fein.join("/")));
    const deckkraft = KE.deckkraftVon(e);
    if (deckkraft !== 100) props.push(eig("deckkraft", deckkraft));
    if (wenn) props.push(eig("wenn", wenn));
    if (wenn && e.sofort) props.push(eig("sofort", true)); // erscheint im Gespräch (sofortmoebel.ts)
    return { name: s.kennung, x: s.x, y: s.y, properties: props };
  };

  /**
   * Alle Objekte der Szene als Tiled-Objekte in der Reihenfolge der Szene (wie der Kartenbau), dazu
   * das Stück. Unbekannte Möbel fehlen wie in der Karte.
   */
  KE.tiledObjekte = function (szene, stuecke = KE.platziere(szene)) {
    const frei = KE.pinselmengen(szene).freigeben;
    const freiZellen = new Set(
      [...KE.feinlisten(szene).freigeben].flatMap(([k, m]) => KE.zellenDerMaske(k, m)),
    );
    const wennVon = new Map(); // id → Bedingung; was auf einem bedingten Möbel steht, erbt sie
    return stuecke
      .filter((s) => !s.fehlt)
      .sort((a, b) => a.index - b.index)
      .map((s) => {
        const e = s.eintrag;
        const wenn = e.wenn || (e.auf !== undefined ? wennVon.get(e.auf) : null) || null;
        if (wenn) wennVon.set(s.id, wenn);
        return { s, objekt: KE.tiledObjekt(s, frei, wenn, freiZellen) };
      });
  };

  /** So knapp liegt eine Auflage über der Unterlage (heldtiefe.AUFLAGE_STUFE, kleiner als KNAPP). */
  const AUFLAGE_STUFE = 0.001;
  const TAUSENDSTEL = 1000;
  const aufTausendstel = (wert) => Math.round(wert * TAUSENDSTEL) / TAUSENDSTEL;

  /**
   * Tiefe eines Gegenstands `auf` einer Unterlage wie der Kartenbau (heldtiefe.auflagetiefe): knapp
   * (AUFLAGE_STUFE) über der höchsten Tiefe, mit der die App die Unterlage zeichnet (Sortierlinie,
   * Teilbereiche); mit `fuss` (Fußpunkt der Auflage) nur die Bildteile, in denen er steht. Trifft
   * sie die eigene Vorgabe (Bildunterkante), eine Stufe mehr. Warum knapp: Eine Figur vor der
   * Unterlage hebt die App nur um KNAPP (0,01) über sie; mit „+ 1“ deckte die Auflage ihren Kopf
   * (pipeline/abenteuer/objektgruppen.py, 3.12.2026).
   * Beispiel: Kaffeemaschine auf dem Buffet (Linie 16, y 35) → 51,001 statt 60.
   */
  KE.auflagetiefe = function (basis, eigeneVorgabe, fuss = null) {
    let hoechste = basis.tiefe;
    if (app() && !basis.fehlt) {
      const m = app().moebellage(
        basis.kennung,
        KE.appKatalog(basis.kennung),
        KE.tiledObjekt(basis),
      );
      const teile = app().bildteile(m, K);
      const darin = (t) =>
        fuss !== null &&
        fuss[0] >= basis.x + t.ausschnitt.x &&
        fuss[0] < basis.x + t.ausschnitt.x + t.ausschnitt.breite &&
        fuss[1] >= basis.y + t.ausschnitt.y &&
        fuss[1] < basis.y + t.ausschnitt.y + t.ausschnitt.hoehe;
      const unterFuss = teile.filter(darin);
      hoechste = Math.max(...(unterFuss.length ? unterFuss : teile).map((t) => t.tiefe));
    }
    const tiefe = aufTausendstel(hoechste + AUFLAGE_STUFE);
    return tiefe === eigeneVorgabe ? aufTausendstel(tiefe + AUFLAGE_STUFE) : tiefe;
  };

  /** Die Möbel der Szene so, wie die App sie aufstellt (moebellage.ts), je Stück. */
  KE.appMoebel = function (szene, stuecke = KE.platziere(szene)) {
    return KE.tiledObjekte(szene, stuecke).map(({ s, objekt }) => ({
      s,
      m: app().moebellage(s.kennung, KE.appKatalog(s.kennung), objekt),
    }));
  };

  /**
   * Zeichenreihenfolge wie Phaser: je Bildteil (teilbereiche.ts) ein Eintrag mit Tiefe, sortiert
   * nach Tiefe, bei Gleichstand in der Reihenfolge der Karte. Ausgabe: [{ s, ausschnitt, tiefe }];
   * `ausschnitt` null für das ganze Bild, sonst ein Rechteck im ungeformten Bild.
   */
  KE.zeichenteile = (szene, stuecke) => merke("teile", szene, () => zeichenteile(szene, stuecke));
  function zeichenteile(szene, stuecke) {
    if (!app())
      return stuecke.map((s) => ({ s, ausschnitt: null, tiefe: s.tiefe, reihe: s.index }));
    const teile = [];
    for (const s of stuecke.filter((st) => st.fehlt))
      teile.push({ s, ausschnitt: null, tiefe: s.tiefe, reihe: s.index, teil: 0 });
    for (const { s, m } of KE.appMoebel(szene, stuecke)) {
      app()
        .bildteile(m, K)
        .forEach((t, i) =>
          teile.push({
            s,
            m,
            ausschnitt: t.ganz ? null : t.ausschnitt,
            tiefe: t.tiefe,
            reihe: s.index,
            teil: i,
          }),
        );
    }
    return teile.sort((a, b) => a.tiefe - b.tiefe || a.reihe - b.reihe || a.teil - b.teil);
  }

  /** Ein Bildteil (zeichenteile): ganz oder nur das Rechteck seines Teilbereichs (zeichnen.js). */
  KE.zeichneTeil = function (ctx, t) {
    if (!t.ausschnitt) return KE.zeichneStueck(ctx, t.s);
    const a = t.ausschnitt;
    ctx.save();
    ctx.beginPath();
    ctx.rect(t.s.x + a.x, t.s.y + a.y, a.breite, a.hoehe);
    ctx.clip();
    KE.zeichneStueck(ctx, t.s);
    ctx.restore();
  };

  /** Die Angaben der Heldtiefe (heldtiefe.ts, wie tiefenmoebelAus in der Szene des Spiels). */
  KE.tiefenmoebelDer = (szene, stuecke) =>
    merke("moebel", szene, () =>
      app().tiefenmoebel(
        KE.appMoebel(szene, stuecke).flatMap(({ m }) => app().tiefenquellen(m, K)),
        K,
      ),
    );

  /**
   * Zwischenspeicher je Szene und Stand: Teile und Heldtiefe werden bei jedem Bild gebraucht (Ziehen),
   * ändern sich aber nur mit Objekten, Pinsel oder Katalogtiefe.
   */
  const speicher = new Map();
  function merke(art, szene, rechne) {
    const z = KE.zustand;
    const schluessel = JSON.stringify([
      z.datei,
      szene.objekte,
      szene.freigeben,
      szene.freigeben_fein,
      z.katalog,
    ]);
    const alt = speicher.get(art);
    if (alt && alt.schluessel === schluessel) return alt.wert;
    const wert = rechne();
    speicher.set(art, { schluessel, wert });
    return wert;
  }

  /** Tiefe je Katalogeintrag, die vom Paket abweicht: { Möbel: { vorher, nachher } } (export.js). */
  KE.katalogaenderungen = function () {
    const aus = {};
    for (const [kennung, nachher] of Object.entries(KE.zustand.katalog || {})) {
      const roh = KE.zustand.daten.moebel[kennung] || {};
      const vorher = Object.fromEntries(KE.TIEFENFELDER.map((f) => [f, roh[f] ?? null]));
      if (JSON.stringify(vorher) !== JSON.stringify(nachher)) aus[kennung] = { vorher, nachher };
    }
    return aus;
  };

  /**
   * Die Tiefe, die für ein Objekt gilt, zum Bearbeiten: { sortierlinie (oder null), boden,
   * teilbereiche } und woher sie kommt (`eigene`: Felder der Stelle, objekttiefe.py).
   */
  KE.tiefeVon = function (e) {
    const k = KE.katalogtiefe(e.moebel);
    return {
      sortierlinie: "sortierlinie" in e ? e.sortierlinie : (k.sortierlinie ?? null),
      boden: typeof e.bodenebene === "boolean" ? e.bodenebene : k.ebene === "boden",
      teilbereiche: KE.kopie("teilbereiche" in e ? e.teilbereiche : k.teilbereiche || []),
      eigene: ["sortierlinie", "teilbereiche", "bodenebene"].filter((f) => f in e),
    };
  };

  /**
   * Schreibt Tiefenwerte ohne Verlaufsschritt (Ziehen; aendereTiefe macht den Schritt). Geltung
   * „katalog“: zustand.katalog für das Möbel; „stelle“: Felder am Eintrag, nur wo sie vom Katalog
   * abweichen (gleiche Werte fallen weg, damit die Szene sauber bleibt).
   */
  KE.schreibeTiefe = function (e, w, geltung) {
    const linie = Number.isFinite(w.sortierlinie) ? Math.round(w.sortierlinie) : null;
    if (geltung === "katalog") {
      KE.zustand.katalog[e.moebel] = {
        sortierlinie: linie,
        ebene: w.boden ? "boden" : null,
        teilbereiche: w.teilbereiche.length ? KE.kopie(w.teilbereiche) : null,
      };
      return;
    }
    const k = KE.katalogtiefe(e.moebel);
    if (linie === (k.sortierlinie ?? null)) delete e.sortierlinie;
    else if (linie === null)
      delete e.sortierlinie; // ohne Linie an der Stelle: die des Katalogs bleibt
    else e.sortierlinie = linie;
    if (w.boden === (k.ebene === "boden")) delete e.bodenebene;
    else e.bodenebene = !!w.boden;
    if (JSON.stringify(w.teilbereiche) === JSON.stringify(k.teilbereiche || []))
      delete e.teilbereiche;
    else e.teilbereiche = KE.kopie(w.teilbereiche);
  };

  /** Ändert die Tiefe eines Objekts als ein Schritt (Rückgängig). tu bekommt eine Kopie der Werte. */
  KE.aendereTiefe = function (name, e, geltung, tu) {
    const w = KE.tiefeVon(e);
    tu(w);
    const dateien = geltung === "katalog" ? [KE.KATALOG] : [KE.zustand.datei];
    KE.schritt(name, dateien, () => KE.schreibeTiefe(e, w, geltung));
  };
})(window.KE);
