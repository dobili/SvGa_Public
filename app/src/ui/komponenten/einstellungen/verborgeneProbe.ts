/**
 * Zähler für die verborgene Leistungsprobe (Hardwaremessung): fünf Tipps auf die Version zeigen sie.
 * Abhängigkeiten: React.
 */
import { useState } from "react";

/** So viele Tipps auf die Version zeigen die Probe. */
export const TIPPS_BIS_PROBE = 5;

/** Zähler für die verborgene Probe: gibt zurück, ob sie sichtbar ist, und den Tippzähler. */
export function useVerborgeneProbe(): { sichtbar: boolean; tippe: () => void } {
  const [tipps, setzeTipps] = useState(0);
  return { sichtbar: tipps >= TIPPS_BIS_PROBE, tippe: () => setzeTipps((n) => n + 1) };
}
