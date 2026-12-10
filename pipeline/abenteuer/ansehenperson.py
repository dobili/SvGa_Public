"""Ansehen oder Person: Auslöser, deren Dialog eigentlich eine Person meint, die daneben steht.

Warum: Befund 37 des Autors (10.12.2026, Kai mit der Ashford Belle): Wo „Ansehen“ eigentlich die
Person meint, die dort steht (der Kapitän am Anleger), soll auch das Ansprechen der Person den
Dialog auslösen. Die App löst Dinge seit demselben Tag im Umkreis eines Feldes aus
(app/src/abenteuer/oberwelt/ausloeserebene.ts, dingInDerNaehe); die Daten ändert S2 (Szenen).

Befund, wenn auf derselben Karte eine Figur höchstens 2 Felder (Schachbrett-Abstand) von einem
Auslöser mit Dialog steht und der Dialog des Auslösers dieselbe Person meint:
- ``spricht``: im Knoten des Auslösers spricht die Figur selbst (``#sprecher:<figur>``);
- ``genannt``: der Knoten nennt den Namen der Figur (Text ``figur.<figur>.name``).
Kein Befund, wenn die Figur schon denselben Dialogknoten hat.
Dazu ``ohne_figur``: Im Knoten des Auslösers spricht eine Person, die auf der Karte nicht als
Figur in höchstens 2 Feldern steht (Kai in Lockport: Ruben spricht über den Auslöser „kai“, steht
aber nicht auf der Karte). Begleiter, Erzähler, Held und Ambrose zählen nicht.

Abhilfe (S2): der Figur denselben Dialog geben (orte.json ``figuren[].dialog``) oder den Auslöser
auf die Figur legen; bleibt der Auslöser ein eigenes Ding, mit Grund in ``GEPRUEFT``.

Aufruf: ``python -m pipeline.abenteuer.ansehenperson`` (eine Zeile je Befund, letzte Zeile
„N Befunde“). Grenze: Geprüft wird die Grundszene jeder Karte (``szenen/<datei>.json``).
"""

import json
import re
import sys
from pathlib import Path

INHALTE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
HOECHSTENS_FELDER = 2
# Wer im Dialog eines Dings sprechen darf, ohne als Figur danebenzustehen.
OHNE_FIGUR_ERLAUBT = {"erzaehler", "held", "ambrose", "juno", "mutter", "victor", "rivale"}

