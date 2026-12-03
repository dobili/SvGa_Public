// Beschreibung der Android-Fassung (Trusted Web Activity) aus dem Web-App-Manifest.
//
// Rolle im Gesamtbild: Die Android-App im Play Store ist eine schmale Hülle um die Web-App unter
// https://schach-von-grund-auf.com/app/ (Entscheidung 3.12.2026, docs/ANDROID.md). Bubblewrap
// baut die Hülle aus einer Projektbeschreibung, android/twa-manifest.json. Diese Datei rechnet die
// Beschreibung aus dem Manifest der App (src/pwa/manifest.ts) und der Version aus package.json,
// damit Name, Farben, Symbole und Version nie von Hand nachgezogen werden müssen. Dazu kommt die
// Datei /.well-known/assetlinks.json, mit der die Domain der App die Hülle als ihre eigene
// ausweist (Digital Asset Links); ohne sie zeigt Android eine Adressleiste über der App.
// Aufruf über skripte/android.mjs; der Test twabeschreibung.test.ts prüft die eingecheckte
// Beschreibung.

import { pwaManifest, type ManifestSymbol, type PwaManifest } from "../pwa/manifest";

/** Domain, unter der die App ausgeliefert wird (Wurzel mit Startseite, App unter /app/). */
export const DOMAIN = "schach-von-grund-auf.com";

/** Vorgeschlagener Paketname im Play Store; nach der ersten Veröffentlichung unveränderlich. */
export const PAKETNAME = "com.schachvongrundauf.app";

/** Kleinste Android-Version (API 24 = Android 7), Untergrenze von Bubblewrap. */
export const KLEINSTE_ANDROID_API = 24;

/** Stellen je Versionsteil im Versionscode: 0.3.84 wird 3084, 1.0.0 wird 1000000. */
const STELLEN_JE_TEIL = 1000;

/** Dauer, mit der der Startbildschirm ausblendet (Millisekunden, Vorgabe von Bubblewrap). */
const AUSBLENDEN_MS = 300;

/** Durchsichtig: keine Trennlinie über der Navigationsleiste. */
const OHNE_TRENNLINIE = "#00000000";

/** Ein SHA-256-Fingerabdruck eines Signaturzertifikats, wie Bubblewrap ihn speichert. */
export interface Fingerabdruck {
  name: string;
  value: string;
}

/** Die Felder von twa-manifest.json, die Bubblewrap 1.28 liest. */
export interface TwaBeschreibung {
  packageId: string;
  host: string;
  name: string;
  launcherName: string;
  display: string;
  themeColor: string;
  themeColorDark: string;
  navigationColor: string;
  navigationColorDark: string;
  navigationDividerColor: string;
  navigationDividerColorDark: string;
  backgroundColor: string;
  enableNotifications: boolean;
  startUrl: string;
  iconUrl: string;
  maskableIconUrl: string;
  splashScreenFadeOutDuration: number;
  signingKey: { path: string; alias: string };
  appVersionName: string;
  appVersionCode: number;
  shortcuts: never[];
  generatorApp: string;
  webManifestUrl: string;
  fallbackType: "customtabs";
  features: Record<string, never>;
  alphaDependencies: { enabled: boolean };
  enableSiteSettingsShortcut: boolean;
  isChromeOSOnly: boolean;
  isMetaQuest: boolean;
  fullScopeUrl: string;
  minSdkVersion: number;
  orientation: string;
  fingerprints: Fingerabdruck[];
  additionalTrustedOrigins: string[];
  retainedBundles: number[];
}

