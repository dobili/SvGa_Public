// Beschreibung der Android-Apps (Trusted Web Activity) aus dem Web-App-Manifest.
//
// Rolle im Gesamtbild: Im Play Store stehen zwei Apps, beide schmale Hüllen um die Web-App unter
// https://schach-von-grund-auf.com/app/ (Entscheidungen 3.12.2026, docs/ANDROID.md): die Buch-App
// „Schach von Grund auf“ ohne das Spiel und „Chessfare“, das Schach-Abenteuer allein. Sie
// unterscheiden sich durch die Fassung in der Startadresse (pwa/fassung.ts, /app/?fassung=spiel).
// Bubblewrap baut jede Hülle aus einer Projektbeschreibung, android/twa-manifest-<fassung>.json.
// Diese Datei rechnet sie aus dem Manifest der App (src/pwa/manifest.ts) und der Version aus
// package.json, damit Name, Farben, Symbole und Version nie von Hand nachgezogen werden müssen.
// Dazu kommt die Datei /.well-known/assetlinks.json, mit der die Domain beide Hüllen als ihre
// eigenen ausweist (Digital Asset Links); ohne sie zeigt Android eine Adressleiste über der App.
// Aufruf über skripte/android.mjs; der Test twabeschreibung.test.ts prüft die eingecheckten
// Beschreibungen.

import { FASSUNG_PARAMETER, PAKETNAMEN, type Appfassung } from "../pwa/fassung";
import { pwaManifest, type ManifestSymbol, type PwaManifest } from "../pwa/manifest";

/** Domain, unter der die App ausgeliefert wird (Wurzel mit Startseite, App unter /app/). */
export const DOMAIN = "schach-von-grund-auf.com";

/** Paketnamen im Play Store je App (pwa/fassung.ts); nach der ersten Veröffentlichung unveränderlich. */
export { PAKETNAMEN };

/** Die beiden Android-Apps in fester Reihenfolge (Bau, assetlinks.json). */
export const APPFASSUNGEN: readonly Appfassung[] = ["buch", "spiel"];

/**
 * Name des Spiels, wie er in der App steht (de.json „abenteuer.titel“), für Store-Eintrag und
 * Startbildschirm der Spiel-App. Die Buch-App heißt wie das Manifest.
 */
export const SPIELNAME = "Chessfare";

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
  /**
   * Versionsname für Android. Bubblewrap 1.28 liest ihn unter „appVersion“ (TwaManifest.js); unter
   * „appVersionName“ blieb er leer (versionName "" im Gradle-Projekt, gefunden 3.12.2026).
   */
  appVersion: string;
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

/**
 * Symbole der Spiel-App: das Monogramm „C“ aus Ahorn- und Nussbaumfeldern mit goldenem Bauern
 * (Wahl des Autors 28.11.2026, docs/spiel/ENTSCHEIDUNGEN.md), Fassung „holz weich“.
 */
const SPIELSYMBOL = "/symbole/chessfare-512.png";
const SPIELSYMBOL_MASKIERBAR = "/symbole/chessfare-maskierbar-512.png";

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
 * Startadresse einer App: die des Manifests mit der Fassung als Parameter.
 * Beispiel: („spiel“, „/app/“) → „/app/?fassung=spiel“.
 */
export function startadresse(fassung: Appfassung, start: string): string {
  return `${start}?${new URLSearchParams({ [FASSUNG_PARAMETER]: fassung }).toString()}`;
}

