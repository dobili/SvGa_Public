/**
 * Tests für Ambroses Stimme (ton/vorleser.ts) über dem Browserwerk (ton/browserstimme.ts) mit einer
 * gefälschten speechSynthesis: Stimmen kommen spät (voiceschanged), nur Ambrose wird gelesen,
 * Abbrechen, Ducking, Entsperren für iOS, Fehler in der Konsole.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { browserwerk, type Sprachsynthese } from "./browserstimme";
import { saetze, STIMMSUCHE_MS, Vorleser } from "./vorleser";

/** Eine Äußerung wie SpeechSynthesisUtterance, nur die Felder, die das Werk setzt. */
class Aeusserung {
  lang = "";
  voice: SpeechSynthesisVoice | null = null;
  rate = 1;
  pitch = 1;
  volume = 1;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  constructor(readonly text: string) {}
}

/** Gefälschte speechSynthesis: merkt Gesprochenes, Stimmen setzt der Test. */
class Synthese implements Sprachsynthese {
  paused = false;
  stimmen: SpeechSynthesisVoice[] = [];
  gesprochen: Aeusserung[] = [];
  abgebrochen = 0;
  fortgesetzt = 0;
  private hoerer: (() => void)[] = [];
  getVoices = () => this.stimmen;
  speak(a: SpeechSynthesisUtterance) {
    this.gesprochen.push(a as unknown as Aeusserung);
  }
  cancel() {
    this.abgebrochen += 1;
    for (const a of this.gesprochen.splice(0)) a.onerror?.({ error: "interrupted" });
  }
  resume() {
    this.fortgesetzt += 1;
    this.paused = false;
  }
  addEventListener(_art: "voiceschanged", r: () => void) {
    this.hoerer.push(r);
  }
  removeEventListener() {
    this.hoerer = [];
  }
  neueStimmen(stimmen: SpeechSynthesisVoice[]) {
    this.stimmen = stimmen;
    for (const h of this.hoerer) h();
  }
}

const MARTIN: SpeechSynthesisVoice = {
  name: "Martin",
  lang: "de-DE",
  voiceURI: "martin",
  localService: true,
  default: false,
};
const ANNA: SpeechSynthesisVoice = { ...MARTIN, name: "Anna", voiceURI: "anna", default: true };

/** Vorleser über der Fälschung; die Uhr läuft nur auf Wunsch. */
function aufbau(stimmen: SpeechSynthesisVoice[] = [ANNA, MARTIN]) {
  const synthese = new Synthese();
  synthese.stimmen = stimmen;
  const ducking: boolean[] = [];
  let frist: (() => void) | null = null;
  const baue = (text: string) => new Aeusserung(text) as unknown as SpeechSynthesisUtterance;
  const vorleser = new Vorleser(
    browserwerk(synthese, baue),
    (a) => ducking.push(a),
    (r) => {
      frist = r;
    },
  );
  return { synthese, vorleser, ducking, fristAblaufen: () => frist?.() };
}

afterEach(() => vi.restoreAllMocks());

