document.body.classList.add("js");

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

function setMenuOpen(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  primaryNav.classList.toggle("is-open", open);
  document.body.classList.toggle("menu-open", open);
}

menuToggle.addEventListener("click", () => setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true"));
primaryNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
window.matchMedia("(max-width: 820px)").addEventListener("change", () => setMenuOpen(false));

function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 12);
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

const normalise = (text) => text.normalize("NFKD").replace(/\p{Mark}/gu, "").toLocaleLowerCase("en-GB").trim();

function setupDirectory(directory) {
  const controls = directory.querySelector("[data-directory-controls]");
  const search = controls.elements.search;
  const price = controls.elements.price;
  const neighbourhood = controls.elements.neighbourhood;
  const cuisine = controls.elements.cuisine;
  const sort = directory.querySelector('[name="sort"]');
  const grid = directory.querySelector("[data-restaurant-grid]");
  const resultsCount = directory.querySelector("[data-results-count]");
  const emptyState = directory.querySelector("[data-empty-state]");
  const moodButtons = [...directory.querySelectorAll("[data-mood]")];
  const cards = [...grid.querySelectorAll("[data-restaurant]")].map((element) => ({
    element,
    name: element.dataset.name,
    text: normalise(element.dataset.search),
    price: Number(element.dataset.price),
    area: element.dataset.neighbourhood,
    cuisine: element.dataset.cuisine,
    moods: element.dataset.moods.split("|")
  }));
  let mood = "";
  let currentSort = "editorial";

  function refresh() {
    const words = normalise(search.value).split(/\s+/).filter(Boolean);
    const sorted = cards.slice();
    if (currentSort !== sort.value) {
      currentSort = sort.value;
      if (currentSort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "en-GB"));
      if (currentSort === "price-low") sorted.sort((a, b) => a.price - b.price);
      if (currentSort === "price-high") sorted.sort((a, b) => b.price - a.price);
      grid.append(...sorted.map(({ element }) => element));
    }

    let visible = 0;
    for (const card of cards) {
      const matches = words.every((word) => card.text.includes(word))
        && (!price?.value || Number(price.value) === card.price)
        && (!neighbourhood?.value || neighbourhood.value === card.area)
        && (!cuisine?.value || cuisine.value === card.cuisine)
        && (!mood || card.moods.includes(mood));
      card.element.hidden = !matches;
      if (matches) visible++;
    }

    const label = visible === cards.length
      ? visible + (visible === 1 ? " restaurant" : " restaurants")
      : "Showing " + visible + " of " + cards.length + (cards.length === 1 ? " restaurant" : " restaurants");
    if (resultsCount.textContent !== label) resultsCount.textContent = label;
    emptyState.hidden = visible !== 0;
    grid.hidden = visible === 0;
  }

  function setMood(value) {
    mood = value;
    for (const button of moodButtons) {
      const active = button.dataset.mood === mood;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    }
  }

  function reset({ query = "", occasion = "" } = {}) {
    controls.reset();
    sort.value = "editorial";
    search.value = query;
    setMood(occasion);
    refresh();
  }

  controls.addEventListener("submit", (event) => event.preventDefault());
  search.addEventListener("input", refresh);
  directory.querySelectorAll("select").forEach((select) => select.addEventListener("change", refresh));
  moodButtons.forEach((button) => button.addEventListener("click", () => {
    setMood(mood === button.dataset.mood ? "" : button.dataset.mood);
    refresh();
  }));
  directory.querySelectorAll("[data-clear-filters]").forEach((button) => button.addEventListener("click", () => {
    const wasEmpty = !emptyState.hidden;
    reset();
    if (wasEmpty) search.focus({ preventScroll: true });
  }));
  window.addEventListener("pageshow", refresh);
  refresh();

  return reset;
}

const directory = document.querySelector("[data-directory]");
const heroForm = document.querySelector("#heroSearchForm");

if (directory) {
  const resetDirectory = setupDirectory(directory);
  const scrollToDirectory = () => directory.closest("section").scrollIntoView({ block: "start" });
  heroForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    resetDirectory({ query: document.querySelector("#heroSearch").value.trim() });
    scrollToDirectory();
  });
  document.querySelectorAll("[data-guide-mood]").forEach((button) => button.addEventListener("click", () => {
    resetDirectory({ occasion: button.dataset.guideMood });
    scrollToDirectory();
  }));
}

document.querySelectorAll("[data-enhanced]").forEach((element) => { element.hidden = false; });

document.querySelector("#newsletterForm")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = document.querySelector("#newsletterMessage");
  message.textContent = "Thanks for trying the demo. Your email address was discarded.";
  message.classList.add("is-success");
  event.currentTarget.reset();
});

// "Sponsor the top spot" links carry the guide page's title in the hash
const sponsorPage = document.querySelector("#sponsorPage");
if (sponsorPage) sponsorPage.value = new URLSearchParams(location.hash.slice(1)).get("page") ?? "";

document.querySelectorAll("[data-enquiry-form]").forEach((form) => {
  const status = form.querySelector("[data-enquiry-status]");
  const button = form.querySelector('[type="submit"]');
  const showStatus = (text, type = "") => {
    status.textContent = text;
    status.dataset.type = type;
  };
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    showStatus("Sending…");
    try {
      const response = await fetch(form.action, {
        method: "POST", body: new FormData(form), headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("Enquiry failed: " + response.status);
      form.reset();
      showStatus("Thank you. Your enquiry has been sent.", "success");
    } catch {
      showStatus("Sorry, your enquiry wasn’t sent. Your message is still here, so please try again.", "error");
    } finally {
      button.disabled = false;
    }
  });
});

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.body.classList.add("animate-reveals");
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.1 });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}

document.querySelector("#year").textContent = new Intl.DateTimeFormat("en-GB", {
  year: "numeric", timeZone: "Europe/London"
}).format(new Date());
