"""Dauertest: Zwischen 21 und 7 Uhr ist kein Kind anzutreffen, auf keiner Karte (Hauptchat, 23.12.2026).

Warum: Jonah und die Zwillinge standen um drei Uhr nachts in Cedar Creek auf dem Gehweg, Lily in Maple
Falls, weil ein Questschritt oder ein Ankunftsdialog sie festhielt. Die Simulation stellt die Figuren wie
die App (gesamtsimulation-nacht.cjs, regeln/nachtsheim.ts); geprüft wird mit echten Spielständen.
Ausgenommen sind Orte, in denen gerade eine Szene in der Nacht spielt (orte.json ``nachtszenen``).
Wer jung ist, sagt Dokument 25 (Alter bis 17); {rivale} (15) stand um 22 Uhr in Cedar Creek, weil der
Eintrag kein ``kind`` hatte. Deshalb prüft ein zweiter Test, dass niemand Junges ohne ``kind`` bleibt.
"""

import json
import shutil
import subprocess
from pathlib import Path

import pytest

from pipeline.abenteuer.tagesablauf import lade, rollen
from pipeline.abenteuer.tagesablauf_nacht import NEUE_NACHT

HAUPTORDNER = Path(__file__).resolve().parents[2]
STAENDE = sorted((HAUPTORDNER / "pipeline" / "tests" / "altstaende").glob("*.json"))
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
# Funde in Orten der Akte 2 bis 4 (folgen nach dem Urteil zu Akt 1): Die Zahl sinkt nur.
# Seit {rivale}, Nova und das Testteam mitzählen und 22 Uhr geprüft wird: 26 statt 12
# (23.12.2026), mit den Orten der ersten Strecke von Akt 2 noch 23.
OFFEN_HOECHSTENS = 23
JUGEND_BIS = 17
# Jugendliche, deren Ort noch die alten Nächte hat (Akte 3 und 4): schlafen dort nach der Uhr.
NOCH_ALTE_NAECHTE = {"remy", "celeste", "tomas", "kit", "bea", "marcus", "kade"}
OHNE_KIND = {
    "skaterJo": "Nachtschwärmer mit Grund (tagesablauf_nacht.py), damit Maple Falls nachts nicht leer ist",
    "mutter": "Dokument 25 beschreibt zuerst Mama mit 16 (Erinnerung); im Spiel ist sie erwachsen",
}
SKRIPT = """
const b = "./pipeline/abenteuer/";
const R = require(b + "gesamtsimulation-regeln.cjs");
const { ladeStand } = require(b + "altstand-lauf.cjs");
const ablauf = require("./inhalte/abenteuer/tagesablaeufe.json").figuren;
const w = R.ladeWelt();
const funde = new Set();
for (const datei of process.argv.slice(1)) {
  const st = ladeStand(datei);
  for (const stunde of [21, 22, 23, 0, 3, 6]) {
    st.stunde = stunde;
    for (const ort of w.orte) {
      if (typeof ort.nachtszenen === "string" && R.gilt(st, ort.nachtszenen)) continue;
      for (const k of ort.karten)
        for (const o of R.objekteJetzt(w, st, k.kennung)) {
          const f = ort.figuren.find((x) => x.kennung === `${ort.kennung}.${o.name}`);
          if (o.typ !== "figur" || (f && !R.gilt(st, f.wenn))) continue;
          if (f && (f.nachtszene === true || (f.nachtszene && R.gilt(st, f.nachtszene)))) continue;
          const kind = Object.entries(ablauf).find(
            ([p, a]) => a.kind && (p === o.name || (f && w.uhr?.person[f.kennung] === p)),
          );
          if (kind) funde.add(`${ort.kennung}: ${o.name}`);
        }
    }
  }
}
console.log(JSON.stringify({ orte: w.orte.filter((o) => o.nachtszenen !== undefined).map((o) => o.kennung),
  funde: [...funde].sort() }));
"""


@pytest.fixture(scope="module")
def ergebnis() -> dict:
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt")
    lauf = subprocess.run(
        ["node", "-e", SKRIPT, *map(str, STAENDE)],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(lauf.stdout)


def test_umgestellte_orte_sind_nachts_ohne_kinder(ergebnis):
    assert len(STAENDE) >= 4
    assert NEUE_NACHT <= set(ergebnis["orte"])
    assert [f for f in ergebnis["funde"] if f.split(":")[0] in ergebnis["orte"]] == []


def test_andere_orte_werden_nicht_mehr(ergebnis):
    offen = [f for f in ergebnis["funde"] if f.split(":")[0] not in ergebnis["orte"]]
    assert len(offen) <= OFFEN_HOECHSTENS, offen


def test_alle_jungen_figuren_haben_kind():
    """Kinder und Jugendliche bis 17 mit Eintrag in tagesablaeufe.json tragen ``kind``."""
    alter = {n.lower(): r.get("alter") or JUGEND_BIS + 1 for n, r in rollen().items()}
    erlaubt = {*OHNE_KIND, *NOCH_ALTE_NAECHTE}
    daten = lade()
    ohne = [
        n
        for n, e in daten.items()
        if alter.get(n.lower(), JUGEND_BIS + 1) <= JUGEND_BIS and not e.get("kind")
    ]
    assert sorted(set(ohne) - erlaubt) == []
    assert erlaubt <= set(ohne), "veraltete Ausnahme"
    assert not {n for n in NOCH_ALTE_NAECHTE if daten[n]["ort"] in NEUE_NACHT}


def test_rivale_nova_und_testteam_sind_kinder():
    assert all(
        lade()[n].get("kind") for n in ("victor", "nova", "testteamZoe", "testteamBenji", "testteamImani")
    )
