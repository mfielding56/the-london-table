import { readFileSync } from "node:fs";

export const neighbourhoods = {
  soho: {
    name: "Soho",
    note: "Noodle counters, late suppers and small rooms",
    description: "Start on Frith Street for a bowl of udon, head to Brewer Street for clay-pot cooking, or make an evening of it over shared plates on Beak Street.",
    image: "soho",
    nearby: ["fitzrovia", "euston", "farringdon"]
  },
  shoreditch: {
    name: "Shoreditch",
    note: "Wood fire and big shared plates",
    description: "Our Shoreditch picks are made for sharing: whole fish over wood fire on Redchurch Street and hand-rolled pasta on Curtain Road.",
    nearby: ["hackney", "farringdon", "borough"]
  },
  fitzrovia: {
    name: "Fitzrovia",
    note: "West African tasting menus",
    description: "Two West African kitchens with distinct points of view sit a short walk from one another, on Berners Street and Great Titchfield Street.",
    nearby: ["soho", "euston", "farringdon"]
  },
  hackney: {
    name: "Hackney",
    note: "Lunch by the canal",
    description: "Build an afternoon around a canal-side lunch at Café Cecilia, where Max Rocha draws on Irish home cooking and seasonal produce.",
    nearby: ["shoreditch", "farringdon", "borough"]
  },
  borough: {
    name: "Borough",
    note: "Market energy, serious kitchens",
    description: "Take a seat near Borough Market for southern Thai cooking over the grill or a plant-based lunch on Cathedral Street.",
    nearby: ["farringdon", "shoreditch", "soho"]
  },
  euston: {
    name: "Euston",
    note: "A quick stop for flaky roti",
    description: "Roti King on Doric Way is a useful stop near Euston for a roti canai and a Malaysian curry.",
    nearby: ["fitzrovia", "soho", "farringdon"]
  },
  "notting-hill": {
    name: "Notting Hill",
    note: "A table for a special occasion",
    description: "On Ledbury Road, The Ledbury is the guide's Notting Hill pick for a tasting menu and an evening set aside for dinner.",
    nearby: ["soho", "fitzrovia"]
  },
  farringdon: {
    name: "Farringdon",
    note: "A Smithfield dining institution",
    description: "The original St. JOHN brings British nose-to-tail cooking to a former smokehouse near Smithfield.",
    nearby: ["shoreditch", "borough", "soho"]
  }
};

export const cuisines = {
  basque: { name: "Basque", description: "Wood-fired cooking, whole fish and plates for the middle of the table in Soho and Shoreditch." },
  "west-african": { name: "West African", description: "Two Fitzrovia tasting menus exploring West African flavours, ingredients and traditions." },
  european: { name: "Modern European", description: "Seasonal cooking with an Irish influence in a canal-side Hackney dining room." },
  thai: { name: "Thai", description: "Clay-pot cooking in Soho and southern Thai grilling near Borough Market." },
  italian: { name: "Italian", description: "Hand-rolled pasta, house-made salumi and dishes for sharing in Shoreditch." },
  persian: { name: "Persian", description: "Charcoal-grilled kababs, warm flatbreads and small plates inspired by Tehran." },
  malaysian: { name: "Malaysian", description: "Flaky roti, curry and Malaysian favourites a short walk from Euston station." },
  british: { name: "British", description: "A Smithfield institution and a Notting Hill tasting menu offer two ways into British cooking." },
  japanese: {
    name: "Japanese",
    description: "Find handmade udon and dashi on Frith Street, or head to Dean Street for a bowl of ramen.",
    image: "japanese"
  },
  vegetarian: {
    name: "Vegetarian",
    description: "Find vegetarian mezze in Soho and a fully plant-based kitchen beside Borough Market.",
    image: "vegetarian"
  }
};

