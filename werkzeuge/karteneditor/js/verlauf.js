/*
 * Karteneditor – Verlauf je Karte (Stufe 3 im Dashboard, Wunsch des Autors, 20.12.2026): frühere
 * Stände aus der Git-Geschichte der Szenen und Vergleich mit dem Stand im Editor.
 *
 * Warum: „Wie sah das Diner vor dem Umbau aus?“ Der Bau legt je Karte die letzten zehn
 * verschiedenen Stände ab (pipeline/abenteuer/editorverlauf.py nach /admin/karten/verlauf/); der
 * Editor lädt sie erst, wenn man den Verlauf öffnet. Vergleich mit dem Stand im Editor:
 * - Überblenden: der frühere Stand halb durchsichtig über dem jetzigen (Regler 0 bis 100 %).
 * - Schieber: links der frühere, rechts der jetzige Stand, die Grenze verschiebbar.
 * - Unterschiede markiert: neu grün, weg rot gestrichelt, verschoben gelb mit Pfeil.
 * Der Vergleich ändert nichts: Der frühere Stand wird nur gezeichnet (in eine zweite Leinwand mit
 * derselben Ansicht) und ist nicht anwählbar.
 * Sonderfall: Offline (file://) gibt es keinen Verlauf; das Bedienfeld sagt es.
 * Abhängigkeiten: zeichnen.js (KE.zeichne), geometrie.js (KE.platziere), einsenden.js.
 */
"use strict";

