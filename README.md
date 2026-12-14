# The London Table

The directory is published from the root of the `main` branch on GitHub Pages. Its published files are plain HTML, CSS and JavaScript.

## Edit the directory

Edit restaurants, neighbourhoods and cuisines in `src/directory.mjs`. The shared layouts are in `src/templates.mjs` and the homepage sections are in `src/home.template`.

Run `node src/build.mjs` from the repository root to regenerate the pages and sitemap, then commit the generated files alongside the source changes.

## Google Maps restaurants (updated monthly)

The `.github/workflows/refresh.yml` workflow runs at 06:00 UTC on the 18th of each month, the day after the SerpAPI free allowance of 250 searches renews. You can also start it from the Actions tab. Each run does the following:

1. `scripts/refresh/collect.py` runs the core Google Maps searches through SerpAPI: 33 boroughs, 42 neighbourhoods and 25 cuisines. It spends the spare searches on a rotating pool of extra areas and cuisines, and checks the remaining balance first so it never goes over.
2. `scripts/refresh/merge.py` merges the results into `src/data/places.json`, the committed state file:
   - New places are added if they have a rating and pass the filters in `scripts/refresh/filters.py`, which remove fast-food, coffee and casual-dining chains. Acclaimed restaurant groups stay in.
   - Known places get updated ratings, hours, phones and websites.
   - A place is removed when Google marks it permanently closed, or when the searches that found it miss it for 3 months in a row.
3. `scripts/import_maps.py` rebuilds `src/data/maps.json`. Existing restaurants keep their slugs, so URLs never change, and removed slugs are never reused.
4. `node src/build.mjs` rebuilds every page. A removed restaurant's old URL becomes a redirect page to its neighbourhood (noindex, not in the sitemap).
5. The workflow commits and pushes to `main`, which publishes the site, and opens an issue with the month's summary: new, updated and removed places.

Safety checks:
- A run within 7 days of the previous one is skipped.
- A merge that would remove more than 120 places stops without saving anything.
- If no searches are left, nothing changes.

The workflow needs the `SERPAPI_KEY` repository secret.

### How the data becomes pages

Hand-written restaurants in `src/directory.mjs` keep their editor's notes, price bands and "good for" tags, and always appear first.

- **Neighbourhood:** the nearest named neighbourhood within its radius. Otherwise the London borough, looked up from the postcode on postcodes.io.
- **Cuisine:** taken from the Google type. Generic types fall back to the cuisine search the place was found by, then to "Modern & international".
- **Descriptions:** factual sentences built from the data, covering street, area, opening days and accessibility. No Google review text is used.
- **Order:** a Bayesian rating score, so 4.8 from 5,000 reviews outranks 5.0 from 12.

Neighbourhood × cuisine pages are built only when they hold at least 3 restaurants (`MIN_PAIR` in `src/build.mjs`). The homepage shows the top 60 (`HOME_SHORTLIST`) and 12 neighbourhood cards (`HOME_AREA_CARDS`). The build does not delete old pages, so clear `restaurant/`, `cuisine/` and `neighbourhoods/` before a full rebuild, as the workflow does.

## Enquiry forms

The homepage section and `contact/` share `enquiryForm()` in `src/templates.mjs`. Both post to the Formspree form "The London Table Enquiry" (`enquiryEndpoint`), which emails the site owner. Change the recipient in Formspree, not in the code.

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
