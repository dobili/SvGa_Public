/*
 * Karteneditor – Bedienfeld „Zeichentiefe“ (Editor 2.0, Wunsch des Autors, 29.11.2026: „Assets
 * auswählen und den Z-Level ändern, wenn es nicht passt“).
 *
 * So rechnet das Spiel (zeichentiefe.ts, teilbereiche.ts): Jedes Bild hat eine Sortierlinie, eine
 * Zeile im Bild. Steht der Fuß des Helden unter ihr, wird er vor dem Bild gezeichnet, darüber
 * dahinter. Teilbereiche sind Rechtecke im Bild mit eigener Linie (Veranda vor der Hauswand) oder auf
 * der Bodenebene (unter allen Figuren). Die Bodenebene des ganzen Bildes legt es unter alle Figuren
 * (Treppe, Steg). Ohne Linie gilt die Regel der Maske (Mitte der untersten gesperrten Kachelreihe).
 * Hier stellt der Autor das ein, wahlweise für den Katalogeintrag (alle Karten mit diesem Bild) oder
 * nur für dieses Objekt auf dieser Karte (Felder der Szene, pipeline/abenteuer/objekttiefe.py).
 * Ziehen und Aufziehen auf der Karte: tiefenmalen.js.
 */
"use strict";

(function (KE) {
  const K = 16;
  const el = (...a) => KE.el(...a);
  KE.zustand.tiefeGeltung = "stelle"; // „stelle“ oder „katalog“
  KE.zustand.tiefeTeil = null; // Nummer des gewählten Teilbereichs (tiefenmalen.js)
  KE.zustand.tiefeAufziehen = false; // nach „+ Teilbereich“: der nächste Zug zieht ein Rechteck auf
  KE.zustand.tiefeZug = null; // Rechteck, das gerade aufgezogen wird
  KE.zustand.schalter.tiefe = false;

  /** Das eine ausgewählte Objekt (Stück aus platziere) oder null. */
  KE.tiefenstueck = function () {
    const auswahl = KE.ausgewaehlt();
    if (auswahl.length !== 1 || auswahl[0].liste !== "objekte") return null;
    return (
      KE.platziere(KE.szene()).find((s) => s.uid === auswahl[0].eintrag._uid && !s.fehlt) || null
    );
  };

  /** Warum Linie oder Teilbereiche hier nicht wirken (Form, feste Tiefe), sonst leer. */
  KE.tiefenhinweise = function (s) {
    const e = s.eintrag;
    const aus = [];
    if (KE.hatForm(e))
      aus.push(
        "Gedreht, gespiegelt, skaliert oder beschnitten: Teilbereiche gelten hier nicht" +
          ((e.drehung || 0) % 360 ? ", die Linie auch nicht (gedreht)." : "."),
      );
    if (e.an_wand) aus.push("Hängt an der Wand: liegt immer hinter allem.");
    if (e.auf !== undefined) aus.push("Steht auf einem Möbel: liegt knapp vor seiner Unterlage.");
    if (e.ebene)
      aus.push(
        `Ebene ${e.ebene > 0 ? "+" : ""}${e.ebene} („nach vorn/hinten“): feste Tiefe, Linie und Teilbereiche wirken nicht.`,
      );
    return aus;
  };

  /** Woher die Tiefe des ganzen Bildes im Spiel kommt, als kurzer Text. */
  function herkunft(s, w) {
    const teile = KE.zeichenteile(KE.szene(), KE.platziere(KE.szene())).filter(
      (t) => t.s.uid === s.uid,
    );
    const ganz = teile.find((t) => !t.ausschnitt) || teile[teile.length - 1];
    const tiefe = ganz ? ganz.tiefe : s.tiefe;
    const fest = s.eintrag.an_wand || s.eintrag.auf !== undefined || !!s.eintrag.ebene;
    const grund = fest
      ? "feste Tiefe"
      : w.boden
        ? "Bodenebene"
        : w.sortierlinie !== null
          ? `Sortierlinie ${w.sortierlinie}`
          : "Regel der Maske";
    return `Tiefe im Spiel ${Number.isInteger(tiefe) ? tiefe : tiefe.toFixed(2)} (${grund}, Bild oben bei ${s.y})`;
  }

  function zahlfeld(wert, titel, tu, klasse = "") {
    const f = el("input", "tiefenzahl " + klasse);
    f.type = "number";
    f.step = "1";
    f.value = wert === null || wert === undefined ? "" : String(wert);
    f.title = titel;
    f.addEventListener("change", () => tu(f.value === "" ? null : Number(f.value)));
    return f;
  }

  function knopf(text, titel, tu, klasse = "") {
    const k = el("button", klasse, text);
    k.title = titel;
    k.addEventListener("click", tu);
    return k;
  }

  /** Eine Zeile je Teilbereich: Rechteck, Linie oder Boden, löschen. */
  function teilzeile(s, w, b, i, aendere) {
    const zeile = el("div", "teilzeile" + (KE.zustand.tiefeTeil === i ? " an" : ""));
    const wahl = knopf(`#${i + 1}`, "Diesen Teilbereich wählen (auf der Karte gelb)", () => {
      KE.zustand.tiefeTeil = i;
      KE.meldeAenderung();
    });
    zeile.append(wahl);
    b.rechteck.forEach((v, j) =>
      zeile.append(
        zahlfeld(v, ["links", "oben", "rechts", "unten"][j] + " (Pixel im Bild)", (neu) =>
          aendere("Teilbereich", (x) => (x.teilbereiche[i].rechteck[j] = Math.round(neu ?? 0))),
        ),
      ),
    );
    zeile.append(
      el("span", "", "Linie"),
      zahlfeld(b.sortierlinie, "Sortierlinie dieses Teils (leer: wie das ganze Bild)", (neu) =>
        aendere("Linie des Teilbereichs", (x) => {
          const t = x.teilbereiche[i];
          if (neu === null) delete t.sortierlinie;
          else ((t.sortierlinie = Math.round(neu)), delete t.ebene);
        }),
      ),
    );
    const boden = el("input");
    boden.type = "checkbox";
    boden.checked = b.ebene === "boden";
    boden.title = "Dieser Teil liegt unter allen Figuren";
    boden.addEventListener("change", () =>
      aendere("Teilbereich Boden", (x) => {
        const t = x.teilbereiche[i];
        if (boden.checked) ((t.ebene = "boden"), delete t.sortierlinie);
        else delete t.ebene;
      }),
    );
    const marke = el("label", "", "Boden");
    marke.prepend(boden);
    zeile.append(
      marke,
      knopf(
        "✕",
        "Teilbereich löschen",
        () => {
          KE.zustand.tiefeTeil = null;
          aendere("Teilbereich gelöscht", (x) => x.teilbereiche.splice(i, 1));
        },
        "teilweg",
      ),
    );
    return zeile;
  }

  /** Wahl der Geltung: nur hier oder Katalog. */
  function geltungswahl(s, w) {
    const box = el("div", "geltung");
    for (const [wert, text, titel] of [
      ["stelle", "Nur hier", "Nur dieses Objekt auf dieser Karte (Felder der Szene)"],
      [
        "katalog",
        "Katalog (alle Karten)",
        "Der Katalogeintrag: gilt für dieses Bild auf allen Karten",
      ],
    ]) {
      const k = knopf(
        text,
        titel,
        () => {
          KE.zustand.tiefeGeltung = wert;
          KE.meldeAenderung();
        },
        "geltung-" + wert + (KE.zustand.tiefeGeltung === wert ? " an" : ""),
      );
      box.append(k);
    }
    if (w.eigene.length) {
      box.append(
        el(
          "div",
          "hinweis",
          `Hier gilt eine eigene Tiefe (${w.eigene.join(", ")}); Katalogänderungen wirken an dieser Stelle nicht darauf.`,
        ),
      );
      box.append(
        knopf(
          "Eigene Tiefe entfernen",
          "Wieder die Tiefe des Katalogs",
          () =>
            KE.schritt("Eigene Tiefe entfernt", [KE.zustand.datei], () => {
              for (const f of ["sortierlinie", "teilbereiche", "bodenebene"]) delete s.eintrag[f];
            }),
          "eigeneweg",
        ),
      );
    }
    return box;
  }

  /** Bereich „Zeichentiefe“ im Bedienfeld (ein Objekt ausgewählt). */
  KE.tiefenfeld = function (ziel) {
    const s = KE.tiefenstueck();
    if (!s || !window.KE_APP) return;
    const w = KE.tiefeVon(s.eintrag);
    const geltung = KE.zustand.tiefeGeltung;
    const aendere = (name, tu) => KE.aendereTiefe(name, s.eintrag, geltung, tu);
    const box = el("div", "tiefenfeld");
    const kopf = el("div", "zwischentitel", "Zeichentiefe");
    const zeigen = knopf(
      KE.zustand.schalter.tiefe ? "Tiefe zeigen ✓" : "Tiefe zeigen",
      "Linien, Teilbereiche und Pixel auf der Karte zeigen und dort ziehen (T)",
      () => KE.schalte("tiefe"),
      "tiefezeigen" + (KE.zustand.schalter.tiefe ? " an" : ""),
    );
    box.append(kopf, zeigen, el("div", "tiefenherkunft", herkunft(s, w)));
    for (const h of KE.tiefenhinweise(s)) box.append(el("div", "hinweis", h));
    box.append(geltungswahl(s, w));
    const linie = el("div", "knopfreihe");
    linie.append(
      el("span", "", "Sortierlinie"),
      zahlfeld(
        w.sortierlinie,
        "Pixel ab der Oberkante des Bildes: Fuß darunter → Held davor",
        (neu) => aendere("Sortierlinie", (x) => (x.sortierlinie = neu)),
        "sortierlinie",
      ),
      knopf(
        "keine",
        geltung === "stelle"
          ? "Linie dieser Stelle entfernen (dann gilt die des Katalogs)"
          : "Ohne Linie: Regel der Maske",
        () => aendere("Sortierlinie entfernt", (x) => (x.sortierlinie = null)),
        "linieweg",
      ),
    );
    const boden = el("input");
    boden.type = "checkbox";
    boden.className = "bodenebene";
    boden.checked = w.boden;
    boden.addEventListener("change", () => aendere("Bodenebene", (x) => (x.boden = boden.checked)));
    const marke = el("label", "", " Bodenebene: liegt unter allen Figuren");
    marke.prepend(boden);
    box.append(linie, marke, el("div", "", `Teilbereiche (${w.teilbereiche.length})`));
    w.teilbereiche.forEach((b, i) => box.append(teilzeile(s, w, b, i, aendere)));
    box.append(
      knopf(
        "+ Teilbereich",
        "Neues Rechteck: auf der Karte im Bild aufziehen (Tiefe zeigen an)",
        () => {
          KE.zustand.schalter.tiefe = true;
          KE.zustand.tiefeAufziehen = true;
          KE.meldeAenderung("Teilbereich: im Bild ein Rechteck aufziehen");
        },
        "teilneu",
      ),
    );
    ziel.append(box);
  };

  /** Esc: Teilbereich abwählen oder Aufziehen beenden; true, wenn etwas beendet wurde. */
  KE.tiefeBeenden = function () {
    const z = KE.zustand;
    if (z.tiefeAufziehen || z.tiefeTeil !== null) {
      z.tiefeAufziehen = false;
      z.tiefeTeil = null;
      return true;
    }
    return false;
  };
  KE.TIEFE_KACHEL = K;
})(window.KE);
