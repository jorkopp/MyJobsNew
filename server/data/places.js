// Country codes, regions and city names used to understand job locations.
const COUNTRY_CODES =
  "AD AE AF AG AI AL AM AO AR AT AU AW AZ BA BB BD BE BF BG BH BI BJ BM BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FR GA GB GD GE GH GI GL GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PR PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VC VE VN VU WS XK YE ZA ZM ZW".split(
    " "
  );

const EUROPE =
  "AD AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS SE SI SK SM UA XK".split(" ");
const LATIN_AMERICA = "AR BO BR CL CO CR CU DO EC GT HN MX NI PA PE PR PY SV UY VE".split(" ");
const ASIA = "BD CN HK ID IN JP KH KR LA LK MM MN MO MY NP PH PK SG TH TW VN".split(" ");

const REGIONS = {
  europe: EUROPE,
  eu: EUROPE.filter((c) => !["GB", "CH", "NO", "IS", "UA", "RS", "BY", "AL", "BA", "MD", "ME", "MK"].includes(c)),
  emea: [...EUROPE, "AE", "SA", "IL", "EG", "ZA", "NG", "KE", "MA", "TR", "QA"],
  dach: ["DE", "AT", "CH"],
  latam: LATIN_AMERICA,
  "latin america": LATIN_AMERICA,
  apac: [...ASIA, "AU", "NZ"],
  asia: ASIA,
  "north america": ["US", "CA", "MX"],
};

// other ways the posts write a country, plus cities that show up without one
const ALIASES = {
  US: "usa|us|u\\.s\\.|united states of america|new york|nyc|san francisco|atlanta|boston|chicago|seattle|austin|denver|los angeles|california|texas|florida",
  GB: "uk|u\\.k\\.|england|scotland|wales|northern ireland|great britain|london|manchester|bristol|brighton|leeds|cardiff|belfast|edinburgh|glasgow|birmingham|cambridge|oxford|reading|derby",
  DE: "deutschland|berlin|munich|münchen|hamburg|cologne|köln|frankfurt|düsseldorf|duesseldorf|stuttgart|bavaria|bayern|bremen|darmstadt|aachen|bonn|leipzig|dresden|hesse|hessen|wiesbaden|gilching|parsdorf|kassel|rostock|freiburg|nordrhein-westfalen|baden-württemberg",
  FR: "paris|lyon|bordeaux|toulouse|nantes|marseille|montpellier|île-de-france|ile-de-france|lille|strasbourg|saint-denis|annecy|biarritz|villejuif",
  NL: "nederland|the netherlands|holland|amsterdam|rotterdam|utrecht|the hague|den haag|eindhoven|delft|groningen|maastricht|noord-holland|zuid-holland|noord-brabant|north brabant|gelderland|schiphol-rijk|almelo",
  CH: "zurich|zürich|lausanne|geneva|genève|basel|basel-stadt|bern|berne|zug|nyon|lugano|stans|baar|vaud",
  IE: "dublin|cork",
  ES: "madrid|barcelona|valencia",
  IT: "milan|milano|rome|roma",
  PT: "lisbon|lisboa|porto",
  BE: "brussels|bruxelles|antwerp|ghent",
  AT: "vienna|wien",
  SE: "stockholm",
  DK: "copenhagen",
  PL: "warsaw|krakow|kraków|wroclaw",
  AU: "sydney|melbourne|brisbane",
  CA: "toronto|vancouver|montreal|ontario|quebec",
  IN: "bengaluru|bangalore|mumbai|delhi|hyderabad|pune",
  MY: "kuala lumpur",
  AE: "uae|dubai|abu dhabi",
  CZ: "czech republic|prague",
  TR: "turkey|türkiye|istanbul",
  KR: "korea",
  HK: "hong kong",
  VN: "vietnam",
};

const CITY_SPELLINGS = [
  ["munich", "münchen"],
  ["cologne", "köln"],
  ["zurich", "zürich"],
  ["geneva", "genève"],
  ["the hague", "den haag"],
  ["vienna", "wien"],
  ["dusseldorf", "düsseldorf", "duesseldorf"],
  ["milan", "milano"],
  ["lisbon", "lisboa"],
  ["new york", "nyc"],
];

module.exports = {
  COUNTRY_CODES,
  REGIONS,
  ALIASES,
  CITY_SPELLINGS,
};
