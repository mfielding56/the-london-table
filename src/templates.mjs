import { cuisines, images, neighbourhoods } from "./directory.mjs";
import { sponsorFor, sponsorPrices } from "./sponsors.mjs";

export const siteUrl = "https://bestrestaurantsinlondon.co.uk/";
// Formspree form that emails enquiries to the site owner. Change the recipient in Formspree, not here.
export const enquiryEndpoint = "https://formspree.io/f/xgayabrn";
export const contactPath = "contact/";
export const advertisePath = "advertise/";
export const areaPath = (area) => `neighbourhoods/${area}/`;
export const cuisinePath = (cuisine) => `cuisine/${cuisine}/`;
export const pairPath = (area, cuisine) => `${areaPath(area)}${cuisine}/`;
export const restaurantPath = (restaurant) => `restaurant/${restaurant.slug}/`;
export const basePath = (path) => "../".repeat(path.split("/").filter(Boolean).length);
export const countLabel = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

const e = escapeHtml;
// "020 3478 6726" or "+44 20 3478 6726" -> "+442034786726"
const telLink = (phone) => {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits.startsWith("+") ? digits : digits.startsWith("0") ? "+44" + digits.slice(1) : "+" + digits;
};
const priceLabels = ["", "Inexpensive", "Moderate", "Higher spend", "Special-occasion spend"];
const priceSymbols = (price) => "£".repeat(price);
const moods = ["Date night", "Groups", "Quick bite", "Solo-friendly", "Special occasion"];
const searchIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><circle cx="11" cy="11" r="7"></circle><path d="m16.2 16.2 4 4"></path></svg>';

