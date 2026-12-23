/**
 * Dauertest Spielfassung ohne Buch (Auftrag des Autors 14.12.2026): Texte mit Buchbezug haben in
 * Chessfare eine neutrale Schwester „….ohneBuch“ (fassungstext.ts); dazu die Stellen, die in Chessfare
 * ganz wegfallen oder anders lauten (Meldeart „Fehler im Buch“, Adresse zum Weitergeben, Name der
 * Sicherungsdatei, Hinweis auf die Wertung der App).
 */
import { describe, expect, it } from "vitest";
import de from "./de.json";
import en from "./en.json";
import { SPIELENDUNG, tFassung } from "./fassungstext";
import { meldearten } from "../app/melden";
import { weitergabeadresse } from "../ui/komponenten/teilen/appweitergeben";
import { dateiname } from "../speicher/sicherung";

/** Wörter, die in Chessfare nicht zu sehen sein dürfen. */
const BUCHWORT =
  /Buch|Kapitel|Abbildung|Abb\.|Handbuch|Schach von Grund auf|book|chapter|handbook/i;
/** Texte mit Buchbezug auf Schirmen, die Chessfare zeigt: Sie brauchen eine Schwester. */
const MIT_SCHWESTER = [
  "zugerraten.zusatzinhalt",
  "fallentrainer.warnHinweis",
  "bilder.fazitStandard",
  "weitergeben.betreff",
  "weitergeben.text",
  "sicherung.frage",
  "lizenzen.app.name",
  "lizenzen.eroeffnungsnamen.name",
  "strukturtrainer.feldartWarum.loch",
  "strukturtrainer.feldartWarum.schwachesFeld",
  "strukturtrainer.feldartWarum.starkesFeld",
  "strukturtrainer.feldartWarum.vorposten",
  "strukturtrainer.feldartWarum.rueckstaendigerBauer",
] as const;

const texte: Record<string, Record<string, string>> = { de, en };

describe("Texte der Spielfassung", () => {
  it("jede Schwester steht in Deutsch und Englisch, zu einem vorhandenen Text, ohne Buchwort", () => {
    const schwestern = Object.keys(de).filter((k) => k.endsWith(SPIELENDUNG));
    expect(schwestern.length).toBeGreaterThanOrEqual(MIT_SCHWESTER.length);
    for (const k of schwestern)
      for (const sprache of ["de", "en"]) {
        const wert = texte[sprache]?.[k];
        expect(wert, `${sprache}: ${k}`).toBeTruthy();
        expect(wert, `${sprache}: ${k}`).not.toMatch(BUCHWORT);
        expect(texte[sprache]?.[k.slice(0, -SPIELENDUNG.length)], k).toBeTruthy();
      }
  });

  it("jeder Text mit Buchbezug auf einem Schirm der Spielfassung hat seine Schwester", () => {
    for (const k of MIT_SCHWESTER) expect(Object.keys(de), k).toContain(`${k}${SPIELENDUNG}`);
  });

  it("tFassung: Chessfare nimmt die Schwester, die Buch-App den gewöhnlichen Text", () => {
    expect(tFassung("fallentrainer.warnHinweis", { fazit: "x" }, "spiel")).not.toMatch(BUCHWORT);
    expect(tFassung("fallentrainer.warnHinweis", { fazit: "x" }, "voll")).toMatch(/Kapitel 4/);
    expect(tFassung("ich.titel", {}, "spiel")).toBe(tFassung("ich.titel", {}, "voll"));
  });

  it("ohne Buch: Meldeart, Adresse zum Weitergeben, Name der Sicherung", () => {
    expect(meldearten("spiel")).not.toContain("buch");
    expect(meldearten("voll")).toContain("buch");
    expect(weitergabeadresse("spiel", false)).toBe("https://chessfare.com/");
    for (const teil of ["weitergeben.text", "weitergeben.betreff"] as const) {
      expect(tFassung(teil, {}, "spiel")).not.toContain("kostenlos");
      expect(tFassung(teil, {}, "buch")).not.toMatch(/Abenteuer|Chessfare/);
    }
    // Die Apps aus dem Store nennen nie die kostenlose Webseite (Vorgabe des Autors, 22.12.2026).
    expect(weitergabeadresse("spiel", true)).toContain("id=com.schachvongrundauf.chessfare");
    expect(weitergabeadresse("buch", true)).toContain("id=com.schachvongrundauf.app");
    expect(weitergabeadresse("voll")).toMatch(/schach-von-grund-auf\.com\/installieren\/$/);
    const tag = new Date(2026, 11, 14);
    expect(dateiname(tag, "spiel")).toBe("chessfare-sicherung-2026-12-14.json");
    expect(dateiname(tag, "voll")).toBe("schach-von-grund-auf-sicherung-2026-12-14.json");
  });
});
