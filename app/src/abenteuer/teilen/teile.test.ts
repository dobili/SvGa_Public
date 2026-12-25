/**
 * Tests des Teilens: Teilen-Menü mit Datei, Titel und Text; Herunterladen, wo das Gerät keine
 * Dateien teilt; Abbruch durch den Spieler still; andere Fehler gehen an den Aufrufer.
 */
import { describe, expect, it, vi } from "vitest";
import { teilePng, type Teilgeraet } from "./teile";

const PNG = new Blob(["bild"], { type: "image/png" });
const ANGABEN = { dateiname: "chessfare-maple-falls.png", titel: "Chessfare", text: "Kim …" };

/** Ein Gerät, das teilt oder nicht, mit Zählern. */
function geraet(kann: boolean, teile: Teilgeraet["teile"] = () => Promise.resolve()) {
  return { kannTeilen: vi.fn(() => kann), teile: vi.fn(teile), ladeHerunter: vi.fn() };
}

describe("teilePng", () => {
  it("gibt Datei, Titel und Text an das Teilen-Menü", async () => {
    const g = geraet(true);
    await expect(teilePng(PNG, ANGABEN, g)).resolves.toBe("geteilt");
    const daten = g.teile.mock.calls[0]?.[0];
    expect(daten?.title).toBe("Chessfare");
    expect(daten?.text).toBe("Kim …");
    expect(daten?.files?.[0]?.name).toBe("chessfare-maple-falls.png");
    expect(daten?.files?.[0]?.type).toBe("image/png");
    expect(g.ladeHerunter).not.toHaveBeenCalled();
  });

  it("lädt herunter, wenn das Gerät keine Dateien teilt", async () => {
    const g = geraet(false);
    await expect(teilePng(PNG, ANGABEN, g)).resolves.toBe("gespeichert");
    expect(g.ladeHerunter).toHaveBeenCalledWith(PNG, "chessfare-maple-falls.png");
    expect(g.teile).not.toHaveBeenCalled();
  });

  it("behandelt den Abbruch durch den Spieler still", async () => {
    const abbruch = new DOMException("abgebrochen", "AbortError");
    const g = geraet(true, () => Promise.reject(abbruch));
    await expect(teilePng(PNG, ANGABEN, g)).resolves.toBe("abgebrochen");
    expect(g.ladeHerunter).not.toHaveBeenCalled();
  });

  it("gibt andere Fehler weiter", async () => {
    const fehler = new DOMException("nicht erlaubt", "NotAllowedError");
    const g = geraet(true, () => Promise.reject(fehler));
    await expect(teilePng(PNG, ANGABEN, g)).rejects.toBe(fehler);
  });
});
