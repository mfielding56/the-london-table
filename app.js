const restaurants = [
  {
    rank: 1,
    name: "Mountain",
    area: "Soho",
    cuisine: "Basque & wood fire",
    price: "£££",
    vibes: ["Date night", "Groups", "Special occasion"],
    description: "Wood-fired cooking with Welsh and Spanish influence in a big-hearted Soho dining room.",
    note: "Go hungry and order for the table.",
    address: "16–18 Beak Street, London W1F 9RD",
    website: "https://mountainbeakstreet.com/",
    accent: "#e8543f"
  },
  {
    rank: 2,
    name: "Chishuru",
    area: "Fitzrovia",
    cuisine: "West African",
    price: "££££",
    vibes: ["Date night", "Special occasion"],
    description: "Adejoké Bakare's precise, deeply flavoured West African cooking in a warm Fitzrovia room.",
    note: "A tasting-menu night with real soul.",
    address: "3 Great Titchfield Street, London W1W 8AX",
    website: "https://www.chishuru.com/",
    accent: "#d8ea99"
  },
  {
    rank: 3,
    name: "Café Cecilia",
    area: "Hackney",
    cuisine: "Modern European",
    price: "£££",
    vibes: ["Date night", "Solo-friendly", "Special occasion"],
    description: "An uncluttered canal-side dining room with seasonal cooking and a gentle Irish influence.",
    note: "At its loveliest over a long lunch.",
    address: "32 Andrews Road, London E8 4FX",
    website: "https://www.cafececilia.com/",
    accent: "#f0b84d"
  },
  {
    rank: 4,
    name: "Kolae",
    area: "Borough",
    cuisine: "Southern Thai",
    price: "££",
    vibes: ["Date night", "Groups"],
    description: "A Southern Thai grill where smoke, coconut and bright spice fill a former coach house by the market.",
    note: "Bring people who like to share everything.",
    address: "6 Park Street, London SE1 9AB",
    website: "https://kolae.com/",
    accent: "#7aa06d"
  },
  {
    rank: 5,
    name: "Brat",
    area: "Shoreditch",
    cuisine: "Basque & British",
    price: "£££",
    vibes: ["Date night", "Groups", "Special occasion"],
    description: "Basque-influenced cooking over wood fire, with whole fish and generous plates at the centre of the table.",
    note: "The room hums; the grill leads.",
    address: "First Floor, 4 Redchurch Street, London E1 6JL",
    website: "https://bratrestaurant.co.uk/",
    accent: "#c46a52"
  },
  {
    rank: 6,
    name: "Manteca",
    area: "Shoreditch",
    cuisine: "Italian",
    price: "£££",
    vibes: ["Date night", "Groups"],
    description: "House-made salumi, pasta and nose-to-tail cooking in an upbeat room built for passing plates around.",
    note: "Pasta, salumi, repeat.",
    address: "49–51 Curtain Road, London EC2A 3PT",
    website: "https://www.mantecarestaurant.co.uk/",
    accent: "#f0b84d"
  },
  {
    rank: 7,
    name: "Berenjak",
    area: "Soho",
    cuisine: "Persian",
    price: "££",
    vibes: ["Date night", "Groups"],
    description: "Persian kababs, warm breads and mazeh served with plenty of energy in an intimate Soho townhouse.",
    note: "Save room for one more bread.",
    address: "27 Romilly Street, London W1D 5AL",
    website: "https://berenjakrestaurants.com/",
    accent: "#d8ea99"
  },
  {
    rank: 8,
    name: "Roti King",
    area: "Euston",
    cuisine: "Malaysian",
    price: "£",
    vibes: ["Quick bite", "Solo-friendly"],
    description: "Walk-in Malaysian and Singaporean favourites, served quickly and without fuss beneath the railway by Euston.",
    note: "A roti canai fixes most bad days.",
    address: "40 Doric Way, London NW1 1LH",
    website: "https://rotiking.com/location/euston/",
    accent: "#e8543f"
  },
  {
    rank: 9,
    name: "Kiln",
    area: "Soho",
    cuisine: "Thai",
    price: "££",
    vibes: ["Date night", "Quick bite", "Solo-friendly"],
    description: "Thai-influenced cooking from clay pots and open flames, seen best from a seat along the narrow counter.",
    note: "Counter seat, cold drink, hot clay pot.",
    address: "58 Brewer Street, London W1F 9TL",
    website: "https://kilnsoho.com/",
    accent: "#7aa06d"
  },
  {
    rank: 10,
    name: "The Ledbury",
    area: "Notting Hill",
    cuisine: "Modern British",
    price: "££££",
    vibes: ["Date night", "Special occasion"],
    description: "A polished modern British tasting-menu experience in Notting Hill, made for a milestone evening.",
    note: "Commit to the evening and let it unfold.",
    address: "127 Ledbury Road, London W11 2AQ",
    website: "https://theledbury.com/",
    accent: "#c46a52"
  },
  {
    rank: 11,
    name: "Akoko",
    area: "Fitzrovia",
    cuisine: "West African",
    price: "££££",
    vibes: ["Date night", "Special occasion"],
    description: "A refined West African tasting menu with exacting technique, generous depth and beautifully paced service.",
    note: "A destination meal from the first bite.",
    address: "21 Berners Street, London W1T 3LP",
    website: "https://akoko.co.uk/",
    accent: "#e8543f"
  },
  {
    rank: 12,
    name: "St. JOHN",
    area: "Farringdon",
    cuisine: "British",
    price: "£££",
    vibes: ["Groups", "Solo-friendly", "Special occasion"],
    description: "Direct, ingredient-first British cooking in a former smokehouse that still feels unmistakably of London.",
    note: "A classic that never needs to shout.",
    address: "26 St John Street, London EC1M 4AY",
    website: "https://stjohnrestaurant.com/",
    accent: "#d8ea99"
  }
];

