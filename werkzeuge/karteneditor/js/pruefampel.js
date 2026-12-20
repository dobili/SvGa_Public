/*
 * Karteneditor – Prüfampel (Stufe 2 im Dashboard, Wunsch des Autors, 20.12.2026): Was an der
 * bearbeiteten Karte nicht stimmt, sofort und mit Sprung zur Stelle.
 *
 * Warum: Bisher zeigten erst die Dauertests der Pipeline nach dem Rücklauf, dass ein verschobenes
 * Möbel einen Durchgang zustellt oder eine Ankunft auf eine Sperre legt. Die Ampel rechnet dieselben
 * Regeln im Editor auf dem Stand der Arbeitskopie (Kollision fein wie heldprobe.js, Ankunft wie
 * ankunft.js, Übergänge aus orte.json wie uebergaenge.js):
 * - Übergang mit Gegenseite (uebergangssicht/hauptweg): Ziel da, Zielkarte im Paket, Gegenauslöser
 *   auf der Zielkarte, dessen Ziel zurückführt (sonst gelb).
 * - Ankunft auf freiem Feld (ankunftsfeld.py): das Ankunftsfeld jedes Übergangs ist begehbar für
 *   den Fußkörper (12 × 4, heldkoerper.ts).
 * - Durchgangsmitte (durchgangsmitte.py): Auf einer Kachel jedes Übergangs steht der Fußkörper
 *   mit 2 Pixeln Luft je Seite, die Mitte nicht dicht am Rand der Kachel.
 * - Erreichbar (durchlass.py): Von jeder Ankunft aus erreicht der Held, Schritt für Schritt in
 *   2 Pixeln, jeden Auslöser (Übergang: darauf; sonst bis 1 Feld daneben, ausloeserebene.ts) und
 *   jede Figur (bis 1 Feld daneben).
 * - Fußmatte (fussmatte.py): innen 6 (±1) Pixel unter der Oberkante ihrer Tür, darunter ebene −2,
 *   die Tür mit 75 % Deckkraft. Sichtbare Ränder liefert das Paket (pruefdaten.masse).
 * - Proportionen (proportionen.py): deckende Bildhöhe mal Maßstab durch Figurhöhe im Band der Art.
 *   Band und Bildhöhe je Katalogeintrag rechnet der Paketbau mit der Regel der Pipeline vor
 *   (pruefdaten.proportionen), hier nur Maßstab, Drehung und innen oder außen.
 * Rot: so geht es im Spiel nicht. Gelb: prüfen (etwa Gegenseite ohne Rückweg).
 * Abhängigkeiten: geometrie.js, fein.js, ankunft.js, uebergaenge.js, heldprobe.js (KE.koerper).
 */
"use strict";

