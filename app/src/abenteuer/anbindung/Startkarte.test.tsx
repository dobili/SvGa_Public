/**
 * Startkarte und Update (Wunsch 24.12.2026): Scheitert das Laden, während „Neue Version verfügbar“
 * dasteht, sagt die Karte nicht „noch einmal versuchen“, sondern führt zum Update. Server-Renderer.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const offline = vi.hoisted(() => ({ updateVerfuegbar: false }));
vi.mock("../../app/offline", () => ({
  useOfflineStand: () => offline,
  aktualisiereJetzt: vi.fn(),
  sucheUpdate: vi.fn(),
}));

import type { Paketzustand } from "../schnittstelle/paket";
import { Startkarte } from "./Startkarte";

const tuNichts = () => undefined;
const zeichne = (zustand: Paketzustand) =>
  renderToStaticMarkup(
    <Startkarte
      zustand={zustand}
      geprueft
      name={null}
      beiName={tuNichts}
      figur="held-0"
      beiFigur={tuNichts}
      beiLaden={tuNichts}
      beiBisheriger={tuNichts}
      beiStart={tuNichts}
    />,
  );

describe("Startkarte nach gescheitertem Laden", () => {
  beforeEach(() => {
    offline.updateVerfuegbar = false;
  });

  it("ohne Update: noch einmal versuchen", () => {
    const html = zeichne({ art: "fehler", grund: "unbekannt" });
    expect(html).toContain("Bitte noch einmal versuchen");
    expect(html).toContain("Erneut versuchen");
    expect(html).not.toContain("abenteuer-appupdate");
  });

  it("mit Update: erst die App aktualisieren", () => {
    offline.updateVerfuegbar = true;
    const html = zeichne({ art: "fehler", grund: "unbekannt" });
    expect(html).toContain("Aktualisiere sie zuerst");
    expect(html).toContain("abenteuer-appupdate");
    expect(html).not.toContain("noch einmal versuchen");
    expect(html).not.toContain("abenteuer-laden");
  });

  it("ohne Netz bleibt es bei der Netzmeldung", () => {
    offline.updateVerfuegbar = true;
    const html = zeichne({ art: "fehler", grund: "ohneNetz" });
    expect(html).toContain("Ohne Internetverbindung");
    expect(html).toContain("abenteuer-laden");
  });

  it("Paket für eine neuere App: gleich das Update", () => {
    const html = zeichne({ art: "fehlt", appZuAlt: true });
    expect(html).toContain("abenteuer-appupdate");
    expect(html).not.toContain("abenteuer-laden");
  });
});
