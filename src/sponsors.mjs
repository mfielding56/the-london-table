import { existsSync, readFileSync } from "node:fs";

// Sponsored listings. Edit src/data/sponsors.json; the README explains each field.
const { prices, bookings } = JSON.parse(readFileSync(new URL("./data/sponsors.json", import.meta.url), "utf8"));
export const sponsorPrices = prices;

// Dates are inclusive and follow London time
const today = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit"
}).format(new Date());
const isDate = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text))
  && new Date(text).toISOString().startsWith(text);

// Mistakes in the file stop the build, so they can't reach the live site
bookings.forEach((booking, index) => {
  const fail = (message) => { throw new Error(`sponsors.json, booking ${index + 1} (${booking.restaurant}): ${message}`); };
  if (!booking.restaurant) fail("restaurant is missing");
  if (!/^(neighbourhoods|cuisine)\/([a-z0-9-]+\/)+$/.test(booking.page ?? "")) fail('page must look like "neighbourhoods/soho/steak/"');
  if (!isDate(booking.start) || !isDate(booking.end)) fail("start and end must be real dates, like 2027-01-31");
  if (booking.end < booking.start) fail("end is before start");
  if (booking.bookingUrl && !/^https:\/\//.test(booking.bookingUrl)) fail("bookingUrl must start with https://");
  if (booking.message && booking.message.length > 160) fail("message is over 160 characters");
  if (booking.image) {
    if (!booking.imageAlt) fail("imageAlt is needed with an image");
    if (!existsSync(new URL("../assets/sponsors/" + booking.image, import.meta.url))) fail("image not found in assets/sponsors/");
  }
  const clash = bookings.slice(0, index).find((other) => other.page === booking.page
    && other.start <= booking.end && booking.start <= other.end);
  if (clash) fail(`${booking.page} is already booked by ${clash.restaurant} from ${clash.start} to ${clash.end}`);
});

const live = bookings.filter(({ start, end }) => start <= today && today <= end);
const shown = new Set();

// The live booking for a page, with its restaurant. Only restaurants listed on a page can sponsor it.
export function sponsorFor(path, items) {
  const booking = live.find(({ page }) => page === path);
  const restaurant = booking && items.find(({ slug }) => slug === booking.restaurant);
  if (!restaurant) return null;
  shown.add(booking);
  return { ...booking, restaurant };
}

// Live bookings that no page showed: the page is gone, or the restaurant isn't on it
export const unshownSponsors = () => live.filter((booking) => !shown.has(booking));
