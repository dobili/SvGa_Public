"""Herausforderer: die Bots der Schach-App als Figuren der Welt (docs/spiel/33_Botbegegnungen.md).

Warum: Wunsch des Autors (1.12.2026): Jeder der 84 Bots der App (app/src/engine/gegnerliste*.ts)
ist irgendwo im Abenteuer anzutreffen und spielt dort so stark wie in der App. Die Zuordnung steht
an einer Stelle, ``inhalte/abenteuer/herausforderer.json`` (Bot → Karte, Feld, Tageszeit, Grund,
Platzhalterbild bis zum PixelLab-Import). Daraus folgen Einträge in vier Dateien, die dieses
Werkzeug schreibt und prüft:

- ``gegner.json``: Profil „herausforderer.<bot>“ mit Rolle ``herausforderer`` und Stärke
  ``{art: bot}`` (die App nimmt Stufen und Persönlichkeit des Bots, regeln/herausforderer.ts).
- ``begegnungen.json``: Begegnung gleichen Namens, Partie aus der Grundstellung, Farbe zufällig.
- ``orte.json``: Figur „<ort>.bot<Name>“ mit Bild ``figuren/bot-<kennung>.png`` und Dialog
  ``herausforderer-<gruppe>.bot_<kennung>`` (Knoten klein mit Unterstrich, wie das Schema will).
- Szenen: die Figur auf ihrem Feld, in jeder Fassung der Karte (danach Kartenbau).
- ``texte/de.json``: der Name (wie in der App).
- ``portraets/bot-<kennung>.svg``: das Porträt des Bots aus der App (``app/public/gegner/<bild>.svg``,
  Personas by Draftbit, CC BY 4.0, docs/LIZENZEN.md), unverändert kopiert.

Die Ink-Dialoge (``dialoge/de/herausforderer-<gruppe>.ink``) und die Tagesabläufe schreibt man von
Hand; die Prüfung meldet, wenn der Knoten oder der Ablauf fehlt.
Aufruf: ``python -m pipeline.abenteuer.herausforderer`` (Befunde, Rückgabe 1 bei Befund),
``--schreiben`` legt fehlende Einträge an. Dauertest: pipeline/tests/test_abenteuer_herausforderer.py.
"""

import json
import re
import sys
from pathlib import Path

from pipeline.abenteuer.kartenbau import INHALTE

APP = INHALTE.parents[1] / "app"
LISTEN = [APP / "src" / "engine" / f"gegnerliste{n}.ts" for n in ("0", "1", "2")]
GRUPPEN = APP / "src" / "engine" / "botgruppen-daten.ts"
DATEI = INHALTE / "herausforderer.json"
BOT = re.compile(
    r'(?:bot|spassbot)\(\s*"([a-z-]+)",\s*"([^"]+)",\s*"([a-z-]+)",[^)]*?"([a-z]+)",?\s*(?:[\d.]+,?\s*)?\)'
)
GRUPPE_SPASS = "spass"  # Spaß-Bots stehen in keiner Gruppe der App


def bots_der_app() -> dict[str, dict]:
    """Kennung → {name, bild, stil} aus den Gegnerlisten der App (Reihenfolge der Listen)."""
    bots: dict[str, dict] = {}
    for pfad in LISTEN:
        for m in BOT.finditer(pfad.read_text(encoding="utf-8")):
            bots[m.group(1)] = {"name": m.group(2), "bild": m.group(3), "stil": m.group(4)}
    return bots


def gruppen() -> dict[str, str]:
    """Kennung → Gruppe der App („1“ bis „10“, Spaß-Bots „spass“)."""
    text = GRUPPEN.read_text(encoding="utf-8")
    return {k.strip('"'): g for k, g in re.findall(r'^\s+("?[a-z-]+"?): (\d+),$', text, re.M)}


def kamel(kennung: str) -> str:
    """„oma-erna“ → „omaErna“ (wie regeln/herausforderer.ts)."""
    return re.sub(r"-([a-z])", lambda m: m.group(1).upper(), kennung)


def figur(kennung: str) -> str:
    """„oma-erna“ → „botOmaErna“."""
    k = kamel(kennung)
    return "bot" + k[0].upper() + k[1:]


def knoten(kennung: str) -> str:
    """Ink-Knoten eines Bots (Schema: klein mit Unterstrich). „oma-erna“ → „bot_oma_erna“."""
    return "bot_" + kennung.replace("-", "_")


def begegnung(kennung: str) -> str:
    """„oma-erna“ → „herausforderer.omaErna“."""
    return f"herausforderer.{kamel(kennung)}"


