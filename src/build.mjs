import { mkdir, readFile, writeFile } from "node:fs/promises";
import { cuisines, neighbourhoods, restaurants } from "./directory.mjs";
import { unshownSponsors } from "./sponsors.mjs";
import {
  advertisePage, advertisePath, archivePage, areaPath, basePath, contactPage, contactPath, countLabel, cuisinePath, enquiryForm, escapeHtml,
  homeCuisineCards, homeNeighbourhoodCards, linkGroup, pageLayout, pairPath,
  restaurantDirectory, restaurantPage, restaurantPath, siteUrl
} from "./templates.mjs";

const root = new URL("../", import.meta.url);
const areaKeys = Object.keys(neighbourhoods);
const cuisineKeys = Object.keys(cuisines).sort(
  (a, b) => cuisines[a].name.localeCompare(cuisines[b].name, "en-GB")
);
const byArea = (area) => restaurants.filter((restaurant) => restaurant.area === area);
const byCuisine = (cuisine) => restaurants.filter((restaurant) => restaurant.cuisine === cuisine);
const byPair = (area, cuisine) => byArea(area).filter((restaurant) => restaurant.cuisine === cuisine);
// Neighbourhood x cuisine pages need at least this many restaurants (avoids thin pages)
const MIN_PAIR = 3;
const HOME_SHORTLIST = 60;
const HOME_AREA_CARDS = 12;
const hasPair = (area, cuisine) => byPair(area, cuisine).length >= MIN_PAIR;