describe("Vorleser", () => {
  it("liest Ambrose mit Männerstimme, ruhig und tief, Zugnotation in Worten", () => {
    const { synthese, vorleser } = aufbau();
    expect(vorleser.lies("ambrose", "Ich nahm: 37. Txd7.", "de")).toBe(true);
    const [a] = synthese.gesprochen;
    expect(a?.text).toBe("Ich nahm: Zug 37: Turm schlägt d7.");
    expect(a?.voice?.name).toBe("Martin");
    expect(a?.lang).toBe("de-DE");
    expect(a?.rate).toBeLessThan(1);
    expect(a?.pitch).toBeLessThan(1);
  });

  it("liest andere Figuren nicht, bricht aber Laufendes ab", () => {
    const { synthese, vorleser } = aufbau();
    vorleser.lies("ambrose", "Erst denken.", "de");
    expect(vorleser.lies("calloway", "Was hängt?", "de")).toBe(false);
    expect(vorleser.lies("erzaehler", "Es regnet.", "de")).toBe(false);
    expect(synthese.gesprochen).toEqual([]);
    expect(synthese.abgebrochen).toBeGreaterThan(0);
  });

  it("nimmt die gewählte Stimme", () => {
    const { synthese, vorleser } = aufbau();
    vorleser.lies("ambrose", "Gut.", "de", "anna");
    expect(synthese.gesprochen[0]?.voice?.name).toBe("Anna");
  });

  it("Musik leiser beim Sprechen, wieder laut am Ende und beim Abbruch, ohne Fehler zu melden", () => {
    const warnung = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { synthese, vorleser, ducking } = aufbau();
    vorleser.lies("ambrose", "Ein Zug.", "de");
    synthese.gesprochen[0]?.onstart?.();
    expect(ducking).toEqual([true]);
    synthese.gesprochen[0]?.onend?.();
    expect(ducking).toEqual([true, false]);
    vorleser.lies("ambrose", "Noch einer.", "de");
    synthese.gesprochen[0]?.onstart?.();
    vorleser.brichAb();
    expect(ducking).toEqual([true, false, true, false]);
    expect(warnung).not.toHaveBeenCalled();
  });

  it("meldet echte Fehler in der Konsole", () => {
    const warnung = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { synthese, vorleser } = aufbau();
    vorleser.lies("ambrose", "Ein Zug.", "de");
    synthese.gesprochen[0]?.onerror?.({ error: "synthesis-failed" });
    expect(warnung).toHaveBeenCalledWith("Vorlesen fehlgeschlagen:", "synthesis-failed");
  });

  it("Stimmen kommen spät (Chrome, Android): erst Suche, dann bereit; ohne Stimme nach der Frist", () => {
    const spaet = aufbau([]);
    expect(spaet.vorleser.stimmlage().sucht).toBe(true);
    expect(spaet.vorleser.hatStimme("de")).toBe(true);
    spaet.synthese.neueStimmen([MARTIN]);
    expect(spaet.vorleser.stimmlage()).toMatchObject({ sucht: false, moeglich: true });
    expect(spaet.vorleser.hatStimme("de")).toBe(true);
    expect(spaet.vorleser.hatStimme("en")).toBe(false);

    const nie = aufbau([]);
    nie.fristAblaufen();
    expect(nie.vorleser.stimmlage().sucht).toBe(false);
    expect(nie.vorleser.hatStimme("de")).toBe(false);
    expect(nie.vorleser.lies("ambrose", "Hallo.", "de")).toBe(false);
    expect(STIMMSUCHE_MS).toBeGreaterThan(0);
  });

  it("entsperrt einmal stumm (iOS) und setzt eine angehaltene Ausgabe fort (Android)", () => {
    const { synthese, vorleser } = aufbau();
    vorleser.entsperre();
    vorleser.entsperre();
    expect(synthese.gesprochen.map((a) => a.volume)).toEqual([0]);
    synthese.paused = true;
    vorleser.lies("ambrose", "Weiter.", "de");
    expect(synthese.fortgesetzt).toBe(1);
  });

  it("ohne Sprachausgabe im Browser geht nichts und nichts wirft", () => {
    const vorleser = new Vorleser(null);
    expect(vorleser.stimmlage()).toEqual({ moeglich: false, sucht: false, stimmen: [] });
    expect(vorleser.lies("ambrose", "Hallo.", "de")).toBe(false);
    vorleser.entsperre();
    vorleser.brichAb();
  });

  it("teilt lange Zeilen in Sätze (Chrome bricht lange Äußerungen ab)", () => {
    const satz = "Ein Satz mit einigen Wörtern darin, damit er lang genug ist.";
    const teile = saetze(Array.from({ length: 6 }, () => satz).join(" "));
    expect(teile.length).toBeGreaterThan(1);
    expect(teile.every((t) => t.length <= 180)).toBe(true);
    expect(saetze("Kurz. Und gut.")).toEqual(["Kurz. Und gut."]);
  });
});