def lade() -> list[dict]:
    """Die Einträge aus herausforderer.json."""
    return json.loads(DATEI.read_text(encoding="utf-8"))["bots"]


def dialogdatei(kennung: str) -> str:
    """Ink-Datei eines Bots nach seiner Gruppe. Beispiel: „tom“ → „herausforderer-1“."""
    return f"herausforderer-{gruppen().get(kennung, GRUPPE_SPASS)}"


# Feste Eröffnungen statt des Praxisbuchs, wo die Ansage eine Eröffnung verspricht (Spieltest Akt 1,
# Bündel 9: Clara „Meistens geht sie schon im zweiten Zug los“, die Dame zog nie früh; Prüfung
# pipeline/abenteuer/ansage.py, Messlauf app/src/abenteuer/ansagen.messung.ts). Die Linien kommen
# aus dem Praxisbuch (app/public/daten/praxisbuch.json), „alsSchwarz“ gilt, wenn der Bot Schwarz hat.
EROEFFNUNG_FEST = {
    "clara": {
        "art": "fest",
        "eroeffnungen": [
            "praxis:King's Pawn Game: Wayward Queen Attack",
            "praxis:King's Pawn Game: Napoleon Attack",
        ],
        "alsSchwarz": ["praxis:King's Pawn Game: McConnell Defense"],
        "abweichung": 0,
        "system": True,
    },
    "frau-demir": {
        "art": "fest",
        "eroeffnungen": [
            "praxis:Queen's Gambit Declined: Exchange Variation",
            "praxis:French Defense: Exchange Variation",
        ],
        "alsSchwarz": ["praxis:Philidor Defense: Exchange Variation"],
        "abweichung": 0,
        "system": True,
    },
}


def soll(eintrag: dict, app: dict) -> dict:
    """Die Einträge, die zu einem gesetzten Bot gehören (gegner, begegnung, figur, name)."""
    k = eintrag["bot"]
    b, f = begegnung(k), figur(k)
    ort = eintrag["karte"].split(".")[0]
    return {
        "gegner": {
            "kennung": b,
            "name": f"figur.{f}.name",
            "rolle": "herausforderer",
            "temperament": eintrag["temperament"],
            "portraet": f"portraets/bot-{k}.svg",
            "staerke": {"art": "bot", "bot": k},
            "stil": app["stil"],
            "eroeffnung": EROEFFNUNG_FEST.get(k, {"art": "praxis"}),
            "steckbrief": [{"art": "stil", "wert": app["stil"]}],
        },
        "begegnung": {
            "kennung": b,
            "gegner": b,
            "farbe": "zufall",
            "format": {"art": "partie"},
            "startstellung": {"art": "grundstellung"},
            "kartenErlaubt": True,
            "zeit": "wahl",
        },
        "figur": {
            "kennung": f"{ort}.{f}",
            "name": f"figur.{f}.name",
            "sprite": f"figuren/bot-{k}.png",
            "dialog": f"{dialogdatei(k)}.{knoten(k)}",
        },
        "name": (f"figur.{f}.name", app["name"]),
        "ort": ort,
    }


def szenendateien(karte: str) -> list[Path]:
    """Alle Szenen einer Karte (Grundkarte und Zustände)."""
    ergebnis = []
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        if json.loads(pfad.read_text(encoding="utf-8")).get("karte") == karte:
            ergebnis.append(pfad)
    return ergebnis


def _json(pfad: Path) -> dict:
    return json.loads(pfad.read_text(encoding="utf-8"))


def pruefe_liste(eintraege: list[dict], app: dict) -> list[str]:
    """Jeder Bot der App genau einmal, keine unbekannten; gesetzte mit Feld und Platzhalter."""
    befunde = []
    gesehen = [e["bot"] for e in eintraege]
    befunde += [f"{k}: fehlt in herausforderer.json" for k in app if k not in gesehen]
    befunde += [f"{k}: kein Bot der App" for k in gesehen if k not in app]
    befunde += [f"{k}: doppelt" for k in set(gesehen) if gesehen.count(k) > 1]
    for e in eintraege:
        if e.get("feld") and not (e.get("platzhalter") and e.get("temperament")):
            befunde.append(f"{e['bot']}: gesetzt ohne Platzhalter oder Temperament")
    return befunde


def _app_portraet(app: dict) -> Path:
    """Porträt des Bots in der App. Beispiel: Tom (Bild „max“) → app/public/gegner/max.svg."""
    return APP / "public" / "gegner" / f"{app['bild']}.svg"


