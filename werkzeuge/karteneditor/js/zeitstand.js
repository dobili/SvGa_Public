/*
 * Karteneditor – Regler „Zeit und Stand“ (Stufe 2 im Dashboard, Wunsch des Autors, 20.12.2026):
 * wer zu welcher Stunde und bei welchem Fortschritt der Geschichte wo steht.
 *
 * Warum: Eine Karte sieht im Spiel je nach Uhr und Questfortschritt anders aus: Figuren mit `wenn`
 * (orte.json) fehlen, solange ihre Bedingung nicht gilt; Personen mit Tagesablauf
 * (tagesablaeufe.json) stehen nur zu ihren Stunden hier und dann an ihrem Platz; manche Karten haben
 * eine eigene Fassung je Stand (orte.json, `zustaende`). Der Regler zeigt das im Editor, ohne die
 * Szene zu ändern.
 * Gerechnet wird mit dem Code der App (Bündel KE_APP: erfuellt aus regeln/bedingung.ts, blockZur
 * und personenDerFiguren aus regeln/tagesablauf.ts), Daten aus dem Paket (daten.zeit).
 * Vereinfachung: Was die Geschichte gerade festhält (Questziel, Regel 1 in tagesablauf.ts) kennt der
 * Editor nicht; `fest_wenn` des Ablaufs zählt dagegen (dann bleibt die Person an ihrem Szenenplatz).
 * Anzeige: Figuren, die bei diesem Stand fehlen, sind ausgeblendet; Personen, die der Ablauf auf ein
 * anderes Feld dieser Karte stellt, stehen dort (nicht anwählbar, damit kein Ziehen die Szene ändert).
 * Abhängigkeiten: geometrie.js (KE.markierungen, KE.trefferAn, KE.imRechteck), apptiefe.js (KE_APP).
 */
"use strict";

