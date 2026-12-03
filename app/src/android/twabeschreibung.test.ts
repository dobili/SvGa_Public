// Tests der Android-Beschreibung (Trusted Web Activity, docs/ANDROID.md).
//
// Neben der Rechnung prüft der Test die eingecheckten Dateien: android/twa-manifest.json muss zum
// Manifest der App passen (sonst `node skripte/android.mjs beschreibung` ausführen), und
// assetlinks.json gibt es genau dann, wenn ein Fingerabdruck eingetragen ist.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { pwaManifest } from "../pwa/manifest";
import {
  assetLinks,
  normiereFingerabdruck,
  PAKETNAME,
  twaBeschreibung,
  versionscode,
  type TwaBeschreibung,
} from "./twabeschreibung";

const BESCHREIBUNG = fileURLToPath(new URL("../../../android/twa-manifest.json", import.meta.url));
const ASSETLINKS = fileURLToPath(
  new URL("../../public/.well-known/assetlinks.json", import.meta.url),
);
const OEFFENTLICH = fileURLToPath(new URL("../../public", import.meta.url));

/** Ein gültiger Fingerabdruck in Kleinbuchstaben ohne Doppelpunkte (64 Hexziffern). */
const BEISPIEL_ROH = "0a".repeat(32);
const BEISPIEL = Array.from({ length: 32 }, () => "0A").join(":");

describe("versionscode", () => {
  it("rechnet Haupt·1000000 + Neben·1000 + Fehler", () => {
    expect(versionscode("0.3.84")).toBe(3084);
    expect(versionscode("1.0.0")).toBe(1_000_000);
    expect(versionscode("1.2.3")).toBe(1_002_003);
  });

  it("wächst mit der Version", () => {
    expect(versionscode("0.3.85")).toBeGreaterThan(versionscode("0.3.84"));
    expect(versionscode("1.0.0")).toBeGreaterThan(versionscode("0.999.999"));
  });

  it("lehnt Versionen ab, die keinen sicheren Code ergeben", () => {
    expect(() => versionscode("0.3")).toThrow();
    expect(() => versionscode("0.1000.0")).toThrow();
    expect(() => versionscode("0.0.0")).toThrow();
    expect(() => versionscode("1.0.0-beta")).toThrow();
  });
});

describe("normiereFingerabdruck", () => {
  it("nimmt Kleinbuchstaben ohne Doppelpunkte an", () => {
    expect(normiereFingerabdruck(BEISPIEL_ROH)).toBe(BEISPIEL);
    expect(normiereFingerabdruck(` ${BEISPIEL.toLowerCase()} `)).toBe(BEISPIEL);
  });

  it("lehnt SHA-1 und Unfug ab", () => {
    expect(() => normiereFingerabdruck("0a".repeat(20))).toThrow();
    expect(() => normiereFingerabdruck("zz".repeat(32))).toThrow();
  });
});

describe("assetLinks", () => {
  it("erlaubt der App mit diesem Zertifikat alle Adressen der Domain", () => {
    const [eintrag] = assetLinks(PAKETNAME, [BEISPIEL_ROH]);
    expect(eintrag?.relation).toEqual(["delegate_permission/common.handle_all_urls"]);
    expect(eintrag?.target).toEqual({
      namespace: "android_app",
      package_name: PAKETNAME,
      sha256_cert_fingerprints: [BEISPIEL],
    });
  });

  it("verlangt einen Fingerabdruck", () => {
    expect(() => assetLinks(PAKETNAME, [])).toThrow();
  });
});

describe("twaBeschreibung", () => {
  const beschreibung = twaBeschreibung("0.3.84");
  const manifest = pwaManifest(false);

  it("übernimmt Name, Farben, Start und Ausrichtung der Leserfassung", () => {
    expect(beschreibung.name).toBe("Schach von Grund auf");
    expect(beschreibung.launcherName).toBe(manifest.short_name);
    expect(beschreibung.themeColor).toBe(manifest.theme_color);
    expect(beschreibung.backgroundColor).toBe(manifest.background_color);
    expect(beschreibung.startUrl).toBe("/app/");
    expect(beschreibung.orientation).toBe("any");
    expect(beschreibung.appVersionCode).toBe(3084);
  });

  it("zeigt auf Symbole, die die Website ausliefert", () => {
    for (const adresse of [beschreibung.iconUrl, beschreibung.maskableIconUrl]) {
      const url = new URL(adresse);
      expect(url.host).toBe(beschreibung.host);
      expect(existsSync(`${OEFFENTLICH}${url.pathname}`), url.pathname).toBe(true);
    }
    expect(beschreibung.maskableIconUrl).toContain("maskierbar");
  });
});

describe("eingecheckte Dateien", () => {
  const datei = JSON.parse(readFileSync(BESCHREIBUNG, "utf8")) as TwaBeschreibung;

  it("android/twa-manifest.json passt zum Manifest der App", () => {
    const erwartet = twaBeschreibung(datei.appVersionName, datei.fingerprints);
    expect(datei, "Bitte `node skripte/android.mjs beschreibung` ausführen").toEqual(erwartet);
  });

  it("assetlinks.json gibt es genau mit Fingerabdruck, mit denselben Werten", () => {
    const werte = datei.fingerprints.map((f) => f.value);
    if (werte.length === 0) {
      expect(existsSync(ASSETLINKS)).toBe(false);
      return;
    }
    const inhalt: unknown = JSON.parse(readFileSync(ASSETLINKS, "utf8"));
    expect(inhalt).toEqual(assetLinks(datei.packageId, werte));
  });
});
