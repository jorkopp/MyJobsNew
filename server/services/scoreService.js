// Works out the match percentage for each job.
const { compareSkills } = require("./skillService");
const { citySpellings } = require("./placeService");

const names = new Intl.DisplayNames(["en"], { type: "region" });

// resumes and posts almost never score outside this range
const LOWEST = 0.05;
const HIGHEST = 0.5;

/** Turns the saved profile into what the db search needs. */
function getFilters(profile) {
  const cities = citySpellings(profile.city);
  return {
    workTypes: profile.workTypes,
    place: profile.country
      ? {
          country: profile.country,
          cities,
          // with no city we can't tell what's close, so the whole country counts
          wholeCountry: profile.relocate === "country" || !cities.length,
          anywhere: profile.relocate === "anywhere",
        }
      : null,
  };
}

function checkLocation(job, profile) {
  if (!profile.country) return { factor: 1 };
  const inCountry = job.countries.includes(profile.country);

  if (job.work_type === "remote") {
    if (!job.countries.length || inCountry) return { factor: 1 };
    return { factor: 0.7, note: "You may need to move to another country for this remote job" };
  }
  if (!job.countries.length) return { factor: 0.85, note: "The post doesn't give a clear location" };

  const location = (job.location || "").toLowerCase();
  const inCity = citySpellings(profile.city).some((c) => location.includes(c));
  if (inCountry && inCity) return { factor: 1, note: "In your city" };
  if (inCountry) {
    return profile.city
      ? { factor: 0.9, note: "You would need to relocate" }
      : { factor: 0.95, note: `In ${names.of(profile.country)}` };
  }
  return { factor: 0.75, note: "You would need to move to another country" };
}

function checkIndustry(job, profile) {
  if (!profile.industries?.length || !job.industries.length) return { factor: 1 };
  const shared = job.industries.filter((i) => profile.industries.includes(i));
  if (shared.length) return { factor: 1.1, note: `In an industry you like: ${shared.join(", ")}` };
  return { factor: 0.85 };
}

/** Resume fit is most of the score. Location and industry move it up or down. */
function scoreJob(job, resumeSkills, profile) {
  const skills = compareSkills(resumeSkills, job.skills);
  const resumeFit = Math.min(Math.max((job.score - LOWEST) / (HIGHEST - LOWEST), 0), 1);
  // a post with one or two skills says too little to count
  const fit =
    job.skills.length >= 3
      ? 0.8 * resumeFit + 0.2 * (skills.matched.length / job.skills.length)
      : resumeFit;

  const location = checkLocation(job, profile);
  const industry = checkIndustry(job, profile);
  const percent = Math.min(Math.round(100 * fit * location.factor * industry.factor), 99);
  return { ...skills, percent, notes: [location.note, industry.note].filter(Boolean) };
}

module.exports = { getFilters, scoreJob };