def _ohne_zusatz(figur: dict) -> dict:
    """Die Figur ohne die erlaubten Zusätze ``wenn`` und, nur daneben, ``uhr: true``.

    Warum: Dr. Falk verlässt die Bergstation, solange {rivale} dort allein sein will (Spieltest S5,
    9.12.2026), und ohne ``uhr`` käme er nie an die Plätze seines Tages (uhrhalt.py, N127).
    Sonderfall: ``uhr: false`` neben ``wenn`` bleibt stehen und ist damit ein Befund.
    """
    mit_uhr = "wenn" in figur and figur.get("uhr") is True
    return {k: v for k, v in figur.items() if k != "wenn" and not (k == "uhr" and mit_uhr)}


def pruefe_bot(e: dict, s: dict, daten: dict, app: dict) -> list[str]:
    """Befunde eines gesetzten Bots gegen die Spieldaten (``daten`` aus ``lade_daten``)."""
    k, befunde = e["bot"], []
    if s["gegner"] not in daten["gegner"]:
        befunde.append(f"{k}: Gegnerprofil fehlt oder weicht ab")
    if s["begegnung"] not in daten["begegnungen"]:
        befunde.append(f"{k}: Begegnung fehlt oder weicht ab")
    figuren = [_ohne_zusatz(f) for f in daten["figuren"].get(s["ort"], [])]
    if s["figur"] not in figuren:
        befunde.append(f"{k}: Figur in orte.json fehlt oder weicht ab")
    schluessel, name = s["name"]
    if daten["texte"].get(schluessel) != name:
        befunde.append(f"{k}: Name {schluessel} fehlt")
    figurname = s["figur"]["kennung"].split(".")[1]
    for pfad in szenendateien(e["karte"]):
        stehen = [f for f in _json(pfad).get("figuren", []) if f["name"] == figurname]
        if [f["feld"] for f in stehen] != [e["feld"]]:
            befunde.append(f"{k}: steht in {pfad.name} nicht auf {e['feld']}")
    datei, knoten = s["figur"]["dialog"].split(".")
    ink = INHALTE / "dialoge" / "de" / f"{datei}.ink"
    if not ink.exists() or f"=== {knoten} ===" not in ink.read_text(encoding="utf-8"):
        befunde.append(f"{k}: Ink-Knoten {s['figur']['dialog']} fehlt")
    portraet = INHALTE / s["gegner"]["portraet"]
    if not portraet.exists() or portraet.read_bytes() != _app_portraet(app).read_bytes():
        befunde.append(f"{k}: Porträt {s['gegner']['portraet']} fehlt oder weicht ab")
    alte_orte, alte_szenen = fremde_plaetze(e, s["figur"])
    befunde += [f"{k}: steht noch in orte.json bei {o}" for o in alte_orte]
    befunde += [f"{k}: steht noch in {p.name}" for p in alte_szenen]
    if figurname not in daten["ablaeufe"]:
        befunde.append(f"{k}: Tagesablauf {figurname} fehlt")
    return befunde


def lade_daten() -> dict:
    """Die Spieldaten, gegen die geprüft wird."""
    orte = _json(INHALTE / "orte.json")["orte"]
    return {
        "gegner": _json(INHALTE / "gegner.json")["gegner"],
        "begegnungen": _json(INHALTE / "begegnungen.json")["begegnungen"],
        "figuren": {o["kennung"]: o["figuren"] for o in orte},
        "texte": _json(INHALTE / "texte" / "de.json"),
        "ablaeufe": _json(INHALTE / "tagesablaeufe.json")["figuren"],
    }


def pruefe() -> list[str]:
    """Alle Befunde: Liste vollständig, jeder gesetzte Bot mit allen Einträgen."""
    app, eintraege = bots_der_app(), lade()
    befunde = pruefe_liste(eintraege, app)
    daten = lade_daten()
    for e in eintraege:
        if e.get("feld") and e["bot"] in app:
            befunde += pruefe_bot(e, soll(e, app[e["bot"]]), daten, app[e["bot"]])
    return befunde


def _ersetze(liste: list[dict], neu: dict) -> list[dict]:
    """Eintrag mit gleicher Kennung ersetzen, sonst anhängen."""
    alt = [x for x in liste if x["kennung"] != neu["kennung"]]
    if len(alt) == len(liste):
        return alt + [neu]
    return [neu if x["kennung"] == neu["kennung"] else x for x in liste]


