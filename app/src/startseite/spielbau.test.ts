// Tests der Seiten im Spielbau (Chessfare, APP_FASSUNG=spiel): Die Einstiegsseite der App heißt
// Chessfare, / zeigt die Spielseite, alle anderen Seiten und Bauten bleiben unverändert.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DATENSCHUTZ_PFAD,
  DATENSCHUTZ_PFAD_EN,
  IMPRESSUM_PFAD,
  IMPRESSUM_PFAD_EN,
} from "./spielrecht";
import {
  alsSpielAppseite,
  APPSEITE_PFAD,
  ENGLISCHE_STARTSEITE_PFAD,
  seiteImBau,
  STARTSEITE_PFAD,
  WEITER_INS_SPIEL,
} from "./spielbau";

const lies = (pfad: string) => readFileSync(new URL(pfad, import.meta.url), "utf8");
const APPSEITE = lies("../../app/index.html");
const SPIELSTARTSEITE = lies("./chessfare.html");
const DOWNLOADTEIL = lies("./teile/chessfaredownload.html");
const OEFFENTLICH = fileURLToPath(new URL("../../public", import.meta.url));

describe("alsSpielAppseite", () => {
  const seite = alsSpielAppseite(APPSEITE);

  it("setzt Titel, iPhone-Name und Beschreibung auf Chessfare", () => {
    expect(seite).toContain("<title>Chessfare</title>");
    expect(seite).toContain('<meta name="apple-mobile-web-app-title" content="Chessfare" />');
    expect(seite).not.toContain("Die App zum Buch");
  });

  it("nimmt die Chessfare-Symbole, die die Seite ausliefert", () => {
    const symbole = [...seite.matchAll(/<link rel="(?:apple-touch-)?icon" href="([^"]+)"/g)].map(
      (m) => m[1] ?? "",
    );
    expect(symbole).toHaveLength(2);
    for (const symbol of symbole) {
      expect(symbol).toContain("/symbole/chessfare-");
      expect(existsSync(`${OEFFENTLICH}${symbol}`), symbol).toBe(true);
    }
  });

  it("bricht ab, wenn eine Stelle fehlt", () => {
    expect(() => alsSpielAppseite("<html></html>")).toThrow(/Spielbau/);
  });
});

describe("seiteImBau", () => {
  const vorlage = () => SPIELSTARTSEITE;

  it("ändert im gewöhnlichen Bau nichts", () => {
    expect(seiteImBau("voll", STARTSEITE_PFAD, "<buch/>", vorlage)).toBe("<buch/>");
    expect(seiteImBau("buch", APPSEITE_PFAD, APPSEITE, vorlage)).toBe(APPSEITE);
  });

  it("führt im Bau ohne Webseite von / und /en/ gleich ins Spiel, die App bleibt dieselbe", () => {
    const nurApp = (pfad: string, html: string) => seiteImBau("spiel", pfad, html, vorlage, true);
    for (const pfad of [STARTSEITE_PFAD, ENGLISCHE_STARTSEITE_PFAD])
      expect(nurApp(pfad, "<buch/>")).toBe(WEITER_INS_SPIEL);
    // Kein Weg zur Webseite: Jeder Verweis führt nach /app/.
    const ziele = [...WEITER_INS_SPIEL.matchAll(/(?:href="|url=)([^"]+)"/g)].map((m) => m[1]);
    expect(ziele).toEqual(["/app/", "/app/"]);
    expect(WEITER_INS_SPIEL).toContain('content="0; url=/app/"');
    expect(nurApp(APPSEITE_PFAD, APPSEITE)).toBe(alsSpielAppseite(APPSEITE));
    // Ohne den Schalter ändert er nichts, auch nicht am Buchbau.
    expect(seiteImBau("voll", STARTSEITE_PFAD, "<buch/>", vorlage, true)).toBe("<buch/>");
  });

  it("zeigt im Spielbau unter / und /en/ die Spielseite mit Impressum und Datenschutz", () => {
    const wurzel = seiteImBau("spiel", STARTSEITE_PFAD, "<buch/>", vorlage);
    expect(wurzel).toBe(SPIELSTARTSEITE);
    expect(seiteImBau("spiel", ENGLISCHE_STARTSEITE_PFAD, "<buch/>", vorlage)).toBe(
      SPIELSTARTSEITE,
    );
    // Der Pfad kommt aus der Sprachdatei: /impressum/ deutsch, /en/impressum/ englisch.
    for (const ziel of [
      'href="{{installation.impressumPfad}}"',
      'href="{{installation.datenschutzPfad}}"',
    ]) {
      expect(wurzel).toContain(ziel);
    }
    // Keine Buchseiten derselben Adresse (Training, Installation, Messplan).
    expect(wurzel).not.toMatch(/href="\/(training|installieren|messplan)/);
  });

  it("wirbt für das Buch, verweist aber nicht auf die Buchseite (Wunsch des Autors, 8.12.2026)", () => {
    expect(SPIELSTARTSEITE).toContain("<!-- teil: buchkauf -->");
    expect(SPIELSTARTSEITE).not.toContain("schach-von-grund-auf.com");
    expect(SPIELSTARTSEITE).not.toContain("chess-from-the-ground-up.com");
  });

  it("hat Spielen im Browser nur im entfernbaren Bereich ganz unten", () => {
    expect(SPIELSTARTSEITE).not.toContain('href="/app/"');
    expect(DOWNLOADTEIL).toContain('href="/app/"');
    const main = SPIELSTARTSEITE.slice(0, SPIELSTARTSEITE.indexOf("</main>"));
    expect(main.trimEnd().endsWith("<!-- teil: chessfaredownload -->")).toBe(true);
  });

  it("Impressum und Datenschutz: im Spielbau ohne Buch, Kontakt und Inhalt sonst gleich", () => {
    for (const [pfad, datei] of [
      [IMPRESSUM_PFAD, "impressum"],
      [DATENSCHUTZ_PFAD, "datenschutz"],
      [IMPRESSUM_PFAD_EN, "en/impressum"],
      [DATENSCHUTZ_PFAD_EN, "en/datenschutz"],
    ] as const) {
      const quelle = readFileSync(new URL(`../../${datei}/index.html`, import.meta.url), "utf8");
      const spiel = seiteImBau("spiel", pfad, quelle, vorlage);
      const sichtbar = spiel.replace(/<!--[\s\S]*?-->/g, "");
      expect(sichtbar, datei).not.toMatch(
        /Buch|Abbildung|Schach von Grund auf<|\bbook\b|\bfigure\b|Ground Up/,
      );
      expect(sichtbar, datei).toMatch(/<title>[^<]+ – Chessfare<\/title>/);
      expect(sichtbar, datei).toContain("kontakt@schach-von-grund-auf.com");
      expect(seiteImBau("voll", pfad, quelle, vorlage)).toBe(quelle);
    }
  });

  it("Rechtstext geändert: der Spielbau bricht ab, statt Buchteile zu zeigen", () => {
    expect(() => seiteImBau("spiel", IMPRESSUM_PFAD, "<recht/>", vorlage)).toThrow(/Spielbau/);
  });
});
