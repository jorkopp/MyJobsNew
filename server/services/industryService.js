// Guesses a job's industry from the words in the post.
const { INDUSTRIES } = require("../data/industries");

const MIN_MENTIONS = 3;

const patterns = Object.entries(INDUSTRIES).map(([name, words]) => ({
  name,
  regex: new RegExp(`\\b(?:${words.join("|")})\\b`, "gi"),
}));

/** Up to two industries a post talks about most. */
function findIndustries(text) {
  const counts = patterns
    .map(({ name, regex }) => ({ name, count: (text.match(regex) || []).length }))
    .filter((i) => i.count >= MIN_MENTIONS)
    .sort((a, b) => b.count - a.count);
  return counts.filter((i) => i.count >= counts[0].count / 2).slice(0, 2).map((i) => i.name);
}

module.exports = { findIndustries };