# Auslöser, die bleiben dürfen, mit Grund: (Karte, Auslöser, Figur) → Grund.
GEPRUEFT: dict[tuple[str, str, str], str] = {
    ("capitalArena.halle", "pressetisch", "lin"): (
        "Der Pressetisch ist ein Ding; der Text nennt nur, dass Dr. Lin dort wartet. Ihr "
        "eigener Dialog führt durch ihre Szene."
    ),
    ("cedarCreek.waschsalon", "automat", "boateng"): (
        "Der Automat ist ein Ding; Mr. Boateng wird nur zitiert („das Denkmal“)."
    ),
    ("mapleFalls.clubraum", "bildschirmPult", "coachDelgado"): (
        "Der Bildschirm ist ein Ding; der Coach wird nur erwähnt."
    ),
    ("mapleFalls.zimmer", "fensterbank", "ambrose"): (
        "Die Fensterbank zeigt die Funde; „Ambrose“ steht nur im Kommentar nach dem Knoten."
    ),
    ("pelikaninsel.dorf", "leuchtfeuer", "delphine"): (
        "Das Leuchtfeuer ist ein Ding mit eigenem Auftrag; Delphine wird nur zitiert."
    ),
    ("pelikaninsel.dorf", "netze", "oldPete"): (
        "Die Netze sind ein Ding; Old Pete wird nur erwähnt, er hat seinen eigenen Dialog."
    ),
    ("pinewoodCamp.aussen", "lagerfeuer", "dex"): (
        "Das Lagerfeuer ist der Treffpunkt der Szene; Dex wird erwähnt und hat seinen eigenen Dialog."
    ),
    ("riverton.bahnhofshalle", "fundTaubenfeder", "harlan"): (
        "Fund auf der Bank: Mr. Harlan schiebt ihn nur herüber, sein eigener Dialog bleibt."
    ),
    ("wegIronwoodSilicon.glasbruecke", "ereignisStream", "kiki"): (
        "Kikis eigener Dialog (weg-ironwood-silicon.kiki) führt am Platz in denselben Knoten ereignis_stream."
    ),
    ("wegSummitCrossroads.geysirbecken", "ereignisGeysirblitz", "bell"): (
        "Der Geysirblitz ist die Schulklasse auf der Plattform; Bell hat ihren eigenen "
        "Dialog (Regel des Tages)."
    ),
    ("wegSummitCrossroads.geysirbecken", "spurPM5", "bell"): (
        "Spur am Infobrett; Bell bleibt nur stehen, ihr eigener Dialog bleibt."
    ),
    ("lockport.aussen", "lastkahn", "ruben"): (
        "Der Kahn ist ein Ding; Ruben sitzt als Figur am Kai (11,20) mit dem Dialog "
        "lockport-aussen.kai, die Fahrt bietet der Kahn."
    ),
    ("ironwood.aussen", "anleger", "ruben"): (
        "Ruben fährt mit der Belle; der Anleger ist die Haltestelle des Kahns (wie in "
        "Riverton), eine zweite Ruben-Figur stünde zugleich in Lockport."
    ),
    ("riverton.aussen", "anlegerSchild", "ruben"): (
        "Ruben ruft laut Text aus der Kajüte, ohne sich blicken zu lassen."
    ),
    ("erinnerungSiedlung.huette", "kerze", "gideon"): (
        "Gideon kommt in der Erinnerung durch die Tür herein (#gehe:gideon>6,8)."
    ),
    ("ironwood.museum", "postsack", "teague"): ("Mr. Teague kommt zum Helden herüber (#gehe:teague>held)."),
    ("kuerbishof.hof", "kuerbiswaage", "omaMiller"): (
        "Ratespiel an der Waage; Oma Miller steht 3 Felder daneben am Hofladen und hat ihren eigenen Dialog."
    ),
    ("lockport.gasthaus", "fundKegel", "henrik"): (
        "Henrik ruft vom Tresen herüber, die Kamera schwenkt zu ihm (#schwenk:henrik)."
    ),
    ("lockport.gasthaus", "henrik", "henrik"): (
        "Tresen-Auslöser mit aktion „sprechen“: Henrik steht als Statist hinter dem "
        "Tresen, man spricht ihn über den Tresen an."
    ),
    ("mapleFalls.park", "kiosk", "patel"): (
        "Verkaufswagen: Patel steht als Statist hinter der Klappe, der Kiosk öffnet den Laden."
    ),
    ("riverton.bahnhofshalle", "fundZeitungsausschnitt", "pops"): (
        "Pops beugt sich vom Zeitungsstand herüber (Figur 3 Felder weiter)."
    ),
    ("siliconBay.serverraum", "schummelgeraete", "nova"): (
        "Nova tritt erst mit ihrem ersten Wort herein (auftritt.wartet, #gehe:novaServer>7,7)."
    ),
    ("wegCedarRiverton.bahndamm", "ereignisZugpartie", "rosalind"): (
        "Marian sitzt jenseits des Gleises auf der Bank vor dem Stellwerk; man spricht "
        "über das Gleis, der Auslöser liegt am Bahnsteig."
    ),
    ("wegDesertSummit.diner", "ereignisFunkschach", "mamaBear"): ("Mama Bear spricht aus dem Funkgerät."),
    ("wegDesertSummit.diner", "fundNeonK", "earl"): ("Earl kommt um die Ecke des Diners (#gehe:earl>held)."),
    ("wegGhostCapital.waerterhaus", "fundLinse", "abe"): (
        "Abe kommt ins Wärterhaus herein (#gehe:abeWaerterhaus>held)."
    ),
    ("wegMapleCedar.flussweg", "faehrstein", "silas"): (
        "Silas angelt am Ende des Stegs und spricht von dort; die Szene gehört zum Stein."
    ),
    ("wegMapleCedar.landstrasse", "ereignisFlohmarkt", "odette"): (
        "Odette steht als Figur mit demselben Dialog vor dem Wohnmobil; der Auslöser an "
        "den Tischen bleibt für die Fassung ohne sie."
    ),
    ("wegRivertonIronwood.bruecke", "ereignisBrueckenbauern", "dime"): (
        "Dime steht als Figur mit demselben Dialog unter der Brücke; der Auslöser am Pfeiler bleibt."
    ),
}


def _lade(name: str):
    return json.loads((INHALTE / name).read_text(encoding="utf-8"))


def knotentext(dialog: str) -> str:
    """Text eines Ink-Knotens „datei.knoten“ (bis zum nächsten Knoten), leer, wenn er fehlt."""
    datei, _, knoten = dialog.partition(".")
    pfad = INHALTE / "dialoge" / "de" / f"{datei}.ink"
    if not pfad.exists():
        return ""
    text = pfad.read_text(encoding="utf-8")
    treffer = re.search(rf"^===\s*{re.escape(knoten)}\s*===\s*$", text, re.M)
    if not treffer:
        return ""
    rest = text[treffer.end() :]
    ende = re.search(r"^===", rest, re.M)
    return rest[: ende.start()] if ende else rest


