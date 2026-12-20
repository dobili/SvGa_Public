/*
 * Karteneditor – Handy und Tablet (Stufe 3 im Dashboard, Wunsch des Autors, 20.12.2026): Karten
 * ansehen, mit zwei Fingern zoomen und verschieben, Pins setzen und lesen. Bearbeiten bleibt am PC.
 *
 * Warum: Der Autor liest unterwegs auf dem Handy (Regel 8 in CLAUDE.md) und will dort Karten
 * ansehen, Notizen an die Stelle heften und die Antworten lesen.
 * Gesten auf der Leinwand: ein Finger verschiebt die Ansicht, zwei Finger zoomen um ihre Mitte und
 * verschieben dabei. Ein kurzes Antippen bleibt ein Klick (der Browser meldet es als Maus): Pin
 * setzen im Pinmodus, Pin oder Objekt wählen. Die Seite selbst ordnet sich auf schmalen Schirmen
 * untereinander an (editor.css, Abschnitt „Handy und Tablet“).
 * Abhängigkeiten: bedienung.js (KE.zoome), zeichnen.js.
 */
"use strict";

(function (KE) {
  const TIPP_WEG = 8; // ab so vielen Bildschirmpixeln ist es kein Antippen mehr

  let gesten = null; // { punkte: Map(id → {x, y}), start: {x, y}, bewegt }

  const mitteUndAbstand = (punkte) => {
    const [a, b] = [...punkte.values()];
    if (!b) return { x: a.x, y: a.y, abstand: 0 };
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      abstand: Math.hypot(a.x - b.x, a.y - b.y),
    };
  };

  function lage(leinwand, t) {
    const r = leinwand.getBoundingClientRect();
    return { x: t.clientX - r.left, y: t.clientY - r.top };
  }

  /** Bindet die Gesten an die Leinwand (einmal beim Start). */
  KE.bindeGesten = function () {
    const leinwand = document.getElementById("leinwand");
    leinwand.style.touchAction = "none";
    leinwand.addEventListener(
      "touchstart",
      (e) => {
        gesten ??= { punkte: new Map(), bewegt: false };
        for (const t of e.changedTouches) gesten.punkte.set(t.identifier, lage(leinwand, t));
        gesten.vorher = mitteUndAbstand(gesten.punkte);
        gesten.start ??= gesten.vorher;
        if (gesten.punkte.size > 1) e.preventDefault();
      },
      { passive: false },
    );
    leinwand.addEventListener(
      "touchmove",
      (e) => {
        if (!gesten) return;
        for (const t of e.changedTouches)
          if (gesten.punkte.has(t.identifier)) gesten.punkte.set(t.identifier, lage(leinwand, t));
        const jetzt = mitteUndAbstand(gesten.punkte);
        if (
          !gesten.bewegt &&
          Math.hypot(jetzt.x - gesten.start.x, jetzt.y - gesten.start.y) < TIPP_WEG &&
          gesten.punkte.size === 1
        )
          return;
        gesten.bewegt = true;
        e.preventDefault();
        const a = KE.zustand.ansicht;
        a.x -= (jetzt.x - gesten.vorher.x) / a.zoom;
        a.y -= (jetzt.y - gesten.vorher.y) / a.zoom;
        if (gesten.punkte.size > 1 && gesten.vorher.abstand > 0)
          KE.zoome(jetzt.abstand / gesten.vorher.abstand, jetzt.x, jetzt.y);
        else KE.zeichne();
        gesten.vorher = jetzt;
      },
      { passive: false },
    );
    const ende = (e) => {
      if (!gesten) return;
      // Nach einer Geste kein Klick (der Browser meldet sonst ein Antippen als Maus).
      if (gesten.bewegt) e.preventDefault();
      for (const t of e.changedTouches) gesten.punkte.delete(t.identifier);
      if (!gesten.punkte.size) gesten = null;
      else gesten.vorher = mitteUndAbstand(gesten.punkte);
    };
    leinwand.addEventListener("touchend", ende, { passive: false });
    leinwand.addEventListener("touchcancel", ende, { passive: false });
  };
})(window.KE);
