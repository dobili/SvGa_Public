/** Prüft den Kalendereintrag der freiwilligen Erinnerung. */
import { describe, expect, it } from "vitest";
import { erinnerungsdatei, type Erinnerungsangabe } from "./kalendererinnerung";

/** Freitag, 25. Dezember 2026, mittags. */
const FREITAG = new Date(2026, 11, 25, 12);
const ANGABE: Erinnerungsangabe = {
  uhrzeit: "18:30",
  tage: "werktags",
  titel: "Schach: Zeit für heute",
  text: "Tagesaufgabe, dann eine Partie",
  adresse: "https://schach-von-grund-auf.com/app/",
};

describe("Erinnerung im Kalender", () => {
  it("beginnt werktags am nächsten Werktag und wiederholt sich", () => {
    const datei = erinnerungsdatei(ANGABE, FREITAG) ?? "";
    expect(datei).toContain("DTSTART:20261228T183000\r\n");
    expect(datei).toContain("RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR\r\n");
    expect(datei).toContain("BEGIN:VALARM");
  });

  it("beginnt täglich morgen, am Wochenende am Samstag", () => {
    expect(erinnerungsdatei({ ...ANGABE, tage: "taeglich" }, FREITAG)).toContain(
      "DTSTART:20261226T",
    );
    const montag = new Date(2026, 11, 28, 12);
    expect(erinnerungsdatei({ ...ANGABE, tage: "wochenende" }, montag)).toContain(
      "DTSTART:20270102T",
    );
  });

  it("maskiert Kommas und weist ungültige Zeiten ab", () => {
    expect(erinnerungsdatei(ANGABE, FREITAG)).toContain("Tagesaufgabe\\, dann eine Partie");
    expect(erinnerungsdatei({ ...ANGABE, uhrzeit: "" }, FREITAG)).toBeNull();
  });
});
