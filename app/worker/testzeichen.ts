/**
 * Testersatz für Cloudflare Access (nur für Vitest): ein Schlüsselpaar wie Access und ein
 * gültiges Zeichen (Cf-Access-Jwt-Assertion) für Anfragen an /admin/ und /api/admin/.
 *
 * Rolle im Gesamtbild: Wie in worker.test.ts (zeichenMit), hier für weitere Tests ausgelagert
 * (editor.test.ts, Karteneditor im Dashboard, 20.12.2026).
 * Abhängigkeiten: worker/zugang.ts.
 */
import { setzeSchluessel } from "./zugang";

export const TEAM = "beispiel.cloudflareaccess.com";
export const AUD = "aud-des-dashboards";
const STUNDE_S = 3600;
const MS_JE_S = 1000;

const b64 = (bytes: Uint8Array) =>
  Buffer.from(bytes).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Kopfzeile mit einem gültigen Zeichen des Autors (eine Stunde gültig). */
export async function zugangskopf(): Promise<Record<string, string>> {
  const verfahren = {
    name: "RSASSA-PKCS1-v1_5",
    hash: "SHA-256",
    modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]),
  };
  const paar = (await crypto.subtle.generateKey(verfahren, true, [
    "sign",
    "verify",
  ])) as CryptoKeyPair;
  const jwk = await crypto.subtle.exportKey("jwk", paar.publicKey);
  setzeSchluessel(TEAM, [{ ...jwk, kid: "k1" }], Date.now() + STUNDE_S * MS_JE_S);
  const jetzt = Math.floor(Date.now() / MS_JE_S);
  const angaben = {
    aud: [AUD],
    iss: `https://${TEAM}`,
    exp: jetzt + STUNDE_S,
    email: "autor@example.org",
  };
  const teil = (o: unknown) => b64(new TextEncoder().encode(JSON.stringify(o)));
  const inhalt = `${teil({ alg: "RS256", kid: "k1" })}.${teil(angaben)}`;
  const unterschrift = await crypto.subtle.sign(
    verfahren,
    paar.privateKey,
    new TextEncoder().encode(inhalt),
  );
  return { "Cf-Access-Jwt-Assertion": `${inhalt}.${b64(new Uint8Array(unterschrift))}` };
}
