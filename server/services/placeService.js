// Works out countries and city names from job locations.
const { COUNTRY_CODES, REGIONS, ALIASES, CITY_SPELLINGS } = require("../data/places");

const names = new Intl.DisplayNames(["en"], { type: "region" });
const word = (text) => new RegExp(`(?<![\\p{L}])(?:${text})(?![\\p{L}])`, "iu");

const countryPatterns = COUNTRY_CODES.map((code) => {
  const name = names.of(code).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return [code, word(ALIASES[code] ? `${name}|${ALIASES[code]}` : name)];
});
const regionPatterns = Object.entries(REGIONS).map(([name, codes]) => [codes, word(name)]);

// "Cambridge, MA" is in the US, not the UK. DE is left out because posts use it for Germany.
const US_STATE =
  /,\s*(AL|AK|AZ|AR|CA|CO|CT|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)\b/;

/** Country codes a location mentions. Empty means anywhere, or that we couldn't tell. */
function findCountries(location) {
  const text = location || "";
  if (/\b(worldwide|anywhere in the world|global)\b/i.test(text)) return [];
  if (US_STATE.test(text)) return ["US"];
  const found = new Set();
  for (const [code, regex] of countryPatterns) if (regex.test(text)) found.add(code);
  for (const [codes, regex] of regionPatterns) if (regex.test(text)) codes.forEach((c) => found.add(c));
  return [...found];
}

function citySpellings(city) {
  const name = (city || "").trim().toLowerCase();
  if (!name) return [];
  return CITY_SPELLINGS.find((list) => list.includes(name)) || [name];
}

module.exports = { findCountries, citySpellings };
