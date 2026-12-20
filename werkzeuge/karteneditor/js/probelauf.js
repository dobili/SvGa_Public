/*
 * Karteneditor – Probelauf (Stufe 2 im Dashboard, Wunsch des Autors, 20.12.2026): mit dem Helden
 * durch die bearbeitete Karte laufen, ohne Spielstand und ohne die Szene zu ändern.
 *
 * Warum: Ob ein Durchgang nach dem Verschieben noch passt oder der Held hinter einem Regal
 * verschwindet, sieht man am besten, wenn man hindurchläuft. Der Probelauf bewegt die Heldenprobe
 * (heldprobe.js: Bild, Zeichentiefe der App über KE_APP) mit Pfeiltasten oder WASD im Tempo der App
 * (szene.ts TEMPO 56 Pixel je Sekunde, mit Umschalt rennen, gangart.ts RENNFAKTOR 1,8) und mit
 * ihrer Kollision (Fußkörper 12 × 4 auf den feinen Zellen, wie die Prüfampel, pruefampel.js).
 * An einem Übergang führt Enter auf die Zielkarte an deren Ankunft. Esc beendet.
 * Grenze: Das ist der Editor mit den Regeln der App, nicht das Spiel selbst (Karten baut erst der
 * Rücklauf mit kartenbau.py); Dialoge, Uhr und Belebung laufen hier nicht.
 * Abhängigkeiten: heldprobe.js, pruefampel.js (KE.freiheit, KE.koerperFrei), ankunft.js,
 * uebergaenge.js.
 */
"use strict";

