/**
 * Wo eine Seite beim Öffnen steht: Eine neue Ansicht beginnt oben, „Zurück“ führt an die Stelle,
 * an der man sie verlassen hat.
 *
 * Rolle im Gesamtbild: Die App wechselt Ansichten ohne neue Adresse; der Browser ließ die neue
 * Seite deshalb in der Höhe stehen, in der man auf der vorigen war (App-Prüfung, 22.12.2026: Ein
 * Tipp auf „Schachvarianten“ unten auf „Spielen“ zeigte die Mitte der Liste).
 * Warum im Layout-Effekt des Rahmens: Er läuft vor den Effekten der Bildschirme. Eine Seite, die
 * selbst zu einem Ziel rollt (Lernpfad, Checkliste, „Dein Aussehen“), behält damit das letzte Wort.
 * Abhängigkeiten: stapel.ts, React.
 */
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import type { Stapel } from "./stapel";

/** So lange (ms) wartet „Zurück“ darauf, dass eine nachladende Seite wieder lang genug ist. */
const WARTEN_HOECHSTENS = 600;

/** Was ein Wechsel für die Höhe heißt. */
export type Hoehenwechsel = "bleibt" | "oben" | "zurueck";

/**
 * Vergleicht zwei Stapel. Beispiele: Spielen → Schachvarianten: „oben“; von dort zurück:
 * „zurueck“; Abb. 1.26 → 1.27 über den Pfeil im Kopf: „bleibt“ (das Brett soll nicht springen).
 */
export function hoehenwechsel(alt: Stapel, neu: Stapel): Hoehenwechsel {
  if (alt === neu) return "bleibt";
  if (alt.bereich !== neu.bereich) return "oben";
  const tiefe = neu.ansichten.length;
  if (tiefe > alt.ansichten.length) return "oben";
  if (tiefe === alt.ansichten.length) return "bleibt";
  return neu.ansichten[tiefe - 1] === alt.ansichten[tiefe - 1] ? "zurueck" : "oben";
}

/** Rollt zur gemerkten Höhe; ist die Seite noch zu kurz (Daten laden), folgt der Rest kurz danach. */
function rolleZurueck(hoehe: number): () => void {
  const ende = Date.now() + WARTEN_HOECHSTENS;
  let bild = 0;
  const versuche = () => {
    const platz = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, Math.min(hoehe, Math.max(platz, 0)));
    if (platz < hoehe && Date.now() < ende) bild = requestAnimationFrame(versuche);
  };
  versuche();
  const halt = () => cancelAnimationFrame(bild);
  // Wer selbst rollt, wird nicht zurückgezogen.
  window.addEventListener("touchstart", halt, { once: true, passive: true });
  window.addEventListener("wheel", halt, { once: true, passive: true });
  return () => {
    halt();
    window.removeEventListener("touchstart", halt);
    window.removeEventListener("wheel", halt);
  };
}

/**
 * Hält die Höhe je Ebene des Stapels. Ausgabe: eine Funktion, die der Rahmen vor jedem
 * „navigiere“ ruft, damit die verlassene Höhe stimmt.
 */
export function useSeitenhoehe(stapel: Stapel): () => void {
  const vorher = useRef(stapel);
  const hoehen = useRef<number[]>([]);

  // Der Browser setzte die Höhe beim Zurück sonst selbst, und zwar auf die der falschen Seite. Beim
  // Neuladen soll er sie dagegen behalten, deshalb gibt der Rahmen sie beim Verlassen zurück.
  useEffect(() => {
    const beiVerlassen = () => (window.history.scrollRestoration = "auto");
    const beiRueckkehr = () => (window.history.scrollRestoration = "manual");
    beiRueckkehr();
    window.addEventListener("pagehide", beiVerlassen);
    window.addEventListener("pageshow", beiRueckkehr);
    return () => {
      window.removeEventListener("pagehide", beiVerlassen);
      window.removeEventListener("pageshow", beiRueckkehr);
      beiVerlassen();
    };
  }, []);

  useLayoutEffect(() => {
    const wechsel = hoehenwechsel(vorher.current, stapel);
    vorher.current = stapel;
    if (wechsel === "oben") window.scrollTo(0, 0);
    if (wechsel !== "zurueck") return;
    return rolleZurueck(hoehen.current[stapel.ansichten.length - 1] ?? 0);
  }, [stapel]);

  return useCallback(() => {
    hoehen.current[vorher.current.ansichten.length - 1] = window.scrollY;
  }, []);
}