// Data-driven intro copy, so every guide page describes what is actually on it
const listNames = (names) => names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.at(-1) : names[0] ?? "";
const topNames = (items, n = 3) => listNames(items.slice(0, n).map((item) => item.name));
// Generic styles read lower-case mid-sentence; national cuisines keep their capital
const lowerFirst = new Set(["cafes", "pubs-bars", "contemporary", "burgers-bbq", "fine-dining", "pizza", "seafood", "steak", "vegetarian", "european"]);
const inSentence = (k) => lowerFirst.has(k) ? cuisines[k].name[0].toLowerCase() + cuisines[k].name.slice(1) : cuisines[k].name;
const inArea = (name) => (name === "City of London" ? "the City of London" : name);
function topBy(items, key, label, n = 3) {
  const counts = new Map();
  for (const item of items) counts.set(item[key], (counts.get(item[key]) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => label(k));
}
function areaIntro(area) {
  const items = byArea(area);
  const name = inArea(neighbourhoods[area].name);
  const styles = topBy(items, "cuisine", inSentence);
  return items.length === 1
    ? items[0].description
    : `Our guide lists ${countLabel(items.length, "place")} to eat in ${name}, with ${listNames(styles)} the most common styles. Highly rated picks include ${topNames(items)}.`;
}
function areaNote(area) {
  const text = listNames(topBy(byArea(area), "cuisine", inSentence, 2)) + " lead the list";
  return text[0].toUpperCase() + text.slice(1);
}
function cuisineIntro(cuisine) {
  const items = byCuisine(cuisine);
  const where = topBy(items, "area", (k) => inArea(neighbourhoods[k].name));
  return `Our ${cuisines[cuisine].name} guide covers ${countLabel(items.length, "place")} across London, with the most in ${listNames(where)}. Highly rated picks include ${topNames(items)}.`;
}
function pairIntro(area, cuisine) {
  const items = byPair(area, cuisine);
  return `Our guide lists ${items.length} ${cuisines[cuisine].name} places in ${inArea(neighbourhoods[area].name)}, including ${topNames(items)}.`;
}
for (const area of areaKeys) neighbourhoods[area].note ??= areaNote(area);

const pages = new Map();
function addPage(path, html) {
  if (pages.has(path)) throw new Error("Duplicate page: " + path);
  pages.set(path, html);
}
// Neighbourhood and cuisine pages, which restaurants can sponsor
const guideTitles = [];
function addGuide(page) {
  guideTitles.push(page.title);
  addPage(page.path, archivePage(page));
}

// Named neighbourhoods first (largest first), then boroughs
const areaOrder = [...areaKeys].sort((a, b) =>
  Number(neighbourhoods[a].kind === "borough") - Number(neighbourhoods[b].kind === "borough")
  || byArea(b).length - byArea(a).length);

const homeTemplate = await readFile(new URL("home.template", import.meta.url), "utf8");
const homeParts = {
  restaurantCount: restaurants.length,
  areaCount: areaKeys.length,
  cuisineCount: cuisineKeys.length,
  restaurantDirectory: restaurantDirectory(restaurants.slice(0, HOME_SHORTLIST), "", { full: true }),
  neighbourhoodCards: homeNeighbourhoodCards(areaOrder.slice(0, HOME_AREA_CARDS), byArea),
  moreNeighbourhoods: `<div class="home-more-areas">
          <h3>More neighbourhoods and boroughs</h3>
          <ul class="browse-links">
            ${areaOrder.slice(HOME_AREA_CARDS).sort((a, b) => neighbourhoods[a].name.localeCompare(neighbourhoods[b].name, "en-GB"))
              .map((area) => `<li><a href="${areaPath(area)}"><span>${escapeHtml(neighbourhoods[area].name)}</span><span class="browse-links__count" aria-label="${countLabel(byArea(area).length, "restaurant")}">${byArea(area).length}</span></a></li>`).join("\n            ")}
          </ul>
        </div>`,
  cuisineCards: homeCuisineCards(cuisineKeys, byCuisine),
  enquiryForm: enquiryForm("Homepage")
};
const home = homeTemplate.replace(/\{\{(\w+)\}\}/g, (_, key) => {
  if (!Object.hasOwn(homeParts, key)) throw new Error("Unknown homepage field: " + key);
  return homeParts[key];
});

addPage("", pageLayout({
  path: "",
  title: "The London Table | London restaurant guide",
  description: "Find London restaurants by neighbourhood, cuisine, price and occasion. Explore restaurant profiles and local dining guides.",
  main: home
}));
addPage(contactPath, contactPage());

for (const [area, neighbourhood] of Object.entries(neighbourhoods)) {
  const items = byArea(area);
  const path = areaPath(area);
  const base = basePath(path);
  const availableCuisines = cuisineKeys.filter((cuisine) => hasPair(area, cuisine));
  const cuisineLinks = availableCuisines.map((cuisine) => ({
    label: cuisines[cuisine].name,
    path: pairPath(area, cuisine),
    count: byPair(area, cuisine).length
  }));
  const nearbyLinks = neighbourhood.nearby.map((nearby) => ({
    label: neighbourhoods[nearby].name,
    path: areaPath(nearby),
    count: byArea(nearby).length
  }));
  addGuide({
    path, type: "neighbourhood",
    title: "Restaurants in " + neighbourhood.name,
    description: areaIntro(area),
    breadcrumb: [{ label: "Neighbourhoods", path: "#neighbourhoods" }, { label: neighbourhood.name }],
    imageKey: neighbourhood.image,
    stats: [[items.length, "restaurant"], [new Set(items.map((item) => item.cuisine)).size, "cuisine"]],
    heading: "Where to eat in " + neighbourhood.name,
    items,
    before: linkGroup("Browse " + neighbourhood.name + " by cuisine", cuisineLinks, base),
    after: linkGroup("Nearby neighbourhoods", nearbyLinks, base)
  });

  for (const cuisine of availableCuisines) {
    const matched = byPair(area, cuisine);
    const pair = pairPath(area, cuisine);
    const food = cuisines[cuisine];
    const description = pairIntro(area, cuisine);
    const outsideAreaLinks = areaKeys
      .filter((other) => other !== area && hasPair(other, cuisine))
      .map((other) => ({ label: neighbourhoods[other].name, path: pairPath(other, cuisine), count: byPair(other, cuisine).length }));
    addGuide({
      path: pair, type: "intersection",
      title: `${food.name} restaurants in ${neighbourhood.name}`,
      description,
      breadcrumb: [{ label: neighbourhood.name, path }, { label: food.name }],
      imageKey: food.image,
      stats: [[matched.length, "restaurant"]],
      heading: `Where to eat ${food.name === "Vegetarian" ? "vegetarian" : food.name} in ${neighbourhood.name}`,
      items: matched,
      otherLinks: [
        { label: "All restaurants in " + neighbourhood.name, path },
        { label: food.name + " across London", path: cuisinePath(cuisine) }
      ],
      before: "",
      after: linkGroup("Other cuisines in " + neighbourhood.name, cuisineLinks.filter((link) => link.path !== pair), basePath(pair))
        + linkGroup(food.name + " in other neighbourhoods", outsideAreaLinks, basePath(pair))
    });
  }
}

for (const [cuisine, food] of Object.entries(cuisines)) {
  const items = byCuisine(cuisine);
  const path = cuisinePath(cuisine);
  const base = basePath(path);
  const areas = areaKeys.filter((area) => byPair(area, cuisine).length);
  const pairAreas = areas.filter((area) => hasPair(area, cuisine));
  const areaLinks = pairAreas.map((area) => ({
    label: neighbourhoods[area].name,
    path: pairPath(area, cuisine),
    count: byPair(area, cuisine).length
  }));
  addGuide({
    path, type: "cuisine",
    title: food.name + " restaurants in London",
    description: cuisineIntro(cuisine),
    breadcrumb: [{ label: "Cuisines", path: "#cuisines" }, { label: food.name }],
    imageKey: food.image,
    stats: [[items.length, "restaurant"], [areas.length, "neighbourhood"]],
    heading: food.name + " places to try",
    items,
    before: linkGroup(food.name + " by neighbourhood", areaLinks, base),
    after: linkGroup("Explore other cuisines", cuisineKeys
      .filter((key) => key !== cuisine)
      .map((key) => ({ label: cuisines[key].name, path: cuisinePath(key), count: byCuisine(key).length })), base)
  });
}
addPage(advertisePath, advertisePage(guideTitles.sort((a, b) => a.localeCompare(b, "en-GB"))));

// A paid spot that isn't showing needs attention. The build carries on so the rest of the site still
// updates; the daily workflow then runs --check-sponsors, which fails and emails the owner.
const unshown = unshownSponsors();
for (const { restaurant, page } of unshown) {
  console.error(`Sponsored listing not showing: ${restaurant} isn't listed on ${page}, or that page no longer exists.`);
}
if (process.argv.includes("--check-sponsors")) process.exit(unshown.length ? 1 : 0);

for (const restaurant of restaurants) {
  const { area, cuisine } = restaurant;
  const related = byArea(area).filter((item) => item !== restaurant)
    .sort((a, b) => Number(b.cuisine === cuisine) - Number(a.cuisine === cuisine))
    .slice(0, 3);
  const browseLinks = [
    { label: "All restaurants in " + neighbourhoods[area].name, path: areaPath(area) },
    ...(hasPair(area, cuisine) ? [{ label: cuisines[cuisine].name + " in " + neighbourhoods[area].name, path: pairPath(area, cuisine) }] : []),
    { label: cuisines[cuisine].name + " across London", path: cuisinePath(cuisine) }
  ];
  addPage(restaurantPath(restaurant), restaurantPage(restaurant, related, browseLinks));
}

// Removed restaurants (closed, or gone from Google for 3 months): a small redirect page keeps
// the old URL working and sends visitors to the neighbourhood. Not listed in the sitemap.
const state = JSON.parse(await readFile(new URL("data/places.json", import.meta.url), "utf8"));
const redirects = new Map();
for (const [slug, gone] of Object.entries(state.removed ?? {})) {
  const path = `restaurant/${slug}/`;
  if (pages.has(path)) continue;
  const target = gone.area && neighbourhoods[gone.area] ? areaPath(gone.area) : "";
  const label = target ? "restaurants in " + neighbourhoods[gone.area].name : "the London Table homepage";
  redirects.set(path, `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(gone.name ?? "This restaurant")} is no longer listed | The London Table</title>
  <meta name="robots" content="noindex">
  <link rel="canonical" href="${siteUrl}${target}">
  <meta http-equiv="refresh" content="0; url=${basePath(path)}${target}">
</head>
<body>
  <p>${escapeHtml(gone.name ?? "This restaurant")} is no longer in the guide. <a href="${basePath(path)}${target}">See ${escapeHtml(label)}</a>.</p>
</body>
</html>
`);
}

await Promise.all([...pages, ...redirects].map(async ([path, html]) => {
  const directory = new URL(path || "./", root);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL("index.html", directory), html, "utf8");
}));

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages.keys()].map((path) => `  <url><loc>${escapeHtml(siteUrl + path)}</loc></url>`).join("\n")}
</urlset>\n`;
await writeFile(new URL("sitemap.xml", root), sitemap, "utf8");
console.log(`Built ${pages.size} pages for ${countLabel(restaurants.length, "restaurant")}`
  + (redirects.size ? ` and ${redirects.size} redirects for removed restaurants.` : "."));