export const restaurants = [
  {
    slug: "mountain", name: "Mountain", area: "soho", cuisine: "basque", style: "Basque & wood fire", price: 3,
    vibes: ["Date night", "Groups", "Special occasion"],
    description: "Wood-fired cooking with Welsh and Spanish influences in a spacious Soho dining room.",
    note: "Go with a group and order for the table.",
    address: "16–18 Beak Street, London W1F 9RD",
    website: "https://mountainbeakstreet.com/",
    visit: "The dining room takes reservations. Counter seats are kept for walk-ins.",
    hoursLabel: "Kitchen hours",
    hours: [["Monday–Saturday", "12:00–22:30"], ["Sunday", "12:00–21:30"]]
  },
  {
    slug: "chishuru", name: "Chishuru", area: "fitzrovia", cuisine: "west-african", style: "West African", price: 4,
    vibes: ["Date night", "Special occasion"],
    description: "Adejoké Bakare draws on Yoruba, Igbo and Hausa cooking at this Fitzrovia restaurant.",
    note: "Set aside an evening for the tasting menu.",
    address: "3 Great Titchfield Street, London W1W 8AX",
    website: "https://www.chishuru.com/"
  },
  {
    slug: "cafe-cecilia", name: "Café Cecilia", area: "hackney", cuisine: "european", style: "Modern European", price: 3,
    vibes: ["Date night", "Solo-friendly", "Special occasion"],
    description: "A canal-side dining room with seasonal cooking shaped by chef Max Rocha’s Irish upbringing.",
    note: "Leave time for a long lunch.",
    address: "32 Andrews Road, London E8 4FX",
    website: "https://www.cafececilia.com/",
    phone: "020 3478 6726",
    visit: "Lunch runs from Wednesday to Sunday. The restaurant also serves a Sunday breakfast."
  },
  {
    slug: "kolae", name: "Kolae", area: "borough", cuisine: "thai", style: "Southern Thai", price: 2,
    vibes: ["Date night", "Groups"],
    description: "A southern Thai grill in a former coach house beside Borough Market, with coconut marinades and cooking over coals.",
    note: "Bring people who like to share.",
    address: "6 Park Street, London SE1 9AB",
    website: "https://kolae.com/"
  },
  {
    slug: "brat", name: "Brat", area: "shoreditch", cuisine: "basque", style: "Basque & British", price: 3,
    vibes: ["Date night", "Groups", "Special occasion"],
    description: "Basque-influenced cooking over wood fire, with whole fish and generous plates at the centre of the table.",
    note: "Try the whole fish if you’re sharing.",
    address: "First Floor, 4 Redchurch Street, London E1 6JL",
    website: "https://bratrestaurant.co.uk/redchurch-st/"
  },
  {
    slug: "manteca", name: "Manteca", area: "shoreditch", cuisine: "italian", style: "Italian", price: 3,
    vibes: ["Date night", "Groups"],
    description: "House-made salumi, hand-rolled pasta and nose-to-tail cooking at a lively Italian-inspired kitchen.",
    note: "Start with salumi, then share a few pastas.",
    address: "49–51 Curtain Road, London EC2A 3PT",
    website: "https://www.mantecarestaurant.co.uk/",
    phone: "020 7139 5172"
  },
  {
    slug: "berenjak", name: "Berenjak", area: "soho", cuisine: "persian", style: "Persian", price: 2,
    vibes: ["Date night", "Groups"],
    description: "Persian kababs, warm breads and mazeh served in a small Soho room inspired by Tehran’s kabab houses.",
    note: "Order a warm bread for the mazeh.",
    address: "27 Romilly Street, London W1D 5AL",
    website: "https://berenjakrestaurants.com/"
  },
  {
    slug: "roti-king", name: "Roti King", area: "euston", cuisine: "malaysian", style: "Malaysian", price: 1,
    vibes: ["Quick bite", "Solo-friendly"],
    description: "A basement restaurant by Euston serving flaky roti canai, noodles and Malaysian curries.",
    note: "Start with roti canai and a curry.",
    address: "40 Doric Way, London NW1 1LH",
    website: "https://rotiking.com/location/euston/",
    visit: "The Euston branch is walk-in only and takes card payments."
  },
  {
    slug: "kiln", name: "Kiln", area: "soho", cuisine: "thai", style: "Thai", price: 2,
    vibes: ["Date night", "Quick bite", "Solo-friendly"],
    description: "Thai-influenced cooking from clay pots and open flames, with a narrow counter facing the kitchen.",
    note: "Try for a counter seat if you want to watch the kitchen.",
    address: "58 Brewer Street, London W1F 9TL",
    website: "https://kilnsoho.com/"
  },
  {
    slug: "the-ledbury", name: "The Ledbury", area: "notting-hill", cuisine: "british", style: "Modern British", price: 4,
    vibes: ["Date night", "Special occasion"],
    description: "A modern British tasting-menu restaurant on Ledbury Road in Notting Hill.",
    note: "Choose it when you have the evening free for a tasting menu.",
    address: "127 Ledbury Road, London W11 2AQ",
    website: "https://www.theledbury.com/",
    phone: "020 7792 9090"
  },
  {
    slug: "akoko", name: "Akoko", area: "fitzrovia", cuisine: "west-african", style: "West African", price: 4,
    vibes: ["Date night", "Special occasion"],
    description: "A West African tasting-menu kitchen in Fitzrovia, with a shorter lunch menu alongside the full experience.",
    note: "Look for the shorter menu if you’re making lunch plans.",
    address: "21 Berners Street, London W1T 3LP",
    website: "https://akoko.co.uk/",
    phone: "020 7323 0590"
  },
  {
    slug: "st-john", name: "St. JOHN", area: "farringdon", cuisine: "british", style: "British", price: 3,
    vibes: ["Groups", "Solo-friendly", "Special occasion"],
    description: "The original St. JOHN serves seasonal British nose-to-tail cooking in a former Smithfield smokehouse.",
    note: "Check the day’s menu, which the kitchen writes twice daily.",
    address: "26 St John Street, London EC1M 4AY",
    website: "https://stjohnrestaurant.com/",
    phone: "020 7251 0848"
  },
  {
    slug: "koya-soho", name: "Koya Soho", area: "soho", cuisine: "japanese", style: "Japanese udon", price: 2,
    vibes: ["Quick bite", "Solo-friendly"],
    description: "A Frith Street noodle counter for handmade udon, dashi and rotating blackboard specials.",
    note: "Order udon in hot broth or try the cold noodles with a hot dipping broth.",
    address: "50 Frith Street, London W1D 4SQ",
    website: "https://www.koya.co.uk/restaurant/soho",
    visit: "Koya’s Soho branch is walk-in only.",
    image: "japanese"
  },
  {
    slug: "tonkotsu-soho", name: "Tonkotsu Soho", area: "soho", cuisine: "japanese", style: "Japanese ramen", price: 2,
    vibes: ["Quick bite", "Solo-friendly", "Groups"],
    description: "A Dean Street ramen shop with house-made noodles and broths, gyoza and katsu curry.",
    note: "Start with ramen and a side of gyoza.",
    address: "63 Dean Street, London W1D 4QG",
    website: "https://tonkotsu.co.uk/locations/soho/",
    phone: "020 7437 0071",
    visit: "The restaurant takes bookings and keeps some seats for walk-ins.",
    hours: [["Monday–Tuesday", "11:30–22:00"], ["Wednesday–Saturday", "11:30–22:30"], ["Sunday", "11:30–22:00"]]
  },
  {
    slug: "bubala-soho", name: "Bubala Soho", area: "soho", cuisine: "vegetarian", style: "Vegetarian Middle Eastern", price: 2,
    vibes: ["Date night", "Groups"],
    description: "A vegetarian Middle Eastern restaurant on Poland Street, with meat-free mezze and separate vegan menus.",
    note: "The weekday set lunch is a good introduction to the mezze.",
    address: "15 Poland Street, London W1F 8PR",
    website: "https://bubala.co.uk/restaurant/soho/",
    visit: "Groups of six or more eat from a set menu. Check the restaurant’s booking page for the current choices.",
    image: "vegetarian"
  },
  {
    slug: "mallow-borough", name: "mallow", area: "borough", cuisine: "vegetarian", style: "Plant-based", price: 2,
    vibes: ["Date night", "Groups", "Solo-friendly"],
    description: "A fully plant-based restaurant on Cathedral Street, serving seasonal dishes beside Borough Market.",
    note: "Pair a meal here with a walk through the market.",
    address: "1 Cathedral Street, London SE1 9DE",
    website: "https://mallowlondon.com/",
    phone: "020 7846 8785",
    visit: "Book through the restaurant’s website. The Borough Market location has steps at the entrance.",
    hours: [["Monday–Saturday", "09:00–23:00"], ["Sunday", "09:00–22:00"]],
    image: "vegetarian"
  }
];

