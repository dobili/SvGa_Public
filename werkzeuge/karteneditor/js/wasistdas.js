/*
 * Karteneditor – „Was ist das?“ (Stufe 3 im Dashboard, Wunsch des Autors, 20.12.2026): beim
 * Antippen eines Objekts der Katalogeintrag (Name, Art, Maße, Kollision, Tiefe) und ein Link auf die
 * passende Seite im Wiki „spiel“ des Dashboards.
 *
 * Warum: Der Autor fragte oft, warum ein Bild sperrt oder vor dem Helden liegt. Die Antwort steht im
 * Katalog (inhalte/abenteuer/moebel/*.json) und in den Regeln; hier steht sie am Objekt.
 * Wiki-Adressen: /admin/?wiki=spiel&seite=… (app/src/admin/wikiadresse.ts); die Seiten erzeugt
 * pipeline/wiki_spiel.py (projekt/kartenregeln aus docs/spiel/KARTENREGELN.md, code/… aus
 * docs/spiel/codefuehrer/, rezepte/…). Zuordnung: je Art ihre Seite der Kartenregeln (Türen
 * 10.92, Möbel 10.93, Natur 6, Straßenmöbel 5, sonst Katalog 7), Fahrzeuge → code/verkehr-und-
 * fahrzeuge; dazu immer „Kollision anpassen“ (rezepte/kollision) und die Zeichentiefe der
 * Anleitung. Abgestimmt mit dem App-Nebenchat, der die Wiki-Seiten baut (Zweig wiki-lesepfad, seit
 * 0.4.7 auf beta). Eine unbekannte Seite bliebe im Wiki bei „Laden …“ stehen; der Test
 * pipeline/tests/test_abenteuer_editorwiki.py prüft jeden Pfad hier gegen das gebaute Wiki.
 * Abhängigkeiten: panel.js (Aufruf), zustand.js (Katalog im Paket).
 */
"use strict";

(function (KE) {
  const WIKI = "/admin/?wiki=spiel&seite=";
  // Pfade ganz ausgeschrieben: pipeline/tests/test_abenteuer_editorwiki.py prüft jeden gegen das Wiki.
  const TUEREN =
    "projekt/kartenregeln/10-regeln-aus-der-rueckmeldung-des-autors-zu-runde-4-9-11-2026/10-92-tueren-in-menschengroesse-autor-16-11-2026";
  const MOEBELMASS =
    "projekt/kartenregeln/10-regeln-aus-der-rueckmeldung-des-autors-zu-runde-4-9-11-2026/10-93-moebel-im-mass-der-figur-20-11-2026";
  const NATUR = "projekt/kartenregeln/6-natur-und-wasser";
  const AUSSEN = "projekt/kartenregeln/5-aussen-strassen-wege-grundstuecke";
  const KATALOG = "projekt/kartenregeln/7-bilder-katalog";
  const VERKEHR = "code/verkehr-und-fahrzeuge";
  /** „So passt du die Kollision eines Objekts an“ (für Laien verständlicher als die Regel). */
  const KOLLISION = "rezepte/kollision";
  /** Heldenprobe und Zeichentiefe in der Anleitung des Editors. */
  const TIEFE = "projekt/karteneditor/6c-heldenprobe-und-zeichentiefe";
  /** Regelseite je Art (docs/spiel/KARTENREGELN.md); sonst der Katalog (Abschnitt 7). */
  const SEITE_JE_ART = {
    tuer: [TUEREN, "Türen in Menschengröße (10.92)"],
    ...Object.fromEntries(
      [
        "stuhl",
        "bank",
        "tisch",
        "theke",
        "tresen",
        "bett",
        "schrank",
        "regal",
        "buecherregal",
        "lampe",
        "stand",
      ].map((art) => [art, [MOEBELMASS, "Möbel im Maß der Figur (10.93)"]]),
    ),
    ...Object.fromEntries(
      ["baum", "busch", "zaun", "pflanze", "blume", "wasser"].map((art) => [
        art,
        [NATUR, "Natur und Wasser (6)"],
      ]),
    ),
    strassenmoebel: [AUSSEN, "Außen, Straßen, Wege (5)"],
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
    const [seite, titel] = fahrzeug
      ? [VERKEHR, "Verkehr und Fahrzeuge"]
      : SEITE_JE_ART[m.art] || [KATALOG, "Bilder und Katalog (7)"];
    links.append(wikilink(seite, `Wiki: ${titel}`), " · ");
    links.append(wikilink(KOLLISION, "Wiki: Kollision anpassen"), " · ");
    links.append(wikilink(TIEFE, "Wiki: Zeichentiefe"));
    box.append(links);
    ziel.append(box);
  };
})(window.KE);