export function pageLayout({ path, title, description, main, imageKey = "table", structuredData }) {
  const base = basePath(path);
  const home = base || "./";
  const brand = '<span class="brand-mark" aria-hidden="true">LT</span><span class="brand-name">The London Table</span>';
  const cuisinesLink = `${base}#cuisines`;
  const nav = `
    <a href="${base}#directory">Restaurants</a>
    <a href="${base}#neighbourhoods">Neighbourhoods</a>
    <a href="${cuisinesLink}">Cuisines</a>
    <a href="${base}#guides">Mini guides</a>`;
  const jsonLd = structuredData
    ? `\n  <script type="application/ld+json">${JSON.stringify(structuredData).replaceAll("<", "\\u003c")}</script>`
    : "";

  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#17231d">
  <title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  <link rel="canonical" href="${siteUrl}${path}">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${siteUrl}${path}">
  <meta property="og:image" content="${siteUrl}assets/${images[imageKey].file}">
  <link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${base}styles.css">
  <link rel="stylesheet" href="${base}directory.css">
  <script src="${base}app.js" defer></script>${jsonLd}
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to the guide</a>
  <div class="edition-bar" id="top">
    <div class="shell edition-bar__inner">
      <span>London restaurant guide</span>
      <span class="edition-bar__right">Independent selections · ads always labelled</span>
    </div>
  </div>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="brand" href="${home}" aria-label="The London Table home">${brand}</a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="Toggle navigation">
        <span aria-hidden="true"></span><span aria-hidden="true"></span>
      </button>
      <nav class="primary-nav" id="primary-nav" aria-label="Primary navigation">${nav}
    <a href="${base}${contactPath}">Contact</a>
      </nav>
      <a class="header-cta" href="${base}#directory">Find a table</a>
    </div>
  </header>

  ${main}

  <footer class="site-footer">
    <div class="shell footer-grid">
      <div>
        <a class="brand brand--footer" href="${home}">${brand}</a>
        <p>A focused way to find your next London meal.</p>
      </div>
      <div class="footer-links">
        <div><p>Explore</p>${nav}</div>
        <div><p>About</p><a href="${base}#method">How it works</a><a href="${base}#faq-title">Dining questions</a><a href="${base}${contactPath}">Contact us</a><a href="${base}${advertisePath}">Advertise your restaurant</a></div>
      </div>
    </div>
    <div class="shell footer-bottom">
      <p>© <span id="year">2026</span> The London Table.</p>
      <a href="#top">Back to top</a>
    </div>
  </footer>
</body>
</html>\n`.replace(/[ \t]+$/gm, "");
}

function breadcrumbs(base, items) {
  return `<nav class="breadcrumbs shell" aria-label="Breadcrumb">
    <ol>
      <li><a href="${base || "./"}">Home</a></li>
      ${items.map(({ label, path }) => path
        ? `<li><a href="${base}${path}">${e(label)}</a></li>`
        : `<li aria-current="page">${e(label)}</li>`).join("\n      ")}
    </ol>
  </nav>`;
}

function editorialImage(base, key) {
  const image = images[key];
  return `<figure class="editorial-image">
    <img src="${base}assets/${image.file}" alt="${e(image.alt)}" fetchpriority="high">
    <figcaption>${e(image.caption)}</figcaption>
  </figure>`;
}

function restaurantCard(restaurant, base, compact) {
  const { name, area, cuisine, style, price, vibes = [], description, address, note } = restaurant;
  const areaName = neighbourhoods[area].name;
  const searchText = [name, areaName, cuisines[cuisine].name, style, description, address, ...vibes].join(" ");
  const detailsPath = base + restaurantPath(restaurant);
  return `<article class="restaurant-card${compact ? " restaurant-card--compact" : ""}" data-restaurant
      data-name="${e(name)}" data-neighbourhood="${area}" data-cuisine="${cuisine}" data-price="${price ?? ""}"
      data-moods="${e(vibes.join("|"))}" data-search="${e(searchText)}">
    <div class="restaurant-card__top">
      <p class="restaurant-card__area"><a href="${base}${areaPath(area)}">${e(areaName)}</a>
        <span aria-hidden="true">·</span> <a href="${base}${cuisinePath(cuisine)}">${e(style)}</a></p>
      ${price ? `<span class="restaurant-card__price" aria-label="${priceLabels[price]}">${priceSymbols(price)}</span>` : ""}
    </div>
    <h3><a class="restaurant-card__name" href="${detailsPath}">${e(name)}</a></h3>
    <p class="restaurant-card__description">${e(description)}</p>
    ${vibes.length ? `<div class="restaurant-card__tags">${vibes.map((vibe) => `<span class="restaurant-card__tag">${e(vibe)}</span>`).join("")}</div>` : ""}
    <div class="restaurant-card__footer">
      ${compact || !note
        ? `<p class="restaurant-card__address">${e(address)}</p>`
        : `<p class="restaurant-card__note">${e(note)}</p>`}
      <a class="card-detail-button" href="${detailsPath}" aria-label="View details for ${e(name)}">View details</a>
    </div>
  </article>`;
}

function selectField(name, label, options, className = "") {
  return `<div class="select-wrap ${className}">
    <label for="${name}Filter">${label}</label>
    <select id="${name}Filter" name="${name}">
      ${options.map(([value, text]) => `<option value="${e(value)}">${e(text)}</option>`).join("")}
    </select>
  </div>`;
}

function taxonomyOptions(taxonomy) {
  return Object.entries(taxonomy)
    .sort(([, a], [, b]) => a.name.localeCompare(b.name, "en-GB"))
    .map(([key, { name }]) => [key, name]);
}

export function restaurantDirectory(items, base, { full = false } = {}) {
  if (!full && items.length === 1) {
    return `<div class="restaurant-grid restaurant-grid--compact">${restaurantCard(items[0], base, true)}</div>`;
  }
  const placeLabel = countLabel(items.length, "restaurant");
  const prices = [...new Set(items.map(({ price }) => price).filter(Boolean))].sort((a, b) => a - b);
  const showPrice = prices.length > 1 && prices.length === new Set(items.map(({ price }) => price)).size;
  const priceField = showPrice
    ? selectField("price", "Price", [["", "Any price"], ...prices.map((price) => [price, priceSymbols(price)])], "select-wrap--small")
    : "";
  const sort = selectField("sort", "Sort by", [
    ["editorial", "Editor’s order"],
    ["name", "Name A–Z"],
    ...(showPrice ? [["price-low", "Price: low first"], ["price-high", "Price: high first"]] : [])
  ]);
  const layoutClass = full ? " directory-tool--full" : showPrice ? " directory-tool--with-price" : "";
  return `<div class="directory-tool${layoutClass}" data-directory>
    <form class="filter-panel" data-directory-controls data-enhanced hidden aria-label="Filter restaurants">
      <div class="filter-panel__top">
        <div class="filter-search">
          <label for="searchInput">Search restaurants</label>
          <div class="filter-search__field">${searchIcon}<input id="searchInput" name="search" type="search" autocomplete="off" placeholder="Name, cuisine or area"></div>
        </div>
        ${full ? selectField("neighbourhood", "Neighbourhood", [["", "All neighbourhoods"], ...taxonomyOptions(neighbourhoods)]) : ""}
        ${full ? selectField("cuisine", "Cuisine", [["", "All cuisines"], ...taxonomyOptions(cuisines)]) : ""}
        ${priceField}
        ${full ? "" : sort}
      </div>
      ${full ? `<div class="filter-panel__bottom">
        <span class="filter-label">Good for</span>
        <div class="mood-filters" role="group" aria-label="Filter by occasion">
          ${moods.map((mood) => `<button type="button" class="filter-chip" data-mood="${e(mood)}" aria-pressed="false">${e(mood)}</button>`).join("")}
        </div>
        <button class="clear-button" type="button" data-clear-filters>Clear filters</button>
      </div>` : ""}
    </form>
    <div class="results-bar">
      <p data-results-count role="status">${placeLabel}</p>
      ${full ? `<div class="sort-wrap" data-enhanced hidden>${sort}</div>` : '<button type="button" class="clear-button" data-clear-filters data-enhanced hidden>Clear filters</button>'}
    </div>
    <div class="restaurant-grid${full ? "" : " restaurant-grid--compact"}" data-restaurant-grid>
      ${items.map((restaurant) => restaurantCard(restaurant, base, !full)).join("\n      ")}
    </div>
    <div class="empty-state" data-empty-state hidden>
      <p class="empty-state__title">No restaurants match your filters.</p>
      <button type="button" class="button button--ink" data-clear-filters>Show all restaurants</button>
    </div>
  </div>`;
}

export function homeNeighbourhoodCards(orderedAreas, restaurantsInArea) {
  const styles = { soho: " neighbourhood-card--wide", hackney: " neighbourhood-card--lime", farringdon: " neighbourhood-card--farringdon" };
  return orderedAreas.map((area) => `<a class="neighbourhood-card${styles[area] ?? ""}" href="${areaPath(area)}">
      <span class="neighbourhood-card__count">${countLabel(restaurantsInArea(area).length, "restaurant")}</span>
      <span class="neighbourhood-card__name">${e(neighbourhoods[area].name)}</span>
      <span class="neighbourhood-card__note">${e(neighbourhoods[area].note)}</span>
    </a>`).join("\n    ");
}

export function homeCuisineCards(orderedCuisines, restaurantsInCuisine) {
  return orderedCuisines.map((cuisine) => `<a class="cuisine-card${cuisine === "vegetarian" ? " cuisine-card--lime" : ""}" href="${cuisinePath(cuisine)}">
      <span>${e(cuisines[cuisine].name)}</span>
      <span>${countLabel(restaurantsInCuisine(cuisine).length, "restaurant")}</span>
    </a>`).join("\n    ");
}

export function linkGroup(title, links, base) {
  if (!links.length) return "";
  return `<section class="browse-group">
    <h2>${e(title)}</h2>
    <ul class="browse-links">
      ${links.map(({ label, path, count }) => `<li><a href="${base}${path}"><span>${e(label)}</span>${count === undefined ? "" : `<span class="browse-links__count" aria-label="${countLabel(count, "restaurant")}">${count}</span>`}</a></li>`).join("\n      ")}
    </ul>
  </section>`;
}

const enquiryTopics = [
  "General question", "Suggest a restaurant", "Correct a listing", "I run a listed restaurant", "Press or partnerships"
];

// `details` replaces the topic menu with other fields
export function enquiryForm(source, { details, messageLabel = "Your message", messageRequired = true, button = "Send enquiry" } = {}) {
  return `<form class="enquiry-form" action="${enquiryEndpoint}" method="post" data-enquiry-form>
    <input type="hidden" name="_subject" value="London Table enquiry (${e(source)})">
    <input type="hidden" name="source" value="${e(source)}">
    <div class="enquiry-form__trap" aria-hidden="true"><label>Leave this empty <input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label></div>
    <div class="enquiry-form__row">
      <div class="enquiry-field">
        <label for="enquiryName">Your name</label>
        <input id="enquiryName" name="name" type="text" required maxlength="100" autocomplete="name">
      </div>
      <div class="enquiry-field">
        <label for="enquiryEmail">Email address</label>
        <input id="enquiryEmail" name="email" type="email" required maxlength="200" autocomplete="email">
      </div>
    </div>
    ${details ?? `<div class="enquiry-field select-wrap">
      <label for="enquiryTopic">What is it about?</label>
      <select id="enquiryTopic" name="topic">
        ${enquiryTopics.map((topic) => `<option>${e(topic)}</option>`).join("")}
      </select>
    </div>`}
    <div class="enquiry-field">
      <label for="enquiryMessage">${e(messageLabel)}</label>
      <textarea id="enquiryMessage" name="message" rows="6"${messageRequired ? " required" : ""} maxlength="5000"></textarea>
    </div>
    <button class="button button--coral" type="submit">${e(button)}</button>
    <p class="enquiry-form__status" data-enquiry-status role="status"></p>
    <p class="enquiry-form__privacy">We use your details to deal with your enquiry. The form is delivered by <a href="https://formspree.io/legal/privacy-policy/" rel="nofollow">Formspree</a>.</p>
  </form>`;
}

export function contactPage() {
  const path = contactPath;
  const base = basePath(path);
  const description = "Contact The London Table to suggest a restaurant, correct a listing or ask a question about our London restaurant guide.";
  const main = `<main id="main-content">
    ${breadcrumbs(base, [{ label: "Contact us" }])}
    <div class="shell contact-layout">
      <section class="contact-intro" aria-labelledby="page-title">
        <h1 id="page-title">Contact us</h1>
        <p class="contact-intro__lead">Suggest a restaurant, correct a listing or ask us about the guide.</p>
        <dl class="contact-notes">
          <div><dt>Correcting a listing</dt><dd>Include the restaurant’s name and the detail that needs changing.</dd></div>
          <div><dt>Suggesting a restaurant</dt><dd>Tell us its name, where it is and what to order. Listings are free, and nobody can pay to change the order.</dd></div>
          <div><dt>Booking a table</dt><dd>We can’t take bookings. Please contact the restaurant directly, using the details on its page.</dd></div>
        </dl>
      </section>
      ${enquiryForm("Contact page")}
    </div>
  </main>`;
  return pageLayout({
    path, title: "Contact us | The London Table", description, main,
    structuredData: { "@context": "https://schema.org", "@type": "ContactPage", name: "Contact The London Table", description, url: siteUrl + path }
  });
}

export function advertisePage(guideTitles) {
  const path = advertisePath;
  const base = basePath(path);
  const description = "Sponsor a neighbourhood or cuisine page on The London Table and put your restaurant above the list, in a labelled spot.";
  const details = `<div class="enquiry-field">
      <label for="sponsorRestaurant">Restaurant name</label>
      <input id="sponsorRestaurant" name="restaurant" type="text" required maxlength="150" autocomplete="organization">
    </div>
    <div class="enquiry-field">
      <label for="sponsorPage">Page to sponsor</label>
      <input id="sponsorPage" name="page" type="text" required maxlength="150" list="sponsorPages" autocomplete="off" placeholder="Steak restaurants in Soho">
      <datalist id="sponsorPages">${guideTitles.map((title) => `<option value="${e(title)}"></option>`).join("")}</datalist>
    </div>`;
  const main = `<main id="main-content">
    ${breadcrumbs(base, [{ label: "Advertise your restaurant" }])}
    <div class="shell contact-layout">
      <section class="contact-intro" aria-labelledby="page-title">
        <h1 id="page-title">Put your restaurant first</h1>
        <p class="contact-intro__lead">Sponsor a neighbourhood or cuisine page and your restaurant appears above the list.</p>
        <dl class="contact-notes">
          <div><dt>What you get</dt><dd>The only sponsored spot on the page, with your own message, a photo and a link to your booking page or website.</dd></div>
          <div><dt>Which pages you can sponsor</dt><dd>Any page that already lists your restaurant. If you’re not in the guide yet, <a href="${base}${contactPath}">suggest it for free</a>.</dd></div>
          <div><dt>What stays the same</dt><dd>The spot is labelled as an ad. Your normal listing keeps its place in the list, and nobody can pay to change that order.</dd></div>
          <div><dt>How to book</dt><dd>Send the form. We’ll check the page is free and email you the dates and a payment link. You pay nothing until then.</dd></div>
        </dl>
        <h2 class="sponsor-prices__title">Prices</h2>
        <dl class="contact-notes sponsor-prices">
          ${sponsorPrices.map(({ name, example, price }) => `<div><dt>${e(name)}</dt><dd>For example, “${e(example)}”</dd><dd class="sponsor-prices__price">${e(price ?? "Price on request")}</dd></div>`).join("\n          ")}
        </dl>
      </section>
      ${enquiryForm("Sponsored listing", {
        details, messageLabel: "Preferred dates or questions (optional)", messageRequired: false, button: "Request this spot"
      })}
    </div>
  </main>`;
  return pageLayout({ path, title: "Advertise your restaurant | The London Table", description, main });
}

function sponsoredListing({ restaurant, message, bookingUrl, image, imageAlt }, base) {
  const { name, area, style, description, address, website } = restaurant;
  const link = bookingUrl ?? website;
  return `<aside class="sponsored${image ? " sponsored--photo" : ""}" aria-label="Sponsored listing">
        <div class="sponsored__body">
          <p class="sponsored__label"><span>Ad</span> Sponsored listing</p>
          <h3><a href="${base}${restaurantPath(restaurant)}">${e(name)}</a></h3>
          <p class="sponsored__meta">${e(neighbourhoods[area].name)} · ${e(style)}</p>
          <p class="sponsored__message">${e(message ?? description)}</p>
          <p class="sponsored__address">${e(address)}</p>
          <div class="sponsored__actions">
            ${link ? `<a class="button button--ink" href="${e(link)}" rel="sponsored nofollow">${bookingUrl ? "Book a table" : "Visit website"}</a>` : ""}
            <a class="text-link" href="${base}${restaurantPath(restaurant)}">View details</a>
          </div>
        </div>
        ${image ? `<img src="${base}assets/sponsors/${e(image)}" alt="${e(imageAlt)}">` : ""}
      </aside>`;
}

// Shown while a page has no sponsor. The page title travels in the hash, so there are no extra URLs to crawl.
function sponsorInvite(title, type, base) {
  const price = sponsorPrices.find((item) => item.type === type)?.price;
  return `<aside class="sponsor-invite" aria-label="Advertise here">
          <p><strong>Your restaurant could be here.</strong> Sponsor this page${price ? ` for ${e(price)}` : ""}.</p>
          <a class="button button--ink" href="${base}${advertisePath}#page=${encodeURIComponent(title)}">Sponsor this page</a>
        </aside>`;
}

export function archivePage({ path, type, title, description, breadcrumb, imageKey, stats, before, after, heading, items, otherLinks = [] }) {
  const base = basePath(path);
  const sponsor = sponsorFor(path, items);
  const headerStyle = `archive-hero--${type}${imageKey ? " archive-hero--illustrated" : ""}`;
  const main = `<main id="main-content">
    ${breadcrumbs(base, breadcrumb)}
    <section class="archive-hero ${headerStyle} shell" aria-labelledby="page-title">
      <div class="archive-hero__body">
        <h1 id="page-title">${e(title)}</h1>
        <p class="archive-hero__intro">${e(description)}</p>
        <dl class="archive-stats">
          ${stats.map(([number, label]) => `<div><dt>${number}</dt><dd>${e(number === 1 ? label : label + "s")}</dd></div>`).join("")}
        </dl>
        ${otherLinks.length ? `<nav class="archive-hero__links" aria-label="Related guides">${otherLinks.map(({ label, path }) => `<a class="text-link" href="${base}${path}">${e(label)}</a>`).join("")}</nav>` : ""}
      </div>
      ${imageKey ? editorialImage(base, imageKey) : ""}
    </section>

    <div class="shell archive-content">
      ${before}
      <section class="archive-results" id="places" aria-labelledby="places-title">
        <h2 id="places-title">${e(heading)}</h2>
        ${sponsor ? sponsoredListing(sponsor, base) : sponsorInvite(title, type, base)}
        ${restaurantDirectory(items, base)}
      </section>
      ${after}
    </div>
  </main>`;
  return pageLayout({ path, title: title + " | The London Table", description, imageKey, main });
}

export function restaurantPage(restaurant, related, browseLinks) {
  const { name, area, cuisine, style, price, description, vibes = [], note, address, website, phone, hours, hoursLabel, visit, access = [], lat, lng } = restaurant;
  const path = restaurantPath(restaurant);
  const base = basePath(path);
  const areaName = neighbourhoods[area].name;
  const imageKey = restaurant.image ?? "table";
  const directions = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(name + " " + address);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name,
    description,
    url: siteUrl + path,
    ...(website ? { sameAs: website } : {}),
    servesCuisine: style,
    ...(price ? { priceRange: priceSymbols(price) } : {}),
    address: { "@type": "PostalAddress", streetAddress: address, addressLocality: "London", addressCountry: "GB" },
    ...(lat ? { geo: { "@type": "GeoCoordinates", latitude: lat, longitude: lng } } : {}),
    ...(phone ? { telephone: telLink(phone) } : {})
  };
  const main = `<main id="main-content">
    ${breadcrumbs(base, [{ label: areaName, path: areaPath(area) }, { label: name }])}
    <section class="profile-hero shell" aria-labelledby="page-title">
      <div class="profile-hero__body">
        <p class="profile-hero__location"><a href="${base}${areaPath(area)}">${e(areaName)}</a> <span aria-hidden="true">/</span> <a href="${base}${cuisinePath(cuisine)}">${e(style)}</a></p>
        <h1 id="page-title">${e(name)}</h1>
        <p class="profile-hero__description">${e(description)}</p>
        <div class="profile-hero__actions">
          ${website ? `<a class="button button--light" href="${e(website)}" rel="nofollow">Official website</a>` : ""}
          <a class="button button--outline-light" href="${e(directions)}">Directions</a>
        </div>
      </div>
      ${editorialImage(base, imageKey)}
    </section>

    <div class="shell profile-content">
      <div class="profile-columns">
        <section class="profile-note" aria-labelledby="profile-note-title">
          <h2 id="profile-note-title">${note ? "Editor’s tip" : "At a glance"}</h2>
          ${note ? `<p>${e(note)}</p>` : ""}
          <dl class="profile-facts">
            <div><dt>Cuisine</dt><dd><a href="${base}${cuisinePath(cuisine)}">${e(cuisines[cuisine].name)}</a></dd></div>
            <div><dt>Neighbourhood</dt><dd><a href="${base}${areaPath(area)}">${e(areaName)}</a></dd></div>
            ${price ? `<div><dt>Price band</dt><dd>${priceSymbols(price)} <span>· ${priceLabels[price]}</span></dd></div>` : ""}
            ${vibes.length ? `<div><dt>Good for</dt><dd>${vibes.map(e).join(" · ")}</dd></div>` : ""}
            ${access.length ? `<div><dt>Accessibility</dt><dd>${access.map(e).join(" · ")}</dd></div>` : ""}
          </dl>
        </section>
        <section class="visit-card" aria-labelledby="visit-title">
          <h2 id="visit-title">Plan your visit</h2>
          <address>${e(address)}</address>
          ${phone ? `<a class="visit-card__phone" href="tel:${telLink(phone)}">${e(phone)}</a>` : ""}
          ${visit ? `<p>${e(visit)}</p>` : ""}
          ${hours ? `<div class="visit-hours">
            <h3>${e(hoursLabel ?? "Regular opening hours")}</h3>
            <dl>${hours.map(([day, times]) => `<div><dt>${e(day)}</dt><dd>${e(times)}</dd></div>`).join("")}</dl>
          </div>` : ""}
          <p class="visit-card__small">${website
            ? `Check the <a href="${e(website)}" rel="nofollow">restaurant’s website</a> for current hours, menus and booking details.`
            : "Hours and details can change, so check with the restaurant before you go."}</p>
        </section>
      </div>
      ${related.length ? `<section class="related-restaurants" aria-labelledby="related-title">
        <h2 id="related-title">More in ${e(areaName)}</h2>
        <div class="restaurant-grid restaurant-grid--compact">${related.map((item) => restaurantCard(item, base, true)).join("")}</div>
      </section>` : ""}
      ${linkGroup("Keep exploring", browseLinks, base)}
    </div>
  </main>`;
  return pageLayout({
    path,
    title: `${name}, ${areaName} | The London Table`,
    description,
    imageKey,
    structuredData,
    main
  });
}