export const images = {
  table: {
    file: "london-table-hero.png",
    alt: "A shared meal by a rain-flecked restaurant window",
    caption: "Illustrative image of London dining"
  },
  soho: {
    file: "soho-street.jpg",
    alt: "Warm restaurant windows on a narrow London street after dusk",
    caption: "Illustration of a Soho dining street"
  },
  japanese: {
    file: "japanese-noodles.jpg",
    alt: "A bowl of udon and spring onions on a wooden counter",
    caption: "Illustrative image of Japanese udon"
  },
  vegetarian: {
    file: "vegetarian-table.jpg",
    alt: "Flatbread, hummus and roasted vegetables on a sharing table",
    caption: "Illustrative image of vegetarian sharing plates"
  }
};

// The hand-written restaurants only (scripts/import_maps.py reads these to avoid duplicates)
export const handWritten = restaurants.slice();

// Google Maps restaurants generated by scripts/import_maps.py. Hand-written entries above
// keep their notes, vibes, prices and images; generated data fills in the rest.
const mapsFile = new URL("./data/maps.json", import.meta.url);
const maps = process.env.SKIP_MAPS ? { neighbourhoods: {}, cuisines: {}, restaurants: [] }
  : JSON.parse(readFileSync(mapsFile, "utf8"));
for (const [key, area] of Object.entries(maps.neighbourhoods)) {
  neighbourhoods[key] = { ...area, ...neighbourhoods[key], nearby: area.nearby };
}
for (const [key, area] of Object.entries(neighbourhoods)) {
  area.nearby = (area.nearby ?? []).filter((other) => neighbourhoods[other]);
}
for (const [key, cuisine] of Object.entries(maps.cuisines)) {
  cuisines[key] = { ...cuisine, ...cuisines[key] };
}
restaurants.push(...maps.restaurants);
// Hand-written picks first, then by rating score (generated entries carry `score`)
restaurants.sort((a, b) => (b.score ?? 9) - (a.score ?? 9));