def _szenen() -> dict[str, dict]:
    """Grundszene je Karte (Dateien direkt in szenen/, nicht die Varianten)."""
    ergebnis = {}
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if isinstance(szene, dict) and "karte" in szene:
            ergebnis.setdefault(szene["karte"], szene)
    return ergebnis


def _felder(liste: list[dict]) -> dict[str, list[tuple[int, int]]]:
    felder: dict[str, list[tuple[int, int]]] = {}
    for eintrag in liste:
        feld = eintrag.get("feld")
        if isinstance(feld, list) and len(feld) == 2:
            felder.setdefault(eintrag["name"], []).append((feld[0], feld[1]))
    return felder


def befunde() -> list[str]:
    """Alle Befunde als Zeilen „Karte Auslöser (x,y) → Figur (x,y), Abstand, Art, Dialog“."""
    texte = _lade("texte/de.json")
    szenen = _szenen()
    zeilen = []
    for ort in _lade("orte.json")["orte"]:
        karten = [k["kennung"] for k in ort["karten"]]
        figuren = {f["kennung"].split(".")[-1]: f for f in ort.get("figuren", [])}
        for a in ort.get("ausloeser", []):
            if not a.get("dialog") or a.get("art") == "uebergang":
                continue
            text = knotentext(a["dialog"])
            for karte in [a["karte"]] if a.get("karte") else karten:
                szene = szenen.get(karte)
                if not szene:
                    continue
                for ax, ay in _felder(szene.get("ausloeser", [])).get(a["name"], [])[:1]:
                    zeilen += _neben(karte, a, (ax, ay), text, szene, figuren, texte)
                    zeilen += _ohne_figur(karte, a, (ax, ay), text, szene, figuren)
    return sorted(set(zeilen))


def _neben(karte, a, feld, text, szene, figuren, texte) -> list[str]:
    """Befunde zu einem Auslöser: Figuren in höchstens 2 Feldern, die sein Dialog meint."""
    zeilen = []
    for name, orte in _felder(szene.get("figuren", [])).items():
        figur = figuren.get(name)
        if not figur or figur.get("dialog") == a["dialog"]:
            continue
        fx, fy = orte[0]
        abstand = max(abs(fx - feld[0]), abs(fy - feld[1]))
        if abstand > HOECHSTENS_FELDER:
            continue
        sprecher = Path(figur.get("sprite", "")).stem or name
        anzeige = texte.get(figur.get("name", ""), "")
        if re.search(rf"#sprecher:{re.escape(sprecher)}\b", text):
            art = "spricht"
        elif anzeige and re.search(rf"\b{re.escape(anzeige)}\b", text):
            art = "genannt"
        else:
            continue
        if (karte, a["name"], name) in GEPRUEFT:
            continue
        zeilen.append(
            f"{karte} {a['name']} ({feld[0]},{feld[1]}) → {name} ({fx},{fy}), "
            f"Abstand {abstand}, {art}, Dialog {a['dialog']} (Figur: {figur.get('dialog')})"
        )
    return zeilen


def _ohne_figur(karte, a, feld, text, szene, figuren) -> list[str]:
    """Sprecher im Knoten des Auslösers, die nicht als Figur in höchstens 2 Feldern stehen."""
    nah = set()
    for name, orte in _felder(szene.get("figuren", [])).items():
        fx, fy = orte[0]
        if max(abs(fx - feld[0]), abs(fy - feld[1])) <= HOECHSTENS_FELDER:
            # Sprecher heißen wie die Figur (ruben) oder wie ihr Bild (pops); Ruben trägt das
            # Bild des Kapitäns (figuren/kapitaen.png), spricht aber als ruben.
            figur = figuren.get(name, {})
            nah.update({name, Path(figur.get("sprite", "")).stem or name})
    sprecher = set(re.findall(r"#sprecher:([A-Za-z0-9_]+)", text))
    fehlen = sorted(sprecher - nah - OHNE_FIGUR_ERLAUBT)
    return [
        f"{karte} {a['name']} ({feld[0]},{feld[1]}) → {s} spricht, steht aber nicht daneben, "
        f"ohne_figur, Dialog {a['dialog']}"
        for s in fehlen
        if (karte, a["name"], s) not in GEPRUEFT
    ]


def main() -> int:
    zeilen = befunde()
    for zeile in zeilen:
        print(zeile)
    print(f"{len(zeilen)} Befunde")
    return 1 if zeilen else 0


if __name__ == "__main__":
    sys.exit(main())