/**
 * Versionscode für den Play Store aus der App-Version.
 *
 * Zweck: Android verlangt eine ganze Zahl, die mit jeder hochgeladenen Fassung wächst.
 * Warum: So folgt der Code der Versionsnummer der App und steigt mit ihr, ohne eigene Zählung.
 * Eingabe: Version wie in package.json, „Haupt.Neben.Fehler“.
 * Ausgabe: Haupt·1000000 + Neben·1000 + Fehler.
 * Beispiel: „0.3.84“ ergibt 3084, „1.0.0“ ergibt 1000000.
 * Sonderfälle: Ein Teil ab 1000 oder eine Version ohne drei Zahlen ist ein Fehler, weil der Code
 * sonst nicht mehr sicher wächst; ebenso 0.0.0 (Android verlangt mindestens 1).
 */
export function versionscode(version: string): number {
  const teile = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!teile) throw new Error(`Version „${version}“ hat nicht die Form Haupt.Neben.Fehler`);
  const [haupt, neben, fehler] = teile.slice(1).map(Number) as [number, number, number];
  if (neben >= STELLEN_JE_TEIL || fehler >= STELLEN_JE_TEIL) {
    throw new Error(`Version „${version}“: Neben- und Fehlerteil müssen unter 1000 bleiben`);
  }
  const code = (haupt * STELLEN_JE_TEIL + neben) * STELLEN_JE_TEIL + fehler;
  if (code < 1) throw new Error("Version 0.0.0 ergibt keinen gültigen Versionscode");
  return code;
}

/** Ganze Adresse eines Pfads der Domain. */
function adresse(pfad: string): string {
  return new URL(pfad, `https://${DOMAIN}/`).toString();
}

/** Größtes Symbol mit dem gewünschten Zweck („any“ steht auch für ein Symbol ohne Zweck). */
function symbol(symbole: ManifestSymbol[], zweck: "any" | "maskable"): ManifestSymbol {
  const passend = symbole
    .filter((s) => (s.purpose ?? "any") === zweck)
    .sort((a, b) => Number.parseInt(b.sizes, 10) - Number.parseInt(a.sizes, 10));
  const [groesstes] = passend;
  if (!groesstes) throw new Error(`Das Manifest hat kein Symbol mit Zweck „${zweck}“`);
  return groesstes;
}

/**
 * Die Projektbeschreibung für Bubblewrap.
 *
 * Zweck: android/twa-manifest.json aus dem Manifest der App und ihrer Version rechnen.
 * Warum: Eine Codebasis; die Hülle übernimmt Name, Farben, Symbole und Ausrichtung der Web-App.
 * Eingaben: Version aus package.json, bisherige Fingerabdrücke (bleiben erhalten), auf Wunsch ein
 * anderes Manifest (Tests).
 * Ausgabe: die Beschreibung, bereit für JSON.stringify.
 * Beispiel: Version „0.3.84“ ergibt appVersionName „0.3.84“ und appVersionCode 3084, Name
 * „Schach von Grund auf“, Startadresse „/app/“.
 * Sonderfälle: Immer das Manifest der Leserfassung, nie das der Beta. Benachrichtigungen bleiben
 * aus, weil die App keine sendet (sonst fragte Android nach einer Berechtigung, die
 * Datensicherheitsangabe im Play Store würde länger).
 */