(function (KE) {
  const K = 16;
  const SCHLUESSELWOERTER = new Set([
    "und",
    "oder",
    "nicht",
    "true",
    "false",
    "wahr",
    "falsch",
  ]);
  const VERGLEICH = /([A-Za-z_]\w*)\s*(>=|<=|==|!=|>|<)\s*-?\d/g;

  const zustand = () => {
    KE.zustand.zeitstand ??= { an: false, stunde: 12, variablen: {} };
    return KE.zustand.zeitstand;
  };

  const app = () => window.KE_APP;
  const daten = () =>
    KE.zustand.daten.zeit || { tagesablaeufe: {}, zustaende: {} };
  const eintrag = (datei = KE.zustand.datei) => KE.zustand.nachDatei[datei];
  const gilt = (bedingung) =>
    !bedingung || app().erfuellt(bedingung, zustand().variablen);

  /** Objektname der Figur → Person mit Tagesablauf (wie die App, nach Bild). */
  function zuordnung(datei) {
    const e = eintrag(datei);
    const figuren = Object.entries(e?.personen || {})
      .filter(([k]) => k.startsWith("f:"))
      .map(([k, sprite]) => ({ kennung: `${e.ort}.${k.slice(2)}`, sprite }));
    return app().personenDerFiguren(figuren, {
      figuren: daten().tagesablaeufe,
    });
  }

  /**
   * Wo eine Figur der Szene beim gewählten Stand steht: { weg: true } (fehlt), { feld } (anderes
   * Feld nach Tagesablauf) oder null (wie in der Szene).
   * Beispiel: 1 Uhr, Boateng schläft → weg; 19 Uhr sitzt er auf der Bank → feld der Bank.
   */
  KE.zeitstandLage = function (figur, datei = KE.zustand.datei) {
    const z = zustand();
    const e = eintrag(datei);
    if (!z.an || !e || !app()) return null;
    if (!gilt(e.figurangaben?.[figur.name]?.wenn))
      return { weg: true, grund: "Bedingung" };
    const person = zuordnung(datei).get(figur.name);
    const ablauf = person && daten().tagesablaeufe[person];
    if (
      !ablauf?.bloecke ||
      ablauf.ort !== e.ort ||
      (ablauf.fest_wenn && gilt(ablauf.fest_wenn))
    )
      return null;
    const block = app().blockZur(ablauf, z.stunde, z.variablen);
    const karte = e.szene.karte;
    if (!block || block.karte !== karte || !block.feld)
      return { weg: true, grund: block?.art || "anderswo" };
    const [x, y] = block.feld;
    if (figur.feld && figur.feld[0] === x && figur.feld[1] === y) return null;
    return { feld: [x, y], grund: block.art };
  };

  /** Die Fassung dieser Karte bei den gewählten Variablen (erste erfüllte), sonst null. */
  KE.zeitstandFassung = function (datei = KE.zustand.datei) {
    const fassungen = daten().zustaende[datei] || {};
    const variable = Object.keys(fassungen).find((v) => gilt(v));
    return variable ? { variable, datei: fassungen[variable] } : null;
  };

  // Markierungen nach dem Stand: Fehlende verschwinden, Verschobene stehen am Platz des Ablaufs.
  const markierungen = KE.markierungen;
  KE.markierungen = function (szene) {
    const marken = markierungen(szene);
    if (!zustand().an) return marken;
    const aus = [];
    for (const m of marken) {
      if (m.liste !== "figuren") {
        aus.push(m);
        continue;
      }
      const lage = KE.zeitstandLage(m.eintrag);
      if (lage?.weg) continue;
      if (lage?.feld)
        aus.push({
          ...m,
          x: lage.feld[0] * K,
          y: lage.feld[1] * K,
          verschoben: true,
          name: `${m.name} (${lage.grund})`,
        });
      else aus.push(m);
    }
    return aus;
  };
  // Verschobene sind nicht anwählbar: Ziehen würde sonst die Szene an der Stelle des Ablaufs ändern.
  for (const name of ["trefferAn", "imRechteck"]) {
    const vorher = KE[name];
    KE[name] = (...argumente) =>
      vorher(...argumente).filter((t) => !t.verschoben);
  }

  /** Variablen aus allen Bedingungen der Karte; Zahl, wenn sie mit einer Zahl verglichen wird. */
  function variablenDerKarte(datei) {
    const e = eintrag(datei);
    const hier = new Set((e?.szene.figuren || []).map((f) => f.name));
    const texte = Object.entries(e?.figurangaben || {})
      .filter(([name]) => hier.has(name))
      .map(([, f]) => f.wenn || "");
    for (const [figur, person] of zuordnung(datei)) {
      if (!hier.has(figur)) continue;
      const ablauf = daten().tagesablaeufe[person];
      texte.push(
        ablauf?.fest_wenn || "",
        ...(ablauf?.bloecke || []).map((b) => b.wenn || ""),
      );
    }
    texte.push(...Object.keys(daten().zustaende[datei] || {}));
    const zahlen = new Set();
    const namen = new Set();
    for (const t of texte) {
      for (const m of t.matchAll(VERGLEICH)) zahlen.add(m[1]);
      for (const w of t.match(/[A-Za-z_]\w*/g) || [])
        if (!SCHLUESSELWOERTER.has(w)) namen.add(w);
    }
    return [...namen].sort().map((name) => ({ name, zahl: zahlen.has(name) }));
  }

  /** Eingabe für eine Variable: Haken oder Zahl. */
  function variablenzeile(v) {
    const z = zustand();
    const zeile = KE.el("label", "zeitvariable");
    const feld = document.createElement("input");
    feld.type = v.zahl ? "number" : "checkbox";
    if (v.zahl) feld.value = String(z.variablen[v.name] ?? 0);
    else feld.checked = z.variablen[v.name] === true;
    feld.addEventListener("change", () => {
      z.variablen[v.name] = v.zahl ? Number(feld.value) : feld.checked;
      KE.meldeAenderung();
    });
    zeile.append(feld, ` ${v.name}`);
    return zeile;
  }

  /** Bedienfeld: an/aus, Stunde, Variablen der Karte, gültige Fassung. */
  KE.zeitstandfeld = function (ziel) {
    if (!app()?.erfuellt || !KE.zustand.datei) return;
    const z = zustand();
    const box = KE.el("details", "zeitstand");
    box.open = z.an;
    box.append(
      KE.el(
        "summary",
        "",
        z.an ? `Zeit und Stand: ${z.stunde} Uhr` : "Zeit und Stand",
      ),
    );
    const an = KE.el("label", "");
    const haken = document.createElement("input");
    haken.type = "checkbox";
    haken.checked = z.an;
    haken.addEventListener("change", () => {
      z.an = haken.checked;
      KE.meldeAenderung(
        z.an ? "Karte nach Uhr und Stand" : "Karte wie in der Szene",
      );
    });
    an.append(haken, " anwenden (ändert die Szene nicht)");
    const uhr = document.createElement("input");
    uhr.type = "range";
    uhr.min = "0";
    uhr.max = "23";
    uhr.value = String(z.stunde);
    uhr.className = "zeituhr";
    uhr.addEventListener("input", () => {
      z.stunde = Number(uhr.value);
      KE.meldeAenderung();
    });
    box.append(an, KE.el("div", "", "Stunde"), uhr);
    for (const v of variablenDerKarte(KE.zustand.datei))
      box.append(variablenzeile(v));
    const fassung = z.an && KE.zeitstandFassung();
    if (fassung) {
      const knopf = KE.el(
        "button",
        "",
        `Fassung bei „${fassung.variable}“: ${fassung.datei} öffnen`,
      );
      knopf.type = "button";
      knopf.addEventListener("click", () => KE.oeffne(fassung.datei));
      box.append(knopf);
    }
    ziel.append(box);
  };
})(window.KE);
