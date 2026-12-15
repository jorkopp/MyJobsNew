// words that suggest a company works in each industry
// the (?<!...) and (?!...) parts skip benefits and legal text, like "health insurance" or "military status"
const INDUSTRIES = {
  Technology: ["software", "saas", "cloud", "cybersecurity", "developers?", "ai platform", "data platform", "tech company"],
  Healthcare: ["health ?care(?! (?:benefits|coverage|plans?|insurance))", "patients?", "clinical", "medical(?!,? (?:insurance|leave|dental|vision|coverage|benefits|condition))", "hospitals?", "pharma\\w*", "biotech\\w*", "therap\\w+", "nurs(?:e|es|ing)"],
  Finance: ["banking", "banks", "fintech", "(?<!(?:health|medical|dental|life|disability|vision|pet|accident|care),? )insurance", "payments?", "trading", "investment", "financial services", "lending", "crypto\\w*"],
  Education: ["education", "students?", "schools?", "teachers?", "tutor\\w*", "universit(?:y|ies)", "curriculum", "edtech"],
  Retail: ["retail\\w*", "e-?commerce", "shoppers?", "consumer goods", "fashion", "merchandis\\w+", "grocery", "brands"],
  Manufacturing: ["manufactur\\w+", "factory", "factories", "industrial", "machinery", "production line", "semiconductors?", "supply chain"],
  Media: ["media company", "gaming", "games?", "publish(?:er|ers|ing)", "entertainment", "streaming", "film", "advertis\\w+", "music"],
  Nonprofit: ["non-?profit", "charit(?:y|ies|able)", "ngo", "humanitarian", "fundrais\\w+", "donors?", "philanthrop\\w+"],
  Government: ["government", "public sector", "federal (?:government|agency|agencies|contract\\w*)", "defen[cs]e", "armed forces", "municipal\\w*"],
  Energy: ["energy", "renewables?", "solar", "utilities", "electricity", "battery", "oil and gas", "climate", "power grid"],
  Travel: ["travell?ers?", "travel (?:industry|company|agency|tech|brand|platform)", "hospitality", "hotels?", "restaurants?", "tourism", "airlines?", "guests?"],
  Transportation: ["logistics", "transport\\w*", "automotive", "vehicles?", "freight", "shipping", "mobility", "fleet", "railway"],
};

module.exports = { INDUSTRIES };
