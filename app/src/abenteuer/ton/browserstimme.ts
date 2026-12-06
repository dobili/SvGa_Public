/**
 * Die Sprachausgabe des Browsers (Web Speech API) als Sprachwerk für den Vorleser (ton/vorleser.ts).
 *
 * Rolle im Gesamtbild: Einzige Stelle, die `speechSynthesis` und `SpeechSynthesisUtterance`
 * anfasst; der Vorleser bleibt damit ohne Browser prüfbar. Gibt es die Schnittstelle nicht
 * (ältere Geräte, Testumgebung jsdom), ist das Werk null und der Schalter bleibt grau.
 * Eigenheiten: Chrome vergisst Äußerungen, auf die nichts mehr zeigt, dann kommt kein „end“
 * (Verweise bis zum Ende gehalten); Android hält die Ausgabe nach dem Hintergrund an (`resume`).
 * Abhängigkeiten: ton/vorleser.ts (Typen).
 */
import type { Satzauftrag, Sprachwerk } from "./vorleser";

/** Der Teil von `speechSynthesis`, den das Werk nutzt (im Test eine Fälschung). */
export interface Sprachsynthese {
  readonly paused: boolean;
  getVoices(): SpeechSynthesisVoice[];
  speak(aeusserung: SpeechSynthesisUtterance): void;
  cancel(): void;
  resume(): void;
  addEventListener(art: "voiceschanged", rueckruf: () => void): void;
  removeEventListener(art: "voiceschanged", rueckruf: () => void): void;
}

/** Baut eine Äußerung (im Browser `new SpeechSynthesisUtterance`). */
export type Aeusserungsbauer = (text: string) => SpeechSynthesisUtterance;

/**
 * Das Sprachwerk über einer Synthese. Beispiel: browserwerk(window.speechSynthesis, (t) => new
 * SpeechSynthesisUtterance(t)). Die gewählte Stimme wird über ihre Kennung (voiceURI) wieder in
 * der Liste des Geräts gesucht, weil `voice` ein Objekt des Geräts sein muss.
 */
export function browserwerk(synthese: Sprachsynthese, baue: Aeusserungsbauer): Sprachwerk {
  const laufend = new Set<SpeechSynthesisUtterance>();
  return {
    stimmen: () => synthese.getVoices(),
    sprich(auftrag: Satzauftrag) {
      const a = baue(auftrag.text);
      if (auftrag.sprache) a.lang = auftrag.sprache;
      const stimme = auftrag.stimme
        ? synthese.getVoices().find((s) => s.voiceURI === auftrag.stimme?.voiceURI)
        : undefined;
      if (stimme) a.voice = stimme;
      a.rate = auftrag.profil.tempo;
      a.pitch = auftrag.profil.tonhoehe;
      a.volume = auftrag.lautstaerke;
      a.onstart = () => auftrag.beiBeginn();
      a.onend = () => {
        laufend.delete(a);
        auftrag.beiEnde();
      };
      a.onerror = (ereignis) => {
        laufend.delete(a);
        auftrag.beiFehler(ereignis.error);
      };
      laufend.add(a);
      if (synthese.paused) synthese.resume();
      try {
        synthese.speak(a);
      } catch (fehler: unknown) {
        laufend.delete(a);
        auftrag.beiFehler(fehler instanceof Error ? fehler.message : String(fehler));
      }
    },
    brichAb() {
      laufend.clear();
      synthese.cancel();
    },
    beiStimmwechsel(rueckruf) {
      synthese.addEventListener("voiceschanged", rueckruf);
      return () => synthese.removeEventListener("voiceschanged", rueckruf);
    },
  };
}

/** Das Werk des Browsers, oder null ohne Web Speech API (dann kein Vorlesen). */
export function geraetewerk(): Sprachwerk | null {
  if (typeof window === "undefined") return null;
  const synthese = window.speechSynthesis as Sprachsynthese | undefined;
  if (!synthese || typeof window.SpeechSynthesisUtterance !== "function") return null;
  return browserwerk(synthese, (text) => new window.SpeechSynthesisUtterance(text));
}
