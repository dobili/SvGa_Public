/*
 * Karteneditor – „Was ist das?“ (Stufe 3 im Dashboard, Wunsch des Autors, 20.12.2026): beim
 * Antippen eines Objekts der Katalogeintrag (Name, Art, Maße, Kollision, Tiefe) und ein Link auf die
 * passende Seite im Wiki „spiel“ des Dashboards.
 *
 * Warum: Der Autor fragte oft, warum ein Bild sperrt oder vor dem Helden liegt. Die Antwort steht im
 * Katalog (inhalte/abenteuer/moebel/*.json) und in den Regeln; hier steht sie am Objekt.
 * Wiki-Adressen: /admin/?wiki=spiel&seite=… (app/src/admin/wikiadresse.ts); die Seiten erzeugt
 * pipeline/wiki_spiel.py (projekt/kartenregeln aus docs/spiel/KARTENREGELN.md, code/… aus
 * docs/spiel/codefuehrer/). Zuordnung: Kollision und Tiefe → code/kollision-und-tiefe, Fahrzeuge →
 * code/verkehr-und-fahrzeuge, sonst die Kartenregeln (Abschnitt im Text genannt, etwa 10.92 für
 * Türen). Abgestimmt mit dem App-Nebenchat, der die Wiki-Adressen baut: Feinere Unterseiten je
 * Abschnitt (projekt/kartenregeln/10-…/10-92-…) kommen mit seinem Zweig wiki-lesepfad; bis dahin
 * nur Seiten, die es gibt (eine unbekannte bliebe bei „Laden …“ stehen). Der Test
 * pipeline/tests/test_abenteuer_editorwiki.py prüft jeden Pfad hier gegen das gebaute Wiki.
 * Abhängigkeiten: panel.js (Aufruf), zustand.js (Katalog im Paket).
 */
"use strict";

(function (KE) {
  const WIKI = "/admin/?wiki=spiel&seite=";
  const KARTENREGELN = "projekt/kartenregeln";
  const KOLLISION = "code/kollision-und-tiefe";
  const VERKEHR = "code/verkehr-und-fahrzeuge";
  /** Abschnitt der Kartenregeln je Art (docs/spiel/KARTENREGELN.md). */
  const ABSCHNITT = {
    tuer: "10.92 Türen in Menschengröße",
    stuhl: "10.93 Möbel im Maß der Figur",
    bank: "10.93 Möbel im Maß der Figur",
    tisch: "10.93 Möbel im Maß der Figur",
    theke: "10.93 Möbel im Maß der Figur",
    bett: "10.93 Möbel im Maß der Figur",
    schrank: "10.93 Möbel im Maß der Figur",
    regal: "10.93 Möbel im Maß der Figur",
  };

  /** Ein Link auf eine Seite des Wikis (neuer Tab, das Dashboard öffnet die Seite). */
  function wikilink(seite, text) {
    const a = document.createElement("a");
    a.href = WIKI + encodeURIComponent(seite);
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = text;
    return a;
  }

  /** Was die Kollision eines Eintrags heißt, in einem Satz. */
  function kollisionstext(m, e) {
    const eigene = e.kollision !== undefined || e.maske || e.maske_fein;
    if (eigene)
      return e.kollision === false
        ? "an dieser Stelle durchgehbar (eigene Angabe)"
        : "eigene Sperrmaske an dieser Stelle";
    if (!m.kollision) return "durchgehbar (Katalog)";
    if (m.maske_fein) return "sperrt nach feiner Maske (4-Pixel-Zellen, Katalog)";
    if (m.maske) return "sperrt nach Maske (Katalog)";
    return m.frei_unten
      ? "sperrt, unterste Reihe frei (Katalog)"
      : "sperrt alles unter der obersten Kachelreihe (Katalog)";
  }

  /** Was die Zeichentiefe eines Eintrags bestimmt, in einem Satz. */
  function tiefentext(m, e) {
    if (e.an_wand) return "an der Wand (ganz hinten)";
    if (m.ebene === "boden" || m.flach) return "flach am Boden (unter allen Figuren)";
    if (m.teilbereiche) return "in Teilbereichen (Teile vor und hinter dem Helden)";
    if (m.sortierlinie !== undefined) return `Sortierlinie bei ${m.sortierlinie} Pixeln`;
    return "Unterkante des Bildes (Standardregel)";
  }

  /** Bedienfeld „Was ist das?“ für ein ausgewähltes Objekt. */
  KE.wasistdasfeld = function (ziel) {
    const auswahl = KE.ausgewaehlt();
    if (auswahl.length !== 1 || auswahl[0].liste !== "objekte") return;
    const e = auswahl[0].eintrag;
    const m = KE.zustand.daten.moebel[e.moebel];
    if (!m) return;
    const box = KE.el("details", "wasistdas");
    box.append(KE.el("summary", "", "Was ist das?"));
    const zeile = (titel, text) => box.append(KE.el("div", "", `${titel}: ${text}`));
    zeile("Name", `${m.name} (${e.moebel})`);
    zeile("Art", [m.art, m.kategorie, m.unterkategorie].filter(Boolean).join(" · ") || "ohne Art");
    const massstab = Number(e.massstab ?? 1);
    zeile(
      "Maße",
      `${m.breite} × ${m.hoehe} Pixel` +
        (massstab !== 1 ? `, hier ${Math.round(massstab * 100)} %` : ""),
    );
    zeile("Kollision", kollisionstext(m, e));
    zeile("Tiefe", tiefentext(m, e));
    if (m.begehbar_grund) zeile("Grund", m.begehbar_grund);
    const links = KE.el("div", "wikilinks");
    const fahrzeug = /fahrzeug/i.test(m.kategorie || "") || m.art === "fahrzeug";
    links.append(wikilink(KOLLISION, "Wiki: Kollision und Tiefe"), " · ");
    links.append(
      fahrzeug
        ? wikilink(VERKEHR, "Wiki: Verkehr und Fahrzeuge")
        : wikilink(
            KARTENREGELN,
            `Wiki: Kartenregeln${ABSCHNITT[m.art] ? ` (${ABSCHNITT[m.art]})` : ""}`,
          ),
    );
    box.append(links);
    ziel.append(box);
  };
})(window.KE);