(function (KE) {
  const K = 16;
  const ZP = 4; // Zelle der feinen Kollision (fein.js)
  const SCHRITT = 2; // Raster der Erreichbarkeit in Pixeln
  const RAND = 4; // Mitte des Helden so nah am Rand der Kachel des Durchgangs (durchgangsmitte.py)
  const UEBERGANG = "uebergang";
  const START = "start";
  const MATTE = /fussmatte/i;
  const UEBERLAPPUNG = 6;
  const SPIEL = 1;
  const MATTE_EBENE = -2;
  const TUER_DECKKRAFT = 75;
  const SUCHRAUM = K;
  const FIGUR_AUSSEN = 20;
  const INNEN = 4 / 3;
  const RUNDUNG = 0.01;

  const Z = K / ZP; // Zellen je Kachelseite

  /**
   * Zellen, die Figuren sperren (wie figurensperre.fusszellen und mittenkacheln.ts): stehend nur
   * die unterste Zellreihe ihrer Kachel (Fußstreifen 12 × 4), sitzend ihre Kachel und die darüber.
   * Vereinfacht: Die Enge (ganze Kachel, wenn kein Weg herum führt) rechnet die Ampel nicht.
   */
  function figurenzellen(szene) {
    const sitzend = new Set(
      [
        ...(szene.figuren || []).filter((f) => f.sitzt),
        ...(szene.belebung || []).filter((b) => b.eigenschaften?.sitzt),
      ]
        .filter((f) => f.feld)
        .map((f) => f.feld.join(",")),
    );
    const zellen = new Set();
    for (const kachel of KE.figurensperren(szene).fest) {
      const [x, y] = kachel.split(",").map(Number);
      const reihen = sitzend.has(kachel)
        ? [...Array(2 * Z).keys()].map((i) => (y - 1) * Z + i)
        : [y * Z + Z - 1];
      for (const zy of reihen)
        for (let i = 0; i < Z; i++) zellen.add(x * Z + i + "," + zy);
    }
    return zellen;
  }

  /** Freiheit der Karte in Zellen von 4 Pixeln: Sperren, Fußstreifen der Figuren, Rand. */
  function freiheit(szene, stuecke) {
    const [b, h] = KE.kartengroesse(szene);
    const zellen = KE.grundzellen(szene, stuecke);
    for (const z of figurenzellen(szene)) zellen.add(z);
    const frei = (zx, zy) =>
      zx >= 0 &&
      zy >= 0 &&
      zx * ZP < b &&
      zy * ZP < h &&
      !zellen.has(zx + "," + zy);
    return { frei, b, h };
  }

  /**
   * Durchgangsmitte wie durchgangsmitte.mittig_frei: Auf einer Kachel des Auslösers liegen vier
   * freie Zellen nebeneinander (Körper 12 px und je 2 px Luft), ihre Mitte auf einer Kachel des
   * Auslösers und mindestens RAND Pixel von deren Rand. Ganz gesperrte Kacheln (Tür in der Wand)
   * zählen nicht; sind alle so, gibt es keinen Befund.
   */
  function mittigFrei(f, felder) {
    const ganzGesperrt = ([tx, ty]) => {
      for (let i = 0; i < Z; i++)
        for (let j = 0; j < Z; j++)
          if (f.frei(tx * Z + i, ty * Z + j)) return false;
      return true;
    };
    const offen = felder.filter((feld) => !ganzGesperrt(feld));
    if (!offen.length) return true;
    const menge = new Set(offen.map((feld) => feld.join(",")));
    for (const [tx, ty] of offen)
      for (let y = ty * Z; y < ty * Z + Z; y++)
        for (let x = tx * Z - Z; x < tx * Z + 2 * Z; x++) {
          let frei = true;
          for (let i = 0; i < Z && frei; i++) frei = f.frei(x + i, y);
          const mitteX = (x + Z / 2) * ZP;
          const rest = mitteX % K;
          if (
            frei &&
            menge.has(Math.floor(mitteX / K) + "," + ty) &&
            rest >= RAND &&
            rest <= K - RAND
          )
            return true;
        }
    return false;
  }

  /** Steht der Fußkörper mit `luft` Pixeln ringsum auf dem Fußpunkt (px, py) frei? */
  function koerperFrei(f, px, py, luft = 0) {
    const k = KE.koerper();
    const x0 = px - k.halb - luft;
    const x1 = px + k.halb + luft;
    const y0 = py + k.oben - luft;
    const y1 = py + k.unten + luft;
    if (x0 < 0 || y0 < 0 || x1 > f.b || y1 > f.h) return false;
    for (let zx = Math.floor(x0 / ZP); zx * ZP < x1; zx++)
      for (let zy = Math.floor(y0 / ZP); zy * ZP < y1; zy++)
        if (!f.frei(zx, zy)) return false;
    return true;
  }

  const mitte = (x) => x * K + K / 2;

  /** Felder, die der Held von den Startpunkten aus betreten kann (Kachel als „x,y“). */
  function erreichbareKacheln(f, starts) {
    const breite = Math.floor(f.b / SCHRITT);
    const hoehe = Math.floor(f.h / SCHRITT);
    const gesehen = new Uint8Array(breite * hoehe);
    const schlange = [];
    for (const [px, py] of starts) {
      const i = (py / SCHRITT) * breite + px / SCHRITT;
      if (koerperFrei(f, px, py) && !gesehen[i]) {
        gesehen[i] = 1;
        schlange.push(i);
      }
    }
    const kacheln = new Set();
    for (let kopf = 0; kopf < schlange.length; kopf++) {
      const i = schlange[kopf];
      const gx = i % breite;
      const gy = (i - gx) / breite;
      kacheln.add(
        Math.floor((gx * SCHRITT) / K) + "," + Math.floor((gy * SCHRITT) / K),
      );
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = gx + dx;
        const ny = gy + dy;
        if (nx < 0 || ny < 0 || nx >= breite || ny >= hoehe) continue;
        const j = ny * breite + nx;
        if (gesehen[j] || !koerperFrei(f, nx * SCHRITT, ny * SCHRITT)) continue;
        gesehen[j] = 1;
        schlange.push(j);
      }
    }
    return kacheln;
  }

  /** Liegt eine erreichbare Kachel höchstens `abstand` Felder (Schachbrett) von (x, y)? */
  function inReichweite(kacheln, x, y, abstand) {
    for (let dx = -abstand; dx <= abstand; dx++)
      for (let dy = -abstand; dy <= abstand; dy++)
        if (kacheln.has(x + dx + "," + (y + dy))) return true;
    return false;
  }

  /**
   * Standkachel wie freiMitMitte der App (mittenkacheln.ts, standlage.ts lagenDerKachel): Der
   * Fußkörper (3 × 1 Zellen) passt in einer der 16 Lagen der Kachel zwischen die feinen Sperren, mit
   * Körpertiefe (KE_APP.tiefeReicht, 12 Pixel freier Boden über oder unter den Füßen).
   * Ausgabe: der Fußpunkt [px, py] der ersten freien Lage oder null.
   * Beispiel: Steg mit Geländern, beide Ränder ein Viertel gesperrt → die Kachel ist frei.
   */
  KE.standlageFrei = function (f, x, y) {
    const zellfrei = (zx, zy) => f.frei(zx, zy);
    for (const dy of [3, 2, 1, 0])
      for (const dx of [0, 1, -1, 2]) {
        const zx = 4 * x + dx;
        const zy = 4 * y + dy;
        if (![0, 1, 2].every((i) => f.frei(zx + i, zy))) continue;
        const px = zx * ZP + KE.koerper().halb;
        const py = zy * ZP - KE.koerper().oben;
        if (!window.KE_APP?.tiefeReicht || window.KE_APP.tiefeReicht(zellfrei, px, py))
          return [px, py];
      }
    return null;
  };

  KE.freiheit = freiheit; // auch für den Probelauf (probelauf.js)
  KE.koerperFrei = koerperFrei;

  /** Szene einer anderen Datei, ohne eine Arbeitskopie anzulegen. */
  const lies = (datei) =>
    KE.zustand.bearbeitet[datei] || KE.zustand.original[datei];

  /** Übergänge der Szene: Name → Felder, nur mit Definition „uebergang“. */
  function uebergaenge(szene) {
    const namen = new Map();
    for (const a of szene.ausloeser || []) {
      if (KE.regel(szene.karte, a.name)?.art !== UEBERGANG) continue;
      if (!namen.has(a.name)) namen.set(a.name, []);
      namen.get(a.name).push(a);
    }
    return namen;
  }

  /**
   * Gibt es von der Zielkarte einen Weg zurück? (Urteil des Verifizierers 20.12.2026) Ja, wenn
   * ein Übergang der Zielkarte auf diese Karte führt (der Gegenauslöser oder ein anderer, etwa der
   * Highway statt des Bahnhofs) oder ein Dialog dort mit reise() hierher reist (Fähre, Bus;
   * pruefdaten.reisen aus editorpruefdaten.reiseziele).
   */
  function rueckweg(hier, zielkarte, zieldatei) {
    if ((KE.zustand.daten.pruefdaten?.reisen?.[zielkarte] || []).includes(hier)) return true;
    const dort = new Set((lies(zieldatei)?.ausloeser || []).map((a) => a.name));
    return [...dort].some((name) => {
      const regel = KE.regel(zielkarte, name);
      return regel?.art === UEBERGANG && regel.ziel?.karte === hier;
    });
  }

  /** Befunde zu Ziel und Gegenseite eines Übergangs. */
  function gegenseite(szene, name, feld) {
    const ziel = KE.regel(szene.karte, name)?.ziel;
    if (!ziel)
      return [
        { stufe: "rot", art: "Übergang", text: `„${name}“ ohne Ziel`, feld },
      ];
    const datei = KE.grunddatei(ziel.karte);
    if (!datei)
      return [
        {
          stufe: "gelb",
          art: "Übergang",
          text: `„${name}“: Zielkarte ${ziel.karte} nicht im Paket`,
          feld,
        },
      ];
    const dort = (lies(datei)?.ausloeser || []).some(
      (a) => a.name === ziel.ausloeser,
    );
    if (!dort)
      return [
        {
          stufe: "rot",
          art: "Übergang",
          text: `„${name}“: ${KE.kartenname(ziel.karte)} hat keinen Auslöser „${ziel.ausloeser}“`,
          feld,
        },
      ];
    if (!rueckweg(szene.karte, ziel.karte, datei))
      return [
        {
          stufe: "gelb",
          art: "Übergang",
          text: `„${name}“: von ${KE.kartenname(ziel.karte)} führt kein Weg hierher zurück`,
          feld,
        },
      ];
    return [];
  }

  /** Übergänge: Gegenseite, Ankunft, Durchgangsmitte; Ausgabe auch die Startpunkte. */
  function pruefeUebergaenge(szene, stuecke, f) {
    const befunde = [];
    const starts = [];
    const namen = uebergaenge(szene);
    for (const [name, felder] of namen) {
      const feld = felder[0].feld;
      befunde.push(...gegenseite(szene, name, feld));
      const an = KE.ankunftsort(szene, name, stuecke);
      // Fußpunkt der Ankunft: Kachelmitte oder eine Standlage zwischen feinen Sperren (App).
      const mittig = an && koerperFrei(f, mitte(an.x), mitte(an.y)) && [mitte(an.x), mitte(an.y)];
      const fuss = an && !an.fehler ? mittig || KE.standlageFrei(f, an.x, an.y) : null;
      if (!fuss)
        befunde.push({
          stufe: "rot",
          art: "Ankunft",
          text: `„${name}“: Ankunft (${an?.x}, ${an?.y}) nicht begehbar${an?.fehler ? ` (${an.fehler})` : ""}`,
          feld: an ? [an.x, an.y] : feld,
        });
      else starts.push(fuss);
      // Mit Grund freigegeben (GEPRUEFT in durchgangsmitte.py): nicht melden.
      const stamm = String(KE.zustand.datei || "").replace(/\.json$/, "");
      const geprueft = KE.zustand.daten.pruefdaten?.geprueft?.durchgangsmitte || [];
      if (!geprueft.includes(`${stamm}:${name}`) && !mittigFrei(f, felder.map((a) => a.feld)))
        befunde.push({
          stufe: "rot",
          art: "Durchgang",
          text: `„${name}“: teils gesperrt, mitten auf der Kachel passt der Held nicht`,
          feld,
        });
    }
    for (const a of szene.ausloeser || [])
      if (a.name === START) starts.push([mitte(a.feld[0]), mitte(a.feld[1])]);
    return { befunde, starts, namen };
  }

  /** Erreichbarkeit aller Auslöser und Figuren von den Startpunkten aus. */
  function pruefeErreichbar(szene, f, starts, uebergangsnamen) {
    if (!starts.length) return [];
    const kacheln = erreichbareKacheln(f, starts);
    const befunde = [];
    const gemeldet = new Set();
    for (const a of szene.ausloeser || []) {
      if (a.name === START || gemeldet.has(a.name)) continue;
      const uebergang = uebergangsnamen.has(a.name);
      const alle = (szene.ausloeser || []).filter((b) => b.name === a.name);
      if (
        alle.some((b) =>
          inReichweite(kacheln, b.feld[0], b.feld[1], uebergang ? 0 : 1),
        )
      )
        continue;
      gemeldet.add(a.name);
      befunde.push({
        stufe: "rot",
        art: "Erreichbar",
        text: `Auslöser „${a.name}“ ist von keiner Ankunft aus erreichbar`,
        feld: a.feld,
      });
    }
    for (const figur of szene.figuren || []) {
      const [x, y] = figur.feld || [];
      if (x === undefined || inReichweite(kacheln, x, y, 1)) continue;
      befunde.push({
        stufe: "rot",
        art: "Erreichbar",
        text: `Figur „${figur.name}“ ist von keiner Ankunft aus erreichbar`,
        feld: figur.feld,
      });
    }
    return befunde;
  }

  /** Sichtbares Rechteck eines Stücks (Ränder aus dem Paket), oder null ohne Messung. */
  function sichtbar(s, masse) {
    const r = masse[s.kennung];
    return r ? [s.x + r[0], s.y + r[1], s.x + r[2], s.y + r[3]] : null;
  }

  /** Fußmatten innen: 6 Pixel unter der Türoberkante, ebene −2, Tür 75 % (fussmatte.py). */
  function pruefeMatten(szene, stuecke, masse) {
    if (szene.art !== "innen") return [];
    const wand = ((szene.raster || []).length - 1) * K;
    const moebel = KE.zustand.daten.moebel;
    const tueren = stuecke
      .map((s) => ({
        s,
        r: moebel[s.kennung]?.art === "tuer" && sichtbar(s, masse),
      }))
      .filter((t) => t.r && t.r[3] > wand);
    const befunde = [];
    for (const s of stuecke) {
      const r = MATTE.test(s.kennung) && sichtbar(s, masse);
      if (!r) continue;
      const m = (r[0] + r[2]) / 2;
      const tuer = tueren.find(
        (t) => t.r[0] <= m && m < t.r[2] && Math.abs(t.r[1] - r[3]) <= SUCHRAUM,
      );
      if (!tuer) continue;
      const unter = r[3] - tuer.r[1];
      const teile = [];
      if (Math.abs(unter - UEBERLAPPUNG) > SPIEL)
        teile.push(`${unter} px unter der Türoberkante statt ${UEBERLAPPUNG}`);
      if ((s.eintrag.ebene || 0) >= 0)
        teile.push(`nicht unter allem (ebene ${MATTE_EBENE})`);
      if (tuer.s.eintrag.deckkraft !== TUER_DECKKRAFT)
        teile.push(`Tür nicht durchscheinend (${TUER_DECKKRAFT} %)`);
      if (teile.length)
        befunde.push({
          stufe: "gelb",
          art: "Fußmatte",
          text: teile.join(", "),
          feld: s.eintrag.feld,
          uid: s.uid,
        });
    }
    return befunde;
  }

  /** Proportionen gegen die Figur (Band und Höhe vom Paketbau, proportionen.py). */
  function pruefeProportionen(szene, stuecke, proportionen) {
    const figur = FIGUR_AUSSEN * (szene.art === "innen" ? INNEN : 1);
    const befunde = [];
    for (const s of stuecke) {
      const p = proportionen[s.kennung];
      const e = s.eintrag;
      if (!p || e.auf !== undefined || (e.drehung || 0) % 180) continue;
      if (p.art === "lampe" && szene.art === "innen") continue;
      const wert =
        Math.round(
          ((p.hoehe * Number(e.massstab ?? 1) * p.massstab) / figur) * 100,
        ) / 100;
      if (wert >= p.band[0] - RUNDUNG && wert <= p.band[1] + RUNDUNG) continue;
      befunde.push({
        stufe: "gelb",
        art: "Proportion",
        text: `${s.kennung}: ${wert} der Figur, Band ${p.band[0]} bis ${p.band[1]}`,
        feld: e.feld,
        uid: s.uid,
      });
    }
    return befunde;
  }

  /**
   * Alle Befunde der Szene: [{ stufe: "rot"|"gelb", art, text, feld: [x, y], uid? }], rot zuerst.
   * Beispiel: Tisch vor die Tür des Diners geschoben → rot „Erreichbar“ für die Theke dahinter.
   */
  KE.pruefe = function (szene, stuecke = KE.platziere(szene)) {
    const daten = KE.zustand.daten.pruefdaten || {};
    const f = freiheit(szene, stuecke);
    const { befunde, starts, namen } = pruefeUebergaenge(szene, stuecke, f);
    befunde.push(...pruefeErreichbar(szene, f, starts, namen));
    befunde.push(...pruefeMatten(szene, stuecke, daten.masse || {}));
    befunde.push(
      ...pruefeProportionen(szene, stuecke, daten.proportionen || {}),
    );
    return befunde.sort((a, b) =>
      a.stufe === b.stufe ? 0 : a.stufe === "rot" ? -1 : 1,
    );
  };

  let merker = { schluessel: null, wert: [] };

  /** Befunde der aktuellen Karte, zwischengespeichert bis zur nächsten Änderung. */
  KE.ampelbefunde = function () {
    const szene = KE.szene();
    if (!szene) return [];
    const schluessel = JSON.stringify([
      KE.zustand.datei,
      szene,
      KE.zustand.uebergaenge,
    ]);
    if (merker.schluessel !== schluessel)
      merker = { schluessel, wert: KE.pruefe(szene) };
    return merker.wert;
  };

  /** Springt zur Stelle eines Befunds und wählt das Objekt aus, wenn es eins gibt. */
  KE.springeZu = function (befund) {
    if (befund.feld) KE.zentriere(befund.feld[0], befund.feld[1]);
    if (befund.uid) KE.zustand.auswahl = new Set([befund.uid]);
    KE.meldeAenderung(`${befund.art}: ${befund.text}`);
  };

  /** Die Ampel im Bedienfeld: Punkt in der Farbe des schlimmsten Befunds, darunter die Liste. */
  KE.ampelfeld = function (ziel) {
    const befunde = KE.ampelbefunde();
    const box = KE.el("details", "ampel");
    const stufe = befunde[0]?.stufe ?? "gruen";
    const kopf = KE.el(
      "summary",
      `ampel-${stufe}`,
      befunde.length
        ? `Prüfampel: ${befunde.length} Befund(e)`
        : "Prüfampel: alles in Ordnung",
    );
    box.append(kopf);
    box.open = befunde.some((b) => b.stufe === "rot");
    for (const b of befunde) {
      const zeile = KE.el(
        "button",
        `ampelzeile ampel-${b.stufe}`,
        `${b.art}: ${b.text}`,
      );
      zeile.type = "button";
      zeile.addEventListener("click", () => KE.springeZu(b));
      box.append(zeile);
    }
    ziel.append(box);
  };
})(window.KE);