def _schreibe_json(pfad: Path, inhalt: dict) -> None:
    pfad.write_text(json.dumps(inhalt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def setze_in_szene(pfad: Path, name: str, feld: list[int]) -> None:
    """Die Figur in eine Szene schreiben, als Text (die Szenen sind verschieden formatiert)."""
    text = pfad.read_text(encoding="utf-8")
    szene = json.loads(text)
    if any(f["name"] == name for f in szene.get("figuren", [])):
        return
    zeile = f'{{ "name": "{name}", "feld": [{feld[0]}, {feld[1]}] }}'
    if re.search(r'"figuren": \[\s*\]', text):
        text = re.sub(r'"figuren": \[\s*\]', f'"figuren": [\n    {zeile}\n  ]', text, count=1)
    elif '"figuren": [' in text:
        text = text.replace('"figuren": [', f'"figuren": [\n    {zeile},', 1)
    else:
        szene["figuren"] = [{"name": name, "feld": feld}]
        text = json.dumps(szene, ensure_ascii=False, indent=2) + "\n"
    pfad.write_text(text, encoding="utf-8")


def fremde_plaetze(eintrag: dict, soll_figur: dict) -> tuple[list[str], list[Path]]:
    """Orte und Szenen anderer Karten, in denen der Bot noch steht (nach einem Umzug, 7.12.2026).

    Beispiel: Luca zog von der Bahnhofshalle Riverton nach Maple Falls → („riverton“,
    [riverton-bahnhofshalle*.json]), bis ``--schreiben`` sie entfernt.
    """
    name = soll_figur["kennung"].split(".")[1]
    orte = [
        o["kennung"]
        for o in _json(INHALTE / "orte.json")["orte"]
        if any(f["kennung"] == f"{o['kennung']}.{name}" for f in o["figuren"])
        and f"{o['kennung']}.{name}" != soll_figur["kennung"]
    ]
    szenen = [
        pfad
        for pfad in sorted((INHALTE / "szenen").glob("*.json"))
        if f'"name": "{name}"' in pfad.read_text(encoding="utf-8")
        and _json(pfad).get("karte") != eintrag["karte"]
    ]
    return orte, szenen


def entferne_aus_szene(pfad: Path, name: str) -> None:
    """Die Figur aus einer Szene nehmen, als Text wie ``setze_in_szene`` (Format bleibt)."""
    text = pfad.read_text(encoding="utf-8")
    muster = r'\n?\s*\{ "name": "' + re.escape(name) + r'", "feld": \[\d+, \d+\] \},?'
    text = re.sub(muster, "", text, count=1)
    text = re.sub(r",(\s*\])", r"\1", text) if '"figuren": [' in text else text
    pfad.write_text(text, encoding="utf-8")


def schreiben() -> None:
    """Fehlende oder abweichende Einträge aller gesetzten Bots anlegen."""
    app = bots_der_app()
    gegner, begeg = _json(INHALTE / "gegner.json"), _json(INHALTE / "begegnungen.json")
    orte, texte = _json(INHALTE / "orte.json"), _json(INHALTE / "texte" / "de.json")
    for e in (x for x in lade() if x.get("feld")):
        s = soll(e, app[e["bot"]])
        gegner["gegner"] = _ersetze(gegner["gegner"], s["gegner"])
        begeg["begegnungen"] = _ersetze(begeg["begegnungen"], s["begegnung"])
        ort = next(o for o in orte["orte"] if o["kennung"] == s["ort"])
        ort["figuren"] = _ersetze(ort["figuren"], s["figur"])
        texte[s["name"][0]] = s["name"][1]
        name = s["figur"]["kennung"].split(".")[1]
        alte_orte, alte_szenen = fremde_plaetze(e, s["figur"])
        for o in orte["orte"]:
            if o["kennung"] in alte_orte:
                o["figuren"] = [f for f in o["figuren"] if f["kennung"] != f"{o['kennung']}.{name}"]
        for pfad in alte_szenen:
            entferne_aus_szene(pfad, name)
        for pfad in szenendateien(e["karte"]):
            setze_in_szene(pfad, name, e["feld"])
        (INHALTE / s["gegner"]["portraet"]).write_bytes(_app_portraet(app[e["bot"]]).read_bytes())
    _schreibe_json(INHALTE / "gegner.json", gegner)
    _schreibe_json(INHALTE / "begegnungen.json", begeg)
    _schreibe_json(INHALTE / "orte.json", orte)
    _schreibe_json(INHALTE / "texte" / "de.json", texte)


def main() -> int:
    """Befehlszeile; Aufruf im Dateikopf."""
    if "--schreiben" in sys.argv:
        schreiben()
    befunde = pruefe()
    for b in befunde:
        print(f"  - {b}")
    print(f"Herausforderer: {len(befunde)} Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
