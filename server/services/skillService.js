// Finds skills in text and compares a resume with a job.
const { SKILLS } = require("../data/skills");

function toPattern(words) {
  const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  // \b doesn't work for things like C++ or .NET
  return new RegExp(`(?<![a-z0-9])(?:${escaped.join("|")})(?![a-z0-9+#])`, "i");
}

const patterns = SKILLS.map((words) => ({
  name: words[0],
  regex: words[1] instanceof RegExp ? words[1] : toPattern(words),
}));

function findSkills(text) {
  return patterns.filter((p) => p.regex.test(text || "")).map((p) => p.name);
}

function compareSkills(resumeSkills, jobSkills) {
  const have = new Set(resumeSkills);
  const matched = jobSkills.filter((s) => have.has(s));
  const missing = jobSkills.filter((s) => !have.has(s));

  let explanation;
  if (jobSkills.length === 0) {
    explanation = "We couldn't pick out specific skills from this post.";
  } else if (missing.length === 0) {
    explanation = "You have every skill we found in this post.";
  } else {
    explanation = `You have ${matched.length} of the ${jobSkills.length} ${jobSkills.length === 1 ? "skill" : "skills"} we found in this post.`;
  }
  return { matched, missing, explanation };
}

module.exports = { findSkills, compareSkills };