const state = {
  search: "",
  neighbourhood: "",
  cuisine: "",
  price: "",
  mood: "",
  sort: "editorial"
};

const grid = document.querySelector("#restaurantGrid");
const emptyState = document.querySelector("#emptyState");
const resultsCount = document.querySelector("#resultsCount");
const searchInput = document.querySelector("#searchInput");
const neighbourhoodFilter = document.querySelector("#neighbourhoodFilter");
const cuisineFilter = document.querySelector("#cuisineFilter");
const priceFilter = document.querySelector("#priceFilter");
const sortSelect = document.querySelector("#sortSelect");
const moodButtons = Array.from(document.querySelectorAll("[data-mood]"));

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (typeof text === "string") element.textContent = text;
  return element;
}

function uniqueSorted(values) {
  return Array.from(new Set(values)).sort(function (a, b) {
    return a.localeCompare(b, "en-GB");
  });
}

function populateSelect(select, values) {
  values.forEach(function (value) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}

populateSelect(neighbourhoodFilter, uniqueSorted(restaurants.map(function (restaurant) { return restaurant.area; })));
populateSelect(cuisineFilter, uniqueSorted(restaurants.map(function (restaurant) { return restaurant.cuisine; })));

function syncControls() {
  searchInput.value = state.search;
  neighbourhoodFilter.value = state.neighbourhood;
  cuisineFilter.value = state.cuisine;
  priceFilter.value = state.price;
  sortSelect.value = state.sort;
  moodButtons.forEach(function (button) {
    const isActive = button.dataset.mood === state.mood;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function getVisibleRestaurants() {
  const query = state.search.trim().toLocaleLowerCase("en-GB");
  const visible = restaurants.filter(function (restaurant) {
    const searchable = [
      restaurant.name,
      restaurant.area,
      restaurant.cuisine,
      restaurant.description,
      restaurant.note,
      restaurant.vibes.join(" ")
    ].join(" ").toLocaleLowerCase("en-GB");

    return (!query || searchable.includes(query)) &&
      (!state.neighbourhood || restaurant.area === state.neighbourhood) &&
      (!state.cuisine || restaurant.cuisine === state.cuisine) &&
      (!state.price || restaurant.price === state.price) &&
      (!state.mood || restaurant.vibes.includes(state.mood));
  });

  return visible.sort(function (a, b) {
    if (state.sort === "name") return a.name.localeCompare(b.name, "en-GB");
    if (state.sort === "price-low") return a.price.length - b.price.length || a.rank - b.rank;
    if (state.sort === "price-high") return b.price.length - a.price.length || a.rank - b.rank;
    return a.rank - b.rank;
  });
}

function makeRestaurantCard(restaurant) {
  const card = createElement("article", "restaurant-card");
  card.style.setProperty("--card-accent", restaurant.accent);
  card.setAttribute("aria-label", restaurant.name + ", " + restaurant.area);

  const top = createElement("div", "restaurant-card__top");
  top.appendChild(createElement("span", "restaurant-card__rank", String(restaurant.rank).padStart(2, "0")));
  top.appendChild(createElement("span", "restaurant-card__price", restaurant.price));
  card.appendChild(top);

  card.appendChild(createElement("p", "restaurant-card__area", restaurant.area + " · " + restaurant.cuisine));
  card.appendChild(createElement("h3", "", restaurant.name));
  card.appendChild(createElement("p", "restaurant-card__description", restaurant.description));

  const tags = createElement("div", "restaurant-card__tags");
  restaurant.vibes.slice(0, 3).forEach(function (vibe) {
    tags.appendChild(createElement("span", "restaurant-card__tag", vibe));
  });
  card.appendChild(tags);

  const footer = createElement("div", "restaurant-card__footer");
  footer.appendChild(createElement("p", "restaurant-card__note", restaurant.note));
  const detailButton = createElement("button", "card-detail-button", "View details");
  detailButton.type = "button";
  detailButton.addEventListener("click", function () { openRestaurantDialog(restaurant); });
  footer.appendChild(detailButton);
  card.appendChild(footer);

  return card;
}

function renderRestaurants() {
  const visible = getVisibleRestaurants();
  const fragment = document.createDocumentFragment();
  visible.forEach(function (restaurant) {
    fragment.appendChild(makeRestaurantCard(restaurant));
  });
  grid.replaceChildren(fragment);

  const count = visible.length;
  resultsCount.textContent = count === restaurants.length
    ? "Showing all " + restaurants.length + " restaurants"
    : "Showing " + count + " of " + restaurants.length + " restaurants";
  emptyState.hidden = count !== 0;
  grid.hidden = count === 0;
}

function resetFilters(shouldRender) {
  state.search = "";
  state.neighbourhood = "";
  state.cuisine = "";
  state.price = "";
  state.mood = "";
  state.sort = "editorial";
  syncControls();
  if (shouldRender !== false) renderRestaurants();
}

function scrollToDirectory() {
  document.querySelector("#directory").scrollIntoView({ behavior: "smooth", block: "start" });
}

searchInput.addEventListener("input", function (event) {
  state.search = event.target.value;
  renderRestaurants();
});

neighbourhoodFilter.addEventListener("change", function (event) {
  state.neighbourhood = event.target.value;
  renderRestaurants();
});

cuisineFilter.addEventListener("change", function (event) {
  state.cuisine = event.target.value;
  renderRestaurants();
});

priceFilter.addEventListener("change", function (event) {
  state.price = event.target.value;
  renderRestaurants();
});

sortSelect.addEventListener("change", function (event) {
  state.sort = event.target.value;
  renderRestaurants();
});

moodButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    state.mood = state.mood === button.dataset.mood ? "" : button.dataset.mood;
    syncControls();
    renderRestaurants();
  });
});

