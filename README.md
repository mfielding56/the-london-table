# The London Table

The directory is published from the root of the `main` branch on GitHub Pages. Its published files are plain HTML, CSS and JavaScript.

## Edit the directory

Edit restaurants, neighbourhoods and cuisines in `src/directory.mjs`. The shared layouts are in `src/templates.mjs` and the homepage sections are in `src/home.template`.

Run `node src/build.mjs` from the repository root to regenerate the pages and sitemap, then commit the generated files alongside the source changes.

## Google Maps restaurants

Most restaurants come from Google Maps data collected through SerpAPI (see `research/london-restaurants-2026-12` in the Work folder). `python scripts/import_maps.py` turns that data into `src/data/maps.json`, which `src/directory.mjs` merges with the hand-written entries. Hand-written restaurants keep their editor's notes, price bands and "good for" tags, and they always appear first.

- **Neighbourhood:** the nearest named neighbourhood within its radius. Otherwise the London borough, looked up from the postcode on postcodes.io.
- **Cuisine:** taken from the Google type. Generic types fall back to the cuisine search the place was found by, then to "Modern & international".
- **Descriptions:** factual sentences built from the data, covering street, area, opening days and accessibility. No Google review text is used.
- **Order:** a Bayesian rating score, so 4.8 from 5,000 reviews outranks 5.0 from 12.
- **Chains:** fast-food and casual-dining chains are removed in the research step. Acclaimed multi-site groups stay in.

Neighbourhood × cuisine pages are built only when they hold at least 3 restaurants (`MIN_PAIR` in `src/build.mjs`). The homepage shows the top 60 (`HOME_SHORTLIST`) and 12 neighbourhood cards (`HOME_AREA_CARDS`). The build does not delete old pages, so clear `restaurant/`, `cuisine/` and `neighbourhoods/` before a full rebuild.

## Editorial imagery

The built-in ImageGen tool generated the following editorial images. Each is labelled on the site.

### soho-street.jpg

```text
Use case: photorealistic-natural
Asset type: landscape header image for a London restaurant neighbourhood guide
A candid 35mm editorial photograph of a small Soho-inspired dining street in London just after sunset. Narrow brick buildings, warm restaurant windows, an awning and damp pavement reflecting amber light. Eye-level and human-scaled, with a few indistinct pedestrians in the distance. Landscape framing, rich deep shadows, natural colour and subtle film grain. No identifiable restaurant, legible signage, logos or watermark.
```

### japanese-noodles.jpg

```text
Use case: photorealistic-natural
Asset type: landscape editorial image for a London Japanese dining guide
An intimate editorial photograph of handmade udon in clear dashi with spring onions in a cream ceramic bowl on a dark Japanese noodle counter. A pair of wooden chopsticks rests alongside. Soft window light across the bowl, real steam and restrained film grain. Medium close-up, horizontal crop, warm oak and deep ink tones. No people, identifiable venue, text, logos or watermark.
```

### vegetarian-table.jpg

```text
Use case: photorealistic-natural
Asset type: landscape editorial image for a London vegetarian dining guide
A natural editorial food photograph of a vegetarian sharing table with charred aubergine, lemony hummus, herbs, seasonal roasted vegetables and torn flatbread on mismatched ceramics. Oblique overhead angle, horizontal crop, soft daylight and tactile surfaces. Rich olive, brick red and warm cream accents. No meat, identifiable venue, text, logos or watermark.
```
