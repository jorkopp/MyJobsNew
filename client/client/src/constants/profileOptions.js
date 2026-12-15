// Choices shown in the profile and job status menus.

export const WORK_TYPES = [
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'In person' },
]

export const THEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'Match my device' },
]

export const RELOCATE_OPTIONS = [
  { value: 'no', label: 'No, only jobs near me' },
  { value: 'country', label: 'Yes, within my country' },
  { value: 'anywhere', label: 'Yes, anywhere' },
]

export const INDUSTRIES = [
  'Technology',
  'Healthcare',
  'Finance',
  'Education',
  'Retail',
  'Manufacturing',
  'Media',
  'Nonprofit',
  'Government',
  'Energy',
  'Travel',
  'Transportation',
]

const COUNTRY_CODES =
  'AD AE AF AG AI AL AM AO AR AT AU AW AZ BA BB BD BE BF BG BH BI BJ BM BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FR GA GB GD GE GH GI GL GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PR PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VC VE VN VU WS XK YE ZA ZM ZW'
const countryNames = new Intl.DisplayNames(['en'], { type: 'region' })

export const COUNTRIES = COUNTRY_CODES.split(' ')
  .map((code) => ({ value: code, label: countryNames.of(code) }))
  // US first, then alphabetical
  .sort((a, b) => (b.value === 'US') - (a.value === 'US') || a.label.localeCompare(b.label))

export const APPLICATION_STATUSES = [
  { value: 'interested', label: 'Interested' },
  { value: 'applied', label: 'Applied' },
  { value: 'interviewed', label: 'Interviewed' },
  { value: 'second_round', label: 'Second round' },
  { value: 'follow_up', label: 'Follow-up needed' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'archived', label: 'Archived' },
]
