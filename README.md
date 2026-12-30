# TerrariumKit — A Tiny Forest in Glass

Plan a terrarium properly: layer calculator, plant picker, build checklist, watering log and plain-language guides.

**Live:** https://abhiramunni.github.io/terrariumkit/

## What it does
- **Finder** — two questions (light + care style) recommend a closed jar, open bowl or succulent dish.
- **Layer calculator** — enter vessel width/height; get gravel, charcoal and soil depths and litres, plant count, first watering in ml, growing headroom, and a cost estimate. The jar picture redraws to scale.
- **Plant picker** — 12 plants filtered by vessel type and light, with save-to-device.
- **Build checklist** — 8 steps with a progress ring, persisted.
- **My jars log** — watering intervals by type (closed 30d, open 7d, succulent 14d), due count, total spend.
- **Quiz + guides** — 6 questions with explanations, 6 plain-language guides.

## Hand-checked example
20 cm wide × 30 cm tall closed jar: area 314.2 cm². Gravel 2.5 cm = 0.79 L, charcoal 1 cm = 0.31 L, soil 7 cm = 2.20 L. First watering 132 ml, 3 small plants, 19.5 cm headroom. Cost at ₹450 vessel + 3×₹120 plants + ₹250 substrate = ₹1,060.

## Tech
One self-contained `index.html`, no backend, no signup, localStorage only (`terrariumkit_v1`). Two AI-generated warm-editorial photos. QA: `node qa-test.js` — 54/54 jsdom assertions.

## Run locally
Open `index.html` in any browser.
