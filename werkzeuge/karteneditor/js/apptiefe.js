/*
 * Karteneditor – Tiefenregel der App (ERZEUGT, nicht von Hand ändern).
 * Quelle: app/src/abenteuer/oberwelt/editortiefe.ts (zeichentiefe.ts, teilbereiche.ts,
 * heldtiefe.ts, moebelform.ts, objekttiefe.ts), gebündelt mit app/skripte/editortiefe.mjs.
 * Warum: Editor und Spiel sollen die Tiefe des Helden nie verschieden rechnen; der Test
 * app/src/abenteuer/oberwelt/editortiefe.test.ts prüft, dass diese Datei zum Code der App passt.
 */
"use strict";
var KE_APP = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // src/abenteuer/oberwelt/editortiefe.ts
  var editortiefe_exports = {};
  __export(editortiefe_exports, {
    BODENTIEFE: () => BODENTIEFE,
    KOERPER_HALB: () => KOERPER_HALB,
    KOERPER_OBEN: () => KOERPER_OBEN,
    KOERPER_UNTEN: () => KOERPER_UNTEN,
    bildteile: () => bildteile,
    blockZur: () => blockZur,
    bodenbereiche: () => bodenbereiche,
    erfuellt: () => erfuellt,
    formAus: () => formAus,
    geformtAusObjekt: () => geformtAusObjekt,
    hatForm: () => hatForm,
    hatKollision: () => hatKollision,
    heldtiefe: () => heldtiefe,
    mitObjekttiefe: () => mitObjekttiefe,
    moebellage: () => moebellage,
    moebeltiefe: () => moebeltiefe,
    objekttiefeAus: () => objekttiefeAus,
    personenDerFiguren: () => personenDerFiguren,
    sortierlinie: () => sortierlinie,
    stehtDahinter: () => stehtDahinter,
    tiefeReicht: () => tiefeReicht,
    tiefenmoebel: () => tiefenmoebel,
    tiefenquellen: () => tiefenquellen,
    zeichentiefe: () => zeichentiefe
  });

  // src/abenteuer/oberwelt/feinsperren.ts
  var ZELLEN = 4;
  var REIHENTRENNER = "/";
  function feineMaskeAus(eigenschaften) {
    const wert = eigenschaften?.find((e) => e.name === "maske_fein")?.value;
    return typeof wert === "string" && /^[#./]+$/.test(wert) ? wert.split(REIHENTRENNER) : void 0;
  }
  function zellrechtecke(raster, zelle) {
    const fertig = [];
    let offen = /* @__PURE__ */ new Map();
    raster.forEach((zeile, reihe) => {
      const naechste = /* @__PURE__ */ new Map();
      for (const [anfang, ende] of laeufe(zeile)) {
        const schluessel = `${anfang},${ende}`;
        const alt = offen.get(schluessel);
        naechste.set(
          schluessel,
          alt ? { ...alt, h: alt.h + zelle } : { x: anfang * zelle, y: reihe * zelle, b: (ende - anfang) * zelle, h: zelle }
        );
        offen.delete(schluessel);
      }
      fertig.push(...offen.values());
      offen = naechste;
    });
    return [...fertig, ...offen.values()];
  }
  function laeufe(zeile) {
    const ergebnis = [];
    let anfang = -1;
    for (let i = 0; i <= zeile.length; i++) {
      const zu = zeile[i] === "#";
      if (zu && anfang < 0) anfang = i;
      if (!zu && anfang >= 0) {
        ergebnis.push([anfang, i]);
        anfang = -1;
      }
    }
    return ergebnis;
  }
  function moebelRechtecke(ort, maskeFein, kachel) {
    return zellrechtecke(maskeFein, kachel / ZELLEN).map((r) => ({
      ...r,
      x: r.x + ort.x,
      y: r.y + ort.y
    }));
  }

  // src/abenteuer/oberwelt/moebelzuschnitt.ts
  var KACHEL = 16;
  var SEITEN = 4;
  function zuschnittAus(wert) {
    if (typeof wert !== "string") return void 0;
    const teile = wert.split(",").map((t) => Math.max(0, Math.trunc(Number(t))));
    if (teile.length !== SEITEN || teile.some((t) => !Number.isFinite(t))) return void 0;
    if (!teile.some((t) => t > 0)) return void 0;
    return [teile[0] ?? 0, teile[1] ?? 0, teile[2] ?? 0, teile[3] ?? 0];
  }
  function beschnitteneGroesse(breite, hoehe, z) {
    return [Math.max(1, breite - z[0] - z[2]), Math.max(1, hoehe - z[1] - z[3])];
  }
  function zuschnittRaster(breite, hoehe) {
    return [Math.max(1, Math.ceil(breite / KACHEL)), Math.max(1, Math.ceil(hoehe / KACHEL))];
  }
  function standardmaske(spalten, reihen, freiUnten = 0) {
    const oben = reihen > 1 ? 1 : 0;
    return Array.from(
      { length: reihen },
      (_, y) => (y >= oben && y < reihen - freiUnten ? "#" : ".").repeat(spalten)
    );
  }
  function katalogmaske(breite, hoehe, maske, freiUnten) {
    const spalten = Math.max(1, Math.floor(breite / KACHEL));
    const reihen = Math.max(1, Math.floor(hoehe / KACHEL));
    if (!maske) return standardmaske(spalten, reihen, freiUnten);
    return Array.from(
      { length: reihen },
      (_, y) => (maske[y] ?? "").padEnd(spalten, ".").slice(0, spalten)
    );
  }
  function beruehrte(anfang, laenge, versatz, anzahl) {
    const links = Math.max(0, anfang - versatz);
    const rechts = Math.min(laenge, anfang + KACHEL - versatz);
    const liste = [];
    if (rechts <= links) return liste;
    const ende = Math.min(anzahl, Math.floor((rechts - 1) / KACHEL) + 1);
    for (let i = Math.floor(links / KACHEL); i < ende; i++) liste.push(i);
    return liste;
  }
  function beschneideMaske(maske, z, breite, hoehe) {
    const [spalten, reihen] = zuschnittRaster(breite, hoehe);
    const neu = Array.from({ length: reihen }, () => Array(spalten).fill("."));
    maske.forEach(
      (zeile, y) => [...zeile].forEach((zeichen, x) => {
        if (zeichen !== "#") return;
        for (const ny of beruehrte(y * KACHEL, hoehe, z[1], reihen))
          for (const nx of beruehrte(x * KACHEL, breite, z[0], spalten)) {
            const reihe = neu[ny];
            if (reihe) reihe[nx] = "#";
          }
      })
    );
    return neu.map((r) => r.join(""));
  }
  function beschnitten(angabe, z) {
    const [breite, hoehe] = beschnitteneGroesse(angabe.breite, angabe.hoehe, z);
    const { frei_unten: freiUnten, ...rest } = angabe;
    const katalog = katalogmaske(angabe.breite, angabe.hoehe, angabe.maske, freiUnten ?? 0);
    const maske = beschneideMaske(katalog, z, breite, hoehe);
    return { ...rest, breite, hoehe, maske };
  }

  // src/abenteuer/oberwelt/objekttiefe.ts
  var ECKEN = 4;
  function istTeilbereich(wert) {
    if (typeof wert !== "object" || wert === null) return false;
    const b = wert;
    const rechteck = b.rechteck;
    if (!Array.isArray(rechteck) || rechteck.length !== ECKEN) return false;
    if (!rechteck.every((z) => typeof z === "number")) return false;
    if (b.sortierlinie !== void 0 && typeof b.sortierlinie !== "number") return false;
    return b.ebene === void 0 || typeof b.ebene === "string";
  }
  function teilbereicheAus(text) {
    const wert = JSON.parse(text);
    if (!Array.isArray(wert) || !wert.every(istTeilbereich)) {
      throw new Error(`Eigenschaft teilbereiche ungültig: ${text}`);
    }
    return wert;
  }
  function objekttiefeAus(eigenschaften) {
    const wert = (n) => eigenschaften?.find((e) => e.name === n)?.value;
    const linie = wert("sortierlinie");
    const bereiche = wert("teilbereiche");
    const boden = wert("bodenebene");
    return {
      ...typeof linie === "number" ? { sortierlinie: linie } : {},
      ...typeof bereiche === "string" ? { teilbereiche: teilbereicheAus(bereiche) } : {},
      ...typeof boden === "boolean" ? { bodenebene: boden } : {}
    };
  }
  function mitObjekttiefe(angabe, tiefe) {
    if (Object.keys(tiefe).length === 0) return angabe;
    const { ebene, ...ohneEbene } = angabe;
    const bleibt = tiefe.bodenebene === false ? void 0 : tiefe.bodenebene ? "boden" : ebene;
    return {
      ...ohneEbene,
      ...bleibt === void 0 ? {} : { ebene: bleibt },
      ...tiefe.sortierlinie === void 0 ? {} : { sortierlinie: tiefe.sortierlinie },
      ...tiefe.teilbereiche === void 0 ? {} : { teilbereiche: tiefe.teilbereiche }
    };
  }

  // src/abenteuer/oberwelt/moebelform.ts
  var KACHEL2 = 16;
  var NEUTRAL = { drehung: 0, spiegeln: false, massstab: 1 };
  function formAus(eigenschaften) {
    const wert = (n) => eigenschaften?.find((e) => e.name === n)?.value;
    const drehung = wert("drehung");
    const massstab = wert("massstab");
    const zuschnitt = zuschnittAus(wert("zuschnitt"));
    return {
      drehung: typeof drehung === "number" ? (drehung % 360 + 360) % 360 : 0,
      spiegeln: wert("spiegeln") === true,
      massstab: typeof massstab === "number" && massstab > 0 ? massstab : 1,
      ...zuschnitt ? { zuschnitt } : {}
    };
  }
  function hatForm(form) {
    return form.drehung !== NEUTRAL.drehung || form.spiegeln || form.massstab !== NEUTRAL.massstab || form.zuschnitt !== void 0;
  }
  function wirksameGroesse(breite, hoehe, form) {
    const b = Math.max(1, Math.round(breite * form.massstab));
    const h = Math.max(1, Math.round(hoehe * form.massstab));
    return form.drehung % 180 === 90 ? [h, b] : [b, h];
  }
  function dreheMaske(maske, spalten, reihen, drehung, spiegeln) {
    let raster = [];
    for (let y = 0; y < reihen; y++)
      raster.push((maske[y] ?? "").padEnd(spalten, ".").slice(0, spalten));
    if (spiegeln) raster = raster.map((z) => [...z].reverse().join(""));
    for (let n = 0; n < Math.floor(drehung / 90); n++) {
      const alt = raster;
      raster = [...alt[0] ?? ""].map(
        (_, x) => alt.map((_z, y) => alt[alt.length - 1 - y]?.[x] ?? ".").join("")
      );
    }
    return raster;
  }
  function geformt(angabe, form) {
    if (!hatForm(form)) return angabe;
    if (form.zuschnitt) return geformtBeschnitten(angabe, form);
    const [breite, hoehe] = wirksameGroesse(angabe.breite, angabe.hoehe, form);
    const { maske, frei_unten: freiUnten, ...rest } = angabe;
    const spalten = Math.max(1, Math.floor(angabe.breite / KACHEL2));
    const reihen = Math.max(1, Math.floor(angabe.hoehe / KACHEL2));
    const neueMaske = maske && form.massstab === 1 ? dreheMaske(maske, spalten, reihen, form.drehung, form.spiegeln) : void 0;
    return {
      ...rest,
      breite,
      hoehe,
      ...neueMaske ? { maske: neueMaske } : {},
      ...freiUnten !== void 0 && form.drehung === 0 ? { frei_unten: freiUnten } : {}
    };
  }
  function geformtBeschnitten(roh, form) {
    const angabe = form.zuschnitt ? beschnitten(roh, form.zuschnitt) : roh;
    const [breite, hoehe] = wirksameGroesse(angabe.breite, angabe.hoehe, form);
    const [b, h] = wirksameGroesse(angabe.breite, angabe.hoehe, {
      ...NEUTRAL,
      massstab: form.massstab
    });
    const [spalten, reihen] = zuschnittRaster(b, h);
    const grund = (form.massstab === 1 ? angabe.maske : void 0) ?? standardmaske(spalten, reihen);
    const maske = dreheMaske(grund, spalten, reihen, form.drehung, form.spiegeln);
    return { ...angabe, breite, hoehe, maske };
  }
  function ohneFeineMaske(angabe) {
    return Object.fromEntries(Object.entries(angabe).filter(([k]) => k !== "maske_fein"));
  }
  var REIHENTRENNER2 = "/";
  function geformtAusObjekt(angabe, eigenschaften) {
    const form = formAus(eigenschaften);
    const maske = eigenschaften?.find((e) => e.name === "maske")?.value;
    const roh = geformt(angabe, form);
    const katalogFein = roh.maske_fein && !hatForm(form) && typeof maske !== "string";
    const geformte = roh.maske_fein && !katalogFein ? ohneFeineMaske(roh) : roh;
    const mitMaske = typeof maske === "string" ? { ...geformte, maske: maske.split(REIHENTRENNER2) } : geformte;
    const fein = feineMaskeAus(eigenschaften);
    const ergebnis = fein ? { ...mitMaske, maske_fein: fein } : mitMaske;
    return mitObjekttiefe(ergebnis, objekttiefeAus(eigenschaften));
  }
  var DECKKRAFT_STUFEN = [25, 50, 75, 100];
  var VOLL = 100;
  function deckkraftAus(eigenschaften) {
    const wert = eigenschaften?.find((e) => e.name === "deckkraft")?.value;
    return typeof wert === "number" && DECKKRAFT_STUFEN.includes(wert) ? wert / VOLL : 1;
  }

  // src/abenteuer/oberwelt/heldkoerper.ts
  var KOERPER_BREITE = 12;
  var KOERPER_HALB = KOERPER_BREITE / 2;
  var KOERPER_HOEHE = 4;
  var KOERPER_UNTEN = 8;
  var KOERPER_OBEN = KOERPER_UNTEN - KOERPER_HOEHE;
  var KOERPER_MITTE = KOERPER_OBEN + KOERPER_HOEHE / 2;
  var FUSSFLAECHE = {
    x: -KOERPER_HALB,
    y: KOERPER_OBEN,
    breite: KOERPER_BREITE,
    hoehe: KOERPER_HOEHE
  };
  var ZELLE_PX = 4;
  var KOERPER_ZELLEN = {
    breite: KOERPER_BREITE / ZELLE_PX,
    hoehe: KOERPER_HOEHE / ZELLE_PX
  };

  // src/abenteuer/oberwelt/sitzrichtung.ts
  var REIHENFOLGE = ["rechts", "oben", "links", "unten"];
  var STANDBILD_VORN = REIHENFOLGE.indexOf("unten");
  var VIERTELDREHUNG = Math.PI / 2;

  // src/abenteuer/oberwelt/zeichentiefe.ts
  var BODENTIEFE = 1;
  var ZUSCHNITT_OBEN = 1;
  var HAENGETIEFE = 9e4;
  var HAENGEWORTE = ["Lichterkette", "Banner", "Wimpel", "Girlande"];
  function istHaengeteil(name) {
    return HAENGEWORTE.some((wort) => name.includes(wort));
  }
  function sortierlinie(m) {
    const linie = m.angabe.sortierlinie;
    if (typeof linie !== "number" || m.form && m.form.drehung !== 0) return void 0;
    const oben = m.form?.zuschnitt?.[ZUSCHNITT_OBEN] ?? 0;
    return m.y + Math.max(0, linie - oben) * (m.form?.massstab ?? 1);
  }
  function zeichentiefe(m, kachel) {
    if (istHaengeteil(m.name)) return HAENGETIEFE;
    if (m.angabe.ebene === "boden") return BODENTIEFE;
    const linie = sortierlinie(m);
    if (linie !== void 0) return linie;
    const unten = m.y + m.angabe.hoehe - kachel / 2;
    const maske = m.angabe.maske;
    if (!maske) return unten;
    const letzte = (passt) => maske.reduce((gefunden, zeile, reihe2) => passt(zeile) ? reihe2 : gefunden, -1);
    const letzteVolle = letzte((zeile) => zeile.length > 0 && !zeile.includes("."));
    const reihe = letzteVolle >= 0 ? letzteVolle : letzte((zeile) => zeile.includes("#"));
    if (reihe < 0) return unten;
    return Math.min(unten, m.y + (reihe + 1) * kachel - kachel / 2);
  }
  function moebeltiefe(m, kachel) {
    if (istHaengeteil(m.name)) return HAENGETIEFE;
    const vorgabe = m.y + m.angabe.hoehe - kachel / 2;
    if (m.tiefe === void 0 || m.tiefe === vorgabe) return zeichentiefe(m, kachel);
    return m.tiefe;
  }

  // src/abenteuer/oberwelt/begehbar.ts
  function hatKollision(eigenschaften) {
    const wert = eigenschaften?.find((e) => e.name === "kollision")?.value;
    return typeof wert === "boolean" ? wert : void 0;
  }
  function sperreRechteck(ziel, r, kachel) {
    for (let y = Math.floor(r.y / kachel); y * kachel < r.y + r.h; y++) {
      for (let x = Math.floor(r.x / kachel); x * kachel < r.x + r.b; x++) ziel.add(`${x},${y}`);
    }
  }
  function sperreMoebel(ziel, ort, angabe, kachel, raster = kachel) {
    if (angabe.maske_fein) {
      for (const r of moebelRechtecke(ort, angabe.maske_fein, kachel))
        sperreRechteck(ziel, r, raster);
      return;
    }
    if (angabe.maske) {
      angabe.maske.forEach((zeile, reihe) => {
        [...zeile].forEach((zeichen, spalte) => {
          if (zeichen !== "#") return;
          const x = ort.x + spalte * kachel;
          sperreRechteck(ziel, { x, y: ort.y + reihe * kachel, b: kachel, h: kachel }, raster);
        });
      });
      return;
    }
    const oben = angabe.hoehe > kachel ? kachel : 0;
    const hoehe = angabe.hoehe - oben - (angabe.frei_unten ?? 0) * kachel;
    if (hoehe <= 0) return;
    sperreRechteck(ziel, { x: ort.x, y: ort.y + oben, b: angabe.breite, h: hoehe }, raster);
  }

  // src/abenteuer/oberwelt/koerpertiefe.ts
  var KOERPERTIEFE = 12;
  var ZELLE = 4;
  function tiefeReicht(frei, x, y) {
    const links = Math.floor((x - KOERPER_HALB) / ZELLE);
    const rechts = Math.ceil((x + KOERPER_HALB) / ZELLE) - 1;
    const zu = (zy) => {
      for (let zx = links; zx <= rechts; zx++) if (!frei(zx, zy)) return true;
      return false;
    };
    const oben = y + KOERPER_OBEN;
    const unten = y + KOERPER_UNTEN;
    const ersteReihe = Math.floor(oben / ZELLE);
    const letzteReihe = Math.ceil(unten / ZELLE) - 1;
    for (let r = ersteReihe; r <= letzteReihe; r++) if (zu(r)) return true;
    let decke = -Infinity;
    for (let r = ersteReihe - 1; (r + 1) * ZELLE > unten - KOERPERTIEFE; r--) {
      if (zu(r)) {
        decke = (r + 1) * ZELLE;
        break;
      }
    }
    let boden = Infinity;
    for (let r = letzteReihe + 1; r * ZELLE < oben + KOERPERTIEFE; r++) {
      if (zu(r)) {
        boden = r * ZELLE;
        break;
      }
    }
    return boden - decke >= KOERPERTIEFE;
  }

  // src/abenteuer/oberwelt/teilbereiche.ts
  function abziehen(r, weg) {
    const [x0, y0, x1, y1] = r;
    const [wx0, wy0, wx1, wy1] = weg;
    if (wx0 >= x1 || wx1 <= x0 || wy0 >= y1 || wy1 <= y0) return [r];
    const teile = [];
    if (y0 < wy0) teile.push([x0, y0, x1, wy0]);
    if (wy1 < y1) teile.push([x0, wy1, x1, y1]);
    const oben = Math.max(y0, wy0);
    const unten = Math.min(y1, wy1);
    if (x0 < wx0) teile.push([x0, oben, wx0, unten]);
    if (wx1 < x1) teile.push([wx1, oben, x1, unten]);
    return teile;
  }
  function ausschnitt([x0, y0, x1, y1]) {
    return { x: x0, y: y0, breite: x1 - x0, hoehe: y1 - y0 };
  }
  function tiefeIstVorgabe(m, kachel) {
    if (m.tiefe === void 0 || m.tiefe === m.y + m.angabe.hoehe - kachel / 2) return true;
    const flach = m.angabe.ebene === "boden" || !m.angabe.kollision;
    return flach && m.tiefe === BODENTIEFE;
  }
  function reinerMassstab(m) {
    if (!m.form) return 1;
    const { drehung, spiegeln, zuschnitt, massstab } = m.form;
    return drehung === 0 && !spiegeln && !zuschnitt ? massstab : null;
  }
  function geltende(m, kachel) {
    const bereiche = m.angabe.teilbereiche;
    if (!bereiche || bereiche.length === 0 || reinerMassstab(m) === null) return [];
    return tiefeIstVorgabe(m, kachel) ? bereiche : [];
  }
  function bildteile(m, kachel) {
    const tiefe = moebeltiefe(m, kachel);
    const { breite, hoehe } = m.angabe;
    const bereiche = geltende(m, kachel);
    if (bereiche.length === 0) {
      return [{ ausschnitt: { x: 0, y: 0, breite, hoehe }, tiefe, ganz: true }];
    }
    const massstab = reinerMassstab(m) ?? 1;
    const [b1, h1] = [breite, hoehe].map((n) => Math.ceil(n / massstab) * massstab);
    let rest = [[0, 0, b1, h1]];
    const teile = [];
    for (const b of bereiche) {
      const [x0, y0, x1, y1] = b.rechteck.map((n) => n * massstab);
      const r = [Math.max(0, x0), Math.max(0, y0), Math.min(b1, x1), Math.min(h1, y1)];
      if (r[2] <= r[0] || r[3] <= r[1]) continue;
      rest = rest.flatMap((s) => abziehen(s, r));
      const eigene = b.ebene === "boden" ? BODENTIEFE : typeof b.sortierlinie === "number" ? m.y + b.sortierlinie * massstab : tiefe;
      const linie = b.ebene !== "boden" && typeof b.sortierlinie === "number";
      teile.push({
        ausschnitt: ausschnitt(r),
        tiefe: eigene,
        ganz: false,
        ...linie ? { linie } : {}
      });
    }
    return [...teile, ...rest.map((r) => ({ ausschnitt: ausschnitt(r), tiefe, ganz: false }))];
  }
  function bodenbereiche(m) {
    const bereiche = m.angabe.boden_bereiche;
    const massstab = reinerMassstab(m);
    if (!bereiche || massstab === null) return [];
    const skaliert = bereiche.map((b) => b.map((n) => n * massstab));
    return skaliert.map(([x0, y0, x1, y1]) => ({
      x: m.x + x0,
      y: m.y + y0,
      breite: x1 - x0,
      hoehe: y1 - y0
    }));
  }

  // src/abenteuer/oberwelt/heldtiefe.ts
  var KNAPP = 0.01;
  var OHNE_SEITENREGEL = /* @__PURE__ */ new Set(["baum"]);
  function tiefenquellen(m, kachel, sichtbar) {
    const boden = bodenbereiche(m);
    const mitBoden = { ...boden.length > 0 ? { boden } : {}, ...sichtbar ? { sichtbar } : {} };
    return bildteile(m, kachel).map((t) => {
      const b = t.linie ? sichtbar ? { sichtbar } : {} : mitBoden;
      return t.ganz ? { ...m, tiefe: t.tiefe, ...b } : {
        ...m,
        tiefe: t.tiefe,
        ausschnitt: t.ausschnitt,
        ...b,
        ...t.linie ? {} : { rest: true }
      };
    });
  }
  function imAusschnitt(sx, sy, zelle, r) {
    if (!r) return true;
    const mx = (sx + 0.5) * zelle;
    const my = (sy + 0.5) * zelle;
    return mx >= r.x && mx < r.x + r.breite && my >= r.y && my < r.y + r.hoehe;
  }
  function tiefenmoebel(quellen, kachel) {
    const zelle = kachel / ZELLEN;
    const ergebnis = [];
    for (const q of quellen) {
      if (!(q.kollision ?? q.angabe.kollision) || OHNE_SEITENREGEL.has(q.angabe.art ?? "")) continue;
      const zellen = /* @__PURE__ */ new Set();
      sperreMoebel(zellen, q, q.angabe, kachel, zelle);
      const a = q.ausschnitt;
      const rahmen = a ? { x: q.x + a.x, y: q.y + a.y, breite: a.breite, hoehe: a.hoehe } : { x: q.x, y: q.y, breite: q.angabe.breite, hoehe: q.angabe.hoehe };
      const bild = q.sichtbar ? schnitt(rahmen, q.sichtbar) : rahmen;
      if (!bild) continue;
      const unterkante = /* @__PURE__ */ new Map();
      const ganz = /* @__PURE__ */ new Map();
      let oberkante = Infinity;
      for (const k of zellen) {
        const [sx, sy] = k.split(",").map(Number);
        oberkante = Math.min(oberkante, sy * zelle);
        ganz.set(sx, Math.max(ganz.get(sx) ?? 0, (sy + 1) * zelle));
        if (!imAusschnitt(sx, sy, zelle, a && rahmen)) continue;
        unterkante.set(sx, Math.max(unterkante.get(sx) ?? 0, (sy + 1) * zelle));
      }
      if (unterkante.size === 0) continue;
      const boden = q.boden ? { boden: q.boden } : {};
      const teil = a && q.rest ? { ganzUnterkante: ganz } : {};
      ergebnis.push({ name: q.name, tiefe: q.tiefe, bild, unterkante, oberkante, ...boden, ...teil });
    }
    return ergebnis;
  }
  function schnitt(a, b) {
    const [x, y] = [Math.max(a.x, b.x), Math.max(a.y, b.y)];
    const breite = Math.min(a.x + a.breite, b.x + b.breite) - x;
    const hoehe = Math.min(a.y + a.hoehe, b.y + b.hoehe) - y;
    return breite > 0 && hoehe > 0 ? { x, y, breite, hoehe } : null;
  }
  function schneiden(a, b) {
    return a.x < b.x + b.breite && b.x < a.x + a.breite && a.y < b.y + b.hoehe && b.y < a.y + a.hoehe;
  }
  function stehtDahinter(m, x, y, kachel) {
    const zelle = kachel / ZELLEN;
    const unten = y + KOERPER_UNTEN;
    if (unten <= m.oberkante) return true;
    const spalten = [];
    for (let s = Math.floor((x - KOERPER_HALB) / zelle); s * zelle < x + KOERPER_HALB; s++) {
      spalten.push(s);
    }
    const eigen = spalten.some((s) => m.unterkante.has(s));
    const kanten = eigen || !m.ganzUnterkante ? m.unterkante : m.ganzUnterkante;
    return spalten.some((s) => (kanten.get(s) ?? -Infinity) > unten);
  }
  function aufDemBoden(m, x, y) {
    return (m.boden ?? []).some(
      (r) => x >= r.x && x < r.x + r.breite && y >= r.y && y < r.y + r.hoehe
    );
  }
  function heldtiefe(x, y, bild, moebel, kachel) {
    const sichtbar = { ...bild, hoehe: Math.min(bild.hoehe, y + KOERPER_UNTEN - bild.y) };
    const vorn = [];
    const hinten = [];
    for (const m of moebel) {
      if (aufDemBoden(m, x, y)) vorn.push(m);
      else if (m.tiefe < y || !schneiden(sichtbar, m.bild)) continue;
      else (stehtDahinter(m, x, y, kachel) ? hinten : vorn).push(m);
    }
    const ueber = Math.max(...vorn.map((m) => m.tiefe));
    const unter = Math.min(...hinten.map((m) => m.tiefe));
    if (ueber === -Infinity) return { tiefe: y, widerspruch: false };
    if (ueber === unter) {
      const teile = new Set(hinten.filter((m) => m.tiefe === unter).map((m) => m.name));
      const einBild = vorn.some((m) => m.tiefe === ueber && teile.has(m.name));
      return { tiefe: einBild ? unter - KNAPP : ueber + KNAPP, widerspruch: false };
    }
    if (ueber > unter) return { tiefe: y, widerspruch: true };
    return { tiefe: Math.min(ueber + KNAPP, (ueber + unter) / 2), widerspruch: false };
  }

  // src/abenteuer/oberwelt/moebellage.ts
  function moebellage(name, roh, o) {
    const form = formAus(o.properties);
    const eigen = (n) => o.properties?.find((e) => e.name === n)?.value;
    const tiefe = eigen("tiefe");
    const kollision = eigen("kollision");
    const deckkraft = deckkraftAus(o.properties);
    return {
      name,
      x: o.x ?? 0,
      y: o.y ?? 0,
      angabe: geformtAusObjekt(roh, o.properties),
      ...hatForm(form) ? { form } : {},
      ...typeof tiefe === "number" ? { tiefe } : {},
      ...typeof kollision === "boolean" ? { kollision } : {},
      ...deckkraft < 1 ? { deckkraft } : {},
      ...eigen("verborgen") === true ? { verborgen: true } : {}
    };
  }

  // src/abenteuer/regeln/bedingung.ts
  var ZEICHEN = /\s*(\(|\)|==|!=|>=|<=|>|<|"[^"]*"|-?\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)/y;
  var VERGLEICHE = ["==", "!=", ">=", "<=", ">", "<"];
  var WORTWERTE = {
    wahr: true,
    true: true,
    falsch: false,
    false: false
  };
  function zerlege(text) {
    const zeichen = [];
    ZEICHEN.lastIndex = 0;
    while (ZEICHEN.lastIndex < text.length) {
      if (text.slice(ZEICHEN.lastIndex).trim() === "") break;
      const start = ZEICHEN.lastIndex;
      const treffer = ZEICHEN.exec(text);
      if (!treffer?.[1]) throw new Error(`Bedingung „${text}“: unlesbar ab Stelle ${start}`);
      zeichen.push(treffer[1]);
    }
    return zeichen;
  }
  function wertAus(zeichen, text) {
    if (zeichen.startsWith('"')) return zeichen.slice(1, -1);
    if (/^-?\d/.test(zeichen)) return Number(zeichen);
    const wort = WORTWERTE[zeichen];
    if (wort === void 0) throw new Error(`Bedingung „${text}“: „${zeichen}“ ist kein Wert`);
    return wort;
  }
  function vergleiche(links, op, rechts) {
    const leer = typeof rechts === "number" ? 0 : typeof rechts === "string" ? "" : false;
    const l = links === void 0 || links === null ? leer : links;
    if (op === "==") return l === rechts;
    if (op === "!=") return l !== rechts;
    if (typeof l !== "number" || typeof rechts !== "number") return false;
    if (op === ">=") return l >= rechts;
    if (op === "<=") return l <= rechts;
    return op === ">" ? l > rechts : l < rechts;
  }
  var Leser = class {
    constructor(zeichen, text, variablen) {
      __publicField(this, "zeichen", zeichen);
      __publicField(this, "text", text);
      __publicField(this, "variablen", variablen);
      __publicField(this, "i", 0);
    }
    ganz() {
      const wert = this.oder();
      if (this.i < this.zeichen.length) this.fehler(`unerwartet „${this.zeichen[this.i]}“`);
      return wert;
    }
    oder() {
      let wert = this.und();
      while (this.zeichen[this.i] === "oder") {
        this.i++;
        const rechts = this.und();
        wert = wert || rechts;
      }
      return wert;
    }
    und() {
      let wert = this.nicht();
      while (this.zeichen[this.i] === "und") {
        this.i++;
        const rechts = this.nicht();
        wert = wert && rechts;
      }
      return wert;
    }
    nicht() {
      if (this.zeichen[this.i] !== "nicht") return this.einfach();
      this.i++;
      return !this.nicht();
    }
    einfach() {
      const z = this.zeichen[this.i++];
      if (z === "(") {
        const wert = this.oder();
        if (this.zeichen[this.i++] !== ")") this.fehler("„)“ fehlt");
        return wert;
      }
      if (!z || !/^[A-Za-z_]/.test(z) || z in WORTWERTE) this.fehler("Variable erwartet");
      const name = z ?? "";
      const op = this.zeichen[this.i];
      if (!op || !VERGLEICHE.includes(op)) return Boolean(this.variablen[name]);
      this.i++;
      const rechts = this.zeichen[this.i++];
      if (rechts === void 0) this.fehler("Wert fehlt");
      return vergleiche(this.variablen[name], op, wertAus(rechts ?? "", this.text));
    }
    fehler(was) {
      throw new Error(`Bedingung „${this.text}“: ${was}`);
    }
  };
  function erfuellt(bedingung, variablen) {
    return new Leser(zerlege(bedingung), bedingung, variablen).ganz();
  }

  // src/abenteuer/regeln/spieluhr.ts
  var MINUTEN_JE_STUNDE = 60;
  var STUNDEN_JE_TAG = 24;
  var MINUTEN_JE_TAG = MINUTEN_JE_STUNDE * STUNDEN_JE_TAG;
  var START_SPIELMINUTE = 8 * MINUTEN_JE_STUNDE;

  // src/abenteuer/regeln/ohnesitzbild.json
  var ohnesitzbild_default = {
    erklaerung: "Personen ohne Stuhlbild: stehen neben dem Stuhl (figurenzustaende_ablauf.py)",
    personen: {}
  };

  // src/abenteuer/regeln/tagesablauf.ts
  var STUNDEN_JE_TAG2 = 24;
  function imBlock(block, stunde) {
    const laenge = (block.bis - block.von + STUNDEN_JE_TAG2) % STUNDEN_JE_TAG2 || STUNDEN_JE_TAG2;
    return (stunde - block.von + STUNDEN_JE_TAG2) % STUNDEN_JE_TAG2 < laenge;
  }
  function blockZur(ablauf, stunde, variablen = {}) {
    const gilt = (b) => b.wenn === void 0 || erfuellt(b.wenn, variablen);
    return ablauf?.bloecke?.find((b) => imBlock(b, stunde) && gilt(b)) ?? null;
  }
  function bildname(sprite) {
    return sprite.slice(sprite.lastIndexOf("/") + 1).replace(/\.png$/, "");
  }
  function personenDerFiguren(figuren, ablaeufe) {
    const nachBild = /* @__PURE__ */ new Map();
    for (const f of figuren) {
      const name = f.kennung.slice(f.kennung.indexOf(".") + 1);
      if (ablaeufe.figuren[name]) nachBild.set(bildname(f.sprite), name);
    }
    const zuordnung = /* @__PURE__ */ new Map();
    for (const f of figuren) {
      const person = nachBild.get(bildname(f.sprite));
      if (person) zuordnung.set(f.kennung.slice(f.kennung.indexOf(".") + 1), person);
    }
    return zuordnung;
  }
  var OHNE_SITZBILD = ohnesitzbild_default.personen;
  return __toCommonJS(editortiefe_exports);
})();