(function (KE) {
  const PFAD = "verlauf/";
  const FARBE_NEU = "rgba(80, 200, 120, 0.95)";
  const FARBE_WEG = "rgba(230, 80, 80, 0.95)";
  const FARBE_VERSCHOBEN = "rgba(230, 190, 50, 0.95)";
  const PROZENT = 100;

  let geladen = {}; // Datei → { staende } oder { fehler }
  let vergleich = null; // { datei, index, art: "blende" | "schieber", wert: 0..100, markieren }
  let zeichnetStand = false;

  const dateiname = (datei) => datei.replace(/\//g, "__");

  /** Lädt den Verlauf einer Karte (einmal je Sitzung). */
  KE.ladeVerlauf = async function (datei = KE.zustand.datei) {
    if (geladen[datei]?.staende) return geladen[datei];
    try {
      const antwort = await fetch(PFAD + dateiname(datei));
      if (antwort.status === 404) geladen[datei] = { staende: [] };
      else if (!antwort.ok) throw new Error(`Status ${antwort.status}`);
      else geladen[datei] = await antwort.json();
    } catch (fehler) {
      geladen[datei] = { fehler: fehler.message };
    }
    return geladen[datei];
  };

  /**
   * Unterschiede zweier Szenen bei den Objekten: { neu, weg, verschoben } (Stücke aus
   * KE.platziere, verschoben als [vorher, nachher]). Gleiches Bild an gleicher Stelle zählt als
   * unverändert; bleibt von einem Bild je ein Stück übrig, gilt es als verschoben.
   * Beispiel: Tisch von (3, 4) nach (5, 4) → verschoben; neue Pflanze → neu.
   */
  KE.unterschiede = function (vorher, nachher) {
    const lage = (s) => `${s.kennung}@${Math.round(s.x)},${Math.round(s.y)}`;
    const a = KE.platziere(vorher);
    const b = KE.platziere(nachher);
    const offenB = new Map();
    for (const s of b) offenB.set(lage(s), [...(offenB.get(lage(s)) || []), s]);
    const restA = [];
    for (const s of a) {
      const gleich = offenB.get(lage(s));
      if (gleich?.length) gleich.pop();
      else restA.push(s);
    }
    const restB = [...offenB.values()].flat();
    const verschoben = [];
    const weg = [];
    for (const s of restA) {
      const i = restB.findIndex((t) => t.kennung === s.kennung);
      if (i >= 0) verschoben.push([s, restB.splice(i, 1)[0]]);
      else weg.push(s);
    }
    return { neu: restB, weg, verschoben };
  };

  const standVon = (v) => geladen[v.datei]?.staende?.[v.index]?.szene || null;

  /** Zeichnet einen Stand in eine zweite Leinwand mit derselben Ansicht und gibt sie zurück. */
  function zeichneStand(szene) {
    const echt = document.getElementById("leinwand");
    const neben = document.createElement("canvas");
    neben.width = echt.width;
    neben.height = echt.height;
    neben.hidden = true;
    const d = KE.zustand.datei;
    const hatte = Object.prototype.hasOwnProperty.call(KE.zustand.bearbeitet, d);
    const alt = KE.zustand.bearbeitet[d];
    echt.id = "leinwand-echt";
    neben.id = "leinwand";
    document.body.append(neben);
    zeichnetStand = true;
    try {
      KE.zustand.bearbeitet[d] = szene;
      zeichne();
    } finally {
      zeichnetStand = false;
      if (hatte) KE.zustand.bearbeitet[d] = alt;
      else delete KE.zustand.bearbeitet[d];
      neben.remove();
      echt.id = "leinwand";
    }
    return neben;
  }

  function rahmen(ctx, s, farbe, gestrichelt) {
    ctx.strokeStyle = farbe;
    ctx.setLineDash(gestrichelt ? [3, 2] : []);
    ctx.strokeRect(s.x + 0.5, s.y + 0.5, s.b - 1, s.h - 1);
  }

  /** Markiert die Unterschiede im Kartenmaßstab. */
  function markiere(ctx, frueher, jetzt) {
    const u = KE.unterschiede(frueher, jetzt);
    const a = KE.zustand.ansicht;
    ctx.save();
    ctx.setTransform(a.zoom, 0, 0, a.zoom, -a.x * a.zoom, -a.y * a.zoom);
    ctx.lineWidth = 2 / a.zoom;
    for (const s of u.neu) rahmen(ctx, s, FARBE_NEU, false);
    for (const s of u.weg) rahmen(ctx, s, FARBE_WEG, true);
    for (const [v, n] of u.verschoben) {
      rahmen(ctx, n, FARBE_VERSCHOBEN, false);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(v.x + v.b / 2, v.y + v.h / 2);
      ctx.lineTo(n.x + n.b / 2, n.y + n.h / 2);
      ctx.stroke();
    }
    ctx.restore();
    return u;
  }

  const zeichne = KE.zeichne;
  KE.zeichne = function () {
    zeichne();
    const v = vergleich;
    if (zeichnetStand || !v || v.datei !== KE.zustand.datei) return;
    const frueher = standVon(v);
    if (!frueher) return;
    const echt = document.getElementById("leinwand");
    const ctx = echt.getContext("2d");
    const bild = zeichneStand(frueher);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (v.art === "blende") {
      ctx.globalAlpha = v.wert / PROZENT;
      ctx.drawImage(bild, 0, 0);
    } else {
      const grenze = Math.round((echt.width * v.wert) / PROZENT);
      if (grenze > 0) ctx.drawImage(bild, 0, 0, grenze, echt.height, 0, 0, grenze, echt.height);
      ctx.fillStyle = "#fff";
      ctx.fillRect(grenze - 1, 0, 2, echt.height);
    }
    ctx.restore();
    if (v.markieren) v.zahlen = markiere(ctx, frueher, KE.szene());
  };

  /** Bedienfeld „Verlauf“: Stand wählen, Art des Vergleichs, Regler, Unterschiede. */
  KE.verlauffeld = function (ziel) {
    const datei = KE.zustand.datei;
    if (!datei) return;
    const box = KE.el("details", "verlauf");
    box.open = vergleich?.datei === datei;
    box.append(KE.el("summary", "", "Verlauf"));
    ziel.append(box);
    if (!KE.imDashboard())
      return box.append(KE.el("div", "leer", "Den Verlauf gibt es im Dashboard."));
    const daten = geladen[datei];
    if (!daten) {
      const knopf = KE.el("button", "", "Frühere Stände laden");
      knopf.type = "button";
      knopf.addEventListener("click", async () => {
        await KE.ladeVerlauf(datei);
        KE.zeichnePanel();
      });
      return box.append(knopf);
    }
    if (daten.fehler)
      return box.append(KE.el("div", "leer", `Verlauf nicht ladbar (${daten.fehler}).`));
    if (!daten.staende.length)
      return box.append(KE.el("div", "leer", "Kein Verlauf für diese Karte."));
    const wahl = document.createElement("select");
    wahl.append(new Option("– kein Vergleich –", ""));
    daten.staende.forEach((s, i) =>
      wahl.append(new Option(`${s.datum} ${s.commit}: ${s.betreff}`.slice(0, 90), String(i))),
    );
    wahl.value = vergleich?.datei === datei ? String(vergleich.index) : "";
    wahl.addEventListener("change", () => {
      vergleich =
        wahl.value === ""
          ? null
          : {
              datei,
              index: Number(wahl.value),
              art: vergleich?.art || "blende",
              wert: 50,
              markieren: vergleich?.markieren ?? true,
            };
      KE.meldeAenderung(
        vergleich ? "Vergleich mit dem früheren Stand (ändert nichts)" : "Vergleich aus",
      );
    });
    box.append(wahl);
    if (!vergleich || vergleich.datei !== datei) return;
    for (const [art, text] of [
      ["blende", "Überblenden"],
      ["schieber", "Schieber"],
    ]) {
      const k = KE.el("button", vergleich.art === art ? "aktiv" : "", text);
      k.type = "button";
      k.addEventListener("click", () => {
        vergleich.art = art;
        KE.meldeAenderung();
      });
      box.append(k);
    }
    const regler = document.createElement("input");
    regler.type = "range";
    regler.min = "0";
    regler.max = String(PROZENT);
    regler.value = String(vergleich.wert);
    regler.className = "zeituhr";
    regler.addEventListener("input", () => {
      vergleich.wert = Number(regler.value);
      KE.zeichne();
    });
    const markieren = KE.el("label", "");
    const haken = document.createElement("input");
    haken.type = "checkbox";
    haken.checked = vergleich.markieren;
    haken.addEventListener("change", () => {
      vergleich.markieren = haken.checked;
      KE.meldeAenderung();
    });
    markieren.append(haken, " Unterschiede markieren");
    box.append(regler, markieren);
    const z = vergleich.zahlen;
    if (vergleich.markieren && z)
      box.append(
        KE.el(
          "div",
          "",
          `${z.neu.length} neu (grün), ${z.weg.length} weg (rot), ${z.verschoben.length} verschoben (gelb)`,
        ),
      );
  };
})(window.KE);
