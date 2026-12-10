# Bullies: Figuren und Porträts (S3, 10.12.2026)

Zum Auftrag `bullies_auftraege_10-12.md`, Teil S3. Drei Jugendliche, je unverwechselbar an Farbe und
Umriss: Zane schwarz mit Neongrün und Mütze, Rae olivgrün mit hohem pinkem Zopf, Kip weiß-rot mit
blondem Schopf und Sonnenbrille.

## Aussehen

- **Zane** (17, Fallenspieler, Riverton): helle olivfarbene Haut, schmale verschlagene Augen,
  schwarzes Haar mit rasierten Seiten und längerem, ins Gesicht fallendem Deckhaar, schwarze
  Basecap rückwärts mit neongrünem Rand, schwarzer Kapuzenpulli mit dünnen neongrünen Streifen über
  den Schultern, große schwarze Kopfhörer um den Hals, hält meist ein Handy.
- **Rae** (16, Bauernstürmerin, Silicon Bay): warmbraune Haut, Lidstrich, schwarzes Haar zu einem
  sehr hohen Zopf mit pinken Spitzen, kleine silberne Creolen, olivgrüne Bomberjacke mit
  orangem Kragenfutter über weißem Shirt, kaut Kaugummi (Blase im neutralen Porträt).
- **Kip** (19, Flagger und Wortführer, Capital Arena): helle Haut, sandblonder kurzer Fade mit
  Tolle, Sonnenbrille in die Stirn geschoben, dünne Goldkette über einer weißen Trainingsjacke mit
  roten Schulterstreifen und rotem Kragen, Reißverschluss halb offen, Energy-Drink-Dose in der Hand.

## Porträtblätter (fertig)

Im privaten Paket unter `spiel/portraets/blatt/zane.png`, `rae.png`, `kip.png` (3 × 2 à 64 Pixel),
Rohbilder und Auftrag in `ki-roh/gemini-api_10-12_bullies/`. Die sechs Felder folgen den festen
Fassungen (`portraetblatt.json`), mit Bully-Ausdruck:

| Fassung      | Ausdruck                                | Stimmungen (neu in `stimmungen`) |
| ------------ | --------------------------------------- | -------------------------------- |
| neutral      | gelangweilt, kühl                       | gelangweilt                      |
| laechelt     | spöttisch, schiefes Grinsen             | spoettisch, frech, goennerhaft   |
| nachdenklich | großspurig, Kinn hoch, Braue hoch       | grossspurig, ueberheblich        |
| ueberrascht  | sprachlos, Mund offen                   | sprachlos                        |
| bitter       | kleinlaut, Blick zur Seite, Schmollmund | kleinlaut, beleidigt, genervt    |
| lacht        | triumphierendes Lachen                  | triumphierend                    |

Für S1: `#stimmung:grossspurig`, `#stimmung:spoettisch`, `#stimmung:kleinlaut` usw. wirken bei
allen drei Bullies. Die Platzhalter `portraets/zane.svg` usw. werden im Dialog vom Blatt
überdeckt.

## PixelLab-Wünsche (Wortlaut für die Mappe)

Einstellungen wie alle Figuren: Create from Text, Humanoid, v3, Leinwand 32 × 32, Ansicht
„Low Top-Down“, Detail „Highly detailed“, Umriss „Default“. Zane und Rae mit „short, teen
height“ (Jugendliche, Zielhöhe etwa 27 Pixel), Kip ohne (19, fast erwachsen).

**Zane, Grundfigur:**

```
17 year old boy, short, teen height, cocky and sly, black hair with shaved sides and a longer messy
top falling over the forehead, narrow smirking eyes, light olive skin, black baseball cap worn
backwards with a neon green rim, black hoodie with thin neon green stripes on the shoulders, big
black headphones around the neck, dark grey jogger pants, white sneakers with neon green soles,
slightly stylized proportions with a larger head (about one third of the body height), detailed
expressive face with clear eyes, eyebrows and mouth, soft shading
```

**Rae, Grundfigur:**

```
16 year old girl, short, teen height, fearless and cheeky, black hair in a very high tight ponytail
with hot pink ends, warm brown skin, sharp eyeliner, small silver hoop earrings, olive green bomber
jacket with a bright orange collar over a white top, black leggings, chunky bright orange and white
sneakers, slightly stylized proportions with a larger head (about one third of the body height),
detailed expressive face with clear eyes, eyebrows and mouth, soft shading
```

**Kip, Grundfigur:**

```
19 year old young man, arrogant and smug, sandy blond hair in a short fade with a styled quiff,
fair skin, dark sunglasses pushed up on the forehead, thin gold chain, white track jacket with red
stripes on the shoulders and a red collar, half unzipped, white track pants with a red side
stripe, white sneakers, holding a red energy drink can, slightly stylized proportions with a
larger head (about one third of the body height), detailed expressive face with clear eyes,
eyebrows and mouth, soft shading
```

**Bewegungen** (je Figur, Template motion, Skeleton v3, Richtungen South, East, North, West):

- Walking (ruhiger Gang)
- Running

**Zustände** (je Figur „New State“, acht Richtungen, ZIP je Zustand nach
`spiel/figuren-neu/<name>/zustaende/<ordner>/`):

- `sitzstuhl` (Sitzen am Brett): `Sitting on an invisible chair, eyes open, hands on lap`
- `handy` (Pose mit Handy, nur Standbilder): `standing relaxed, looking down at a smartphone held in
both hands, eyes open, bored smirk`. Kip statt Handy: `standing relaxed, holding a red energy drink
can up to his mouth, eyes open, smug`

Hinweis: Der Paketbau kennt die Ordner `sitzstuhl`, `sitzboden`, `schlaf`; `handy` ist neu und
wird erst gezeigt, wenn die App einen Zustand dafür bekommt (Hauptchat). Bis dahin genügt es,
den Ordner abzulegen.

**Kennungen der Ordner:** `spiel/figuren-neu/zane/`, `rae/`, `kip/` (wie die Porträtblätter).
