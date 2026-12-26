// Tests der Android-Beschreibung (Trusted Web Activity, docs/ANDROID.md).
//
// Neben der Rechnung prüft der Test die eingecheckten Dateien: android/twa-manifest-buch.json und
// -spiel.json müssen zum Manifest der App passen (sonst `node skripte/android.mjs beschreibung`
// ausführen), und assetlinks.json gibt es genau dann, wenn ein Fingerabdruck eingetragen ist.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { pwaManifest } from "../pwa/manifest";
import type { Appfassung } from "../pwa/fassung";
import {
  APPFASSUNGEN,
  assetLinks,
  DOMAIN,
  normiereFingerabdruck,
  PAKETNAMEN,
  SPIELAPPDOMAIN,
  twaBeschreibung,
  versionscode,
  type TwaBeschreibung,
} from "./twabeschreibung";

/** Pfad der eingecheckten Beschreibung einer App. */
const beschreibungspfad = (fassung: Appfassung) =>
  fileURLToPath(new URL(`../../../android/twa-manifest-${fassung}.json`, import.meta.url));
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
    const [eintrag] = assetLinks([{ paketname: PAKETNAMEN.buch, fingerabdruecke: [BEISPIEL_ROH] }]);
    expect(eintrag?.relation).toEqual(["delegate_permission/common.handle_all_urls"]);
    expect(eintrag?.target).toEqual({
      namespace: "android_app",
      package_name: PAKETNAMEN.buch,
      sha256_cert_fingerprints: [BEISPIEL],
    });
  });

  it("nimmt beide Apps in eine Datei auf, eine ohne Fingerabdruck fehlt noch", () => {
    const beide = assetLinks([
      { paketname: PAKETNAMEN.buch, fingerabdruecke: [BEISPIEL_ROH] },
      { paketname: PAKETNAMEN.spiel, fingerabdruecke: [BEISPIEL] },
    ]);
    expect(beide.map((e) => e.target.package_name)).toEqual([PAKETNAMEN.buch, PAKETNAMEN.spiel]);
    const eine = assetLinks([
      { paketname: PAKETNAMEN.buch, fingerabdruecke: [] },
      { paketname: PAKETNAMEN.spiel, fingerabdruecke: [BEISPIEL] },
    ]);
    expect(eine.map((e) => e.target.package_name)).toEqual([PAKETNAMEN.spiel]);
  });

  it("verlangt einen Fingerabdruck", () => {
    expect(() => assetLinks([{ paketname: PAKETNAMEN.buch, fingerabdruecke: [] }])).toThrow();
  });
});

describe("twaBeschreibung", () => {
  const beschreibung = twaBeschreibung("buch", "0.3.84");
  const spiel = twaBeschreibung("spiel", "0.3.84");
  const manifest = pwaManifest(false);

  it("Buch-App: Name, Farben und Ausrichtung der Leserfassung, Start in der Fassung „buch“", () => {
    expect(beschreibung.packageId).toBe("com.schachvongrundauf.app");
    expect(beschreibung.name).toBe("Schach von Grund auf");
    expect(beschreibung.launcherName).toBe(manifest.short_name);
    expect(beschreibung.themeColor).toBe(manifest.theme_color);
    expect(beschreibung.backgroundColor).toBe(manifest.background_color);
    expect(beschreibung.startUrl).toBe("/app/?fassung=buch");
    expect(beschreibung.orientation).toBe("any");
    expect(beschreibung.appVersionCode).toBe(3084);
    // Bubblewrap liest den Versionsnamen unter „appVersion“ (sonst versionName "").
    expect(beschreibung.appVersion).toBe("0.3.84");
  });

  it("Spiel-App: eigenes Paket, Name des Spiels, Start auf der eigenen Adresse der App", () => {
    expect(spiel.packageId).toBe("com.schachvongrundauf.chessfare");
    expect(spiel.name).toBe("Chessfare");
    expect(spiel.launcherName).toBe("Chessfare");
    // Die Spielseite beginnt ohne Parameter im Spiel (Standardfassung ihres Baus).
    expect(spiel.startUrl).toBe("/app/");
    expect(spiel.host).toBe(SPIELAPPDOMAIN);
    expect(beschreibung.host).toBe(DOMAIN);
    expect(spiel.fullScopeUrl).toBe(`https://${SPIELAPPDOMAIN}/`);
    expect(spiel.webManifestUrl).toBe(`https://${SPIELAPPDOMAIN}/manifest.webmanifest`);
    expect(spiel.appVersionCode).toBe(beschreibung.appVersionCode);
  });

  it("zeigt auf Symbole, die die Website ausliefert", () => {
    for (const app of [beschreibung, spiel]) {
      for (const adresse of [app.iconUrl, app.maskableIconUrl]) {
        const url = new URL(adresse);
        expect(url.host).toBe(app.host);
        expect(existsSync(`${OEFFENTLICH}${url.pathname}`), url.pathname).toBe(true);
      }
    }
    expect(beschreibung.maskableIconUrl).toContain("maskierbar");
    // Die Spiel-App trägt das Chessfare-Monogramm (Wahl des Autors 28.11.2026), nicht den Springer.
    expect(spiel.iconUrl).toContain("chessfare");
    expect(spiel.maskableIconUrl).toContain("chessfare-maskierbar");
  });
});

describe("eingecheckte Dateien", () => {
  const dateien = APPFASSUNGEN.map(
    (fassung) =>
      [
        fassung,
        JSON.parse(readFileSync(beschreibungspfad(fassung), "utf8")) as TwaBeschreibung,
      ] as const,
  );

  for (const [fassung, datei] of dateien) {
    it(`android/twa-manifest-${fassung}.json passt zum Manifest der App`, () => {
      const erwartet = twaBeschreibung(fassung, datei.appVersion, datei.fingerprints);
      expect(datei, "Bitte `node skripte/android.mjs beschreibung` ausführen").toEqual(erwartet);
    });
  }

  it("assetlinks.json gibt es genau mit Fingerabdruck, mit denselben Werten für beide Apps", () => {
    const apps = dateien.map(([, datei]) => ({
      paketname: datei.packageId,
      fingerabdruecke: datei.fingerprints.map((f) => f.value),
    }));
    if (apps.every((app) => app.fingerabdruecke.length === 0)) {
      expect(existsSync(ASSETLINKS)).toBe(false);
      return;
    }
    const inhalt: unknown = JSON.parse(readFileSync(ASSETLINKS, "utf8"));
    expect(inhalt).toEqual(assetLinks(apps));
  });
});
