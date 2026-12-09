import { mkdir, readFile, writeFile } from "node:fs/promises";
import { cuisines, neighbourhoods, restaurants } from "./directory.mjs";
import {
  archivePage, areaPath, basePath, countLabel, cuisinePath, escapeHtml,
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

const pages = new Map();
function addPage(path, html) {
  if (pages.has(path)) throw new Error("Duplicate page: " + path);
  pages.set(path, html);
}

const homeTemplate = await readFile(new URL("home.template", import.meta.url), "utf8");
const homeParts = {
  restaurantCount: restaurants.length,
  areaCount: areaKeys.length,
  cuisineCount: cuisineKeys.length,
  restaurantDirectory: restaurantDirectory(restaurants, "", { full: true }),
  neighbourhoodCards: homeNeighbourhoodCards(areaKeys, byArea),
  cuisineCards: homeCuisineCards(cuisineKeys, byCuisine)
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

for (const [area, neighbourhood] of Object.entries(neighbourhoods)) {
  const items = byArea(area);
  const path = areaPath(area);
  const base = basePath(path);
  const availableCuisines = cuisineKeys.filter((cuisine) => byPair(area, cuisine).length);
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
  addPage(path, archivePage({
    path, type: "neighbourhood",
    title: "Restaurants in " + neighbourhood.name,
    description: neighbourhood.description,
    breadcrumb: [{ label: "Neighbourhoods", path: "#neighbourhoods" }, { label: neighbourhood.name }],
    imageKey: neighbourhood.image,
    stats: [[items.length, "restaurant"], [availableCuisines.length, "cuisine"]],
    heading: "Where to eat in " + neighbourhood.name,
    items,
    before: linkGroup("Browse " + neighbourhood.name + " by cuisine", cuisineLinks, base),
    after: linkGroup("Nearby neighbourhoods", nearbyLinks, base)
  }));

  for (const cuisine of availableCuisines) {
    const matched = byPair(area, cuisine);
    const pair = pairPath(area, cuisine);
    const food = cuisines[cuisine];
    const description = matched.length > 1
      ? food.description
      : matched[0].description;
    const outsideAreaLinks = areaKeys
      .filter((other) => other !== area && byPair(other, cuisine).length)
      .map((other) => ({ label: neighbourhoods[other].name, path: pairPath(other, cuisine), count: byPair(other, cuisine).length }));
    addPage(pair, archivePage({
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
    }));
  }
}

for (const [cuisine, food] of Object.entries(cuisines)) {
  const items = byCuisine(cuisine);
  const path = cuisinePath(cuisine);
  const base = basePath(path);
  const areas = areaKeys.filter((area) => byPair(area, cuisine).length);
  const areaLinks = areas.map((area) => ({
    label: neighbourhoods[area].name,
    path: pairPath(area, cuisine),
    count: byPair(area, cuisine).length
  }));
  addPage(path, archivePage({
    path, type: "cuisine",
    title: food.name + " restaurants in London",
    description: food.description,
    breadcrumb: [{ label: "Cuisines", path: "#cuisines" }, { label: food.name }],
    imageKey: food.image,
    stats: [[items.length, "restaurant"], [areas.length, "neighbourhood"]],
    heading: food.name + " places to try",
    items,
    before: linkGroup(food.name + " by neighbourhood", areaLinks, base),
    after: linkGroup("Explore other cuisines", cuisineKeys
      .filter((key) => key !== cuisine)
      .map((key) => ({ label: cuisines[key].name, path: cuisinePath(key), count: byCuisine(key).length })), base)
  }));
}

for (const restaurant of restaurants) {
  const { area, cuisine } = restaurant;
  const related = byArea(area).filter((item) => item !== restaurant)
    .sort((a, b) => Number(b.cuisine === cuisine) - Number(a.cuisine === cuisine))
    .slice(0, 3);
  const browseLinks = [
    { label: "All restaurants in " + neighbourhoods[area].name, path: areaPath(area) },
    { label: cuisines[cuisine].name + " in " + neighbourhoods[area].name, path: pairPath(area, cuisine) },
    { label: cuisines[cuisine].name + " across London", path: cuisinePath(cuisine) }
  ];
  addPage(restaurantPath(restaurant), restaurantPage(restaurant, related, browseLinks));
}

await Promise.all([...pages].map(async ([path, html]) => {
  const directory = new URL(path || "./", root);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL("index.html", directory), html, "utf8");
}));

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages.keys()].map((path) => `  <url><loc>${escapeHtml(siteUrl + path)}</loc></url>`).join("\n")}
</urlset>\n`;
await writeFile(new URL("sitemap.xml", root), sitemap, "utf8");
console.log(`Built ${pages.size} pages for ${countLabel(restaurants.length, "restaurant")}.`);