(function (KE) {
  const K = 16;
  const TEMPO = 56; // Pixel je Sekunde (app/src/abenteuer/oberwelt/szene.ts)
  const RENNFAKTOR = 1.8; // gangart.ts
  const MS_JE_S = 1000;
  const LAENGSTER_SCHRITT_MS = 50; // nach einem Hänger nicht durch Wände springen
  const RICHTUNG = {
    ArrowUp: [0, -1, "oben"],
    w: [0, -1, "oben"],
    ArrowDown: [0, 1, "unten"],
    s: [0, 1, "unten"],
    ArrowLeft: [-1, 0, "links"],
    a: [-1, 0, "links"],
    ArrowRight: [1, 0, "rechts"],
    d: [1, 0, "rechts"],
  };

  const gedrueckt = new Set();
  let lauf = null; // { zuletzt, rennt, freiheit, schluessel }

  KE.imProbelauf = () => lauf !== null;

  /** Freiheit der Karte, neu nur nach einer Änderung der Szene. */
  function freiheit() {
    const szene = KE.szene();
    const schluessel = KE.zustand.datei + ":" + KE.zustand.verlauf.length;
    if (lauf.schluessel !== schluessel) {
      lauf.freiheit = KE.freiheit(szene, KE.platziere(szene));
      lauf.schluessel = schluessel;
    }
    return lauf.freiheit;
  }

  /** Übergang unter den Füßen (Name und Ziel) oder null. */
  function uebergangHier(p) {
    const szene = KE.szene();
    const kx = Math.floor(p.x / K);
    const ky = Math.floor(p.y / K);
    const a = (szene.ausloeser || []).find(
      (b) => b.feld[0] === kx && b.feld[1] === ky,
    );
    const regel = a && KE.regel(szene.karte, a.name);
    return regel?.art === "uebergang"
      ? { name: a.name, ziel: regel.ziel }
      : null;
  }

  /** Startpunkt: die Heldenprobe, sonst die erste Ankunft, sonst die Mitte der Ansicht. */
  function startpunkt() {
    const szene = KE.szene();
    const name = (szene.ausloeser || []).find(
      (a) => KE.regel(szene.karte, a.name)?.art === "uebergang",
    )?.name;
    const an = name && KE.ankunftsort(szene, name);
    if (an) return [an.x * K + K / 2, an.y * K + K / 2];
    return KE.mitte().map(Math.round);
  }

  /** Stellt die Heldenprobe auf (x, y) der offenen Karte. */
  function stelle(x, y, blick = "unten") {
    const z = KE.zustand;
    const figur =
      z.heldprobe?.figur || Object.keys(z.daten.held || {})[0] || "held-0";
    z.heldprobe = { datei: z.datei, x, y, blick, figur };
  }

  /** Ein Bild des Laufs: Schritt in der gedrückten Richtung, waagerecht und senkrecht getrennt. */
  function bild(jetzt) {
    if (!lauf) return;
    const p = KE.probe();
    const ms = Math.min(jetzt - lauf.zuletzt, LAENGSTER_SCHRITT_MS);
    lauf.zuletzt = jetzt;
    let dx = 0;
    let dy = 0;
    for (const taste of gedrueckt) {
      const r = RICHTUNG[taste];
      dx += r[0];
      dy += r[1];
      p.blick = r[2];
    }
    if (dx || dy) {
      const weg = ((TEMPO * (lauf.rennt ? RENNFAKTOR : 1)) / MS_JE_S) * ms;
      const f = freiheit();
      lauf.rest = lauf.rest || [0, 0];
      lauf.rest[0] += Math.sign(dx) * weg;
      lauf.rest[1] += Math.sign(dy) * weg;
      const sx = Math.trunc(lauf.rest[0]);
      const sy = Math.trunc(lauf.rest[1]);
      lauf.rest[0] -= sx;
      lauf.rest[1] -= sy;
      if (sx && KE.koerperFrei(f, p.x + sx, p.y)) p.x += sx;
      if (sy && KE.koerperFrei(f, p.x, p.y + sy)) p.y += sy;
      KE.zentrierePunkt(p.x, p.y);
      const u = uebergangHier(p);
      KE.status(
        u
          ? `Übergang „${u.name}“ → ${KE.kartenname(u.ziel?.karte)} (Enter: hinüber)`
          : `Probelauf: (${p.x}, ${p.y}), Esc beendet`,
      );
      KE.zeichne();
    }
    requestAnimationFrame(bild);
  }

  /** Enter am Übergang: Zielkarte öffnen, Held an deren Ankunft. */
  function hinueber() {
    const u = uebergangHier(KE.probe());
    const datei = u?.ziel && KE.grunddatei(u.ziel.karte);
    if (!datei)
      return KE.status("Hier ist kein Übergang mit Zielkarte im Paket.", true);
    KE.oeffne(datei);
    const an = KE.ankunftsort(KE.szene(), u.ziel.ausloeser);
    if (an) stelle(an.x * K + K / 2, an.y * K + K / 2, an.richtung);
    else stelle(...startpunkt());
    lauf.schluessel = null;
    KE.zentrierePunkt(KE.probe().x, KE.probe().y);
    KE.meldeAenderung(`Probelauf auf ${KE.kartenname(u.ziel.karte)}`);
  }

  /** Rückt die Ansicht so, dass der Punkt (Kartenpixel) in der Mitte liegt. */
  KE.zentrierePunkt = function (x, y) {
    const canvas = document.getElementById("leinwand");
    const a = KE.zustand.ansicht;
    a.x = x - canvas.width / a.zoom / 2;
    a.y = y - canvas.height / a.zoom / 2;
  };

  /** Probelauf an oder aus (Knopf „Probelauf“, Taste N). */
  KE.probelauf = function () {
    if (!KE.zustand.datei) return;
    if (lauf) {
      lauf = null;
      gedrueckt.clear();
      return KE.meldeAenderung("Probelauf beendet");
    }
    if (!KE.probe()) stelle(...startpunkt());
    lauf = { zuletzt: performance.now(), rennt: false, schluessel: null };
    KE.zentrierePunkt(KE.probe().x, KE.probe().y);
    KE.meldeAenderung(
      "Probelauf: Pfeiltasten oder WASD, Umschalt rennt, Enter am Übergang, Esc beendet",
    );
    requestAnimationFrame(bild);
  };

  // Tasten vor allen anderen Kürzeln (Pfeile verschieben sonst die Auswahl).
  window.addEventListener(
    "keydown",
    (e) => {
      if (!lauf) return;
      const taste = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      lauf.rennt = e.shiftKey;
      if (taste === "Escape") KE.probelauf();
      else if (taste === "Enter") hinueber();
      else if (RICHTUNG[taste]) gedrueckt.add(taste);
      else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
  window.addEventListener(
    "keyup",
    (e) => {
      if (!lauf) return;
      const taste = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      lauf.rennt = e.shiftKey;
      if (gedrueckt.delete(taste)) e.stopImmediatePropagation();
    },
    true,
  );
})(window.KE);