document.querySelector("#clearFilters").addEventListener("click", function () { resetFilters(); });
document.querySelector("#emptyReset").addEventListener("click", function () { resetFilters(); });

document.querySelectorAll("[data-neighbourhood]").forEach(function (button) {
  button.addEventListener("click", function () {
    resetFilters(false);
    state.neighbourhood = button.dataset.neighbourhood;
    syncControls();
    renderRestaurants();
    scrollToDirectory();
  });
});

document.querySelectorAll("[data-guide-mood]").forEach(function (button) {
  button.addEventListener("click", function () {
    resetFilters(false);
    state.mood = button.dataset.guideMood;
    syncControls();
    renderRestaurants();
    scrollToDirectory();
  });
});

document.querySelector("#heroSearchForm").addEventListener("submit", function (event) {
  event.preventDefault();
  resetFilters(false);
  state.search = document.querySelector("#heroSearch").value.trim();
  syncControls();
  renderRestaurants();
  scrollToDirectory();
});

const dialog = document.querySelector("#restaurantDialog");

function openRestaurantDialog(restaurant) {
  document.querySelector("#dialogRank").textContent = String(restaurant.rank).padStart(2, "0");
  document.querySelector("#dialogKicker").textContent = restaurant.note;
  document.querySelector("#dialogTitle").textContent = restaurant.name;
  document.querySelector("#dialogDescription").textContent = restaurant.description;
  document.querySelector("#dialogArea").textContent = restaurant.area;
  document.querySelector("#dialogCuisine").textContent = restaurant.cuisine;
  document.querySelector("#dialogPrice").textContent = restaurant.price;
  document.querySelector("#dialogVibes").textContent = restaurant.vibes.join(", ");
  document.querySelector("#dialogAddress").textContent = restaurant.address;
  document.querySelector("#dialogWebsite").href = restaurant.website;
  document.querySelector("#dialogMap").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(restaurant.name + " " + restaurant.address);
  dialog.showModal();
}

document.querySelector("#dialogClose").addEventListener("click", function () { dialog.close(); });
dialog.addEventListener("click", function (event) {
  if (event.target === dialog) dialog.close();
});

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  primaryNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", function () {
  const willOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(willOpen));
  primaryNav.classList.toggle("is-open", willOpen);
  document.body.classList.toggle("menu-open", willOpen);
});

primaryNav.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && primaryNav.classList.contains("is-open")) closeMenu();
});

const header = document.querySelector(".site-header");
function updateHeader() { header.classList.toggle("is-scrolled", window.scrollY > 12); }
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

document.querySelector("#newsletterForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const message = document.querySelector("#newsletterMessage");
  message.textContent = "Lovely. In a live build, your first London note would be on its way.";
  message.classList.add("is-success");
  event.currentTarget.reset();
});

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach(function (element) { observer.observe(element); });
} else {
  document.querySelectorAll(".reveal").forEach(function (element) { element.classList.add("is-visible"); });
}

document.querySelector("#year").textContent = String(new Date().getFullYear());
syncControls();
renderRestaurants();