/**
 * Die Projektbeschreibung für Bubblewrap.
 *
 * Zweck: android/twa-manifest-<fassung>.json aus dem Manifest der App und ihrer Version rechnen.
 * Warum: Eine Codebasis; beide Hüllen übernehmen Farben, Symbole und Ausrichtung der Web-App und
 * unterscheiden sich nur in Paketname, Name und Fassung der Startadresse.
 * Eingaben: Fassung der App („buch“ oder „spiel“), Version aus package.json, bisherige
 * Fingerabdrücke dieser App (bleiben erhalten), auf Wunsch ein anderes Manifest (Tests).
 * Ausgabe: die Beschreibung, bereit für JSON.stringify.
 * Beispiel: („spiel“, „0.3.84“) ergibt Paket „com.schachvongrundauf.chessfare“, Name „Chessfare“,
 * Startadresse „/app/?fassung=spiel“, appVersionCode 3084.
 * Sonderfälle: Immer das Manifest der Leserfassung, nie das der Beta. Benachrichtigungen bleiben
 * aus, weil die App keine sendet (sonst fragte Android nach einer Berechtigung, die
 * Datensicherheitsangabe im Play Store würde länger). Die Spiel-App trägt ihr eigenes Symbol
 * (Chessfare-Monogramm), die Buch-App das des Manifests.
 */
export function twaBeschreibung(
  fassung: Appfassung,
  version: string,
  fingerabdruecke: Fingerabdruck[] = [],
  manifest: PwaManifest = pwaManifest(false),
): TwaBeschreibung {
  const spiel = fassung === "spiel";
  return {
    packageId: PAKETNAMEN[fassung],
    host: DOMAIN,
    name: spiel ? SPIELNAME : manifest.name,
    launcherName: spiel ? SPIELNAME : manifest.short_name,
    display: manifest.display,
    themeColor: manifest.theme_color,
    themeColorDark: manifest.theme_color,
    navigationColor: manifest.theme_color,
    navigationColorDark: manifest.theme_color,
    navigationDividerColor: OHNE_TRENNLINIE,
    navigationDividerColorDark: OHNE_TRENNLINIE,
    backgroundColor: manifest.background_color,
    enableNotifications: false,
    startUrl: startadresse(fassung, manifest.start_url),
    iconUrl: adresse(spiel ? SPIELSYMBOL : symbol(manifest.icons, "any").src),
    maskableIconUrl: adresse(
      spiel ? SPIELSYMBOL_MASKIERBAR : symbol(manifest.icons, "maskable").src,
    ),
    splashScreenFadeOutDuration: AUSBLENDEN_MS,
    // Nur ein Vorschlag für lokale Bauten des Autors; der Schlüssel selbst liegt nie im Repository.
    signingKey: { path: "./android.keystore", alias: "android" },
    appVersion: version,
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

/** Eine App mit ihren Fingerabdrücken, für assetlinks.json. */
export interface Appzertifikate {
  readonly paketname: string;
  readonly fingerabdruecke: readonly string[];
}

/**
 * Inhalt von /.well-known/assetlinks.json.
 *
 * Zweck: Die Domain erklärt, dass die Android-Apps mit diesen Zertifikaten zu ihr gehören.
 * Warum: Nur dann öffnet Android die Web-App in der Hülle ohne Adressleiste (Trusted Web
 * Activity); ohne Datei läuft sie wie ein Browser-Tab. Es gibt eine Datei je Domain, deshalb
 * stehen beide Apps darin, jede mit eigenem Eintrag.
 * Eingaben: je App Paketname und Fingerabdrücke (Play App Signing und Upload-Schlüssel).
 * Ausgabe: ein Eintrag je App mit mindestens einem Fingerabdruck, in der gegebenen Reihenfolge.
 * Beispiel: `assetLinks([{ paketname: PAKETNAMEN.buch, fingerabdruecke: ["AB:…"] }])` ergibt
 * einen Eintrag „handle_all_urls“.
 * Sonderfälle: Eine App ohne Fingerabdruck fehlt (noch nicht im Store); hat keine einen, ist das
 * ein Fehler, denn die Datei soll dann gar nicht ausgeliefert werden.
 */
export function assetLinks(apps: readonly Appzertifikate[]): AssetLink[] {
  const mit = apps.filter((app) => app.fingerabdruecke.length > 0);
  if (mit.length === 0) throw new Error("assetlinks.json braucht einen Fingerabdruck");
  return mit.map((app) => ({
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: app.paketname,
      sha256_cert_fingerprints: app.fingerabdruecke.map(normiereFingerabdruck),
    },
  }));
}
