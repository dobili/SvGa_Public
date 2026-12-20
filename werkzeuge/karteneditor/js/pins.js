/*
 * Karteneditor – Notiz-Pins (Stufe 3 im Dashboard, Wunsch des Autors, 20.12.2026): ein Pin mit Text,
 * wahlweise mit Ausschnitt-Foto, als Auftrag an den Chat; die Antwort steht am Pin.
 *
 * Warum: Manches will der Autor nicht selbst bauen, sondern beschreiben („Hier fehlt ein Zaun“,
 * „Tisch zu hoch?“). Ein Pin hält das an der Stelle fest. Ablauf:
 * - Knopf „Pin“ oder Taste I, dann auf die Karte klicken, Text eingeben; auf Wunsch ein Foto des
 *   Ausschnitts um die Stelle (höchstens 320 Pixel). Neue Pins sind orange und liegen im Browser
 *   (localStorage), bis sie mit „An den Chat schicken“ oder im Download mitgehen (aenderungen.pins).
 * - Im Dashboard holt der Editor die gesendeten Pins mit Stand und Antwort (worker/editorpins.ts):
 *   offen gelb, beantwortet blau, erledigt grün. Klick auf einen Pin zeigt Text und Antwort.
 * Abhängigkeiten: zustand.js, panel.js, einsenden.js (KE.imDashboard), export.js (KE.aenderungen).
 */
"use strict";

