"""Szenen an Dingen, in denen die Person nicht fehlt oder nicht nötig ist (anwesenheit_dinge.py)."""

ZWILLINGE = "Ivy und Jonah stehen und gehen zusammen; braucht nennt Ivy (zwillinge)."
BUS = (
    "Der Bus bringt sie; bis dahin bleiben sie auch nachts für die Szene da (nachtszene an "
    "coachCedar, samCedar)."
)
STERNE = "Sternennacht: Der Ort ist dann nachts wach (nachtszenen in Cedar Creek)."
ROSA = "Rosas Zeilen stehen unter rosaAmBach(); ohne sie hebt man den Schlüssel allein auf."
BRIEF = "Solange der Brief aussteht, hält ihn fest_wenn an der Haltestelle."
UMZUG = "Nur am Umzugstag; bis zur ersten Nacht ruht Maple Falls nicht (nachtszenen)."
TESTTEAM = "Das Testteam bleibt, bis man durch ist (nachtszenen am Weg)."
DIME = "Abends und nachts sagt der Text, dass Dime am Kanalweg sitzt (brueckenbauern_feierabend)."
JUNO = "Juno geht hier als Begleiterin mit; der gleichnamige Statist zählt nicht."

# „Karte.Auslöser:Person“ → Grund.
GEPRUEFT: dict[str, str] = {
    "cedarCreek.aussen.zwillingeStreit:jonah": ZWILLINGE,
    "wegCedarRiverton.bahndamm.weiterRiverton:juno": JUNO,
    "cedarCreek.aussen.busZurueck:coachDelgado": BUS,
    "cedarCreek.aussen.busZurueck:sam": BUS,
    "cedarCreek.aussen.plakat:coachDelgado": BUS,
    "cedarCreek.aussen.plakat:sam": BUS,
    "cedarCreek.aussen.steg:dex": STERNE,
    "cedarCreek.aussen.steg:mae": STERNE,
    "cedarCreek.aussen.steg:okafor": STERNE,
    "cedarCreek.aussen.steg:rosa": ROSA,
    "cedarCreek.aussen.busZurueck:kettering": BRIEF,
    "mapleFalls.aussen.haustuer:mutter": UMZUG,
    "mapleFalls.wohnzimmer.haustuer:mutter": UMZUG,
    "wegCedarRiverton.zedernwald.weiterBahndamm:benji": TESTTEAM,
    "wegCedarRiverton.zedernwald.weiterBahndamm:imani": TESTTEAM,
    "wegCedarRiverton.zedernwald.weiterBahndamm:zoe": TESTTEAM,
    "wegRivertonIronwood.bruecke.ereignisBrueckenbauern:dime": DIME,
}
