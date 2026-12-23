"""Szenen an Dingen, in denen die Person nicht fehlt oder nicht nötig ist (anwesenheit_dinge.py)."""

ANKUNFT = "Die Ankunft bei Nacht hat eine eigene Fassung ohne Ivy und Jonah (ankunft_nacht, 21 bis 7 Uhr)."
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
AUSSAGE = (
    "Die Aussage braucht Nova (braucht am Pressetisch). Sie geht als Erste (21 Uhr) und kommt mit den "
    "anderen um 7; die übrigen sind immer da, wenn sie da ist."
)
STAND = "Der Text sagt selbst, dass der Stand vor 8 und ab 19 Uhr zu ist (gebaeckstand_zu)."
SEIL = "Wren und Ferris stehen und ruhen mit derselben Bedingung; braucht nennt Wren."
DIPLOM = "Am Diplomtag hält fest_wenn Annek auf dem Hof; braucht nennt Kira, sie geht vor Annek (21 Uhr)."
KREIDE = "Nach der zweiten Runde hält nachtszene {rivale} im U-Bahnhof, bis die Kreidenacht zu Ende ist."
ABZEICHEN = "Zwischen Grab und Abzeichen bleibt Pruitt auch nachts im Saloon (nachtszene)."
FEUER = "Sam und Dex sind beide Kinder im Camp und gehen zur selben Zeit; braucht nennt Dex."
KELLER = "Ray ist von 6 bis 18 Uhr hier; abends und nachts sagt der Text, dass der Keller leer ist."

# „Karte.Auslöser:Person“ → Grund.
GEPRUEFT: dict[str, str] = {
    "portDelacroix.musikhaus.schild:odile": "braucht nennt Remy; er geht als Kind früher heim als sie.",
    "wegCedarRiverton.bahndamm.weiterRiverton:juno": JUNO,
    "cedarCreek.aussen.basar:ivy": ANKUNFT,
    "cedarCreek.aussen.basar:jonah": ANKUNFT,
    "cedarCreek.aussen.busZurueck:ivy": ANKUNFT,
    "cedarCreek.aussen.busZurueck:jonah": ANKUNFT,
    "cedarCreek.aussen.plakat:ivy": ANKUNFT,
    "cedarCreek.aussen.plakat:jonah": ANKUNFT,
    "cedarCreek.aussen.steg:ivy": ANKUNFT,
    "cedarCreek.aussen.steg:jonah": ANKUNFT,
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
    "hochebene.schule.ereignisDiplom:annek": DIPLOM,
    "portDelacroix.aussen.gebaeckstand:arceneaux": STAND,
    "wegDelacroixDesert.felsbogen.ereignisSeilschaft:ferris": SEIL,
    "capitalArena.halle.pressetisch:grahamHale": AUSSAGE,
    "capitalArena.halle.pressetisch:lin": AUSSAGE,
    "capitalArena.halle.pressetisch:turnierleiterin": AUSSAGE,
    "capitalArena.halle.pressetisch:victor": AUSSAGE,
    "capitalArena.ubahnhof.ereignisKreidenacht:victor": KREIDE,
    "ghostTown.saloon.abzeichen:pruitt": ABZEICHEN,
    "pinewoodCamp.aussen.lagerfeuer:sam": FEUER,
    "wegSummitCrossroads.praerie.sturmkeller:rayCastillo": KELLER,
}
