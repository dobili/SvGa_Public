// Tests der Erreichbarkeit: Nur Bausteine, die allein das Dashboard lädt, fallen aus der
// Installation (adminbausteine.ts, Diagramme im Wiki, 20.12.2026).
import { describe, expect, it } from "vitest";
import { nurVomDashboard } from "./adminbausteine";

describe("Bausteine nur für das Dashboard", () => {
  it("nimmt mermaid und seine Nachlader aus, gemeinsame Bausteine nicht", () => {
    const ergebnis = nurVomDashboard([
      { datei: "index.js", einstieg: "index", importe: ["gemeinsam.js", "spaeter.js"] },
      { datei: "spaeter.js", einstieg: null, importe: [] },
      { datei: "admin.js", einstieg: "admin", importe: ["gemeinsam.js", "mermaid.js"] },
      { datei: "mermaid.js", einstieg: null, importe: ["flussdiagramm.js"] },
      { datei: "flussdiagramm.js", einstieg: null, importe: ["gemeinsam.js"] },
      { datei: "gemeinsam.js", einstieg: null, importe: [] },
    ]);
    expect([...ergebnis].sort()).toEqual(["admin.js", "flussdiagramm.js", "mermaid.js"]);
  });
});