(function (KE) {
  const K = 16;
  const SPEICHER = "karteneditor-pins";
  const FOTO_RAND = 80; // Bildschirmpixel um die Stelle
  const FOTO_GROESSE = 320; // höchstens so groß geht das Foto mit
  const PIN_PFAD = "/api/admin/editor/pins";
  const FARBEN = {
    neu: "#f08a24",
    offen: "#e0b030",
    beantwortet: "#4a90e2",
    erledigt: "#4caf50",
  };
  const RADIUS = 5;

  let modus = false;
  let neue = [];
  let gesendete = [];
  let gewaehlt = null;

  try {
    neue = JSON.parse(localStorage.getItem(SPEICHER) || "[]");
  } catch (fehler) {
    console.warn("Pins nicht lesbar", fehler);
  }
  const sichere = () => {
    try {
      localStorage.setItem(SPEICHER, JSON.stringify(neue));
    } catch (fehler) {
      console.warn("Pins nicht speicherbar", fehler);
    }
  };

  /** Neue (noch nicht gesendete) Pins, alle Karten. */
  KE.neuePins = () => neue;

  /** Holt die gesendeten Pins mit Stand und Antwort (nur im Dashboard). */
  KE.ladePins = async function () {
    if (!KE.imDashboard()) return;
    try {
      const antwort = await fetch(PIN_PFAD);
      if (!antwort.ok) throw new Error(`Status ${antwort.status}`);
      gesendete = (await antwort.json()).pins || [];
      KE.zeichne();
    } catch (fehler) {
      console.warn("Pins nicht ladbar", fehler);
    }
  };

  /** Nach dem Schicken: neue Pins sind jetzt beim Chat. */
  KE.pinsGesendet = function () {
    neue = [];
    sichere();
    KE.ladePins();
  };

  /** Foto des Ausschnitts um die Stelle (Bildschirmpunkt) als data-URL, höchstens 320 Pixel. */
  function fotoUm(sx, sy) {
    const leinwand = document.getElementById("leinwand");
    const seite = 2 * FOTO_RAND;
    const ziel = document.createElement("canvas");
    const m = Math.min(1, FOTO_GROESSE / seite);
    ziel.width = ziel.height = Math.round(seite * m);
    const ctx = ziel.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      leinwand,
      sx - FOTO_RAND,
      sy - FOTO_RAND,
      seite,
      seite,
      0,
      0,
      ziel.width,
      ziel.height,
    );
    return ziel.toDataURL("image/png");
  }

  /** Setzt einen Pin an der Kartenstelle (px, py); Bildschirmpunkt für das Foto. */
  KE.setzePin = function (px, py, text, foto = null) {
    const id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    neue.push({
      id,
      datei: KE.zustand.datei,
      x: Math.round(px),
      y: Math.round(py),
      text,
      foto,
    });
    sichere();
    KE.meldeAenderung(`Pin gesetzt: „${text}“ (geht mit „An den Chat schicken“)`);
    return id;
  };

  KE.pinmodus = function () {
    modus = !modus;
    KE.status(modus ? "Pin: auf die Stelle klicken (Esc bricht ab)" : "Pin aus");
  };

  const hier = () => [
    ...gesendete.filter((p) => p.datei === KE.zustand.datei),
    ...neue.filter((p) => p.datei === KE.zustand.datei).map((p) => ({ ...p, stand: "neu" })),
  ];

  /** Kartenpunkt eines Bildschirmklicks. */
  function kartenpunkt(e) {
    const r = e.target.getBoundingClientRect();
    const a = KE.zustand.ansicht;
    return {
      px: a.x + (e.clientX - r.left) / a.zoom,
      py: a.y + (e.clientY - r.top) / a.zoom,
      sx: e.clientX - r.left,
      sy: e.clientY - r.top,
    };
  }

  // Klick: im Pinmodus setzen, sonst einen Pin unter dem Zeiger wählen (vor der normalen Bedienung).
  document.addEventListener(
    "mousedown",
    (e) => {
      if (e.target.id !== "leinwand" || !KE.zustand.datei) return;
      const { px, py, sx, sy } = kartenpunkt(e);
      if (modus) {
        modus = false;
        e.preventDefault();
        e.stopImmediatePropagation();
        const text = window.prompt("Notiz für den Chat an dieser Stelle:", "");
        if (!text || !text.trim()) return KE.status("Kein Pin gesetzt.");
        const foto = window.confirm("Ausschnitt-Foto mitschicken?") ? fotoUm(sx, sy) : null;
        KE.setzePin(px, py, text.trim(), foto);
        return;
      }
      const a = KE.zustand.ansicht;
      const treffer = hier().find(
        (p) => Math.hypot(p.x - px, p.y - RADIUS - py) <= (RADIUS + 2) / Math.min(1, a.zoom / 2),
      );
      if (!treffer) return;
      gewaehlt = treffer.id;
      e.preventDefault();
      e.stopImmediatePropagation();
      KE.meldeAenderung();
    },
    true,
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modus) KE.pinmodus();
  });

  function zeichnePins(ctx) {
    if (!KE.zustand.datei) return;
    for (const p of hier()) {
      ctx.fillStyle = FARBEN[p.stand] || FARBEN.offen;
      ctx.strokeStyle = p.id === gewaehlt ? "#fff" : "#222";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.arc(p.x, p.y - RADIUS * 1.6, RADIUS, Math.PI * 0.8, Math.PI * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Pins über alles andere zeichnen (im Kartenmaßstab).
  const zeichne = KE.zeichne;
  KE.zeichne = function () {
    zeichne();
    const ctx = document.getElementById("leinwand").getContext("2d");
    const a = KE.zustand.ansicht;
    ctx.setTransform(a.zoom, 0, 0, a.zoom, -a.x * a.zoom, -a.y * a.zoom);
    zeichnePins(ctx);
  };

  // Neue Pins gehen mit jeder Änderungsdatei mit (Download und „An den Chat schicken“).
  const aenderungen = KE.aenderungen;
  KE.aenderungen = function () {
    const daten = aenderungen();
    return neue.length ? { ...daten, pins: neue } : daten;
  };

  /** Bedienfeld: der gewählte Pin mit Text, Foto, Stand und Antwort; neue Pins löschen. */
  KE.pinfeld = function (ziel) {
    const p = hier().find((q) => q.id === gewaehlt);
    if (!p) return;
    const box = KE.el("div", "pinfeld");
    box.append(KE.el("div", "zwischentitel", `Pin (${p.stand})`), KE.el("div", "", p.text));
    if (p.foto) {
      const bild = document.createElement("img");
      bild.src = typeof p.foto === "string" ? p.foto : `/api/admin/editor/pin/${p.id}/foto`;
      bild.alt = "Ausschnitt";
      bild.className = "pinfoto";
      box.append(bild);
    }
    if (p.antwort) box.append(KE.el("div", "pinantwort", `Antwort: ${p.antwort}`));
    if (p.stand === "neu") {
      const weg = KE.el("button", "", "Pin löschen");
      weg.type = "button";
      weg.addEventListener("click", () => {
        neue = neue.filter((q) => q.id !== p.id);
        gewaehlt = null;
        sichere();
        KE.meldeAenderung("Pin gelöscht");
      });
      box.append(weg);
    }
    ziel.append(box);
  };
})(window.KE);