export function twaBeschreibung(
  version: string,
  fingerabdruecke: Fingerabdruck[] = [],
  manifest: PwaManifest = pwaManifest(false),
): TwaBeschreibung {
  return {
    packageId: PAKETNAME,
    host: DOMAIN,
    name: manifest.name,
    launcherName: manifest.short_name,
    display: manifest.display,
    themeColor: manifest.theme_color,
    themeColorDark: manifest.theme_color,
    navigationColor: manifest.theme_color,
    navigationColorDark: manifest.theme_color,
    navigationDividerColor: OHNE_TRENNLINIE,
    navigationDividerColorDark: OHNE_TRENNLINIE,
    backgroundColor: manifest.background_color,
    enableNotifications: false,
    startUrl: manifest.start_url,
    iconUrl: adresse(symbol(manifest.icons, "any").src),
    maskableIconUrl: adresse(symbol(manifest.icons, "maskable").src),
    splashScreenFadeOutDuration: AUSBLENDEN_MS,
    // Nur ein Vorschlag für lokale Bauten des Autors; der Schlüssel selbst liegt nie im Repository.
    signingKey: { path: "./android.keystore", alias: "android" },
    appVersionName: version,
    appVersionCode: versionscode(version),
    shortcuts: [],
    generatorApp: "app/skripte/android.mjs",
    webManifestUrl: adresse("/manifest.webmanifest"),
    fallbackType: "customtabs",
    features: {},
    alphaDependencies: { enabled: false },
    enableSiteSettingsShortcut: true,
    isChromeOSOnly: false,
    isMetaQuest: false,
    fullScopeUrl: adresse(manifest.scope),
    minSdkVersion: KLEINSTE_ANDROID_API,
    orientation: manifest.orientation,
    fingerprints: fingerabdruecke,
    additionalTrustedOrigins: [],
    retainedBundles: [],
  };
}

/** Form eines SHA-256-Fingerabdrucks: 32 Bytes hexadezimal, durch Doppelpunkte getrennt. */
const FINGERABDRUCK_MUSTER = /^[0-9A-F]{2}(:[0-9A-F]{2}){31}$/;

/**
 * Prüft und vereinheitlicht einen SHA-256-Fingerabdruck.
 *
 * Zweck: Eingaben aus Play Console oder keytool annehmen, wie sie kopiert werden.
 * Warum: Ein Tippfehler im Fingerabdruck fällt sonst erst auf dem Gerät auf (Adressleiste).
 * Eingabe: Fingerabdruck, Groß- oder Kleinbuchstaben, mit oder ohne Doppelpunkte.
 * Ausgabe: Großbuchstaben mit Doppelpunkten, wie Android ihn erwartet.
 * Beispiel: „ab:cd:…“ (32 Paare) wird „AB:CD:…“.
 * Sonderfälle: Ein SHA-1-Fingerabdruck (20 Paare) oder Unfug ist ein Fehler.
 */
export function normiereFingerabdruck(eingabe: string): string {
  const nackt = eingabe.trim().toUpperCase().replace(/[:\s]/g, "");
  const normiert = nackt.match(/.{1,2}/g)?.join(":") ?? "";
  if (!FINGERABDRUCK_MUSTER.test(normiert)) {
    throw new Error(`„${eingabe}“ ist kein SHA-256-Fingerabdruck (32 Bytes, hexadezimal)`);
  }
  return normiert;
}

/** Ein Eintrag von assetlinks.json (Digital Asset Links). */
export interface AssetLink {
  relation: string[];
  target: { namespace: "android_app"; package_name: string; sha256_cert_fingerprints: string[] };
}

/**
 * Inhalt von /.well-known/assetlinks.json.
 *
 * Zweck: Die Domain erklärt, dass die Android-App mit diesen Zertifikaten zu ihr gehört.
 * Warum: Nur dann öffnet Android die Web-App in der Hülle ohne Adressleiste (Trusted Web
 * Activity); ohne Datei läuft sie wie ein Browser-Tab.
 * Eingaben: Paketname und die Fingerabdrücke (Play App Signing und Upload-Schlüssel).
 * Ausgabe: die Liste mit einem Eintrag.
 * Beispiel: `assetLinks(PAKETNAME, ["AB:…"])` ergibt einen Eintrag „handle_all_urls“.
 * Sonderfälle: Ohne Fingerabdruck ein Fehler; die Datei soll dann gar nicht ausgeliefert werden.
 */
export function assetLinks(paketname: string, fingerabdruecke: string[]): AssetLink[] {
  if (fingerabdruecke.length === 0) throw new Error("assetlinks.json braucht einen Fingerabdruck");
  return [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: paketname,
        sha256_cert_fingerprints: fingerabdruecke.map(normiereFingerabdruck),
      },
    },
  ];
}
